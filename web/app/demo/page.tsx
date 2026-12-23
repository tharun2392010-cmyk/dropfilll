'use client';
import React, { useState } from 'react';
import Link from 'next/link';

const SAMPLES = [
  {
    label: '1. Messy Emoji WhatsApp DM (No State/City, PIN Only)',
    text: `👤 Priya Dharshini S/o Sundaram\n📱 +91 98430-55120\n🏠 No 14/2, Kovai Main Rd, Near Bus Stand, 641402\n📦 2x Cotton Kurti Set\n💰 COD Rs. 899/-`,
  },
  {
    label: '2. Multi-Order Forwarded Batch (2 Orders Separated by ---)',
    text: `Name: Karthik Raja\nMob: 9876543210\nAddr: Plot 8, Avinashi Rd, Opp KMCH, CBE 641014\nPrepaid GPay 1250\n---\nAnitha M\n8870011223\n22 MG Road, BLR 560001\nCOD 650`,
  },
  {
    label: '3. Single-Line Comma Order (No Labels)',
    text: `Arun Kumar, 9789012345, 45 Gandhi Street, Near Temple, Sulur, 641402, COD 499`,
  },
];

export default function DemoStressSandbox() {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [submittedCount, setSubmittedCount] = useState(0);
  const [pinNote, setPinNote] = useState('');

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmittedCount((c) => c + 1);
    e.currentTarget.reset();
    setPinNote('');
  };

  return (
    <div className="min-h-screen bg-black text-white py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link href="/" className="text-sm font-bold text-blue-600 hover:underline">← Back to XFill</Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Complex Courier Portal Stress-Test Sandbox</h1>
            <p className="text-sm text-[#888888] mt-1">Copy any messy DM sample below, open XFill, and test PIN auto-lookup, Address Line 1/2/Landmark splitting, and Self-Healing Memory.</p>
          </div>
          <span className="bg-white text-black text-white text-xs font-extrabold px-3.5 py-1.5 rounded-full shadow-sm">
            Completed Test Fills: {submittedCount}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 1-Click Messy Samples */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">Step 1: Copy a Stress-Test DM</h2>
            {SAMPLES.map((s, i) => (
              <div key={i} className="bg-[#050505] text-white p-4  border border-white/15 shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-white">{s.label}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(s.text, i)}
                    className="px-3 py-1  text-xs font-bold bg-white text-black text-white hover:bg-[#E0E0E0] shrink-0"
                  >
                    {copiedIdx === i ? '✓ Copied!' : 'Copy'}
                  </button>
                </div>
                <pre className="text-xs text-[#888888] bg-black text-white p-2.5  whitespace-pre-wrap font-mono border border-slate-100">{s.text}</pre>
              </div>
            ))}
          </div>

          {/* Right: Multi-Field Courier Portal Simulator */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 bg-[#050505] text-white p-6  border border-white/15 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-white">Step 2: Shiprocket / Delhivery Style Form</h2>
              <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">Simulated PIN Cascade Active</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#CCCCCC] mb-1">First Name *</label>
                <input name="first_name" placeholder="Consignee First Name" className="w-full border border-white/20 bg-black text-white  px-3 py-2 text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#CCCCCC] mb-1">Last Name *</label>
                <input name="last_name" placeholder="Surname" className="w-full border border-white/20 bg-black text-white  px-3 py-2 text-sm" required />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#CCCCCC] mb-1">Mobile No (Strict 10-Digit) *</label>
                <input name="mobile_no" maxLength={10} placeholder="10-digit number" className="w-full border border-white/20 bg-black text-white  px-3 py-2 text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#CCCCCC] mb-1">6-Digit PIN Code *</label>
                <input
                  name="pincode"
                  maxLength={6}
                  placeholder="e.g. 641402"
                  onChange={(e) => {
                    if (e.target.value.length === 6) setPinNote('PIN detected — verifying 2-stage cascade...');
                  }}
                  className="w-full border border-white/20 bg-black text-white  px-3 py-2 text-sm"
                  required
                />
                {pinNote && <span className="text-[10px] text-blue-600 font-semibold">{pinNote}</span>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#CCCCCC] mb-1">Address Line 1 (House / Flat / Street) *</label>
              <input name="address_line_1" placeholder="Door No, Street" className="w-full border border-white/20 bg-black text-white  px-3 py-2 text-sm" required />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#CCCCCC] mb-1">Address Line 2 (Locality / Area)</label>
                <input name="address_line_2" placeholder="Locality / Area" className="w-full border border-white/20 bg-black text-white  px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#CCCCCC] mb-1">Landmark</label>
                <input name="landmark" placeholder="Near / Opp" className="w-full border border-white/20 bg-black text-white  px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#CCCCCC] mb-1">City / District *</label>
                <input name="city" placeholder="Auto-resolved from PIN" className="w-full border border-white/20 bg-black text-white  px-3 py-2 text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#CCCCCC] mb-1">State / UT *</label>
                <select name="state" className="w-full border border-white/20 bg-black text-white  px-3 py-2 text-sm" required>
                  <option value="">Select State</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Kerala">Kerala</option>
                  <option value="Telangana">Telangana</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center pt-1">
              <div>
                <label className="block text-xs font-bold text-[#CCCCCC] mb-1">Collectable / Order Value (₹)</label>
                <input name="cod_amount" placeholder="Amount" className="w-full border border-white/20 bg-black text-white  px-3 py-2 text-sm" />
              </div>
              <div>
                <span className="block text-xs font-bold text-[#CCCCCC] mb-1">Payment Mode</span>
                <div className="flex gap-4 text-sm">
                  <label className="flex items-center gap-1.5"><input type="radio" name="pay_mode" value="COD" /> COD</label>
                  <label className="flex items-center gap-1.5"><input type="radio" name="pay_mode" value="Prepaid" /> Prepaid</label>
                </div>
              </div>
            </div>

            <div className="bg-amber-50/70 border border-amber-200  p-3">
              <label className="block text-xs font-bold text-amber-900 mb-1">
                🧠 Self-Healing Memory Test Field (Unusual Name: <code>bizarre_custom_box_99</code>)
              </label>
              <input
                name="bizarre_custom_box_99"
                placeholder="First time: type the customer phone or city manually here -> next time XFill auto-learns it!"
                className="w-full border border-amber-300 bg-[#050505] text-white  px-3 py-1.5 text-xs"
              />
            </div>

            <button type="submit" className="w-full py-3  font-bold text-white bg-white text-black hover:bg-[#E0E0E0] shadow-sm">
              Submit Test Shipment
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
