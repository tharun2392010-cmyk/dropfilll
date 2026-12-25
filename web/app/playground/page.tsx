'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import ThemeToggle from '../../components/ThemeToggle';
import { ArrowLeft, ArrowUpRight, Check, Copy, RotateCcw, Sparkles, Send } from 'lucide-react';

const SAMPLES = [
  {
    id: '01',
    title: 'WhatsApp DM',
    subtitle: 'Auto-resolves PIN to City & State',
    text: `Hey bro pls send fast 🙏\nRiya Sharma\n+91 98401 23456\n42 Green Park Main, Near Metro Gate 2, 641402\n2x Cotton Kurta Set, COD 1499`,
  },
  {
    id: '02',
    title: 'Spreadsheet Row',
    subtitle: 'Tab-separated Excel / Google Sheets',
    text: `Arjun Mehta\t9123456789\t18 MG Road, Indiranagar\t\tBengaluru\tKarnataka\t560038\tSKU-402`,
  },
  {
    id: '03',
    title: '2-Order Batch',
    subtitle: 'Press Alt+Shift+F twice to fill both',
    text: `1. Priya Nair, 9988776655, Flat 3B Rose Villa, Kochi, Kerala 682001, Prepaid 850\n\n2. Karthik R, 8877665544, 12 Lake View Street, Chennai 600001, COD 1200`,
  },
];

export default function PlaygroundPage() {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [formKey, setFormKey] = useState<number>(0);
  const [customOrder, setCustomOrder] = useState('');
  const [copiedCustom, setCopiedCustom] = useState(false);
  const [filledCount, setFilledCount] = useState(0);
  const [issueText, setIssueText] = useState('');
  const [issueSent, setIssueSent] = useState(false);
  const formRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!formRef.current) return;
      const inputs = Array.from(
        formRef.current.querySelectorAll('input:not([type="radio"]), select')
      ) as Array<HTMLInputElement | HTMLSelectElement>;
      const count = inputs.filter((el) => el.value && el.value.trim().length > 0).length;
      setFilledCount(count);
    }, 300);
    return () => clearInterval(timer);
  }, [formKey]);

  const copyText = async (text: string, idx: number | 'custom') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    if (idx === 'custom') {
      setCopiedCustom(true);
      setTimeout(() => setCopiedCustom(false), 2000);
    } else {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 2000);
    }
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueText.trim()) return;
    try {
      await fetch('/api/report-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'sandbox_feedback', details: issueText }),
      });
    } catch {}
    setIssueText('');
    setIssueSent(true);
    setTimeout(() => setIssueSent(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#090a0f] text-[#09090b] dark:text-white transition-colors duration-200">
      {/* Clean Minimal Studio Top Bar */}
      <header className="sticky top-0 z-40 px-6 sm:px-10 bg-white/80 dark:bg-[#090a0f]/80 backdrop-blur-xl border-b border-black/10 dark:border-white/10">
        <div className="max-w-6xl mx-auto h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-tight text-slate-600 dark:text-slate-300 hover:text-black dark:hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to XFill</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-black/5 dark:bg-white/10 text-slate-700 dark:text-slate-200">
              <Sparkles className="w-3.5 h-3.5" /> Interactive Studio · Free Practice
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 sm:px-10 py-10">
        {/* Soft, Effortless Hero Intro */}
        <div className="max-w-2xl mb-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#09090b] dark:text-white">
            Try XFill in 5 seconds.
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Click any sample card below to copy it, then press{' '}
            <kbd className="px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-white dark:bg-white/10 border border-black/15 dark:border-white/20 text-[#09090b] dark:text-white shadow-sm">
              Alt + Shift + F
            </kbd>{' '}
            (or{' '}
            <kbd className="px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-white dark:bg-white/10 border border-black/15 dark:border-white/20 text-[#09090b] dark:text-white shadow-sm">
              Alt + X
            </kbd>
            ) to watch the form fill itself.
          </p>
        </div>

        {/* Clean 2-Column Interactive Studio */}
        <div className="grid lg:grid-cols-12 gap-7 items-start">
          {/* LEFT STAGE: Tap-to-Copy Sample Cards + Custom Paste */}
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. Tap a sample to copy
            </div>

            {SAMPLES.map((s, idx) => {
              const isCopied = copiedIdx === idx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => copyText(s.text, idx)}
                  className={`w-full text-left rounded-2xl p-4 border transition-all duration-200 ${
                    isCopied
                      ? 'bg-[#09090b] dark:bg-white text-white dark:text-[#09090b] border-[#09090b] dark:border-white shadow-lg scale-[1.01]'
                      : 'bg-white dark:bg-[#11131a] border-black/10 dark:border-white/12 hover:border-black/30 dark:hover:border-white/30 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="text-sm font-bold">{s.title}</span>
                      <span
                        className={`block text-[11px] ${
                          isCopied ? 'text-white/75 dark:text-black/70' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {s.subtitle}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        isCopied
                          ? 'bg-white/20 dark:bg-black/15 text-white dark:text-[#09090b]'
                          : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Copy
                        </>
                      )}
                    </span>
                  </div>
                  <pre
                    className={`text-[11.5px] font-mono whitespace-pre-wrap leading-relaxed rounded-xl p-3 ${
                      isCopied
                        ? 'bg-white/10 dark:bg-black/10 text-white dark:text-[#09090b]'
                        : 'bg-slate-50 dark:bg-[#090a0f] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {s.text}
                  </pre>
                </button>
              );
            })}

            {/* Custom Order Box */}
            <div className="rounded-2xl p-4 bg-white dark:bg-[#11131a] border border-black/10 dark:border-white/12 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[#09090b] dark:text-white">Or paste your own order</span>
                <button
                  type="button"
                  disabled={!customOrder.trim()}
                  onClick={() => copyText(customOrder, 'custom')}
                  className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#09090b] dark:bg-white text-white dark:text-[#09090b] disabled:opacity-30 transition"
                >
                  {copiedCustom ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <textarea
                data-xfill-ignore="true"
                rows={2}
                value={customOrder}
                onChange={(e) => setCustomOrder(e.target.value)}
                placeholder="Type or paste any customer message here..."
                className="w-full rounded-xl p-3 text-xs bg-slate-50 dark:bg-[#090a0f] border border-black/10 dark:border-white/15 text-[#09090b] dark:text-white placeholder:text-slate-400 outline-none resize-none"
              />
            </div>
          </div>

          {/* RIGHT STAGE: Smooth, Spacious Target Shipping Form */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                2. Sample Shipping Form
              </div>
              {filledCount > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  <Check className="w-3.5 h-3.5" /> {filledCount} fields filled in 15ms
                </span>
              )}
            </div>

            <div
              key={formKey}
              ref={formRef}
              className={`rounded-2xl p-6 sm:p-7 bg-white dark:bg-[#11131a] border transition-all duration-300 shadow-sm ${
                filledCount > 0
                  ? 'border-emerald-500/50 ring-2 ring-emerald-500/20'
                  : 'border-black/10 dark:border-white/12'
              }`}
            >
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-black/10 dark:border-white/10">
                <div>
                  <h2 className="text-base font-bold text-[#09090b] dark:text-white">Customer Delivery Details</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Press <strong className="text-[#09090b] dark:text-white">Alt+Shift+F</strong> or click <strong className="text-[#09090b] dark:text-white">Auto-Fill</strong> in XFill
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFormKey((k) => k + 1);
                    setFilledCount(0);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Full Name</label>
                  <input
                    name="customerName"
                    placeholder="Customer name"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#090a0f] border border-black/10 dark:border-white/15 text-[#09090b] dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Mobile Number</label>
                  <input
                    type="tel"
                    maxLength={10}
                    name="phone"
                    placeholder="10-digit mobile"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#090a0f] border border-black/10 dark:border-white/15 text-[#09090b] dark:text-white outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Street Address</label>
                  <input
                    name="address1"
                    placeholder="House / Flat / Street"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#090a0f] border border-black/10 dark:border-white/15 text-[#09090b] dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Landmark</label>
                  <input
                    name="landmark"
                    placeholder="Optional landmark"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#090a0f] border border-black/10 dark:border-white/15 text-[#09090b] dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">PIN / ZIP Code</label>
                  <input
                    name="pincode"
                    maxLength={6}
                    placeholder="6-digit PIN"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#090a0f] border border-black/10 dark:border-white/15 text-[#09090b] dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">City / District</label>
                  <input
                    name="city"
                    placeholder="Auto-filled from PIN"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#090a0f] border border-black/10 dark:border-white/15 text-[#09090b] dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">State</label>
                  <select
                    name="state"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#090a0f] border border-black/10 dark:border-white/15 text-[#09090b] dark:text-white outline-none"
                  >
                    <option value="">Select State...</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Telangana">Telangana</option>
                    <option value="Andhra Pradesh">Andhra Pradesh</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Punjab">Punjab</option>
                    <option value="Haryana">Haryana</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Product / Item</label>
                  <input
                    name="productName"
                    placeholder="Item name"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#090a0f] border border-black/10 dark:border-white/15 text-[#09090b] dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Amount</label>
                  <input
                    name="price"
                    placeholder="0.00"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#090a0f] border border-black/10 dark:border-white/15 text-[#09090b] dark:text-white outline-none"
                  />
                </div>

                {/* 1-Shot Site Memory Box */}
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Custom Courier Box <span className="font-normal text-slate-400">(Type &ldquo;BlueDart&rdquo; once to test Site Memory)</span>
                  </label>
                  <input
                    name="customCourierService"
                    placeholder="Leave blank on 1st fill -> type BlueDart once -> Reset & fill again"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-slate-50 dark:bg-[#090a0f] border border-dashed border-black/25 dark:border-white/25 text-[#09090b] dark:text-white outline-none"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center gap-6 pt-1">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Payment:</span>
                  <label className="inline-flex items-center gap-2 font-semibold">
                    <input type="radio" name="paymentMode" value="COD" /> COD
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold">
                    <input type="radio" name="paymentMode" value="Prepaid" /> Prepaid
                  </label>
                </div>
              </div>
            </div>

            {/* Clean Upgrade Banner */}
            <div className="rounded-2xl p-5 bg-[#09090b] dark:bg-white text-white dark:text-[#09090b] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
              <div>
                <div className="text-sm font-bold">Ready to use XFill on your real shipping portals?</div>
                <div className="text-xs opacity-80 mt-0.5">
                  Start with 3 days of unlimited Pro fills completely free.
                </div>
              </div>
              <Link
                href="/#pricing"
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-white dark:bg-[#09090b] text-[#09090b] dark:text-white text-xs font-bold hover:opacity-90 transition"
              >
                <span>Start 3-Day Free Trial</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Quiet Minimal Feedback Bar */}
            <form data-xfill-ignore="true" onSubmit={handleFeedback} className="flex gap-2">
              <input
                type="text"
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
                placeholder={issueSent ? 'Thanks! Sent to our team.' : 'Spotted a tricky address format? Tell us here...'}
                className="flex-1 rounded-xl px-4 py-2.5 text-xs bg-white dark:bg-[#11131a] border border-black/10 dark:border-white/12 text-[#09090b] dark:text-white outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#11131a] border border-black/10 dark:border-white/12 text-xs font-bold hover:border-black/30 dark:hover:border-white/30 inline-flex items-center gap-1.5 transition"
              >
                <Send className="w-3.5 h-3.5" /> Send
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
