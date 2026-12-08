import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const DAILY_FREE_LIMIT = 15;
const TRIAL_DAYS = 3;

export async function POST(req: Request) {
  try {
    const { licenseKey } = await req.json();
    const cleanKey = (licenseKey || '').trim();

    if (!cleanKey || cleanKey.length < 10) {
      return NextResponse.json({ valid: false, error: 'Invalid license key format.' }, { status: 401 });
    }

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ valid: false, error: 'Server auth misconfigured.' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('id, email, plan, created_at, license_key')
      .eq('license_key', cleanKey)
      .single();

    if (error || !profile) {
      return NextResponse.json({ valid: false, error: 'License key not found.' }, { status: 401 });
    }

    const isCore = profile.plan === 'core' || profile.plan === 'pro';
    const createdAtMs = profile.created_at ? new Date(profile.created_at).getTime() : Date.now();
    const trialEndsAt = createdAtMs + TRIAL_DAYS * 86400000;
    const trialDaysLeft = Math.max(0, Math.ceil((trialEndsAt - Date.now()) / 86400000));
    const trialActive = !isCore && trialDaysLeft > 0;

    // Count today's fills strictly from server logs (UTC day)
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);

    const { count } = await supabase
      .from('sync_logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id)
      .gte('created_at', startOfDay.toISOString());

    const usedToday = count || 0;

    return NextResponse.json({
      valid: true,
      isCore,
      trialActive,
      trialDaysLeft,
      usedToday,
      dailyLimit: DAILY_FREE_LIMIT,
      canFill: isCore || trialActive || usedToday < DAILY_FREE_LIMIT,
    });
  } catch (err: any) {
    return NextResponse.json({ valid: false, error: 'Verification failed.' }, { status: 500 });
  }
}
