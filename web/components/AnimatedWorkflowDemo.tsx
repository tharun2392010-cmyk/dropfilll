'use client';

import React, { useState, useEffect } from 'react';
import { Check, Copy, RotateCcw, Play, MousePointer2, Lock, Plus, FileSpreadsheet, ShoppingBag, MessageCircle, Zap } from 'lucide-react';

const SCENARIOS = [
  {
    id: 'shipstation',
    label: 'WhatsApp Web → ShipStation',
    sourceTitle: 'WhatsApp',
    sourceUrl: 'whatsapp.com',
    targetTitle: 'ShipStation — Orders',
    targetUrl: 'shipstation.com',
    portalAccent: '#16a34a',
    portalBadge: 'ShipStation',
    latency: '14.2 ms',
    senderName: 'Sarah Jenkins',
    senderSub: 'online · +1 (415) 890-1234',
    rawLines: [
      'Hi! Please ship my order today 🙏',
      'Sarah Jenkins',
      '+1 (415) 890-1234',
      '742 Market Street Apt 4B, San Francisco 94107',
      'Prepaid $89.50',
    ],
    fields: [
      { label: 'Name', value: 'Sarah Jenkins' },
      { label: 'Phone', value: '4158901234' },
      { label: 'Address 1', value: '742 Market Street' },
      { label: 'Address 2', value: 'Apt 4B' },
      { label: 'City', value: 'San Francisco' },
      { label: 'State', value: 'CA' },
      { label: 'Postal Code', value: '94107' },
      { label: 'Billing', value: 'Prepaid ($89.50)' },
    ],
  },
  {
    id: 'pirateship',
    label: 'Shopify Admin → Pirate Ship',
    sourceTitle: 'Shopify · Order #4092',
    sourceUrl: 'shopify.com',
    targetTitle: 'Pirate Ship — Create Label',
    targetUrl: 'pirateship.com',
    portalAccent: '#0284c7',
    portalBadge: 'Pirate Ship',
    latency: '12.8 ms',
    senderName: 'Order #4092 · Paid',
    senderSub: 'USPS Priority Mail · $114.00',
    rawLines: [
      'Shipping Address:',
      'Marcus Vance',
      '212-555-0198',
      '350 Fifth Avenue Suite 2100',
      'New York, NY 10118',
    ],
    fields: [
      { label: 'Name', value: 'Marcus Vance' },
      { label: 'Phone', value: '2125550198' },
      { label: 'Address 1', value: '350 Fifth Avenue' },
      { label: 'Address 2', value: 'Suite 2100' },
      { label: 'City', value: 'New York' },
      { label: 'State', value: 'NY' },
      { label: 'Postal Code', value: '10118' },
      { label: 'Billing', value: 'Prepaid ($114.00)' },
    ],
  },
  {
    id: 'dhl',
    label: 'Google Sheets → DHL Express',
    sourceTitle: 'Dispatch_Batch_Dec.xlsx - Google Sheets',
    sourceUrl: 'google.com',
    targetTitle: 'MyDHL+ — Create Shipment',
    targetUrl: 'mydhl.express.dhl/shipment/receiver',
    portalAccent: '#d97706',
    portalBadge: 'MyDHL+',
    latency: '11.9 ms',
    senderName: 'Row 14 · Batch Dispatch',
    senderSub: '6 columns selected (A14:F14)',
    rawLines: [
      'Riya Sharma  |  +91 98401 23456',
      '42 Green Park Main, Near Metro Gate',
      'Coimbatore, Tamil Nadu  |  641402',
      'COD  |  ₹1,499',
    ],
    fields: [
      { label: 'Name', value: 'Riya Sharma' },
      { label: 'Phone', value: '9840123456' },
      { label: 'Address 1', value: '42 Green Park Main' },
      { label: 'Landmark', value: 'Near Metro Gate' },
      { label: 'City', value: 'Coimbatore' },
      { label: 'State', value: 'TN' },
      { label: 'Postal Code', value: '641402' },
      { label: 'Billing', value: 'COD (₹1,499)' },
    ],
  },
];

// 15-second repeating loop focused on the XFill Chrome Extension UI:
// 0 (0.0s): Incoming order visible
// 1 (1.8s): Copy clicked on WhatsApp / Shopify / Sheets
// 2 (4.0s): XFill Chrome Extension popup opens & clicks "AUTO-FILL" button
// 3 (5.0s): All 8 portal fields snap populated in 14ms (holds 6.8s)
// 4 (11.8s): Extension "UNDO" button clicked -> restores form cleanly
export default function AnimatedWorkflowDemo() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [playRun, setPlayRun] = useState(0);
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [progress, setProgress] = useState(0);
  const [finished, setFinished] = useState(false);

  const active = SCENARIOS[scenarioIdx];

  useEffect(() => {
    const CYCLE_MS = 15000;
    const start = Date.now();
    const timers: ReturnType<typeof setTimeout>[] = [];

    setStep(0);
    setProgress(0);
    setFinished(false);

    timers.push(setTimeout(() => setStep(1), 1800));   // 1.8s: Copy source order
    timers.push(setTimeout(() => setStep(2), 4200));   // 4.2s: Click XFill Auto-Fill
    timers.push(setTimeout(() => setStep(3), 5200));   // 5.2s: All 8 fields filled in 14ms
    timers.push(setTimeout(() => setStep(4), 12200));  // 12.2s: Click Undo to restore
    timers.push(
      setTimeout(() => {
        setFinished(true);
        setProgress(100);
      }, CYCLE_MS)
    );

    const ticker = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / CYCLE_MS) * 100);
      setProgress(pct);
      if (pct >= 100) clearInterval(ticker);
    }, 60);

    return () => {
      timers.forEach(clearTimeout);
      clearInterval(ticker);
    };
  }, [scenarioIdx, playRun]);

  const isFilled = step === 3;
  const isUndone = step === 4;

  return (
    <div className="space-y-5">
      {/* Top Scenario Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {SCENARIOS.map((sc, i) => {
            const selected = i === scenarioIdx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => { setScenarioIdx(i); setPlayRun((r) => r + 1); }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition border ${
                  selected
                    ? 'bg-white text-[#09090b] border-white shadow-sm'
                    : 'bg-[#0f1219] text-[#94a3b8] border-white/15 hover:text-white hover:border-white/30'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setPlayRun((r) => r + 1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0f1219] border border-white/15 text-xs font-semibold text-white hover:border-white/40 transition"
        >
          {finished ? <Play className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
          <span>{finished ? 'Play Again (15s)' : 'Restart'}</span>
        </button>
      </div>

      {/* Dual-Window Desktop Simulation */}
      <div className="relative rounded-2xl overflow-hidden bg-[#161922] border border-white/15 p-3 sm:p-5 shadow-[0_28px_80px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.1)]">
        {/* 15s Loop Progress Bar */}
        <div className="absolute top-0 inset-x-0 h-[3px] bg-white/10 z-30">
          <div className="h-full bg-white transition-all duration-75 ease-linear" style={{ width: `${progress}%` }} />
        </div>

        {finished && (
          <div className="absolute inset-0 z-30 bg-[#07080b]/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <div className="rounded-2xl bg-[#0f1219] border border-white/20 p-6 max-w-sm shadow-2xl">
              <div className="text-xs font-mono-tech uppercase tracking-widest text-emerald-400 mb-1.5">
                Demo Complete · 15s
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                Copy → Auto-Fill → Done in 15ms.
              </h3>
              <p className="text-xs text-[#cbd5e1] mt-1.5 mb-5">
                Watch the workflow again or switch portals above to see Shopify &amp; Google Sheets.
              </p>
              <button
                type="button"
                onClick={() => setPlayRun((r) => r + 1)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-200 text-[#09090b] font-display font-bold text-xs uppercase tracking-wider shadow-lg transition"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        )}

        {/* Side-by-Side Chrome Windows */}
        <div className="grid lg:grid-cols-12 gap-4 items-stretch">
          {/* LEFT WINDOW: WhatsApp / Shopify / Google Sheets */}
          <div className="lg:col-span-5 rounded-xl overflow-hidden bg-white text-[#0f172a] border border-black/15 shadow-lg flex flex-col">
            <div className="bg-[#dee1e6] px-3 pt-2 flex items-center gap-2">
              <div className="flex items-center gap-1.5 pb-2 pr-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
              </div>
              <div className="bg-white rounded-t-lg px-3 py-1.5 text-[11px] font-semibold text-[#1e293b] flex items-center gap-1.5 shadow-sm max-w-[210px] truncate">
                {active.id === 'shipstation' && <MessageCircle className="w-3.5 h-3.5 text-[#008069] shrink-0" />}
                {active.id === 'pirateship' && <ShoppingBag className="w-3.5 h-3.5 text-[#16a34a] shrink-0" />}
                {active.id === 'dhl' && <FileSpreadsheet className="w-3.5 h-3.5 text-[#15803d] shrink-0" />}
                <span className="truncate">{active.sourceTitle}</span>
              </div>
              <Plus className="w-3.5 h-3.5 text-[#475569] mb-1" />
            </div>

            <div className="bg-white px-3 py-1.5 border-b border-slate-200 flex items-center gap-2 text-[11px] text-slate-600">
              <div className="flex-1 bg-slate-100 rounded-full px-3 py-1 flex items-center gap-1.5 font-mono-tech text-[10px] text-slate-700 truncate">
                <Lock className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                <span className="truncate">https://{active.sourceUrl}</span>
              </div>
            </div>

            {active.id === 'shipstation' && (
              <div className="bg-[#008069] text-white px-4 py-2.5 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">SJ</div>
                <div>
                  <div className="text-xs font-bold leading-tight">{active.senderName}</div>
                  <div className="text-[10px] text-emerald-100">{active.senderSub}</div>
                </div>
              </div>
            )}
            {active.id === 'pirateship' && (
              <div className="bg-[#1a1a1a] text-white px-4 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#95bf47] text-black font-bold text-[10px]">Shopify</span>
                  <span className="text-xs font-bold">{active.senderName}</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-semibold">Paid</span>
              </div>
            )}
            {active.id === 'dhl' && (
              <div className="bg-[#f8fafc] border-b border-slate-200 px-4 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#16a34a] text-white font-bold text-[10px]">SHEETS</span>
                  <span className="text-xs font-bold text-slate-800">{active.senderName}</span>
                </div>
                <span className="text-[10px] font-mono-tech text-slate-500">A14:F14</span>
              </div>
            )}

            <div
              className="flex-1 p-4 flex flex-col justify-between"
              style={{ backgroundColor: active.id === 'shipstation' ? '#efeae2' : '#f8fafc' }}
            >
              <div
                className={`relative rounded-xl p-3.5 bg-white shadow-sm border border-slate-200 transition-all duration-300 ${
                  step >= 1 && step <= 3 ? 'ring-2 ring-sky-500' : ''
                }`}
              >
                <div className="space-y-1 text-xs leading-relaxed text-slate-800">
                  {active.rawLines.map((line, i) => (
                    <div
                      key={i}
                      className={`px-1.5 py-0.5 rounded transition-colors duration-200 ${
                        step >= 1 && step <= 3 ? 'bg-sky-200/80 text-slate-950 font-medium' : ''
                      }`}
                    >
                      {line}
                    </div>
                  ))}
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Step 1 · Copy order</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold transition ${
                      step >= 1 ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {step >= 1 ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                    <span>{step >= 1 ? 'Copied' : 'Copy'}</span>
                  </span>
                </div>

                {step === 1 && (
                  <MousePointer2 className="w-5 h-5 text-slate-900 fill-white drop-shadow-md absolute bottom-2 right-12 animate-bounce" />
                )}
              </div>

              <div className="mt-3 bg-white rounded-lg px-3.5 py-2 border border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
                <span>1. Copy customer message or sheet row</span>
                <span className="font-mono-tech text-[10px] font-bold text-slate-700">✓ Ready</span>
              </div>
            </div>
          </div>

          {/* RIGHT WINDOW: ShipStation / Pirate Ship / MyDHL+ WITH XFILL CHROME EXTENSION POPUP */}
          <div className="lg:col-span-7 relative rounded-xl overflow-hidden bg-white text-[#0f172a] border border-black/15 shadow-lg flex flex-col">
            {/* Chrome Tab & Toolbar with XFill Extension Pinned */}
            <div className="bg-[#dee1e6] px-3 pt-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 pb-2 pr-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                </div>
                <div className="bg-white rounded-t-lg px-3 py-1.5 text-[11px] font-semibold text-[#1e293b] shadow-sm">
                  {active.targetTitle}
                </div>
              </div>
              <div className="pb-1.5 flex items-center gap-1.5">
                <span
                  className={`px-2.5 py-0.5 rounded bg-[#09090b] text-white font-mono-tech text-[10px] font-bold flex items-center gap-1.5 shadow transition-transform ${
                    step >= 2 ? 'ring-2 ring-emerald-400' : ''
                  }`}
                >
                  <img src="/boxlogo.svg" alt="XFill" className="w-3 h-3" />
                  <span>XFill Extension</span>
                </span>
              </div>
            </div>

            <div className="bg-white px-3 py-1.5 border-b border-slate-200 flex items-center gap-2 text-[11px]">
              <div className="flex-1 bg-slate-100 rounded-full px-3 py-1 flex items-center gap-1.5 font-mono-tech text-[10px] text-slate-700 truncate">
                <Lock className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
                <span className="truncate">https://{active.targetUrl}</span>
              </div>
            </div>

            {/* Authentic XFill Chrome Extension Popup Overlay (Top-Right of Portal) */}
            <div
              className={`sm:absolute sm:top-16 sm:right-4 z-20 mx-4 mt-3 sm:m-0 sm:w-64 rounded-xl bg-[#0b0d10] text-white border border-white/20 p-3.5 shadow-2xl transition-all duration-300 ${
                step >= 1 ? 'opacity-100 translate-y-0' : 'opacity-90'
              }`}
            >
              <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-white/10">
                <div className="flex items-center gap-1.5 font-display font-bold text-xs">
                  <img src="/boxlogo.svg" alt="XFill" className="w-3.5 h-3.5 rounded-sm" />
                  <span>XFill</span>
                  <span className="text-[9px] font-mono-tech px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    PRO
                  </span>
                </div>
                <span className="font-mono-tech text-[10px] text-[#94a3b8]">
                  {isFilled ? active.latency : '1 Order Ready'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  className={`col-span-2 py-2 px-2.5 rounded-lg font-display font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
                    step === 2 || isFilled
                      ? 'bg-emerald-400 text-[#09090b] scale-[1.02]'
                      : 'bg-white text-[#09090b]'
                  }`}
                >
                  <Zap className="w-3 h-3" />
                  <span>{isFilled ? 'Filled ✓' : 'Auto-Fill'}</span>
                </button>
                <button
                  type="button"
                  className={`py-2 px-2 rounded-lg font-display font-bold text-[10px] uppercase border transition ${
                    isUndone
                      ? 'bg-amber-400 text-[#09090b] border-amber-400'
                      : 'bg-white/10 text-white border-white/15'
                  }`}
                >
                  Undo
                </button>
              </div>

              {step === 2 && (
                <MousePointer2 className="w-5 h-5 text-white fill-black drop-shadow-md absolute bottom-2 left-16 animate-bounce" />
              )}
              {step === 4 && (
                <MousePointer2 className="w-5 h-5 text-white fill-black drop-shadow-md absolute bottom-2 right-5 animate-bounce" />
              )}
            </div>

            {/* Portal Sub-Header */}
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded text-white font-bold text-[10px] uppercase tracking-wider"
                  style={{ backgroundColor: active.portalAccent }}
                >
                  {active.portalBadge}
                </span>
                <span className="text-xs font-bold text-slate-800">Recipient / Ship-To Address</span>
              </div>
              <span className="font-mono-tech text-[10px] font-semibold text-slate-500">
                {isFilled ? `Filled in ${active.latency}` : isUndone ? 'Restored' : 'Waiting'}
              </span>
            </div>

            {/* Shipping Portal Form Grid */}
            <div className="p-4 sm:p-5 bg-white grid sm:grid-cols-2 gap-3 flex-1">
              {active.fields.map((f, idx) => (
                <div key={f.label}>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    {f.label}
                  </label>
                  <div
                    style={{ transitionDelay: isFilled ? `${idx * 30}ms` : '0ms' }}
                    className={`h-8 px-3 rounded-lg border text-xs flex items-center transition-all duration-200 ${
                      isFilled
                        ? 'bg-emerald-50/70 border-emerald-500 text-slate-950 font-semibold shadow-[0_0_0_2px_rgba(16,185,129,0.12)]'
                        : 'bg-slate-50 border-slate-300 text-slate-400'
                    }`}
                  >
                    {isFilled ? f.value : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
