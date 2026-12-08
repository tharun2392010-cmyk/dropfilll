"use client";
import { useState } from "react";
import Link from "next/link";
import DemoWalkthrough from "./DemoWalkthrough";

const SAMPLES = [
  { name: "1. Standard Order", text: "Order ID\tCustomer Name\tPhone\tAddress\tPincode\tSKU\tQuantity\nORD-8821\tKarthik Raja\t9842211099\t45 Avinashi Rd, Sulur, Coimbatore\t641402\tHOODIE-NVY-XL\t2" },
  { name: "2. Messy WhatsApp DM", text: "Hi bro send 3 pcs Cotton Kurti (SKU: KRT-RED-M) to Priya Dharshini, No 8 Nehru Street, RS Puram, Coimbatore, pin 641002, mob +91 98940-55123 COD" },
  { name: "3. 2-Order Batch", text: "Order ID\tConsignee\tMobile\tDrop Address\tZip\tArticle\tQty\nORD-901\tDivya S\t9788123456\t10 Anna Nagar, Chennai\t600040\tWATCH-SLV\t1\nORD-902\tSuresh M\t9443198765\t22 KK Nagar, Madurai\t625020\tSHOES-BLK-9\t1" }
];

export default function HardModeDemo() {
  const [copied, setCopied] = useState("");
  const [count, setCount] = useState(0);
  const [formKey, setFormKey] = useState(0);

  const copySample = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <Link href="/" className="text-indigo-600 font-bold text-lg">← Back to DropFill</Link>
          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">Unlimited Free Sandbox • Completed: {count}</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Hard-Mode Courier Portal Sandbox</h1>
        <p className="text-slate-600 mb-6 text-sm">Copy any sample below (or bring your own spreadsheet/WhatsApp text), open DropFill, and test autofill unlimited times.</p>
        <DemoWalkthrough />
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm mb-6">
          <div className="text-xs font-bold uppercase text-slate-500 mb-3">Step 1: 1-Click Copy Test Orders (Or Bring Your Own)</div>
          <div className="flex flex-wrap gap-2.5">
            {SAMPLES.map((s) => (
              <button key={s.name} onClick={() => copySample(s.name, s.text)} className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200">
                {copied === s.name ? "✓ Copied to Clipboard!" : `📋 Copy ${s.name}`}
              </button>
            ))}
          </div>
        </div>
        <form key={formKey} onSubmit={(e) => { e.preventDefault(); setCount(c => c + 1); setFormKey(k => k + 1); }} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <span className="font-bold text-slate-800">Simulated Multi-Carrier Dispatch Portal</span>
            <button type="button" onClick={() => setFormKey(k => k + 1)} className="text-xs text-slate-500 underline">Clear All Boxes</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <label className="block"><span className="font-medium text-slate-700">AWB / Dispatch Reference ID</span><input required className="mt-1 w-full border rounded-lg p-2" /></label>
            <label className="block"><span className="font-medium text-slate-700">Consignee Full Name</span><input required className="mt-1 w-full border rounded-lg p-2" /></label>
            <label className="block"><span className="font-medium text-slate-700">Contact Mobile (+91)</span><input required className="mt-1 w-full border rounded-lg p-2" /></label>
            <label className="block"><span className="font-medium text-slate-700">Destination Postal Zip</span><input required className="mt-1 w-full border rounded-lg p-2" /></label>
            <label className="block md:col-span-2"><span className="font-medium text-slate-700">Drop Landmark & Street Address</span><textarea rows={2} required className="mt-1 w-full border rounded-lg p-2" /></label>
            <label className="block"><span className="font-medium text-slate-700">Article / Product SKU</span><input required className="mt-1 w-full border rounded-lg p-2" /></label>
            <label className="block"><span className="font-medium text-slate-700">Box Qty</span><input required className="mt-1 w-full border rounded-lg p-2" /></label>
            <label className="block"><span className="font-medium text-slate-700">State / Province</span><select className="mt-1 w-full border rounded-lg p-2"><option value="">Select State</option><option value="Tamil Nadu">Tamil Nadu</option><option value="Karnataka">Karnataka</option><option value="Maharashtra">Maharashtra</option><option value="Delhi">Delhi</option></select></label>
            <label className="block"><span className="font-medium text-slate-700">Billing Mode</span><select className="mt-1 w-full border rounded-lg p-2"><option value="COD">COD</option><option value="Prepaid">Prepaid</option></select></label>
          </div>
          <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700">Submit Test Dispatch & Reset for Next Order</button>
        </form>
      </div>
    </div>
  );
}
