"use client";
import { useState, useEffect } from "react";

export default function DemoWalkthrough() {
  const [s, setS] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setS((v) => (v + 1) % 4), 2200);
    return () => clearInterval(t);
  }, []);
  const cursorPos = ["top-28 left-24", "top-4 right-8", "top-32 right-20", "top-44 right-20"][s];
  const caption = ["Step 1: Highlight & Copy Order (Ctrl+C)", "Step 2: Click DropFill Icon in Chrome", "Step 3: Click Load Orders", "Step 4: Click Auto-Fill → Done in 0.2s!"][s];
  return (
    <div className="rounded-2xl border-2 border-slate-800 bg-slate-950 text-white shadow-2xl overflow-hidden my-6 text-left">
      <div className="bg-slate-900 px-4 py-2 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-rose-500"/><span className="w-3 h-3 rounded-full bg-amber-400"/><span className="w-3 h-3 rounded-full bg-emerald-500"/><span className="ml-2 text-xs text-slate-400 font-mono">Chrome — Courier Portal</span></div>
        <div className={`w-7 h-7 rounded-md flex items-center justify-center font-black text-xs transition-all ${s >= 1 ? "bg-sky-500 text-white ring-2 ring-white" : "bg-blue-700 text-white"}`}>D</div>
      </div>
      <div className="relative p-4 grid md:grid-cols-12 gap-3 min-h-[240px] bg-slate-900/60">
        <div className={`hidden md:block absolute z-30 transition-all duration-700 pointer-events-none ${cursorPos}`}><div className="w-4 h-4 bg-amber-400 rotate-45 rounded-tl-full border-2 border-slate-950 shadow-lg"/></div>
        <div className="md:col-span-5 bg-emerald-950/60 border border-emerald-800/60 rounded-xl p-3 flex flex-col justify-between">
          <div className="text-[11px] font-bold text-emerald-400">WhatsApp Web / Google Sheet</div>
          <div className={`p-2.5 rounded-lg text-xs font-mono transition-all ${s === 0 ? "bg-sky-500/30 border border-sky-400 text-white" : "bg-slate-950/80 text-slate-300"}`}>Arun Kumar, +91 9876543210, 12 MG Rd Sulur, 641402, SKU-BLK-M</div>
          <div className="text-[11px] text-emerald-300 font-semibold">{s === 0 ? "📋 Copied to Clipboard!" : "✓ Ready in Clipboard"}</div>
        </div>
        <div className="md:col-span-7 relative bg-white text-slate-800 rounded-xl p-3.5 shadow-inner space-y-2">
          <div className="text-[11px] font-extrabold text-slate-500 uppercase">Dispatch Form</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className={`border rounded px-2 py-1.5 ${s === 3 ? "bg-emerald-50 border-emerald-500 font-bold text-emerald-950" : "bg-slate-50 text-slate-400"}`}>{s === 3 ? "Arun Kumar" : "Consignee Name"}</div>
            <div className={`border rounded px-2 py-1.5 ${s === 3 ? "bg-emerald-50 border-emerald-500 font-bold text-emerald-950" : "bg-slate-50 text-slate-400"}`}>{s === 3 ? "9876543210" : "Mobile Number"}</div>
            <div className={`col-span-2 border rounded px-2 py-1.5 ${s === 3 ? "bg-emerald-50 border-emerald-500 font-bold text-emerald-950" : "bg-slate-50 text-slate-400"}`}>{s === 3 ? "12 MG Rd Sulur • 641402" : "Address & Pincode"}</div>
          </div>
          {s >= 1 && (
            <div className="absolute top-2 right-2 w-48 bg-slate-900 text-white rounded-xl p-2.5 shadow-2xl border border-sky-500 text-[11px] space-y-1.5 z-20">
              <div className="font-bold text-sky-400 flex justify-between"><span>DropFill</span><span>● Pro</span></div>
              <div className={`py-1 rounded text-center font-bold ${s === 1 ? "bg-indigo-600 animate-pulse" : "bg-slate-700"}`}>{s >= 2 ? "✓ 1 Order Loaded" : "Load Orders"}</div>
              <div className={`py-1 rounded text-center font-bold ${s === 2 ? "bg-emerald-500 text-slate-950 animate-pulse" : s === 3 ? "bg-emerald-600" : "bg-slate-800 text-slate-400"}`}>{s === 3 ? "Filled ✓" : "Auto-Fill Form"}</div>
            </div>
          )}
        </div>
      </div>
      <div className="bg-slate-950 px-4 py-2.5 flex items-center justify-between border-t border-slate-800">
        <span className="text-xs font-bold text-sky-400">{caption}</span>
        <div className="flex gap-1.5">{[0,1,2,3].map(i => <button key={i} onClick={() => setS(i)} className={`h-2 rounded-full transition-all ${s === i ? "w-6 bg-sky-400" : "w-2 bg-slate-700"}`}/>)}</div>
      </div>
    </div>
  );
}
