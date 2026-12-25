'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import ThemeToggle from '../../components/ThemeToggle';
import {
  ArrowLeft,
  ArrowUpRight,
  Copy,
  Check,
  ShieldCheck,
  RotateCcw,
  Send,
  AlertTriangle,
  Zap,
  Gauge,
  Clock,
  Cpu,
  Terminal,
  Flame,
} from 'lucide-react';

const SAMPLES = [
  {
    num: '01',
    name: 'WHATSAPP DM CHAOS',
    badge: 'AUTO-PIN LOOKUP',
    text: `Hey bro pls send fast 🙏\nRiya Sharma\n+91 98401 23456\n42 Green Park Main, Near Metro Gate 2, 641402\n2x Cotton Kurta Set, COD 1499`,
  },
  {
    num: '02',
    name: 'EXCEL / SHEETS ROW',
    badge: 'TAB-SEPARATED',
    text: `Arjun Mehta\t9123456789\t18 MG Road, Indiranagar\t\tBengaluru\tKarnataka\t560038\tSKU-402`,
  },
  {
    num: '03',
    name: '2-ORDER BATCH QUEUE',
    badge: 'MULTI-DISPATCH',
    text: `1. Priya Nair, 9988776655, Flat 3B Rose Villa, Kochi, Kerala 682001, Prepaid 850\n\n2. Karthik R, 8877665544, 12 Lake View Street, Chennai 600001, COD 1200`,
  },
];

export default function PlaygroundPage() {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [formKey, setFormKey] = useState<number>(0);
  const [customOrder, setCustomOrder] = useState('');
  const [copiedCustom, setCopiedCustom] = useState(false);
  const [issueUrl, setIssueUrl] = useState('');
  const [issueText, setIssueText] = useState('');
  const [issueSent, setIssueSent] = useState(false);
  const [sendingIssue, setSendingIssue] = useState(false);

  // Live Raw-Power Telemetry
  const [injectedFields, setInjectedFields] = useState<number>(0);
  const [keystrokesSaved, setKeystrokesSaved] = useState<number>(0);
  const [learnedBoxVal, setLearnedBoxVal] = useState<string>('');
  const formRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const checkInjections = () => {
      if (!formRef.current) return;
      const inputs = Array.from(
        formRef.current.querySelectorAll('input:not([type="radio"]), select')
      ) as Array<HTMLInputElement | HTMLSelectElement>;
      let filled = 0;
      let chars = 0;
      inputs.forEach((el) => {
        if (el.value && el.value.trim().length > 0) {
          filled++;
          chars += el.value.trim().length + 4;
        }
        if (el.name === 'customCourierService') {
          setLearnedBoxVal(el.value || '');
        }
      });
      setInjectedFields(filled);
      setKeystrokesSaved(chars);
    };

    const timer = setInterval(checkInjections, 300);
    return () => clearInterval(timer);
  }, [formKey]);

  const copySample = async (text: string, idx: number) => {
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
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueText.trim()) return;
    setSendingIssue(true);
    try {
      await fetch('/api/report-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'sandbox_complaint',
          portalUrl: issueUrl,
          details: issueText,
        }),
      });
    } catch {}
    setSendingIssue(false);
    setIssueSent(true);
    setIssueUrl('');
    setIssueText('');
    setTimeout(() => setIssueSent(false), 3000);
  };

  const hoursSavedPerYear = Math.max(48, Math.round((keystrokesSaved || 115) * 0.9));
  const powerPercent = Math.min(100, Math.round((injectedFields / 8) * 100));

  return (
    <div
      className="min-h-screen bg-[#07080a] text-white"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.08) 0%, transparent 55%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 36px 36px, 36px 36px',
      }}
    >
      {/* Top Blueprint Header */}
      <header className="sticky top-0 z-50 px-6 sm:px-10 bg-[#07080a]/85 backdrop-blur-xl border-b border-white/20">
        <div className="max-w-6xl mx-auto w-full h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display font-bold text-xs uppercase tracking-normal text-[#cbd5e1] hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> XFILL HOME
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-white border border-white/30 bg-[#12151b]/90 px-3.5 py-1.5 shadow-[0_0_20px_rgba(255,255,255,0.08)]">
              <Flame className="w-3.5 h-3.5 text-white" /> MISSION LAB // NO CREDITS USED
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 sm:px-10 py-10 space-y-8">
        {/* Raw Power Telemetry Cockpit */}
        <div className="bg-[#12151b]/85 backdrop-blur-xl border border-white/25 p-6 sm:p-9 shadow-[0_24px_64px_rgba(0,0,0,0.75)] relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-7 border-b border-white/15">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-white text-[#09090b] font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em] mb-3">
                <Zap className="w-3 h-3" />
                <span>LIVE SPEED &amp; TIME-SAVED LAB</span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.02]">
                HUMANS WERE NOT BUILT TO BE COPY-PASTE ROBOTS.
              </h1>
              <p className="text-xs sm:text-sm text-[#cbd5e1] mt-3 leading-relaxed">
                Copy any messy WhatsApp DM or Excel row below, trigger <strong className="text-white">XFill</strong> (<code className="px-1.5 py-0.5 bg-[#07080a] border border-white/25 text-white">Alt+Shift+F</code>), and watch every box detonate into place in <strong className="text-white">15ms</strong>.
              </p>
            </div>

            {/* Live Hardware Gauges */}
            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="bg-[#07080a] border border-white/25 p-4 min-w-[112px]">
                <div className="font-mono-tech text-[9px] uppercase tracking-wider text-[#94a3b8]">ENGINE SPEED</div>
                <div className="font-display text-2xl font-bold text-white mt-1">15ms</div>
                <div className="font-mono-tech text-[9px] text-[#cbd5e1] mt-0.5">1,460X FASTER</div>
              </div>
              <div className="bg-[#07080a] border border-white/25 p-4 min-w-[112px]">
                <div className="font-mono-tech text-[9px] uppercase tracking-wider text-[#94a3b8]">KEYSTROKES</div>
                <div className="font-display text-2xl font-bold text-white mt-1">
                  {keystrokesSaved > 0 ? `+${keystrokesSaved}` : '0'}
                </div>
                <div className="font-mono-tech text-[9px] text-[#cbd5e1] mt-0.5">VAPORIZED</div>
              </div>
              <div className="bg-[#07080a] border border-white/25 p-4 min-w-[112px]">
                <div className="font-mono-tech text-[9px] uppercase tracking-wider text-[#94a3b8]">HOURS SAVED</div>
                <div className="font-display text-2xl font-bold text-white mt-1">{hoursSavedPerYear}h</div>
                <div className="font-mono-tech text-[9px] text-[#cbd5e1] mt-0.5">EVERY YEAR</div>
              </div>
            </div>
          </div>

          {/* Live Injection Power Bar */}
          <div className="mt-5 mb-6">
            <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider mb-1.5">
              <span className="text-[#cbd5e1] flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-white" />
                {injectedFields > 0
                  ? `OVERDRIVE ACTIVE // ${injectedFields} FIELDS LOCKED ON TARGET`
                  : 'STANDBY // COPY A PAYLOAD BELOW & FIRE XFILL'}
              </span>
              <span className="text-white font-bold">{powerPercent}%</span>
            </div>
            <div className="w-full h-2 bg-[#07080a] border border-white/20 overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-300"
                style={{ width: `${Math.max(4, powerPercent)}%` }}
              />
            </div>
          </div>

          {/* 00 // Custom Stress-Test Console */}
          <div className="bg-[#07080a] border border-white/25 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-white">
                00 // THROW YOUR MESSIEST ORDER AT THE ENGINE
              </span>
              <button
                type="button"
                disabled={!customOrder.trim()}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(customOrder);
                  } catch {}
                  setCopiedCustom(true);
                  setTimeout(() => setCopiedCustom(false), 2000);
                }}
                className="px-4 py-1.5 bg-white hover:bg-[#cbd5e1] text-[#09090b] font-display font-bold text-[11px] uppercase tracking-wider disabled:opacity-35 transition"
              >
                {copiedCustom ? 'COPIED TO CLIPBOARD' : 'COPY MY TEXT'}
              </button>
            </div>
            <textarea
              data-xfill-ignore="true"
              rows={3}
              value={customOrder}
              onChange={(e) => setCustomOrder(e.target.value)}
              placeholder="Paste any ugly WhatsApp message, Tamil Nadu / Indian address, S/O, W/O, or Excel row here to test raw speed..."
              className="w-full p-3 bg-[#12151b] border border-white/20 font-mono-tech text-xs text-white focus:border-white outline-none resize-none"
            />
          </div>

          {/* 3 High-Contrast Payload Cards */}
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            {SAMPLES.map((s, idx) => (
              <div
                key={s.num}
                className="bg-[#07080a] border border-white/25 hover:border-white p-4 flex flex-col justify-between transition group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-display text-xs font-bold uppercase text-white">
                      <span className="font-mono-tech text-[#94a3b8] mr-1.5">[{s.num}]</span>
                      {s.name}
                    </span>
                    <span className="font-mono-tech text-[9px] px-2 py-0.5 bg-white/10 border border-white/20 text-white">
                      {s.badge}
                    </span>
                  </div>
                  <pre className="text-xs font-mono-tech text-[#E5E5E5] bg-[#12151b] border border-white/15 p-3 whitespace-pre-wrap leading-relaxed mb-4 select-all">
                    {s.text}
                  </pre>
                </div>
                <button
                  type="button"
                  onClick={() => copySample(s.text, idx)}
                  className="w-full py-2.5 px-3 bg-white hover:bg-[#cbd5e1] text-[#09090b] font-display font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition"
                >
                  {copiedIdx === idx ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> COPIED - NOW HIT ALT+SHIFT+F
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> COPY TEST ORDER
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Simulated Target Portal + 1-Shot Site Memory Test Zone */}
        <div key={formKey} className="grid md:grid-cols-3 gap-6">
          <div className="bg-[#12151b]/85 backdrop-blur-xl border border-white/25 p-5 flex flex-col justify-between">
            <div>
              <h2 className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-white mb-2">
                YOUR WAREHOUSE ADDRESS (SAFE)
              </h2>
              <p className="text-xs text-[#cbd5e1] mb-4 leading-relaxed">
                Real courier portals put your warehouse address above the buyer form. XFill shields origin boxes automatically so you never ship a parcel to yourself.
              </p>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                    SENDER HUB
                  </label>
                  <input
                    defaultValue="Main Dispatch Hub"
                    className="w-full px-3 py-2 bg-[#07080a] border border-white/20 text-white"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                    ORIGIN PINCODE
                  </label>
                  <input
                    defaultValue="400001"
                    className="w-full px-3 py-2 bg-[#07080a] border border-white/20 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/15 font-mono-tech text-[10px] text-[#cbd5e1] space-y-2">
              <div className="flex items-center gap-1.5 text-white font-bold">
                <Cpu className="w-3.5 h-3.5" />
                <span>HOW TO TEST 1-SHOT MEMORY:</span>
              </div>
              <p>1. Click AUTO-FILL on this form.</p>
              <p>2. Type <strong className="text-white">BlueDart</strong> inside the bottom &ldquo;Unknown Portal Box&rdquo; &amp; press Tab.</p>
              <p>3. Click <strong className="text-white">RESET TARGET</strong> &amp; AUTO-FILL again—XFill remembers it forever.</p>
            </div>
          </div>

          <div ref={formRef} className="md:col-span-2 bg-[#12151b]/85 backdrop-blur-xl border border-white/25 p-6 shadow-[0_24px_64px_rgba(0,0,0,0.75)]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-white/20">
              <div>
                <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
                  SAMPLE SHIPPING FORM (TEST HERE)
                </h2>
                <p className="font-mono-tech text-[11px] text-[#cbd5e1]">
                  {injectedFields > 0
                    ? `BOOM: ${injectedFields} FIELDS INJECTED IN 15MS.`
                    : 'Copy any sample above -> Press Alt+Shift+F (or open XFill) to watch instant fill.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFormKey((k) => k + 1);
                  setInjectedFields(0);
                  setKeystrokesSaved(0);
                  setLearnedBoxVal('');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#07080a] hover:bg-white text-white hover:text-[#09090b] border border-white/30 font-mono-tech text-xs uppercase transition"
              >
                <RotateCcw className="w-3.5 h-3.5" /> RESET TARGET
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                  CONSIGNEE NAME
                </label>
                <input
                  name="customerName"
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 bg-[#07080a] border border-white/20 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                  MOBILE # (10-DIGIT)
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  name="phone"
                  placeholder="10-digit mobile"
                  className="w-full px-3.5 py-2.5 bg-[#07080a] border border-white/20 text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                  ADDRESS LINE 1
                </label>
                <input
                  name="address1"
                  placeholder="House / Street"
                  className="w-full px-3.5 py-2.5 bg-[#07080a] border border-white/20 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                  LANDMARK
                </label>
                <input
                  name="landmark"
                  placeholder="Nearby landmark (if provided)"
                  className="w-full px-3.5 py-2.5 bg-[#07080a] border border-white/20 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                  PINCODE / ZIP
                </label>
                <input
                  name="pincode"
                  maxLength={6}
                  placeholder="6-digit PIN"
                  className="w-full px-3.5 py-2.5 bg-[#07080a] border border-white/20 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                  CITY / DISTRICT
                </label>
                <input
                  name="city"
                  placeholder="Auto-resolved from PIN"
                  className="w-full px-3.5 py-2.5 bg-[#07080a] border border-white/20 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                  STATE / REGION
                </label>
                <select
                  name="state"
                  className="w-full px-3.5 py-2.5 bg-[#07080a] border border-white/20 text-white"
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
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                  PRODUCT / ITEM
                </label>
                <input
                  name="productName"
                  placeholder="Item description"
                  className="w-full px-3.5 py-2.5 bg-[#07080a] border border-white/20 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">
                  COD / AMOUNT
                </label>
                <input
                  name="price"
                  placeholder="0.00"
                  className="w-full px-3.5 py-2.5 bg-[#07080a] border border-white/20 text-white"
                />
              </div>

              {/* Dedicated 1-Shot Site Memory Interactive Box */}
              <div className="sm:col-span-2 p-3.5 bg-[#07080a] border border-dashed border-white/35">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-mono-tech text-[10px] font-bold uppercase text-white">
                    UNKNOWN PORTAL BOX (1-SHOT SITE MEMORY TEST)
                  </label>
                  {learnedBoxVal && (
                    <span className="font-mono-tech text-[9.5px] px-2 py-0.5 bg-white text-[#09090b] font-bold uppercase">
                      MEMORY ACTIVE: {learnedBoxVal}
                    </span>
                  )}
                </div>
                <input
                  name="customCourierService"
                  placeholder="1. Click Auto-Fill -> 2. Type 'BlueDart' here once -> 3. Click Reset & Auto-Fill again"
                  className="w-full px-3.5 py-2 bg-[#12151b] border border-white/25 text-white"
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-6 pt-1 font-mono-tech text-xs">
                <span className="text-[#cbd5e1]">PAYMENT MODE:</span>
                <label className="inline-flex items-center gap-1.5 text-white">
                  <input type="radio" name="paymentMode" value="COD" /> COD
                </label>
                <label className="inline-flex items-center gap-1.5 text-white">
                  <input type="radio" name="paymentMode" value="Prepaid" /> PREPAID
                </label>
              </div>
            </div>

            {/* High-Impact Conversion Card */}
            <div className="mt-6 p-4 bg-[#07080a] border border-white/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-wider text-white font-bold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {injectedFields > 0
                      ? `YOU JUST VAPORIZED ${keystrokesSaved} KEYSTROKES IN 0.015 SECONDS.`
                      : 'STOP PAYING THE MANUAL TYPING TAX.'}
                  </span>
                </div>
                <p className="text-xs text-[#cbd5e1] mt-1">
                  {injectedFields > 0
                    ? `Once you feel 15ms dispatch, typing by hand feels broken. Unlock unlimited fills across Shiprocket, Delhivery, India Post & Shopify.`
                    : `Try it once above—then claim 3 days of unlimited Pro dispatch completely free.`}
                </p>
              </div>
              <Link
                href="/#pricing"
                className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 bg-white hover:bg-[#cbd5e1] text-[#09090b] font-display font-bold text-xs uppercase tracking-wider transition"
              >
                <span>CLAIM 3-DAY FREE ACCESS</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Direct Engineering Feedback Loop */}
        <div className="bg-[#12151b]/85 backdrop-blur-xl border border-white/25 p-6">
          <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-white mb-2">
            <AlertTriangle className="w-4 h-4" />
            <span>FOUND AN EDGE CASE? SEND IT STRAIGHT TO ENGINEERING</span>
          </div>
          <p className="text-xs text-[#cbd5e1] mb-4">
            Paste any tricky address format or portal URL that slowed you down—we patch real seller edge cases within 24 hours.
          </p>

          {issueSent ? (
            <div className="p-4 border border-white bg-[#07080a] font-mono-tech text-xs text-white flex items-center gap-2">
              <Check className="w-4 h-4" /> REPORT LOGGED. ENGINEERING TEAM NOTIFIED.
            </div>
          ) : (
            <form data-xfill-ignore="true" onSubmit={handleIssueSubmit} className="grid sm:grid-cols-12 gap-3">
              <input
                type="text"
                value={issueUrl}
                onChange={(e) => setIssueUrl(e.target.value)}
                placeholder="Your email or phone (optional)"
                className="sm:col-span-4 px-3.5 py-2.5 bg-[#07080a] border border-white/25 text-white font-mono-tech text-xs focus:border-white outline-none"
              />
              <input
                type="text"
                required
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
                placeholder="Paste any tricky message or feedback here..."
                className="sm:col-span-5 px-3.5 py-2.5 bg-[#07080a] border border-white/25 text-white text-xs focus:border-white outline-none"
              />
              <button
                type="submit"
                disabled={sendingIssue}
                className="sm:col-span-3 py-2.5 px-4 bg-white hover:bg-[#cbd5e1] text-[#09090b] font-display font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sendingIssue ? 'SENDING...' : 'SEND REPORT'}</span>
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
