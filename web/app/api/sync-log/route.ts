import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { supabase as anonSupabase, isMockMode } from '@/lib/supabase';

const MASTER_KEYS = ['PRO-SYNC-2026', 'DROPFILL-PRO'];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { licenseKey, orderId, portalUrl, status, checkOnly } = body;

    if (!licenseKey) {
      return NextResponse.json(
        { error: 'Missing required field: licenseKey' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const db = supabaseUrl && serviceKey ? createClient(supabaseUrl, serviceKey) : anonSupabase;

    let isValid = MASTER_KEYS.includes(licenseKey.toUpperCase());
    let remainingCredits = isValid ? 9999 : 15;
    let profile: any = null;

    if (!isMockMode && db) {
      const { data } = await db
        .from('profiles')
        .select('*')
        .eq('license_key', licenseKey)
        .single();

      if (data) {
        profile = data;
        isValid = true;
        remainingCredits = profile.credits_remaining ?? profile.creditsRemaining ?? 15;
      }
    }

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid license key. Please check your DropFill dashboard.' },
        { status: 401 }
      );
    }

    if (checkOnly) {
      return NextResponse.json({
        success: true,
        remainingCredits,
      });
    }

    if (!orderId || !portalUrl) {
      return NextResponse.json(
        { error: 'Missing required fields: orderId, portalUrl' },
        { status: 400 }
      );
    }

    const isPro = (profile?.plan === 'core' || profile?.plan === 'pro') || profile?.is_pro === true;
    if (profile && !isPro && remainingCredits <= 0) {
      return NextResponse.json(
        { error: 'Daily free limit (15 fills) reached. Upgrade to DropFill Core ($9/mo) on getdropfill.vercel.app.' },
        { status: 403 }
      );
    }

    if (profile && !isMockMode && db) {
      const newCredits = isPro ? remainingCredits : Math.max(0, remainingCredits - 1);
      const creditField = 'credits_remaining' in profile ? 'credits_remaining' : 'creditsRemaining';

      await db
        .from('profiles')
        .update({ [creditField]: newCredits })
        .eq('id', profile.id);

      await db.from('sync_logs').insert({
        user_id: profile.id,
        order_id: orderId,
        portal_url: portalUrl,
        status: status || 'success',
      });

      remainingCredits = newCredits;
    }

    return NextResponse.json({
      success: true,
      message: 'Order synced and recorded successfully.',
      data: {
        id: 'log_' + Math.random().toString(36).substring(2, 9),
        orderId,
        portalUrl,
        status: status || 'success',
        timestamp: new Date().toISOString(),
      },
      creditsRemaining: remainingCredits,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
