'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import ThemeToggle from '../../components/ThemeToggle';
import { ArrowLeft, ArrowUpRight, Check, Copy, RotateCcw, Sparkles, Send } from 'lucide-react';

const SAMPLES = [
  {
    id: '01',
    title: 'WhatsApp Message',
    subtitle: 'Auto-resolves PIN to City & State',
    text: `Hey bro pls send fast 🙏\nRiya Sharma\n+91 98401 23456\n42 Green Park Main, Near Metro Gate 2, 641402\n2x Cotton Kurta Set, COD 1499`,
  },
  {
    id: '02',
    title: 'Excel / Sheet Row',
    subtitle: 'Tab-separated columns',
    text: `Arjun Mehta\t9123456789\t18 MG Road, Indiranagar\t\tBengaluru\tKarnataka\t560038\tSKU-402`,
  },
  {
    id: '03',
    title: '2-Order Batch',
    subtitle: 'Press Alt+X twice to fill both',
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

  const copyToClipboard = async (text: string, idx: number | 'custom') => {
    if (!text.trim()) return;
    window.dispatchEvent(new CustomEvent('xfill-copied', { detail: text }));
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
      setTimeout(() => setCopiedCustom(false), 1800);
    } else {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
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
    <div className="min-h-screen bg-[#0b0d10] text-white">
      <header className="sticky top-0 z-40 px-6 sm:px-10 bg-[#0b0d10]/90 backdrop-blur-md border-b border-white/20">
        <div className="max-w-6xl mx-auto h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#cbd5e1] hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to XFill</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#12151b] border border-white/20 text-[#cbd5e1]">
              <Sparkles className="w-3.5 h-3.5 text-white" /> Interactive Studio · Free Practice
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 sm:px-10 py-10">
        <div className="max-w-2xl mb-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Try XFill in 5 seconds.
          </h1>
          <p className="mt-2 text-sm text-[#cbd5e1] leading-relaxed">
            Click any sample card below to copy it, then press{' '}
            <code className="px-2 py-0.5 rounded bg-[#12151b] border border-white/25 text-xs font-mono font-bold text-white">
              Alt + X
            </code>{' '}
            or{' '}
            <code className="px-2 py-0.5 rounded bg-[#12151b] border border-white/25 text-xs font-mono font-bold text-white">
              Alt + Shift + F
            </code>{' '}
            to watch the form fill itself.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[#cbd5e1]">
              1. Tap any card to copy
            </div>

            {SAMPLES.map((s, idx) => {
              const isCopied = copiedIdx === idx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => copyToClipboard(s.text, idx)}
                  className={`w-full text-left rounded-2xl p-4 border transition-all duration-150 ${
                    isCopied
                      ? 'bg-[#161a22] border-white ring-1 ring-white'
                      : 'bg-[#12151b] border-white/20 hover:border-white/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <div>
                      <span className="text-sm font-bold text-white">{s.title}</span>
                      <span className="block text-[11px] text-[#cbd5e1]">{s.subtitle}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold ${
                        isCopied
                          ? 'bg-white text-[#09090b]'
                          : 'bg-[#0b0d10] border border-white/20 text-white'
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
                  <pre className="text-[11.5px] font-mono whitespace-pre-wrap leading-relaxed rounded-xl p-3 bg-[#0b0d10] border border-white/15 text-[#E5E5E5]">
                    {s.text}
                  </pre>
                </button>
              );
            })}

            <div className="rounded-2xl p-4 bg-[#12151b] border border-white/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white">Or paste your own order</span>
                <button
                  type="button"
                  disabled={!customOrder.trim()}
                  onClick={() => copyToClipboard(customOrder, 'custom')}
                  className="px-3 py-1 rounded-full text-[11px] font-bold bg-white text-[#09090b] disabled:opacity-30 transition"
                >
                  {copiedCustom ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <textarea
                data-xfill-ignore="true"
                rows={3}
                value={customOrder}
                onChange={(e) => {
                  const val = e.target.value;
                  setCustomOrder(val);
                  if (val.trim().length > 5) {
                    copyToClipboard(val, 'custom');
                  }
                }}
                placeholder="Paste any customer order here — it copies automatically..."
                className="w-full rounded-xl p-3 text-xs bg-[#0b0d10] border border-white/20 text-white outline-none resize-none"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-[#cbd5e1]">
                2. Sample Shipping Form
              </div>
              {filledCount > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white text-[#09090b]">
                  <Check className="w-3.5 h-3.5" /> {filledCount} fields filled in 15ms
                </span>
              )}
            </div>

            <div
              key={formKey}
              ref={formRef}
              className={`rounded-2xl p-6 sm:p-7 bg-[#12151b] border transition-all duration-200 ${
                filledCount > 0 ? 'border-white ring-1 ring-white/40' : 'border-white/20'
              }`}
            >
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/15">
                <div>
                  <h2 className="text-base font-bold text-white">Customer Delivery Details</h2>
                  <p className="text-xs text-[#cbd5e1]">
                    Press <strong className="text-white">Alt + X</strong> (or <strong className="text-white">Alt + Shift + F</strong>) after copying
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFormKey((k) => k + 1);
                    setFilledCount(0);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#0b0d10] hover:bg-white text-white hover:text-[#09090b] border border-white/25 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#cbd5e1] mb-1.5">Full Name</label>
                  <input
                    name="customerName"
                    placeholder="Customer name"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#cbd5e1] mb-1.5">Mobile Number</label>
                  <input
                    type="tel"
                    maxLength={10}
                    name="phone"
                    placeholder="10-digit mobile"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#cbd5e1] mb-1.5">Street Address</label>
                  <input
                    name="address1"
                    placeholder="House / Flat / Street"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#cbd5e1] mb-1.5">Landmark</label>
                  <input
                    name="landmark"
                    placeholder="Optional landmark"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#cbd5e1] mb-1.5">PIN / ZIP Code</label>
                  <input
                    name="pincode"
                    maxLength={6}
                    placeholder="6-digit PIN"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#cbd5e1] mb-1.5">City / District</label>
                  <input
                    name="city"
                    placeholder="Auto-filled from PIN"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#cbd5e1] mb-1.5">State</label>
                  <select
                    name="state"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white outline-none"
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
                  <label className="block font-semibold text-[#cbd5e1] mb-1.5">Product / Item</label>
                  <input
                    name="productName"
                    placeholder="Item name"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#cbd5e1] mb-1.5">Amount</label>
                  <input
                    name="price"
                    placeholder="0.00"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-[#cbd5e1] mb-1.5">
                    Custom Courier Box <span className="font-normal opacity-75">(Type &ldquo;BlueDart&rdquo; once to test Site Memory)</span>
                  </label>
                  <input
                    name="customCourierService"
                    placeholder="Fill once -> type BlueDart -> click Reset & fill again"
                    className="w-full rounded-xl px-3.5 py-2.5 bg-[#0b0d10] border border-dashed border-white/35 text-white outline-none"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center gap-6 pt-1 text-white">
                  <span className="font-semibold text-[#cbd5e1]">Payment:</span>
                  <label className="inline-flex items-center gap-2 font-semibold">
                    <input type="radio" name="paymentMode" value="COD" /> COD
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold">
                    <input type="radio" name="paymentMode" value="Prepaid" /> Prepaid
                  </label>
                </div>
              </div>
            </div>

            <div className="rounded-2xl p-5 bg-[#12151b] border border-white/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-white">Ready to use XFill on your real shipping portals?</div>
                <div className="text-xs text-[#cbd5e1] mt-0.5">
                  Start with 3 days of unlimited Pro fills completely free.
                </div>
              </div>
              <Link
                href="/#pricing"
                className="shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-white hover:bg-[#cbd5e1] text-[#09090b] text-xs font-bold transition"
              >
                <span>Start 3-Day Free Trial</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <form data-xfill-ignore="true" onSubmit={handleFeedback} className="flex gap-2">
              <input
                type="text"
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
                placeholder={issueSent ? 'Thanks! Sent to our team.' : 'Spotted a tricky address format? Tell us here...'}
                className="flex-1 rounded-xl px-4 py-2.5 text-xs bg-[#12151b] border border-white/20 text-white outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#12151b] border border-white/20 text-xs font-bold text-white hover:border-white inline-flex items-center gap-1.5 transition"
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
