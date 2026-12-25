'use client';

import React, { useState, useEffect } from 'react';
import { Check, Copy, RotateCcw, Play, Lock, Search, Phone, Video, MoreVertical, Paperclip, Smile, Mic, Truck, FileSpreadsheet, ShoppingBag, MessageCircle, Puzzle, Pin } from 'lucide-react';

const SCENARIOS = [
  {
    id: 'shipstation',
    label: 'WhatsApp Web → ShipStation',
    tab1Title: 'WhatsApp',
    tab1Url: 'whatsapp.com',
    tab2Title: 'Orders — ShipStation',
    tab2Url: 'shipstation.com',
    latency: '14.2 ms',
    customer: 'Sarah Jenkins',
    phoneDisplay: '+1 (415) 890-1234',
    rawLines: [
      'Hi! Can you ship my order today? 🙏',
      'Sarah Jenkins',
      '+1 (415) 890-1234',
      '742 Market Street Apt 4B, San Francisco 94107',
      'Prepaid $89.50',
    ],
    fields: [
      { label: 'Full Name', value: 'Sarah Jenkins' },
      { label: 'Phone', value: '4158901234' },
      { label: 'Address Line 1', value: '742 Market Street' },
      { label: 'Address Line 2', value: 'Apt 4B' },
      { label: 'City', value: 'San Francisco' },
      { label: 'State', value: 'CA' },
      { label: 'Postal Code', value: '94107' },
      { label: 'Billing Type', value: 'Prepaid ($89.50)' },
    ],
  },
  {
    id: 'pirateship',
    label: 'Shopify Admin → Pirate Ship',
    tab1Title: 'Orders · #4092 · Shopify',
    tab1Url: 'shopify.com',
    tab2Title: 'Pirate Ship — Create Label',
    tab2Url: 'pirateship.com',
    latency: '12.8 ms',
    customer: 'Marcus Vance',
    phoneDisplay: '+1 (212) 555-0198',
    rawLines: [
      'Marcus Vance',
      '350 Fifth Avenue Suite 2100',
      'New York, NY 10118',
      'United States',
      '+1 212-555-0198',
    ],
    fields: [
      { label: 'Name', value: 'Marcus Vance' },
      { label: 'Phone', value: '2125550198' },
      { label: 'Address', value: '350 Fifth Avenue' },
      { label: 'Apt / Suite', value: 'Suite 2100' },
      { label: 'City', value: 'New York' },
      { label: 'State', value: 'NY' },
      { label: 'Zipcode', value: '10118' },
      { label: 'Billing Type', value: 'Prepaid ($114.00)' },
    ],
  },
  {
    id: 'dhl',
    label: 'Google Sheets → MyDHL+',
    tab1Title: 'Daily_Orders_Dec.xlsx - Google Sheets',
    tab1Url: 'google.com',
    tab2Title: 'MyDHL+ | Create a Shipment',
    tab2Url: 'mydhl.express.dhl/in/en/ship',
    latency: '11.9 ms',
    customer: 'Riya Sharma',
    phoneDisplay: '+91 98401 23456',
    rawLines: [
      'Riya Sharma',
      '9840123456',
      '42 Green Park Main, Near Metro Gate',
      'Coimbatore, Tamil Nadu 641402',
      'COD ₹1,499',
    ],
    fields: [
      { label: 'Contact Name', value: 'Riya Sharma' },
      { label: 'Phone', value: '9840123456' },
      { label: 'Address Line 1', value: '42 Green Park Main' },
      { label: 'Landmark', value: 'Near Metro Gate' },
      { label: 'City', value: 'Coimbatore' },
      { label: 'State', value: 'Tamil Nadu' },
      { label: 'Postcode', value: '641402' },
      { label: 'Payment Mode', value: 'COD · ₹1,499' },
    ],
  },
];

// Realistic Gliding Cursor Coordinates (percentage x, y inside the browser frame)
// 0 (0.0s): Cursor rests on source order
// 1 (1.6s): Cursor glides over order text -> highlights & copies (Ctrl+C)
// 2 (3.6s): Cursor glides up to Tab 2 (ShipStation / Pirate Ship / MyDHL+) & clicks tab
// 3 (4.8s): Cursor glides to XFill toolbar icon -> opens real Chrome Extension dropdown -> clicks AUTO-FILL
// 4 (5.8s): All 8 real <input> boxes populate cleanly (holds 6.5s)
// 5 (12.3s): Cursor glides to UNDO button in extension dropdown -> restores form
export default function AnimatedWorkflowDemo() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [playRun, setPlayRun] = useState(0);
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [progress, setProgress] = useState(0);
  const [finished, setFinished] = useState(false);

  const active = SCENARIOS[scenarioIdx];
  const onPortalTab = step >= 3;
  const popupOpen = step >= 3;
  const isFilled = step === 4;
  const isUndone = step === 5;

  const cursorPos = (() => {
    if (step === 0) return { x: 46, y: 54 };
    if (step === 1) return { x: 48, y: 48 };
    if (step === 2) return { x: 26, y: 4.5 };  // Clicking Tab 2
    if (step === 3) return { x: 84, y: 45 };   // Clicking AUTO-FILL inside Chrome Extension dropdown
    if (step === 4) return { x: 78, y: 56 };   // Resting neatly below button while user reads form
    return { x: 92, y: 45 };                   // Clicking UNDO inside Chrome Extension dropdown
  })();

  useEffect(() => {
    const CYCLE_MS = 15000;
    const start = Date.now();
    const timers: ReturnType<typeof setTimeout>[] = [];

    setStep(0);
    setProgress(0);
    setFinished(false);

    timers.push(setTimeout(() => setStep(1), 1600));   // Select & Ctrl+C
    timers.push(setTimeout(() => setStep(2), 3500));   // Glide to Tab 2
    timers.push(setTimeout(() => setStep(3), 4500));   // Switch tab & click XFill Auto-Fill
    timers.push(setTimeout(() => setStep(4), 5600));   // Form filled (holds 6.7s)
    timers.push(setTimeout(() => setStep(5), 12300));  // Click Undo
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

  return (
    <div className="space-y-4">
      {/* Top Scenario Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {SCENARIOS.map((sc, i) => {
            const selected = i === scenarioIdx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setScenarioIdx(i);
                  setPlayRun((r) => r + 1);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition border ${
                  selected
                    ? 'bg-[#09090b] dark:bg-white text-white dark:text-[#09090b] border-[#09090b] dark:border-white shadow-sm'
                    : 'bg-white dark:bg-[#0f1219] text-slate-600 dark:text-[#94a3b8] border-slate-200 dark:border-white/15 hover:text-[#09090b] dark:hover:text-white'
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
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0f1219] border border-slate-200 dark:border-white/15 text-xs font-semibold text-[#09090b] dark:text-white hover:border-slate-400 dark:hover:border-white/40 transition"
        >
          {finished ? <Play className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
          <span>{finished ? 'Play Again (15s)' : 'Restart'}</span>
        </button>
      </div>

      {/* Photorealistic Chrome Desktop Viewport */}
      <div className="relative rounded-2xl overflow-hidden bg-white text-[#0f172a] border border-slate-300 dark:border-white/20 shadow-[0_28px_80px_rgba(0,0,0,0.45)] select-none">
        {/* Smooth Gliding OS Mouse Pointer */}
        {!finished && (
          <div
            style={{
              left: `${cursorPos.x}%`,
              top: `${cursorPos.y}%`,
              transition: 'left 0.85s cubic-bezier(0.22, 1, 0.36, 1), top 0.85s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="pointer-events-none absolute z-40 -translate-x-1 -translate-y-1"
          >
            {/* Authentic SVG OS Arrow Cursor */}
            <svg width="22" height="22" viewBox="0 0 24 24" className="drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]">
              <path
                d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87a.5.5 0 0 0 .35-.85L6.35 2.85a.5.5 0 0 0-.85.35Z"
                fill="#09090b"
                stroke="#ffffff"
                strokeWidth="1.75"
              />
            </svg>
          </div>
        )}

        {/* 15s Timeline Bar */}
        <div className="absolute top-0 inset-x-0 h-[3px] bg-black/10 z-40">
          <div className="h-full bg-[#09090b] transition-all duration-75 ease-linear" style={{ width: `${progress}%` }} />
        </div>

        {/* Play Again Overlay When Finished */}
        {finished && (
          <div className="absolute inset-0 z-30 bg-[#07080b]/75 backdrop-blur-sm flex items-center justify-center p-6">
            <button
              type="button"
              onClick={() => setPlayRun((r) => r + 1)}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-white hover:bg-slate-200 text-[#09090b] font-display font-bold text-xs uppercase tracking-wider shadow-2xl transition"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play Again</span>
            </button>
          </div>
        )}

        {/* Authentic Chrome Tab Strip */}
        <div className="bg-[#dee1e6] px-3 pt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            <div className="flex items-center gap-1.5 px-2 pb-2">
              <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
              <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
              <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
            </div>

            <div
              className={`px-3.5 py-2 rounded-t-lg text-xs flex items-center gap-2 transition max-w-[210px] truncate ${
                !onPortalTab ? 'bg-white text-slate-900 font-semibold shadow-sm' : 'bg-[#cfd3d9] text-slate-600'
              }`}
            >
              {active.id === 'shipstation' && <MessageCircle className="w-3.5 h-3.5 text-[#008069] shrink-0" />}
              {active.id === 'pirateship' && <ShoppingBag className="w-3.5 h-3.5 text-[#16a34a] shrink-0" />}
              {active.id === 'dhl' && <FileSpreadsheet className="w-3.5 h-3.5 text-[#15803d] shrink-0" />}
              <span className="truncate">{active.tab1Title}</span>
            </div>

            <div
              className={`px-3.5 py-2 rounded-t-lg text-xs flex items-center gap-2 transition max-w-[230px] truncate ${
                onPortalTab ? 'bg-white text-slate-900 font-semibold shadow-sm' : 'bg-[#cfd3d9] text-slate-600'
              }`}
            >
              <Truck className="w-3.5 h-3.5 text-slate-700 shrink-0" />
              <span className="truncate">{active.tab2Title}</span>
            </div>
          </div>
        </div>

        {/* Authentic Chrome Address Bar + Pinned Extension Toolbar */}
        <div className="bg-white px-3 py-1.5 border-b border-slate-200 flex items-center gap-2.5">
          <div className="flex-1 bg-[#f1f3f4] rounded-full px-3.5 py-1 flex items-center gap-2 text-xs text-slate-700 font-mono-tech truncate">
            <Lock className="w-3 h-3 text-slate-500 shrink-0" />
            <span className="truncate">https://{onPortalTab ? active.tab2Url : active.tab1Url}</span>
          </div>

          {/* Real Chrome Extension Toolbar Icons */}
          <div className="flex items-center gap-1.5 pr-1 shrink-0">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                popupOpen ? 'bg-slate-200 ring-2 ring-slate-900' : 'hover:bg-slate-100'
              }`}
            >
              <img src="/boxlogo.svg" alt="XFill" className="w-4 h-4 rounded-sm" />
            </div>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-slate-500">
              <Puzzle className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* TAB 1: REALISTIC WHATSAPP WEB / SHOPIFY ADMIN / GOOGLE SHEETS */}
        {!onPortalTab && (
          <div className="min-h-[410px] flex flex-col">
            {active.id === 'shipstation' && (
              <div className="flex-1 grid md:grid-cols-12">
                <div className="hidden md:flex md:col-span-4 border-r border-slate-200 bg-white flex-col">
                  <div className="h-12 px-4 bg-[#f0f2f5] border-b border-slate-200 flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-800">Chats</span>
                    <MoreVertical className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="p-2 border-b border-slate-100">
                    <div className="bg-[#f0f2f5] rounded-lg px-3 py-1.5 text-xs text-slate-500 flex items-center gap-2">
                      <Search className="w-3.5 h-3.5" /> Search or start new chat
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100">
                    <div className="px-3.5 py-3 bg-[#f0f2f5] flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#008069] text-white font-bold text-xs flex items-center justify-center shrink-0">SJ</div>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between text-xs font-bold text-slate-900">
                          <span>Sarah Jenkins</span>
                          <span className="text-[10px] font-normal text-slate-500">2:14 PM</span>
                        </div>
                        <div className="text-[11px] text-slate-600 truncate">742 Market Street Apt 4B...</div>
                      </div>
                    </div>
                    <div className="px-3.5 py-3 flex items-center gap-3 opacity-60">
                      <div className="w-9 h-9 rounded-full bg-slate-300 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">DK</div>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-800">
                          <span>David Kim</span>
                          <span className="text-[10px] text-slate-400">1:48 PM</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">Thanks, tracking received!</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-8 flex flex-col bg-[#efeae2]">
                  <div className="h-12 px-4 bg-[#f0f2f5] border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#008069] text-white font-bold text-xs flex items-center justify-center">SJ</div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{active.customer}</div>
                        <div className="text-[10px] text-slate-500">{active.phoneDisplay}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-slate-500">
                      <Video className="w-4 h-4" />
                      <Phone className="w-4 h-4" />
                      <Search className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="flex-1 p-6 flex flex-col justify-center">
                    <div className="max-w-md bg-white rounded-lg rounded-tl-none p-3.5 shadow-sm border border-black/5">
                      <div className="space-y-0.5 text-xs text-slate-800 leading-relaxed">
                        {active.rawLines.map((line, i) => (
                          <div
                            key={i}
                            className={`px-1 rounded transition-colors duration-150 ${
                              step >= 1 ? 'bg-[#0078d4] text-white' : ''
                            }`}
                          >
                            {line}
                          </div>
                        ))}
                      </div>
                      <div className="text-right text-[10px] text-slate-400 mt-1">2:14 PM</div>
                    </div>
                  </div>

                  <div className="h-12 px-4 bg-[#f0f2f5] border-t border-slate-200 flex items-center gap-3 text-slate-500">
                    <Smile className="w-4 h-4" />
                    <Paperclip className="w-4 h-4" />
                    <div className="flex-1 bg-white rounded-lg px-3 py-1.5 text-xs text-slate-400">Type a message</div>
                    <Mic className="w-4 h-4" />
                  </div>
                </div>
              </div>
            )}

            {active.id === 'pirateship' && (
              <div className="flex-1 bg-[#f1f2f4] p-6">
                <div className="max-w-3xl mx-auto">
                  <div className="flex items-center gap-2.5 mb-4">
                    <span className="px-2 py-0.5 rounded bg-[#1a1a1a] text-[#95bf47] font-bold text-xs">Shopify</span>
                    <span className="font-bold text-base text-slate-900">#4092</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">Paid</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">Unfulfilled</span>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2 bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                      <div className="text-xs font-bold text-slate-800 mb-3">Unfulfilled (1)</div>
                      <div className="flex items-center justify-between py-2 border-t border-slate-100 text-xs">
                        <div>
                          <div className="font-semibold text-slate-900">Merino Travel Pack — Matte Black</div>
                          <div className="text-slate-500">SKU: MTP-01 · 1 × $114.00</div>
                        </div>
                        <span className="font-bold text-slate-900">$114.00</span>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-800">Shipping address</span>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <div className="space-y-0.5 text-xs text-slate-700">
                        {active.rawLines.map((line, i) => (
                          <div key={i} className={`px-1 rounded ${step >= 1 ? 'bg-[#0078d4] text-white' : ''}`}>
                            {line}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {active.id === 'dhl' && (
              <div className="flex-1 bg-white flex flex-col">
                <div className="px-4 py-2 bg-[#f8fafc] border-b border-slate-200 flex items-center gap-3 text-xs text-slate-600">
                  <span className="font-bold text-[#15803d]">Sheets</span>
                  <span>File</span>
                  <span>Edit</span>
                  <span>View</span>
                  <span>Insert</span>
                </div>
                <div className="px-4 py-1.5 border-b border-slate-200 flex items-center gap-2 text-xs font-mono-tech bg-white">
                  <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600">A2:E2</span>
                  <span className="text-slate-400">fx</span>
                  <span className="text-slate-800 truncate">Riya Sharma | 9840123456 | 42 Green Park Main, Near Metro Gate | Coimbatore 641402 | COD 1499</span>
                </div>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-[#f8fafc] text-slate-500 font-semibold border-b border-slate-200">
                        <th className="w-10 py-1.5 border-r border-slate-200"></th>
                        <th className="py-1.5 px-3 border-r border-slate-200 text-left">A · Customer</th>
                        <th className="py-1.5 px-3 border-r border-slate-200 text-left">B · Phone</th>
                        <th className="py-1.5 px-3 border-r border-slate-200 text-left">C · Street &amp; Landmark</th>
                        <th className="py-1.5 px-3 border-r border-slate-200 text-left">D · City / PIN</th>
                        <th className="py-1.5 px-3 text-left">E · Mode</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className={`border-b border-slate-200 transition ${step >= 1 ? 'bg-sky-100/90 ring-2 ring-inset ring-sky-500' : ''}`}>
                        <td className="py-2.5 text-center bg-[#f8fafc] border-r border-slate-200 text-slate-500 font-semibold">2</td>
                        <td className="py-2.5 px-3 border-r border-slate-200 font-medium">Riya Sharma</td>
                        <td className="py-2.5 px-3 border-r border-slate-200 font-mono-tech">9840123456</td>
                        <td className="py-2.5 px-3 border-r border-slate-200">42 Green Park Main, Near Metro Gate</td>
                        <td className="py-2.5 px-3 border-r border-slate-200">Coimbatore 641402</td>
                        <td className="py-2.5 px-3 font-semibold">COD 1499</td>
                      </tr>
                      <tr className="border-b border-slate-100 text-slate-400">
                        <td className="py-2.5 text-center bg-[#f8fafc] border-r border-slate-200">3</td>
                        <td className="py-2.5 px-3 border-r border-slate-200">Arjun Mehta</td>
                        <td className="py-2.5 px-3 border-r border-slate-200 font-mono-tech">9123456789</td>
                        <td className="py-2.5 px-3 border-r border-slate-200">18 MG Road, Indiranagar</td>
                        <td className="py-2.5 px-3 border-r border-slate-200">Bengaluru 560038</td>
                        <td className="py-2.5 px-3">Prepaid 950</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: REALISTIC SHIPPING PORTAL WITH REAL <INPUT> BOXES & REAL CHROME EXTENSION DROPDOWN */}
        {onPortalTab && (
          <div className="min-h-[410px] grid lg:grid-cols-12 bg-[#f8fafc]">
            {/* Left Portal Form (Real readOnly <input> boxes) */}
            <div className="lg:col-span-8 p-5 sm:p-6 bg-white border-r border-slate-200">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded bg-slate-900 text-white font-bold text-xs">
                    {active.tab2Title.split('—')[0].split('|')[0].trim()}
                  </span>
                  <span className="text-sm font-bold text-slate-800">Recipient / Ship-To Details</span>
                </div>
                {isFilled && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-mono-tech text-[11px] font-bold">
                    <Check className="w-3.5 h-3.5" /> {active.latency}
                  </span>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                {active.fields.map((f) => (
                  <div key={f.label}>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {f.label}
                    </label>
                    <input
                      readOnly
                      value={isFilled ? f.value : ''}
                      placeholder=""
                      className={`w-full h-9 px-3 rounded-lg border text-xs outline-none transition-colors duration-150 ${
                        isFilled
                          ? 'bg-[#f0fdf4] border-emerald-500 text-slate-950 font-semibold'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Right Authentic Chrome Extension Popup Dropdown (Exact Match to Your Real Extension UI) */}
            <div className="lg:col-span-4 p-4 bg-[#f1f5f9] flex flex-col justify-start">
              <div className="rounded-xl bg-[#0b0d10] text-white border border-black/30 p-3.5 shadow-[0_18px_45px_rgba(0,0,0,0.35)]">
                {/* Extension Header */}
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
                  <div className="flex items-center gap-2 font-display font-bold text-xs">
                    <img src="/boxlogo.svg" alt="XFill" className="w-4 h-4 rounded-sm" />
                    <span>XFILL</span>
                    <span className="text-[9px] font-mono-tech px-1.5 py-0.5 rounded bg-white text-[#09090b] font-bold">
                      PRO
                    </span>
                  </div>
                  <Pin className="w-3.5 h-3.5 text-white/50" />
                </div>

                {/* Parsed Order Preview Inside Extension */}
                <div className="rounded-lg bg-[#141822] border border-white/10 p-2.5 mb-3 text-xs">
                  <div className="flex justify-between text-[10px] text-[#94a3b8] mb-0.5">
                    <span>ACTIVE ORDER</span>
                    <span>1 OF 1</span>
                  </div>
                  <div className="font-bold text-white">{active.customer}</div>
                  <div className="text-[11px] text-[#cbd5e1]">{active.fields[2].value}</div>
                  <div className="text-[11px] text-[#94a3b8]">
                    {active.fields[4].value}, {active.fields[5].value} {active.fields[6].value}
                  </div>
                </div>

                {/* Primary AUTO-FILL & UNDO Buttons */}
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    className={`col-span-2 py-2.5 px-3 rounded-lg font-display font-bold text-xs uppercase tracking-wider transition ${
                      step === 3 || isFilled
                        ? 'bg-emerald-400 text-[#09090b]'
                        : 'bg-white text-[#09090b]'
                    }`}
                  >
                    {isFilled ? 'FILLED ✓' : 'AUTO-FILL'}
                  </button>
                  <button
                    type="button"
                    className={`py-2.5 px-2 rounded-lg font-display font-bold text-[11px] uppercase border transition ${
                      isUndone
                        ? 'bg-amber-400 text-[#09090b] border-amber-400'
                        : 'bg-white/10 text-white border-white/15'
                    }`}
                  >
                    UNDO
                  </button>
                </div>

                {/* Status Footer Bar Inside Extension */}
                <div className="mt-2.5 pt-2 border-t border-white/10 text-[10px] font-mono-tech text-[#94a3b8] flex justify-between">
                  <span>{isFilled ? `Injected in ${active.latency}` : isUndone ? 'Form restored' : 'Ready to inject'}</span>
                  <span>0 KB sent</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
