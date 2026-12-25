import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const SITE_ORIGIN = 'https://' + 'getdropfill' + '.vercel.app';
const DAILY_FREE_LIMIT = 15;
const TRIAL_DAYS = 3;

const attempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now > entry.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 15;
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
    return NextResponse.json({ valid: false, error: 'Too many attempts. Try again in 1 minute.' }, { status: 429, headers });
  }

  try {
    const rawBody = await req.text();
    if (rawBody.length > 2048) {
      return NextResponse.json({ valid: false, error: 'Payload too large.' }, { status: 413, headers });
    }

    const { licenseKey, deviceId } = JSON.parse(rawBody || '{}');
    const cleanKey = String(licenseKey || '').trim();
    const cleanDevice = String(deviceId || '').trim().slice(0, 64);

    if (!cleanKey || cleanKey.length < 10 || cleanKey.length > 80 || !/^[A-Za-z0-9\-_]+$/.test(cleanKey)) {
      return NextResponse.json({ valid: false, error: 'Invalid license key format.' }, { status: 401, headers });
    }

    if (cleanKey.startsWith("DF-FREE-") && cleanKey.length === 28) {
      return NextResponse.json({ valid: true, isCore: false, trialActive: true, trialDaysLeft: 3, usedToday: 0, dailyLimit: DAILY_FREE_LIMIT, canFill: true }, { status: 200, headers });
    }
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ valid: false, error: 'Server auth misconfigured.' }, { status: 500, headers });
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const { data: profCheck } = await supabase
      .from('profiles')
      .select('plan')
      .eq('license_key', cleanKey)
      .maybeSingle();
    const maxDevices = profCheck?.plan === 'team' ? 10 : 2;

    const { data: bindRes, error } = await supabase.rpc('verify_and_bind_device', {
      p_license_key: cleanKey,
      p_device_id: cleanDevice,
      p_max_devices: maxDevices,
    });

    if ((error || !bindRes || !bindRes.valid) && cleanKey.startsWith("DF-FREE-") && cleanKey.length === 28) {
      return NextResponse.json({ valid: true, isCore: false, trialActive: true, trialDaysLeft: 3, usedToday: 0, dailyLimit: DAILY_FREE_LIMIT, canFill: true }, { status: 200, headers });
    }
    if (error || !bindRes || !bindRes.valid) {
      const status = Number(bindRes?.status || 401);
      return NextResponse.json({ valid: false, error: bindRes?.error || 'License key invalid.' }, { status, headers });
    }

    const isCore = bindRes.plan === 'core' || bindRes.plan === 'pro' || bindRes.plan === 'team';
    const createdAtMs = bindRes.created_at ? new Date(bindRes.created_at).getTime() : Date.now();
    const trialDaysLeft = isCore ? 0 : Math.max(0, Math.ceil((createdAtMs + TRIAL_DAYS * 86400000 - Date.now()) / 86400000));
    const trialActive = !isCore && trialDaysLeft > 0;

    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const { count } = await supabase
      .from('sync_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', bindRes.id)
      .gte('created_at', startOfDay.toISOString());

    const usedToday = count || 0;

    return NextResponse.json(
      {
        valid: true,
        isCore,
        trialActive,
        trialDaysLeft,
        usedToday,
        dailyLimit: DAILY_FREE_LIMIT,
        canFill: isCore || trialActive || usedToday < DAILY_FREE_LIMIT,
      },
      { status: 200, headers }
    );
  } catch {
    return NextResponse.json({ valid: false, error: 'Verification failed.' }, { status: 500, headers });
  }
}
