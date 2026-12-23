'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Send, Terminal } from 'lucide-react';

const FAILURE_MODES = [
  { id: 'portal_miss', code: 'ERR_01', label: 'A specific portal form did not fill' },
  { id: 'overwrite', code: 'ERR_02', label: 'Portal overwrote fields after PIN lookup' },
  { id: 'setup_friction', code: 'ERR_03', label: 'Unpacked Chrome install felt like too many steps' },
  { id: 'quota_limit', code: 'ERR_04', label: 'Hit the 15/day free limit' },
  { id: 'task_complete', code: 'OPS_00', label: 'No bug — only needed it for a one-time batch' },
];

export default function ThankYouDiagnosticPage() {
  const [selected, setSelected] = useState<string>('');
  const [portalUrl, setPortalUrl] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSending(true);
    try {
      await fetch('/api/report-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'uninstall_diagnostic',
          reason: selected,
          portalUrl,
          details: notes,
        }),
      });
    } catch {}
    setSending(false);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between p-6">
      <header className="max-w-3xl mx-auto w-full flex items-center justify-between pt-2">
        <Link href="/" className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.2em] text-[#777777] hover:text-white transition">
          <ArrowLeft className="w-3.5 h-3.5" /> XFILL HOME
        </Link>
        <div className="flex items-center gap-2.5 font-display font-bold text-sm tracking-[0.25em] uppercase">
          <img src="/boxlogo.svg" alt="XFill" className="w-5 h-5" />
          <span>XFILL</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto w-full my-12">
        <div className="inline-flex items-center gap-2 border border-white/20 bg-[#050505] px-3 py-1 mb-6 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#999999]">
          <Terminal className="w-3 h-3 text-white" />
          <span>POST-FLIGHT DIAGNOSTIC</span>
        </div>

        <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-[-0.03em] leading-[0.98]">
          THANK YOU FOR <br />
          <span className="text-[#555555]">TESTING XFILL.</span>
        </h1>

        <p className="mt-5 text-sm sm:text-base text-[#999999] max-w-xl font-light leading-relaxed">
          Every uninstall is an engineering failure on our end. Tell us what broke or slowed you down—we fix root causes within 24 hours.
        </p>

        <div className="mt-10 border border-white/20 bg-[#050505] p-6 sm:p-8">
          {submitted ? (
            <div className="py-8 space-y-5">
              <div className="inline-flex items-center gap-2 bg-white text-black px-3 py-1 font-mono-tech text-xs font-bold uppercase tracking-widest">
                <Check className="w-3.5 h-3.5" /> TELEMETRY RECEIVED
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                LOGGED FOR ENGINEERING REVIEW.
              </h2>
              <p className="text-sm text-[#888888] max-w-md font-light leading-relaxed">
                Your 15 fills/day free tier and license key remain active in your Command Center whenever you want to redeploy.
              </p>
              <div className="pt-3 flex flex-wrap gap-4">
                <Link
                  href="/dashboard"
                  className="px-7 py-3.5 bg-white hover:bg-[#E0E0E0] text-black font-display font-bold text-xs uppercase tracking-[0.18em] transition"
                >
                  RETURN TO COMMAND CENTER
                </Link>
                <Link
                  href="/playground"
                  className="px-7 py-3.5 border border-white/30 hover:border-white text-white font-mono-tech text-xs uppercase tracking-[0.18em] transition"
                >
                  TEST IN SANDBOX
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#777777] mb-3">
                  01 // SELECT PRIMARY FAILURE POINT
                </label>
                <div className="divide-y divide-white/10 border border-white/15">
                  {FAILURE_MODES.map((m) => {
                    const active = selected === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelected(m.id)}
                        className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-4 transition ${
                          active ? 'bg-white text-black' : 'bg-black text-white hover:bg-[#0B0B0B]'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span className={`font-mono-tech text-[11px] ${active ? 'text-black font-bold' : 'text-[#555555]'}`}>
                            [{m.code}]
                          </span>
                          <span className={`text-xs sm:text-sm ${active ? 'font-bold' : 'font-normal'}`}>
                            {m.label}
                          </span>
                        </div>
                        <span className={`font-mono-tech text-[10px] uppercase ${active ? 'text-black font-bold' : 'text-[#444444]'}`}>
                          {active ? 'SELECTED' : 'SELECT'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selected && (
                <div className="grid sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#888888] mb-2">
                      PORTAL URL (IF APPLICABLE)
                    </label>
                    <input
                      type="text"
                      value={portalUrl}
                      onChange={(e) => setPortalUrl(e.target.value)}
                      placeholder="e.g. app.shiprocket.in"
                      className="w-full px-3.5 py-3 bg-black border border-white/25 text-white font-mono-tech text-xs focus:border-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#888888] mb-2">
                      DIRECT NOTE TO FOUNDER
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="What happened in one sentence..."
                      className="w-full px-3.5 py-3 bg-black border border-white/25 text-white text-xs focus:border-white outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={!selected || sending}
                className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-[#E0E0E0] text-black font-display font-bold text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2.5 transition disabled:opacity-35"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? 'TRANSMITTING...' : 'TRANSMIT DIAGNOSTIC'}</span>
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="max-w-3xl mx-auto w-full border-t border-white/10 pt-6 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#555555]">
        <span>XFILL // ZERO-BLOAT ENGINEERING</span>
        <Link href="/privacy" className="hover:text-white transition">PRIVACY</Link>
      </footer>
    </div>
  );
}
