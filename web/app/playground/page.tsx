'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Copy, Check, Sparkles, ShieldCheck, RotateCcw } from 'lucide-react';

const SAMPLES = [
  {
    name: '1. Messy Order DM (With Postal Lookup)',
    text: `Order #DF-9042\nName: Riya Sharma\nMob: +91 98401-23456\nAddress: 42 Green Park Main, Near Metro Gate 2\nPin: 641402\nItem: Cotton Kurta Set (2 pcs)\nCOD 1499`,
  },
  {
    name: '2. Spreadsheet Row (Tab-Separated)',
    text: `Arjun Mehta\t9123456789\t18 MG Road, Indiranagar\t\tBengaluru\tKarnataka\t560038\tSKU-402`,
  },
  {
    name: '3. Bulk 2-Order Batch',
    text: `1. Priya Nair, 9988776655, Flat 3B Rose Villa, Kochi, Kerala 682001, Prepaid 850\n\n2. Karthik R, 8877665544, 12 Lake View Street, Chennai 600001, COD 1200`,
  },
];

export default function PlaygroundPage() {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [formKey, setFormKey] = useState<number>(0);

  const copySample = async (text: string, idx: number) => {
    try { await navigator.clipboard.writeText(text); } catch {}
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white text-white">
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-xl border-b border-white/15">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#888888] hover:text-white">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 ">
            <Sparkles className="w-3.5 h-3.5" /> Unlimited Sandbox · Zero Quota Used
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-8 space-y-6">
        <div className="bg-[#050505]  border border-white/15 p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl font-bold tracking-tight">XFill Interactive Test Lab</h1>
          <p className="text-xs text-[#888888] mt-1">
            Copy any sample order below, open your XFill Chrome extension, click <strong>Parse &amp; Load</strong>, then click <strong>Auto-Fill Form</strong>.
          </p>

          <div className="grid md:grid-cols-3 gap-4 mt-5">
            {SAMPLES.map((s, idx) => (
              <div key={s.name} className="bg-black text-white  p-4 flex flex-col justify-between border border-black/[0.05]">
                <div>
                  <div className="text-xs font-bold text-white mb-2">{s.name}</div>
                  <pre className="text-[11px] font-mono text-[#424245] whitespace-pre-wrap leading-relaxed mb-3">{s.text}</pre>
                </div>
                <button
                  type="button"
                  onClick={() => copySample(s.text, idx)}
                  className="w-full py-2 px-3  bg-white text-black hover:bg-[#E0E0E0] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition"
                >
                  {copiedIdx === idx ? <><Check className="w-3.5 h-3.5" /> Copied Sample!</> : <><Copy className="w-3.5 h-3.5" /> Copy Sample Order</>}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div key={formKey} className="grid md:grid-cols-3 gap-6">
          <div className="bg-[#050505]  border border-black/[0.07] p-5 shadow-sm opacity-80">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#86868b] mb-3">Pickup / Warehouse Address</h2>
            <p className="text-[11px] text-[#888888] mb-3">XFill skips this section so your warehouse address is never overwritten.</p>
            <div className="space-y-2.5 text-xs">
              <div><label className="block text-[11px] font-semibold mb-1">Sender Name</label><input defaultValue="Main Dispatch Hub" className="w-full px-3 py-2  bg-black text-white border border-white/20 bg-black text-white" /></div>
              <div><label className="block text-[11px] font-semibold mb-1">Warehouse Postal</label><input defaultValue="400001" className="w-full px-3 py-2  bg-black text-white border border-white/20 bg-black text-white" /></div>
            </div>
          </div>

          <div className="md:col-span-2 bg-[#050505]  border border-white/15 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold">Buyer Delivery Details</h2>
                <p className="text-[11px] text-[#888888]">Fields highlight green automatically when filled by XFill.</p>
              </div>
              <button
                type="button"
                onClick={() => setFormKey(k => k + 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5  bg-black text-white hover:bg-[#e8e8ed] text-xs font-semibold text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Form
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5 text-xs">
              <div><label className="block font-semibold mb-1">Consignee Name</label><input name="customerName" placeholder="Full Name" className="w-full px-3.5 py-2.5  bg-black text-white border border-white/20 bg-black text-white" /></div>
              <div><label className="block font-semibold mb-1">Consignee Mobile #</label><input type="tel" maxLength={10} name="phone" placeholder="10-digit mobile" className="w-full px-3.5 py-2.5  bg-black text-white border border-white/20 bg-black text-white" /></div>
              <div className="sm:col-span-2"><label className="block font-semibold mb-1">Address Line 1</label><input name="address1" placeholder="House / Street" className="w-full px-3.5 py-2.5  bg-black text-white border border-white/20 bg-black text-white" /></div>
              <div><label className="block font-semibold mb-1">Landmark</label><input name="landmark" placeholder="Nearby landmark" className="w-full px-3.5 py-2.5  bg-black text-white border border-white/20 bg-black text-white" /></div>
              <div><label className="block font-semibold mb-1">Pincode / ZIP</label><input name="pincode" maxLength={6} placeholder="6-digit PIN" className="w-full px-3.5 py-2.5  bg-black text-white border border-white/20 bg-black text-white" /></div>
              <div><label className="block font-semibold mb-1">City / District</label><input name="city" placeholder="City" className="w-full px-3.5 py-2.5  bg-black text-white border border-white/20 bg-black text-white" /></div>
              <div>
                <label className="block font-semibold mb-1">State / Region</label>
                <select name="state" className="w-full px-3.5 py-2.5  bg-black text-white border border-white/20 bg-black text-white">
                  <option value="">Select State...</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Kerala">Kerala</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Delhi">Delhi</option>
                </select>
              </div>
              <div><label className="block font-semibold mb-1">Product / Item</label><input name="productName" placeholder="Item description" className="w-full px-3.5 py-2.5  bg-black text-white border border-white/20 bg-black text-white" /></div>
              <div><label className="block font-semibold mb-1">Collectable / COD Amount</label><input name="price" placeholder="0.00" className="w-full px-3.5 py-2.5  bg-black text-white border border-white/20 bg-black text-white" /></div>
              <div className="sm:col-span-2 flex items-center gap-6 pt-1">
                <span className="font-semibold">Payment Mode:</span>
                <label className="inline-flex items-center gap-1.5"><input type="radio" name="paymentMode" value="COD" /> COD</label>
                <label className="inline-flex items-center gap-1.5"><input type="radio" name="paymentMode" value="Prepaid" /> Prepaid</label>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-black/[0.06] flex items-center gap-2 text-[11px] text-[#888888]">
              <ShieldCheck className="w-4 h-4 text-[#0071e3]" />
              <span>Testing here never deducts from your daily autofill quota.</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
