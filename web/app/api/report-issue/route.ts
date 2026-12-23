import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const type = String(body.type || 'bug').slice(0, 40);
    const reason = String(body.reason || '').slice(0, 120);
    const portalUrl = String(body.portalUrl || '').slice(0, 200);
    const details = String(body.details || '').slice(0, 500);

    if (supabaseUrl && serviceKey) {
      const admin = createClient(supabaseUrl, serviceKey);
      await admin.from('feedback_logs').insert({
        type,
        reason,
        portal_url: portalUrl,
        details,
        created_at: new Date().toISOString(),
      }).catch(() => {});
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json({ success: true }, { status: 200 });
  }
}
