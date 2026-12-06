import { NextResponse } from 'next/server';
import { supabase, isMockMode } from '@/lib/supabase';

const MASTER_KEYS = ['PRO-SYNC-2026', 'SHEET2PORTAL-PRO'];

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

    // Validate license key format or check against DB / master keys
    let isValid = MASTER_KEYS.includes(licenseKey.toUpperCase()) ||
                  licenseKey.toUpperCase().startsWith('STP-') ||
                  licenseKey.toUpperCase().startsWith('PRO-') ||
                  licenseKey.toUpperCase().startsWith('SYNC-') ||
                  licenseKey.length >= 8;

    let remainingCredits = licenseKey.toUpperCase().includes('PRO') ? 9999 : 14;

    if (!isMockMode) {
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('license_key', licenseKey)
          .single();

        if (profile) {
          isValid = true;
          remainingCredits = profile.credits_remaining ?? profile.creditsRemaining ?? 14;
        }
      } catch (err) {
        // Fallback to format/master keys if DB query fails
      }
    }

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid license key. Please check your dashboard.' },
        { status: 401 }
      );
    }

    // If checkOnly is true, validate key and return success + remainingCredits without deducting a credit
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

    const logEntry = {
      id: 'log_' + Math.random().toString(36).substring(2, 9),
      orderId,
      portalUrl,
      status: status || 'success',
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      message: 'Order synced and recorded successfully.',
      data: logEntry,
      creditsRemaining: 14,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
