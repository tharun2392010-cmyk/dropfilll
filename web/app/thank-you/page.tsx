'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Send, Terminal } from 'lucide-react';

const QUICK_TAGS = [
  'Difficult to understand or set up',
  'Did not work on the site I use',
  'Pricing or free limit issue',
  'Missing a feature I need',
  'Just finished a one-time task',
];

export default function ThankYouDiagnosticPage() {
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() && !selectedTag) return;
    setSending(true);
    try {
      await fetch('/api/report-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'user_exit_feedback',
          reason: selectedTag || 'manual_note',
          portalUrl: contact,
          details: message,
        }),
      });
    } catch {}
    setSending(false);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#0b0d10] text-[#f1f5f9] flex flex-col justify-between p-6">
      <header className="max-w-3xl mx-auto w-full flex items-center justify-between pt-2">
        <Link href="/" className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.2em] text-[#7c8798] hover:text-[#f1f5f9] transition">
          <ArrowLeft className="w-3.5 h-3.5" /> XFILL HOME
        </Link>
        <div className="flex items-center gap-2.5 font-display font-bold text-sm tracking-[0.25em] uppercase">
          <img src="/boxlogo.svg" alt="XFill" className="w-5 h-5" />
          <span>XFILL</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto w-full my-12">
        <div className="inline-flex items-center gap-2 border border-white/20 bg-[#12151b] px-3 py-1 mb-6 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#94a3b8]">
          <Terminal className="w-3 h-3 text-[#f1f5f9]" />
          <span>DIRECT FEEDBACK</span>
        </div>

        <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-[-0.03em] leading-[0.98]">
          THANK YOU FOR <br />
          <span className="text-[#64748b]">TRYING XFILL.</span>
        </h1>

        <p className="mt-5 text-sm sm:text-base text-[#94a3b8] max-w-xl font-light leading-relaxed">
          Tell us honestly what problem you faced—whether it was setup, pricing, support, or how it worked. Every message goes straight to the founder.
        </p>

        <div className="mt-10 border border-white/20 bg-[#12151b] p-6 sm:p-8">
          {submitted ? (
            <div className="py-8 space-y-5">
              <div className="inline-flex items-center gap-2 bg-[#e2e8f0] text-[#0f172a] px-3 py-1 font-mono-tech text-xs font-bold uppercase tracking-widest">
                <Check className="w-3.5 h-3.5" /> RECEIVED
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                THANK YOU. WE READ EVERY WORD.
              </h2>
              <p className="text-sm text-[#94a3b8] max-w-md font-light leading-relaxed">
                Your 15 fills/day free account remains active whenever you want to come back.
              </p>
              <div className="pt-3 flex flex-wrap gap-4">
                <Link
                  href="/dashboard"
                  className="px-7 py-3.5 bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-[0.18em] transition"
                >
                  OPEN COMMAND CENTER
                </Link>
                <Link
                  href="/"
                  className="px-7 py-3.5 border border-white/30 hover:border-white text-[#f1f5f9] font-mono-tech text-xs uppercase tracking-[0.18em] transition"
                >
                  BACK TO HOME
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#94a3b8] mb-2.5">
                  WHAT PROBLEM DID YOU FACE? (TYPE FREELY BELOW)
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write anything in your own words — e.g. payment didn't work, couldn't understand how to start, didn't fill my page, pricing issue..."
                  className="w-full p-4 bg-[#0b0d10] border border-white/25 text-[#f1f5f9] text-sm focus:border-white outline-none resize-none leading-relaxed"
                />
              </div>

              <div>
                <span className="block font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#64748b] mb-2.5">
                  OR TAP A QUICK REASON (OPTIONAL)
                </span>
                <div className="flex flex-wrap gap-2">
                  {QUICK_TAGS.map((tag) => {
                    const active = selectedTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(active ? '' : tag)}
                        className={`px-3.5 py-2 text-xs font-mono-tech border transition ${
                          active
                            ? 'bg-[#e2e8f0] text-[#0f172a] border-white font-bold'
                            : 'bg-[#0b0d10] text-[#AAAAAA] border-white/15 hover:border-white/40'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#7c8798] mb-2">
                  EMAIL OR PHONE IF YOU WANT A REPLY (OPTIONAL)
                </label>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="you@email.com or WhatsApp number"
                  className="w-full px-4 py-3 bg-[#0b0d10] border border-white/20 text-[#f1f5f9] text-xs focus:border-white outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={(!message.trim() && !selectedTag) || sending}
                className="w-full sm:w-auto px-8 py-4 bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2.5 transition disabled:opacity-35"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? 'SENDING...' : 'SEND MESSAGE'}</span>
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="max-w-3xl mx-auto w-full border-t border-white/10 pt-6 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#64748b]">
        <span>XFILL // DIRECT SUPPORT</span>
        <Link href="/privacy" className="hover:text-[#f1f5f9] transition">PRIVACY</Link>
      </footer>
    </div>
  );
}
