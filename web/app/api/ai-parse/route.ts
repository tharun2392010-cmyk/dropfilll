import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    const cleanText = String(text || '').trim().slice(0, 4000);
    if (!cleanText) return NextResponse.json({ rows: [] }, { status: 200 });

    const geminiKey = process.env.GEMINI_API_KEY || '';
    if (!geminiKey) {
      return NextResponse.json({ rows: [], fallback: true }, { status: 200 });
    }

    const prompt = `Extract customer shipping/order details from this text into a JSON array of objects with exact keys: customerName, phone, altPhone, address, landmark, city, state, pincode, productName, price, paymentMode (COD or Prepaid). Leave unknown fields as empty string "". Return ONLY valid JSON array, no markdown.\n\nText:\n${cleanText}`;

    const res = await fetch(
      `https://googleapis.com{geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0 },
        }),
      }
    );

    const data = await res.json();
    const rawOut = data?.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    const jsonText = rawOut.replace(/```json|```/gi, '').trim();
    const rows = JSON.parse(jsonText);
    return NextResponse.json({ rows: Array.isArray(rows) ? rows : [] }, { status: 200 });
  } catch {
    return NextResponse.json({ rows: [] }, { status: 200 });
  }
}
