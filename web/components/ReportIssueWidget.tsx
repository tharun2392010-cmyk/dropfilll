'use client';

import React, { useState } from 'react';
import { AlertTriangle, X, Send, Check } from 'lucide-react';

export default function ReportIssueWidget() {
  const [open, setOpen] = useState(false);
  const [portalUrl, setPortalUrl] = useState('');
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;
    setSending(true);
    try {
      await fetch('/api/report-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'site_issue_report',
          portalUrl,
          details,
        }),
      });
    } catch {}
    setSending(false);
    setDone(true);
    setTimeout(() => {
      setDone(false);
      setOpen(false);
      setPortalUrl('');
      setDetails('');
    }, 1800);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 bg-black hover:bg-white text-white hover:text-black border border-white/40 hover:border-white font-mono-tech text-[11px] font-bold uppercase tracking-[0.16em] transition shadow-2xl"
      >
        <AlertTriangle className="w-3.5 h-3.5" />
        <span>REPORT ISSUE</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#050505] border border-white p-6 text-white">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/15">
              <span className="font-display text-sm font-bold uppercase tracking-[0.15em]">
                REPORT BUG / BROKEN PORTAL
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[#777777] hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {done ? (
              <div className="py-8 text-center space-y-2">
                <Check className="w-7 h-7 text-white mx-auto" />
                <div className="font-display text-sm font-bold uppercase tracking-wider">
                  BUG LOGGED. FIX INCOMING.
                </div>
                <p className="font-mono-tech text-xs text-[#777777]">
                  Engineering telemetry transmitted.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReport} className="space-y-4">
                <div>
                  <label className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#888888] mb-1.5">
                    PORTAL URL OR PAGE (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    value={portalUrl}
                    onChange={(e) => setPortalUrl(e.target.value)}
                    placeholder="https://shiprocket.in... or /dashboard"
                    className="w-full px-3.5 py-2.5 bg-black border border-white/25 text-white font-mono-tech text-xs focus:border-white outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#888888] mb-1.5">
                    WHAT FAILED? *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="e.g. Pincode field did not trigger city dropdown on Delhivery..."
                    className="w-full px-3.5 py-2.5 bg-black border border-white/25 text-white text-xs focus:border-white outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-3.5 bg-white hover:bg-[#E0E0E0] text-black font-display font-bold text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sending ? 'SENDING...' : 'SUBMIT ISSUE'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
