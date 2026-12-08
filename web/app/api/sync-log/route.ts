import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const DAILY_FREE_LIMIT = 15;
const TRIAL_DAYS = 3;

function corsHeaders(origin: string | null) {
  const allowed =
    origin &&
    (origin === 'https://vercel.app' || origin.startsWith('chrome-extension://'));
  return {
    'Access-Control-Allow-Origin': allowed ? origin : 'https://vercel.app',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req.headers.get('origin')) });
}

export async function POST(req: Request) {
  const headers = corsHeaders(req.headers.get('origin'));
  try {
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Server security misconfigured.' }, { status: 500, headers });
    }

    const body = await req.json();
    const cleanKey = (body.licenseKey || '').trim();
    if (!cleanKey || cleanKey.length < 12) {
      return NextResponse.json({ error: 'Unauthorized: Valid license key required.' }, { status: 401, headers });
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    // 1. Lookup profile strictly via Service Role
    const { data: profile, error: profErr } = await supabase
      .from('profiles')
      .select('id, plan, created_at')
      .eq('license_key', cleanKey)
      .single();

    if (profErr || !profile) {
      return NextResponse.json({ error: 'Invalid or revoked license key.' }, { status: 401, headers });
    }

    const isCore = profile.plan === 'core' || profile.plan === 'pro';
    const createdAtMs = profile.created_at ? new Date(profile.created_at).getTime() : Date.now();
    const trialActive = !isCore && Date.now() < createdAtMs + TRIAL_DAYS * 86400000;

    // 2. Count today's fills strictly from database (UTC day)
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const { count } = await supabase
      .from('sync_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id)
      .gte('created_at', startOfDay.toISOString());

    const usedToday = count || 0;

    if (!isCore && !trialActive && usedToday >= DAILY_FREE_LIMIT) {
      return NextResponse.json(
        { error: `Daily limit (${DAILY_FREE_LIMIT} fills/day) reached. Upgrade to DropFill Core ($9/mo).` },
        { status: 403, headers }
      );
    }

    // 3. Record verified fill log
    await supabase.from('sync_logs').insert({
      user_id: profile.id,
      portal: String(body.portal || 'web-form').slice(0, 80),
      status: 'success',
    });

    return NextResponse.json(
      {
        success: true,
        isCore,
        trialActive,
        usedToday: usedToday + 1,
        remainingToday: isCore || trialActive ? 9999 : Math.max(0, DAILY_FREE_LIMIT - (usedToday + 1)),
      },
      { status: 200, headers }
    );
  } catch {
    return NextResponse.json({ error: 'Request rejected.' }, { status: 400, headers });
  }
}
