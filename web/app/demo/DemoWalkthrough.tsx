"use client";
import { useState, useEffect } from "react";

const STEPS = [
  { label: "1. Copy Order Anywhere", badge: "Ctrl + C", text: "Arun Kumar | 9876543210 | 12 MG Rd, Coimbatore | 641002 | SKU-01", filled: false },
  { label: "2. Open DropFill Popup", badge: "Click D Icon", text: "DropFill Extension Opened • License Active", filled: false },
  { label: "3. Click Load Orders", badge: "Smart Parse", text: "Parsed: Name, Phone, Address, Pincode, SKU (1 Row Ready)", filled: false },
  { label: "4. Click Auto-Fill", badge: "1-Click Fill", text: "All Courier Portal Fields Filled in 0.2s!", filled: true },
];

export default function DemoWalkthrough() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2200);
    return () => clearInterval(t);
  }, []);
  const cur = STEPS[step];
  return (
    <div className="rounded-2xl border border-indigo-200 bg-slate-900 text-white p-5 shadow-lg mb-8">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Live Workflow Preview (Auto-Playing)</span>
        <span className="text-xs bg-indigo-600 px-2.5 py-0.5 rounded-full font-medium">{cur.badge}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5 mb-4">
        {STEPS.map((s, i) => (
          <button key={i} onClick={() => setStep(i)} className={`h-1.5 rounded-full transition-all ${i === step ? "bg-indigo-400" : "bg-slate-700"}`} />
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4 items-center bg-slate-800/80 rounded-xl p-4 border border-slate-700">
        <div>
          <div className="text-sm font-bold text-white mb-1">{cur.label}</div>
          <div className="text-xs text-slate-300 font-mono bg-slate-950 p-2.5 rounded-lg border border-slate-800">{cur.text}</div>
        </div>
        <div className="bg-white text-slate-800 rounded-lg p-3 text-xs space-y-1.5 shadow-inner">
          <div className="font-bold text-slate-500 uppercase text-[10px]">Courier Portal Form</div>
          <div className="border rounded px-2 py-1 bg-slate-50">{cur.filled ? "Arun Kumar" : "Consignee Name..."}</div>
          <div className="border rounded px-2 py-1 bg-slate-50">{cur.filled ? "9876543210 | 641002" : "Mobile & Postal Zip..."}</div>
        </div>
      </div>
    </div>
  );
}
