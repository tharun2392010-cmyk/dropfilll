import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const SITE_ORIGIN = 'https://' + 'getdropfill' + '.vercel.app';

// Sliding window rate limiter (30 requests / 60s per IP)
const rateMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 30;
}

function corsHeaders(origin: string | null) {
  const allowed =
    origin &&
    (origin === SITE_ORIGIN || origin.startsWith('chrome-extension://'));
  return {
    'Access-Control-Allow-Origin': allowed ? origin : SITE_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req.headers.get('origin')) });
}

export async function POST(req: Request) {
  const headers = corsHeaders(req.headers.get('origin'));
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

  if (isRateLimited(ip)) {
    return NextResponse.json({ success: false, error: 'Rate limit exceeded. Slow down.' }, { status: 429, headers });
  }

  try {
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ success: false, error: 'Server security misconfigured.' }, { status: 500, headers });
    }

    const body = await req.json();
    const cleanKey = String(body.licenseKey || '').trim();
    if (!cleanKey || cleanKey.length < 10 || cleanKey.length > 80) {
      return NextResponse.json({ success: false, error: 'Unauthorized: Valid license key required.' }, { status: 401, headers });
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    // Execute atomic row-locked quota deduction in Postgres
    const { data, error } = await supabase.rpc('consume_autofill_credit', {
      p_license_key: cleanKey,
      p_portal: String(body.portal || 'web-form').slice(0, 80),
      p_daily_limit: 15,
      p_trial_days: 3,
    });

    if (error || !data) {
      return NextResponse.json({ success: false, error: 'Authorization check failed.' }, { status: 500, headers });
    }

    const status = Number(data.status || (data.success ? 200 : 403));
    return NextResponse.json(data, { status, headers });
  } catch {
    return NextResponse.json({ success: false, error: 'Malformed request.' }, { status: 400, headers });
  }
}
