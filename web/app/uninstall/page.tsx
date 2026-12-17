'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, HeartHandshake, Send, ArrowLeft } from 'lucide-react';

const REASONS = [
  { id: 'portal', label: "Didn't fill fields on my specific portal" },
  { id: 'setup', label: 'Setup or license activation felt confusing' },
  { id: 'limit', label: 'Hit the 15/day limit or pricing concern' },
  { id: 'features', label: 'Missing a feature my workflow needs' },
  { id: 'temporary', label: 'Only needed it for a one-time task' },
];

export default function UninstallPage() {
  const [selected, setSelected] = useState<string>('');
  const [details, setDetails] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f] flex flex-col justify-center items-center p-5">
      <div className="w-full max-w-lg">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6e6e73] hover:text-[#1d1d1f] mb-6 transition">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to DropFill
        </Link>

        <div className="bg-white rounded-[28px] border border-black/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.05)] p-7 sm:p-9">
          <div className="flex items-center gap-3 mb-5">
            <img
              src="/boxlogo.png"
              alt="DropFill"
              className="w-10 h-10 rounded-xl object-contain [image-rendering:-webkit-optimize-contrast] shadow-sm"
            />
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0071e3]">10-Second Feedback</span>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Sorry to see you go.</h1>
            </div>
          </div>

          {submitted ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h2 className="text-lg font-bold">Thank you — we read every response.</h2>
              <p className="text-xs text-[#6e6e73] max-w-sm mx-auto leading-relaxed">
                Your free account (15 autofills/day) and saved license key remain active anytime you want to come back.
              </p>
              <div className="pt-3">
                <Link href="/dashboard" className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white font-semibold text-xs transition">
                  Reinstall Anytime from Dashboard
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-[#6e6e73] leading-relaxed">
                What made you remove DropFill today? Tap one option below—it helps us fix issues within 24 hours:
              </p>

              <div className="space-y-2">
                {REASONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelected(r.id)}
                    className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-semibold border transition flex items-center justify-between ${
                      selected === r.id
                        ? 'bg-[#0071e3]/10 border-[#0071e3] text-[#0071e3]'
                        : 'bg-[#f5f5f7] border-transparent text-[#1d1d1f] hover:bg-[#ebebf0]'
                    }`}
                  >
                    <span>{r.label}</span>
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${selected === r.id ? 'border-[#0071e3] bg-[#0071e3]' : 'border-black/20'}`}>
                      {selected === r.id && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                ))}
              </div>

              {selected && (
                <div className="pt-1 space-y-2">
                  <label className="block text-[11px] font-semibold text-[#424245]">
                    {selected === 'portal'
                      ? 'Paste the portal URL — we will add native support for it:'
                      : 'Anything specific we could improve? (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder={selected === 'portal' ? 'e.g. app.shiprocket.in or custom portal URL...' : 'Tell us in one short line...'}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#f5f5f7] border border-black/10 text-xs focus:bg-white focus:border-[#0071e3] outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={!selected}
                className="w-full py-3 px-5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" /> Send Feedback
              </button>

              <div className="pt-3 border-t border-black/[0.06] flex items-center justify-center gap-1.5 text-[11px] text-[#86868b]">
                <HeartHandshake className="w-3.5 h-3.5 text-[#0071e3]" />
                <span>Your 15 fills/day free account stays saved if you ever return.</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
