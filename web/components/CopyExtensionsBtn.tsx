'use client';
import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function CopyExtensionsBtn() {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try { await navigator.clipboard.writeText("chrome://extensions"); } catch {
      const t = document.createElement("textarea"); t.value = "chrome://extensions";
      document.body.appendChild(t); t.select(); document.execCommand("copy"); document.body.removeChild(t);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button type="button" onClick={handleCopy} className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-black/10 text-[11px] font-semibold text-[#1d1d1f] hover:bg-neutral-50 transition">
      {copied ? <><Check className="w-3 h-3 text-emerald-600" /> Copied URL</> : <><Copy className="w-3 h-3 text-[#0071e3]" /> Copy chrome://extensions</>}
    </button>
  );
}
