'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Send, ArrowLeft } from 'lucide-react';

const REASONS = [
  { id: 'portal', label: 'Portal fields did not fill automatically' },
  { id: 'setup', label: 'Setup or license activation took too long' },
  { id: 'limit', label: 'Hit the 15/day free limit' },
  { id: 'features', label: 'Missing a specific workflow capability' },
  { id: 'temporary', label: 'Only needed for a single task' },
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
    <div className="min-h-screen bg-black text-white flex flex-col justify-center items-center p-5">
      <div className="w-full max-w-lg">
        <Link href="/" className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-widest text-[#777777] hover:text-white mb-6 transition">
          <ArrowLeft className="w-3.5 h-3.5" /> XFILL HOME
        </Link>

        <div className="bg-[#050505] border border-white/20 p-7 sm:p-9">
          <div className="flex items-center gap-3 mb-6">
            <img src="/boxlogo.svg" alt="XFill" className="w-9 h-9 border border-white/20" />
            <div>
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#777777]">DIAGNOSTIC</span>
              <h1 className="font-display text-xl font-bold uppercase tracking-wide">WHY DID YOU REMOVE XFILL?</h1>
            </div>
          </div>

          {submitted ? (
            <div className="py-6 text-center space-y-4">
              <CheckCircle2 className="w-9 h-9 text-white mx-auto" />
              <h2 className="font-display text-lg font-bold uppercase">LOGGED. WE FIX ISSUES FAST.</h2>
              <p className="text-xs text-[#888888] max-w-sm mx-auto leading-relaxed">
                Your 15 fills/day free account and license key remain active whenever you want to redeploy.
              </p>
              <div className="pt-2">
                <Link href="/dashboard" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black font-display font-bold text-xs uppercase tracking-wider">
                  REDEPLOY FROM WORKSPACE
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-[#888888] leading-relaxed">
                Select the failure point below so we can engineer a fix:
              </p>

              <div className="space-y-2">
                {REASONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelected(r.id)}
                    className={`w-full text-left px-4 py-3 text-xs font-mono-tech border transition flex items-center justify-between ${
                      selected === r.id
                        ? 'bg-white text-black border-white font-bold'
                        : 'bg-black border-white/15 text-[#CCCCCC] hover:border-white/40'
                    }`}
                  >
                    <span>{r.label}</span>
                  </button>
                ))}
              </div>

              {selected && (
                <div className="pt-1 space-y-2">
                  <label className="block font-mono-tech text-[10px] uppercase tracking-wider text-[#888888]">
                    {selected === 'portal' ? 'PASTE PORTAL URL:' : 'ADDITIONAL TELEMETRY (OPTIONAL):'}
                  </label>
                  <input
                    type="text"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder={selected === 'portal' ? 'https://...' : 'One-line note...'}
                    className="w-full px-4 py-2.5 bg-black border border-white/25 text-white text-xs focus:border-white outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={!selected}
                className="w-full py-3.5 px-5 bg-white hover:bg-[#E0E0E0] text-black font-display font-bold text-xs uppercase tracking-[0.15em] inline-flex items-center justify-center gap-2 transition disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" /> TRANSMIT FEEDBACK
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
