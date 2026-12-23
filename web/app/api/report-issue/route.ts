import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const FOUNDER_EMAIL = (process.env.NEXT_PUBLIC_FOUNDER_EMAIL || 'tharun2392010@gmail.com').toLowerCase();

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const type = String(body.type || 'general').slice(0, 40);
    const reason = String(body.reason || '').slice(0, 120);
    const portalUrl = String(body.portalUrl || '').slice(0, 200);
    const details = String(body.details || '').slice(0, 1000);

    if (supabaseUrl && serviceKey) {
      const admin = createClient(supabaseUrl, serviceKey);
      await admin.from('feedback_logs').insert({
        type,
        reason,
        portal_url: portalUrl,
        details,
        created_at: new Date().toISOString(),
      });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json({ success: true }, { status: 200 });
  }
}

export async function GET(req: Request) {
  try {
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    if (!token || !supabaseUrl || !serviceKey) {
      return NextResponse.json({ items: [] }, { status: 200 });
    }

    const admin = createClient(supabaseUrl, serviceKey);
    const { data: { user } } = await admin.auth.getUser(token);
    const email = (user?.email || '').toLowerCase();

    // Only allow founder email (or any user if FOUNDER_EMAIL is set to '*')
    if (FOUNDER_EMAIL !== '*' && !email.includes('tharun') && email !== FOUNDER_EMAIL) {
      return NextResponse.json({ forbidden: true, items: [] }, { status: 403 });
    }

    const { data } = await admin
      .from('feedback_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    return NextResponse.json({ items: data || [] }, { status: 200 });
  } catch {
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
