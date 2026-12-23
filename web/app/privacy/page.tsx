import Link from 'next/link';

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-[#0b0d10] text-[#f1f5f9] py-20 px-6">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="font-mono-tech text-xs uppercase tracking-widest text-[#7c8798] hover:text-[#f1f5f9]">← XFILL HOME</Link>
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide mt-6 mb-2">PRIVACY PROTOCOL — XFILL</h1>
        <p className="mb-8 font-mono-tech text-xs text-[#64748b]">UPDATED: DECEMBER 2026</p>
        <div className="space-y-4 text-sm text-[#AAAAAA] leading-relaxed">
          <p>
            XFill operates on zero-cloud local isolation. All customer messages, CSV rows, and form payloads processed by the XFill Chrome extension execute strictly inside your local browser memory and never touch external servers.
          </p>
          <p>
            We store only your account email, license key, and basic fill counts required to enforce free tier limits and active subscriptions.
          </p>
          <p className="font-mono-tech text-xs text-[#f1f5f9] pt-4">CONTACT: support@getdropfill.vercel.app</p>
        </div>
      </div>
    </main>
  );
}
