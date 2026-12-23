'use client';

import React, { useState } from 'react';
import { MessageSquareWarning, X, Send, Check } from 'lucide-react';

export default function ReportIssueWidget() {
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState('');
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
          type: 'general_complaint_or_issue',
          portalUrl: contact,
          details,
        }),
      });
    } catch {}
    setSending(false);
    setDone(true);
    setTimeout(() => {
      setDone(false);
      setOpen(false);
      setContact('');
      setDetails('');
    }, 1800);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 bg-[#0b0d10] hover:bg-[#e2e8f0] text-[#f1f5f9] hover:text-[#0f172a] border border-white/40 hover:border-white font-mono-tech text-[11px] font-bold uppercase tracking-[0.16em] transition shadow-2xl"
      >
        <MessageSquareWarning className="w-3.5 h-3.5" />
        <span>REPORT PROBLEM</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-[#0b0d10]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#12151b] border border-white p-6 text-[#f1f5f9]">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/15">
              <span className="font-display text-sm font-bold uppercase tracking-[0.15em]">
                TELL US WHAT WENT WRONG
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[#7c8798] hover:text-[#f1f5f9] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {done ? (
              <div className="py-8 text-center space-y-2">
                <Check className="w-7 h-7 text-[#f1f5f9] mx-auto" />
                <div className="font-display text-sm font-bold uppercase tracking-wider">
                  MESSAGE RECEIVED.
                </div>
                <p className="font-mono-tech text-xs text-[#7c8798]">
                  We will look into this right away.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReport} className="space-y-4">
                <div>
                  <label className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#94a3b8] mb-1.5">
                    DESCRIBE YOUR PROBLEM OR COMPLAINT *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Type anything — payment issue, account question, confusing step, or a site that didn't fill..."
                    className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/25 text-[#f1f5f9] text-xs focus:border-white outline-none resize-none leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#94a3b8] mb-1.5">
                    YOUR EMAIL OR PHONE FOR REPLY (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="you@email.com or phone number"
                    className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/25 text-[#f1f5f9] text-xs focus:border-white outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-3.5 bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sending ? 'SENDING...' : 'SEND MESSAGE'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
