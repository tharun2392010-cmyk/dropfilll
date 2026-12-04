import { NextResponse } from 'next/server';

// In-memory / server-side simulation storage for API testing when Supabase env is not set
// In production with Supabase, this interacts with Supabase tables (`profiles` & `sync_logs`)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { licenseKey, orderId, portalUrl, status } = body;

    if (!licenseKey || !orderId || !portalUrl) {
      return NextResponse.json(
        { error: 'Missing required fields: licenseKey, orderId, portalUrl' },
        { status: 400 }
      );
    }

    // Validate license key format or check against DB
    if (licenseKey.startsWith('STP-') || licenseKey.length >= 8) {
      // Valid license key
      const logEntry = {
        id: 'log_' + Math.random().toString(36).substring(2, 9),
        orderId,
        portalUrl,
        status: status || 'success',
        timestamp: new Date().toISOString(),
      };

      // In real Supabase implementation:
      // 1. Query user by license_key
      // 2. Check credits_remaining > 0 (if plan === 'free')
      // 3. Decrement credit if free
      // 4. Insert into sync_logs table

      return NextResponse.json({
        success: true,
        message: 'Order synced and recorded successfully.',
        data: logEntry,
        creditsRemaining: licenseKey.includes('PRO') ? 9999 : 14, // Simulated remaining credits
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid license key. Please check your dashboard.' },
        { status: 401 }
      );
    }
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
