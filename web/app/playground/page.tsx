'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import ThemeToggle from '../../components/ThemeToggle';
import { ArrowLeft, Copy, Check, Sparkles, ShieldCheck, RotateCcw, Send, AlertTriangle } from 'lucide-react';

const SAMPLES = [
  {
    name: '01 // MESSY WHATSAPP DM (PIN AUTO-LOOKUP)',
    text: `Hey bro pls send fast 🙏\nRiya Sharma\n+91 98401 23456\n42 Green Park Main, Near Metro Gate 2, 641402\n2x Cotton Kurta Set, COD 1499`,
  },
  {
    name: '02 // SPREADSHEET ROW (TAB-SEPARATED)',
    text: `Arjun Mehta\t9123456789\t18 MG Road, Indiranagar\t\tBengaluru\tKarnataka\t560038\tSKU-402`,
  },
  {
    name: '03 // BULK 2-ORDER BATCH',
    text: `1. Priya Nair, 9988776655, Flat 3B Rose Villa, Kochi, Kerala 682001, Prepaid 850\n\n2. Karthik R, 8877665544, 12 Lake View Street, Chennai 600001, COD 1200`,
  },
];

export default function PlaygroundPage() {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [formKey, setFormKey] = useState<number>(0);
  const [customOrder, setCustomOrder] = useState("");
  const [copiedCustom, setCopiedCustom] = useState(false);
  const [issueUrl, setIssueUrl] = useState('');
  const [issueText, setIssueText] = useState('');
  const [issueSent, setIssueSent] = useState(false);
  const [sendingIssue, setSendingIssue] = useState(false);

  const copySample = async (text: string, idx: number) => {
    try { await navigator.clipboard.writeText(text); } catch {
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

  return (
    <div className="min-h-screen bg-[#0b0d10] text-white">
      <header className="sticky top-0 z-50 bg-[#0b0d10]/90 backdrop-blur-md border-b border-white/20">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-[#cbd5e1] hover:text-white transition">
            <ArrowLeft className="w-3.5 h-3.5" /> XFILL HOME
          </Link>
          <div className="flex items-center gap-3"><ThemeToggle /><span className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-white border border-white/25 bg-[#12151b] px-3 py-1">
            <Sparkles className="w-3.5 h-3.5" /> SANDBOX // ZERO QUOTA USED
          </span></div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-8 space-y-6">
        {/* Step 1: High-Contrast Copyable Samples */}
        <div className="bg-[#12151b] border border-white/20 p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
            XFILL INTERACTIVE TEST LAB
          </h1>
          <p className="text-xs text-[#cbd5e1] mt-1.5">
            Copy any sample order below, open your <strong className="text-white">XFill</strong> Chrome extension, click <strong className="text-white">1. PARSE</strong>, then click <strong className="text-white">2. INJECT</strong>.
          </p>

          
          {/* Manual Typing / Custom Order Input */}
          <div className="mt-6 bg-[#0b0d10] border border-white/25 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-white">
                00 // TYPE OR PASTE YOUR OWN ORDER
              </span>
              <button
                type="button"
                disabled={!customOrder.trim()}
                onClick={async () => {
                  try { await navigator.clipboard.writeText(customOrder); } catch {}
                  setCopiedCustom(true);
                  setTimeout(() => setCopiedCustom(false), 2000);
                }}
                className="px-3 py-1 bg-white hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-[11px] uppercase tracking-wider disabled:opacity-35 transition"
              >
                {copiedCustom ? "✓ COPIED YOUR TEXT" : "COPY MY TEXT"}
              </button>
            </div>
            <textarea
              data-xfill-ignore="true"
              rows={3}
              value={customOrder}
              onChange={(e) => setCustomOrder(e.target.value)}
              placeholder="Manually type or paste any customer name, phone, address, and 6-digit PIN here to test..."
              className="w-full p-3 bg-[#161a22] border border-white/20 font-mono-tech text-xs text-white focus:border-white outline-none resize-none"
            />
          </div>

          <div className="grid md:grid-cols-3 gap-4 mt-6">
            {SAMPLES.map((s, idx) => (
              <div key={s.name} className="bg-[#0b0d10] border border-white/20 p-4 flex flex-col justify-between">
                <div>
                  <div className="font-mono-tech text-[11px] font-bold text-white mb-2.5">{s.name}</div>
                  <pre className="text-xs font-mono-tech text-[#E5E5E5] bg-[#161a22] border border-white/20 p-3 whitespace-pre-wrap leading-relaxed mb-4 select-all">
                    {s.text}
                  </pre>
                </div>
                <button
                  type="button"
                  onClick={() => copySample(s.text, idx)}
                  className="w-full py-2.5 px-3 bg-white hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition"
                >
                  {copiedIdx === idx ? <><Check className="w-3.5 h-3.5" /> COPIED SAMPLE!</> : <><Copy className="w-3.5 h-3.5" /> COPY SAMPLE ORDER</>}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Step 2: Simulated Portal Form */}
        <div key={formKey} className="grid md:grid-cols-3 gap-6">
          <div className="bg-[#12151b] border border-white/20 p-5 opacity-85">
            <h2 className="font-mono-tech text-[11px] font-bold uppercase tracking-widest text-[#cbd5e1] mb-2">
              SENDER SHIELD // PICKUP BOX
            </h2>
            <p className="text-xs text-[#cbd5e1] mb-4 leading-relaxed">
              XFill automatically skips this section so your warehouse address is never overwritten.
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">SENDER NAME</label>
                <input defaultValue="Main Dispatch Hub" className="w-full px-3 py-2 bg-[#0b0d10] border border-white/20 text-white" />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">WAREHOUSE POSTAL</label>
                <input defaultValue="400001" className="w-full px-3 py-2 bg-[#0b0d10] border border-white/20 text-white" />
              </div>
            </div>
          </div>

          <div className="md:col-span-2 bg-[#12151b] border border-white/20 p-6">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/20">
              <div>
                <h2 className="font-display text-base font-bold uppercase tracking-wider text-white">
                  BUYER DELIVERY FORM
                </h2>
                <p className="font-mono-tech text-[11px] text-[#cbd5e1]">
                  Fields flash XF ✓ when injected.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormKey(k => k + 1)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0b0d10] hover:bg-white text-white hover:text-[#0f172a] border border-white/25 font-mono-tech text-xs uppercase transition"
              >
                <RotateCcw className="w-3.5 h-3.5" /> RESET FORM
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
              <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">CONSIGNEE NAME</label><input name="customerName" placeholder="Full Name" className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white" /></div>
              <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">MOBILE # (10-DIGIT)</label><input type="tel" maxLength={10} name="phone" placeholder="10-digit mobile" className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white" /></div>
              <div className="sm:col-span-2"><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">ADDRESS LINE 1</label><input name="address1" placeholder="House / Street" className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white" /></div>
              <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">LANDMARK</label><input name="landmark" placeholder="Nearby landmark" className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white" /></div>
              <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">PINCODE / ZIP</label><input name="pincode" maxLength={6} placeholder="6-digit PIN" className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white" /></div>
              <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">CITY / DISTRICT</label><input name="city" placeholder="Auto-resolved from PIN" className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white" /></div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">STATE / REGION</label>
                <select name="state" className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white">
                  <option value="">Select State...</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Kerala">Kerala</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Delhi">Delhi</option><option value="Uttar Pradesh">Uttar Pradesh</option><option value="Gujarat">Gujarat</option><option value="Telangana">Telangana</option><option value="Andhra Pradesh">Andhra Pradesh</option><option value="Rajasthan">Rajasthan</option><option value="West Bengal">West Bengal</option><option value="Punjab">Punjab</option><option value="Haryana">Haryana</option>
                </select>
              </div>
              <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">PRODUCT / ITEM</label><input name="productName" placeholder="Item description" className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white" /></div>
              <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">COD / AMOUNT</label><input name="price" placeholder="0.00" className="w-full px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white" /></div>
              <div className="sm:col-span-2 flex items-center gap-6 pt-1 font-mono-tech text-xs">
                <span className="text-[#cbd5e1]">PAYMENT MODE:</span>
                <label className="inline-flex items-center gap-1.5 text-white"><input type="radio" name="paymentMode" value="COD" /> COD</label>
                <label className="inline-flex items-center gap-1.5 text-white"><input type="radio" name="paymentMode" value="Prepaid" /> PREPAID</label>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/20 flex items-center gap-2 font-mono-tech text-[11px] text-[#cbd5e1]">
              <ShieldCheck className="w-4 h-4 text-white" />
              <span>Testing in Sandbox never deducts from your daily fill quota.</span>
            </div>
          </div>
        </div>

        {/* Step 3: Direct Sandbox Complaint / Issue Box */}
        <div className="bg-[#12151b] border border-white/20 p-6">
          <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-white mb-2">
            <AlertTriangle className="w-4 h-4" />
            <span>ANY PROBLEM OR FEEDBACK?</span>
          </div>
          <p className="text-xs text-[#cbd5e1] mb-4">
            Faced any issue with setup, pricing, or testing? Write it in your own words below.
          </p>

          {issueSent ? (
            <div className="p-4 border border-white bg-[#0b0d10] font-mono-tech text-xs text-white flex items-center gap-2">
              <Check className="w-4 h-4" /> ISSUE LOGGED. ENGINEERING TEAM NOTIFIED.
            </div>
          ) : (
            <form data-xfill-ignore="true" onSubmit={handleIssueSubmit} className="grid sm:grid-cols-12 gap-3">
              <input
                type="text"
                value={issueUrl}
                onChange={(e) => setIssueUrl(e.target.value)}
                placeholder="Your email or phone (optional)"
                className="sm:col-span-4 px-3.5 py-2.5 bg-[#0b0d10] border border-white/25 text-white font-mono-tech text-xs focus:border-white outline-none"
              />
              <input
                type="text"
                required
                value={issueText}
                onChange={(e) => setIssueText(e.target.value)}
                placeholder="Type any problem, question, or feedback here..."
                className="sm:col-span-5 px-3.5 py-2.5 bg-[#0b0d10] border border-white/25 text-white text-xs focus:border-white outline-none"
              />
              <button
                type="submit"
                disabled={sendingIssue}
                className="sm:col-span-3 py-2.5 px-4 bg-white hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition"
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
