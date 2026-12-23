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
    <button
      type="button"
      onClick={handleCopy}
      className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 bg-[#0b0d10] hover:bg-white text-white hover:text-[#0f172a] border border-[#444444] hover:border-white font-mono-tech text-[11px] uppercase tracking-wider transition"
    >
      {copied ? <><Check className="w-3.5 h-3.5" /> COPIED URL</> : <><Copy className="w-3.5 h-3.5" /> COPY CHROME://EXTENSIONS</>}
    </button>
  );
}
