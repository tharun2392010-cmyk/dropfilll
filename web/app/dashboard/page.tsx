'use client';
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isMockMode, getMockProfile, getMockLogs } from "@/lib/supabase";
import { Key, Copy, Check, LogOut, Download, Sparkles, CheckCircle2, Activity, ShieldCheck, FolderOpen } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        if (isMockMode) {
          if (active) { setProfile(getMockProfile()); setLogs(getMockLogs()); }
          return;
        }
        let { data: { session } } = await supabase.auth.getSession(); if (!session?.user) { await new Promise(r => setTimeout(r, 450)); session = (await supabase.auth.getSession()).data.session; }
        if (!session?.user) { router.push("/login"); return; }
        const res = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token }, body: JSON.stringify({ email: session.user.email, userId: session.user.id }) }); const json = await res.json(); const dbProf = json.profile; if (dbProf && active) {
          const isCore = ["core", "pro", "team"].includes(dbProf.plan);
          setProfile({ id: dbProf.id, email: dbProf.email || session.user.email || "", license_key: dbProf.license_key, plan: isCore ? "pro" : "free", syncs_used: isCore ? 0 : Math.max(0, 15 - (dbProf.credits_remaining ?? 15)), sync_limit: isCore ? 999999 : 15 });
        }
        const { data: dbLogs } = await supabase.from("sync_logs").select("*").eq("user_id", session.user.id).order("created_at", { ascending: false }).limit(10);
        if (dbLogs && active) setLogs(dbLogs);
      } finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [router]);

  const copyText = async (text: string, setFlag: (v: boolean) => void) => {
    if (!text) return;
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
    }
    setFlag(true); setTimeout(() => setFlag(false), 2000);
  };

  const handleExportCSV = () => { if (!logs.length) return; const csv = ["Date,Portal,Status", ...logs.map(l => [new Date(l.created_at).toISOString(), l.portal || l.portal_name || "Web Form", "Filled"].join(","))].join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "dropfill-activity.csv"; a.click(); };
  if (loading) return <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center text-[#6e6e73] text-sm">Loading workspace...</div>;
  const isCore = profile?.plan === "pro";
  const fullKey = profile?.license_key || profile?.licenseKey || "DF-LOADING...";

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/[0.08]">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-[17px] tracking-tight"><img src="/boxlogo.png" alt="DropFill" className="w-6 h-6 rounded-md object-contain [image-rendering:-webkit-optimize-contrast]" /><span>DropFill</span></Link>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs text-[#6e6e73]">{profile?.email}</span>
            <button onClick={async () => { if (!isMockMode) await supabase.auth.signOut(); router.push("/login"); }} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#424245] hover:text-[#1d1d1f] bg-[#f5f5f7] px-3.5 py-1.5 rounded-full"><LogOut className="w-3.5 h-3.5" /> Sign Out</button>
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-5 py-10 space-y-6">
        <div className="bg-white rounded-[28px] border border-black/[0.08] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/[0.06]">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0071e3] mb-1"><ShieldCheck className="w-3.5 h-3.5" /> Direct Early-Access Build · Installs in 45 Seconds</span>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Install DropFill for Chrome</h1>
              <p className="text-xs text-[#6e6e73] mt-1">100% local execution, zero store delays.</p>
            </div>
            <a href="https://github.com" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white font-semibold text-sm shrink-0"><Download className="w-4 h-4" /> Download Extension (.zip)</a>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 pt-6 text-xs">
            <div className="bg-[#f5f5f7] rounded-2xl p-4"><div className="font-bold mb-1">1. Unzip Folder</div><p className="text-[#6e6e73]">Extract <strong>extension.zip</strong> into a normal folder.</p></div>
            <div className="bg-[#f5f5f7] rounded-2xl p-4"><div className="font-bold mb-1">2. Open Extensions</div><p className="text-[#6e6e73] mb-2">Open <strong>chrome://extensions</strong> and turn on <strong>Developer mode</strong>.</p><button onClick={() => copyText("chrome://extensions", setCopiedUrl)} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-black/10 text-[11px] font-semibold">{copiedUrl ? <><Check className="w-3 h-3 text-emerald-600" /> Copied</> : <><Copy className="w-3 h-3 text-[#0071e3]" /> Copy URL</>}</button></div>
            <div className="bg-[#f5f5f7] rounded-2xl p-4"><div className="font-bold mb-1">3. Load Unpacked</div><p className="text-[#6e6e73]">Click <FolderOpen className="w-3.5 h-3.5 inline text-[#0071e3]" /> <strong>Load unpacked</strong>, select the folder, and paste your key below.</p></div>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white rounded-[24px] border border-black/[0.07] p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2"><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0071e3]"><Key className="w-3.5 h-3.5" /> Activation License Key</span><span className="text-[11px] font-semibold px-3 py-0.5 rounded-full bg-[#0071e3]/10 text-[#0071e3]">{isCore ? "Core Business" : "Starter Plan"}</span></div>
            <p className="text-xs text-[#6e6e73] mb-4">Paste this key into the DropFill extension popup.</p>
            <div className="flex items-center gap-2.5">
              <code className="flex-1 bg-[#f5f5f7] text-[#1d1d1f] font-mono text-xs sm:text-sm px-4 py-3 rounded-2xl border border-black/[0.06] overflow-x-auto select-all">{fullKey}</code>
              <button onClick={() => copyText(fullKey, setCopied)} className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white font-semibold text-xs shrink-0">{copied ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy Key</>}</button>
            </div>
          </div>
          <div className="bg-white rounded-[24px] border border-black/[0.07] p-6 shadow-sm flex flex-col justify-between">
            <div><span className="text-xs font-semibold text-[#86868b]">Daily Autofills</span><div className="mt-1.5 text-3xl font-bold">{isCore ? "Unlimited" : (profile?.syncs_used ?? 0) + " / 15"}</div><p className="text-xs text-[#6e6e73] mt-1">{isCore ? "No daily caps active." : "Resets every 24 hours."}</p></div>
            {!isCore && <Link href="/#pricing" className="mt-4 inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-full bg-[#1d1d1f] text-white font-semibold text-xs"><Sparkles className="w-3.5 h-3.5 text-amber-400" /> Upgrade to Unlimited</Link>}
          </div>
        </div>
        <div className="bg-white rounded-[24px] border border-black/[0.07] p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold mb-4"><Activity className="w-4 h-4 text-[#0071e3]" /> Recent Activity {logs.length > 0 && <button onClick={handleExportCSV} className="ml-auto px-3 py-1 rounded-full bg-[#f5f5f7] text-xs font-semibold">Export CSV</button>}</div>
          {logs.length === 0 ? <div className="text-center py-8 text-xs text-[#6e6e73]"><CheckCircle2 className="w-6 h-6 text-[#86868b] mx-auto mb-2" />No autofills recorded yet.</div> : (
            <div className="divide-y divide-black/[0.06] text-xs">{logs.map((log, i) => (<div key={log.id || i} className="py-3 flex items-center justify-between"><span className="font-medium truncate max-w-xs">{log.portal || log.portal_name || "Web Form"}</span><span className="text-[#86868b]">{new Date(log.created_at).toLocaleString()}</span></div>))}</div>
          )}
        </div>
      </main>
    </div>
  );
}