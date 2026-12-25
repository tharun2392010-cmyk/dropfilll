'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase, isMockMode, getMockProfile, getMockLogs } from '@/lib/supabase';
import ThemeToggle from '../../components/ThemeToggle';
import FounderFeedbackBox from '../../components/FounderFeedbackBox';
import { Key, Copy, Check, LogOut, Download, Sparkles, CheckCircle2, Activity, RotateCcw, FlaskConical, FileText, Monitor } from 'lucide-react';

const SAMPLES = [
  { title: 'PAYLOAD 01 · MESSY MESSAGE (PIN AUTO-LOOKUP)', text: 'Riya Sharma, 9840123456\n42 Green Park Main, Near Metro Gate, 641402\nItem: Cotton Kurta Set · COD 1499' },
  { title: 'PAYLOAD 02 · 2-ORDER BATCH QUEUE', text: '1. Priya Nair, 9988776655, Flat 3B Rose Villa, Kochi, Kerala 682001, Prepaid 850\n\n2. Karthik R, 8877665544, 12 Lake View Street, Chennai 600001, COD 1200' },
];

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [copiedSample, setCopiedSample] = useState<number | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [gstin, setGstin] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [showGstModal, setShowGstModal] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        if (isMockMode) { if (active) { setProfile(getMockProfile()); setLogs(getMockLogs()); } return; }
        let { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) { await new Promise(r => setTimeout(r, 450)); session = (await supabase.auth.getSession()).data.session; }
        if (!session?.user) { router.push('/login'); return; }
        const res = await fetch('/api/profile', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify({ email: session.user.email, userId: session.user.id }) });
        const json = await res.json();
        const dbProf = json.profile;
        if (dbProf && active) {
          const isCore = ['core', 'pro', 'team'].includes(dbProf.plan);
          setProfile({ id: dbProf.id, email: dbProf.email || session.user.email || '', license_key: dbProf.license_key, plan: isCore ? 'pro' : 'free', rawPlan: dbProf.plan || 'free' });
        }
        const { data: dbLogs } = await supabase.from('sync_logs').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(50);
        if (dbLogs && active) setLogs(dbLogs);
      } finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [router]);

  const copyText = async (text: string, onDone: () => void) => {
    if (!text) return;
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    }
    onDone();
  };

  const handleExportCSV = () => {
    const rows = logs.length
      ? logs.map(l => [new Date(l.created_at).toISOString(), `"${(l.portal || l.portal_name || 'Web Form').replace(/"/g, '""')}"`, 'Filled'].join(','))
      : [`${new Date().toISOString()},"No external fills recorded yet",Ready`];
    const csv = ['Timestamp,Portal,Status', ...rows].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `xfill-dispatch-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const escHtml = (s: any) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const handleDownloadGSTInvoice = () => {
    const invNo = 'XF-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
    const dateStr = new Date().toLocaleDateString('en-IN');
    const amount = profile?.rawPlan === 'team' ? 1999 : 649;
    const base = (amount / 1.18).toFixed(2);
    const gst = (amount - Number(base)).toFixed(2);
    const html = `<!doctype html><html><head><title>GST Tax Invoice ${invNo}</title>
      <style>body{font-family:monospace;padding:40px;color:#000;max-width:720px;margin:auto}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border:1px solid #000;padding:10px;text-align:left;font-size:13px}.hdr{display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:16px}</style>
      </head><body>
      <div class="hdr"><div><strong>XFILL TECHNOLOGIES</strong><br/>SAC: 998314 (SaaS Software)<br/>Tamil Nadu, India</div><div style="text-align:right"><strong>TAX INVOICE</strong><br/>Invoice #: ${invNo}<br/>Date: ${dateStr}</div></div>
      <div style="margin-top:20px"><strong>BILLED TO:</strong><br/>${escHtml(companyName || profile?.email)}<br/>Email: ${escHtml(profile?.email)}<br/>${gstin ? 'GSTIN: ' + escHtml(gstin.toUpperCase()) : 'GSTIN: Unregistered / B2C'}</div>
      <table><tr><th>Description</th><th>Qty</th><th>Taxable (INR)</th><th>GST 18%</th><th>Total (INR)</th></tr>
      <tr><td>XFill ${profile?.rawPlan === 'team' ? 'Fleet (10 Workstations)' : 'Pro (2 Workstations)'} Subscription</td><td>1</td><td>₹${base}</td><td>₹${gst}</td><td><strong>₹${amount}.00</strong></td></tr></table>
      <p style="margin-top:24px;font-size:12px">Computer-generated GST Tax Invoice · License Key: ${escHtml(profile?.license_key || 'XF-ACTIVE')}</p>
      <script>window.print();</script></body></html>`;
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); }
  };

  if (loading) return <div className="min-h-screen bg-[#0b0d10] flex items-center justify-center font-mono-tech text-xs uppercase tracking-widest text-[#cbd5e1]">INITIALIZING WORKSPACE...</div>;
  const isCore = profile?.plan === 'pro';
  const fullKey = profile?.license_key || 'XF-FREE-ACTIVE';
  const maxDevices = profile?.rawPlan === 'team' ? 10 : 2;

  return (
    <div className="min-h-screen bg-[#0b0d10] text-white">
      <header className="sticky top-0 z-50 bg-[#0b0d10]/90 backdrop-blur-md border-b border-white/20">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 font-display font-bold text-lg tracking-[0.2em] uppercase">
            <img src="/boxlogo.svg" alt="XFill" className="w-7 h-7 border border-white/20" />
            <span>XFILL</span>
            <span className="font-mono-tech text-[10px] px-2 py-0.5 border border-white/20 text-[#cbd5e1]">COMMAND</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="hidden sm:inline font-mono-tech text-xs text-[#cbd5e1]">{profile?.email}</span>
            <a href="/extension.zip" download="XFill-Extension.zip" className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider bg-white hover:bg-[#cbd5e1] text-[#0f172a] px-4 py-2 transition"><Download className="w-3.5 h-3.5" /> EXTENSION (.ZIP)</a>
            <button onClick={async () => { if (!isMockMode) await supabase.auth.signOut(); router.push('/login'); }} className="inline-flex items-center gap-1 font-mono-tech text-xs uppercase text-[#cbd5e1] hover:text-white border border-white/20 px-3 py-2"><LogOut className="w-3.5 h-3.5" /> EXIT</button>
          </div>
        </div>
        </header>

      <main className="max-w-5xl mx-auto px-5 py-8 space-y-6">
        <div className="grid md:grid-cols-3 gap-5">
          <div className="md:col-span-2 bg-[#12151b] border border-white/20 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-wider text-white"><Key className="w-3.5 h-3.5" /> LICENSE KEY</span>
                <span className="font-mono-tech text-[10px] uppercase tracking-widest px-2.5 py-0.5 bg-white text-[#0f172a] font-bold">{isCore ? 'PRO ACTIVE' : '3-DAY TRIAL ACTIVE'}</span>
              </div>
              <p className="text-xs text-[#cbd5e1] mb-4">Open the <strong className="text-white">XFill</strong> Chrome extension, click <strong className="text-white">KEY</strong>, and paste this string.</p>
              <div className="flex items-center gap-3">
                <code className="flex-1 bg-[#0b0d10] text-white font-mono-tech text-xs sm:text-sm px-4 py-3 border border-white/20 overflow-x-auto select-all">{fullKey}</code>
                <button onClick={() => copyText(fullKey, () => { setCopied(true); setTimeout(() => setCopied(false), 2000); })} className="inline-flex items-center gap-1.5 px-5 py-3 bg-white hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-wider shrink-0 transition">{copied ? <><Check className="w-4 h-4" /> COPIED</> : <><Copy className="w-4 h-4" /> COPY KEY</>}</button>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between font-mono-tech text-[11px] text-[#cbd5e1]">
              <span className="inline-flex items-center gap-1.5"><Monitor className="w-3.5 h-3.5 text-white" /> WORKSTATION LIMIT: {maxDevices} COMPUTERS</span>
              <button
                type="button"
                onClick={async () => {
                  const { data: { session } } = await supabase.auth.getSession();
                  if (!session?.access_token) return;
                  await fetch("/api/reset-devices", {
                    method: "POST",
                    headers: { Authorization: "Bearer " + session.access_token },
                  });
                  alert("All bound workstations cleared. You can now activate XFill on your new computer.");
                }}
                className="underline text-white hover:text-[#CCCCCC] uppercase"
              >
                RESET DEVICES
              </button>
            </div>
          </div>

          <div className="bg-[#12151b] border border-white/20 p-6 flex flex-col justify-between">
            <div>
              <span className="font-mono-tech text-[10px] text-[#94a3b8] uppercase tracking-widest">TIER &amp; BILLING</span>
              <div className="mt-1.5 font-display text-2xl font-bold uppercase text-white">{isCore ? 'UNLIMITED PRO' : '3-DAY TRIAL'}</div>
              <p className="text-xs text-[#cbd5e1] mt-1.5">{isCore ? `Licensed for ${maxDevices} workstations.` : 'Unlimited fills for 3 days, then 15/day free forever.'}</p>
            </div>
            <div className="mt-4 space-y-2">
              {!isCore && <Link href="/#pricing" className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 bg-white text-[#0f172a] hover:bg-[#cbd5e1] font-display font-bold text-xs uppercase tracking-wider transition"><Sparkles className="w-3.5 h-3.5" /> UPGRADE PLAN</Link>}
              <button type="button" onClick={() => setShowGstModal(!showGstModal)} className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-4 border border-white/25 hover:border-white text-white font-mono-tech text-[11px] uppercase tracking-wider transition">
                <FileText className="w-3.5 h-3.5" /> GST TAX INVOICE
              </button>
            </div>
          </div>
        </div>

        {showGstModal && (
          <div className="bg-[#12151b] border border-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold uppercase tracking-wider">GENERATE GST TAX INVOICE (18% GST)</span>
              <button onClick={() => setShowGstModal(false)} className="font-mono-tech text-xs text-[#cbd5e1] hover:text-white">✕ CLOSE</button>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Company / Legal Name" className="px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white text-xs" />
              <input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="GSTIN (e.g. 33AABCU9603R1ZM)" maxLength={15} className="px-3.5 py-2.5 bg-[#0b0d10] border border-white/20 text-white text-xs uppercase font-mono-tech" />
              <button type="button" onClick={handleDownloadGSTInvoice} className="py-2.5 px-4 bg-white hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-wider">
                DOWNLOAD / PRINT INVOICE
              </button>
            </div>
          </div>
        )}

        <div key={formKey} className="bg-[#12151b] border border-white/20 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/20">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[#cbd5e1]"><FlaskConical className="w-3.5 h-3.5 text-white" /> SANDBOX // ZERO QUOTA USED</span>
              <h2 className="font-display text-lg font-bold uppercase tracking-wide text-white mt-0.5">TEST XFILL INJECTION</h2>
            </div>
            <button onClick={() => setFormKey(k => k + 1)} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-white/20 hover:border-white font-mono-tech text-xs uppercase text-white"><RotateCcw className="w-3.5 h-3.5" /> RESET</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {SAMPLES.map((s, idx) => (
              <div key={s.title} className="bg-[#0b0d10] p-4 border border-white/20 flex flex-col justify-between">
                <div><div className="font-mono-tech text-[11px] font-bold text-white mb-2">{s.title}</div><pre className="text-[11px] font-mono-tech text-[#cbd5e1] whitespace-pre-wrap leading-relaxed mb-3">{s.text}</pre></div>
                <button onClick={() => copyText(s.text, () => { setCopiedSample(idx); setTimeout(() => setCopiedSample(null), 2000); })} className="w-full py-2.5 px-3 bg-white hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition">{copiedSample === idx ? <><Check className="w-3.5 h-3.5" /> COPIED · OPEN EXTENSION</> : <><Copy className="w-3.5 h-3.5" /> COPY SAMPLE</>}</button>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-4 gap-3 text-xs pt-2">
            <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">NAME</label><input name="customerName" placeholder="Full Name" className="w-full px-3 py-2 bg-[#0b0d10] border border-white/20 text-white" /></div>
            <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">PHONE</label><input name="phone" maxLength={10} placeholder="10-digit mobile" className="w-full px-3 py-2 bg-[#0b0d10] border border-white/20 text-white" /></div>
            <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">PINCODE</label><input name="pincode" maxLength={6} placeholder="6-digit PIN" className="w-full px-3 py-2 bg-[#0b0d10] border border-white/20 text-white" /></div>
            <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">COD / PRICE</label><input name="price" placeholder="0.00" className="w-full px-3 py-2 bg-[#0b0d10] border border-white/20 text-white" /></div>
            <div className="sm:col-span-2"><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">STREET ADDRESS</label><input name="address1" placeholder="House / Street" className="w-full px-3 py-2 bg-[#0b0d10] border border-white/20 text-white" /></div>
            <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">CITY</label><input name="city" placeholder="Auto-filled from PIN" className="w-full px-3 py-2 bg-[#0b0d10] border border-white/20 text-white" /></div>
            <div><label className="block font-mono-tech text-[10px] uppercase text-[#cbd5e1] mb-1">STATE</label><input name="state" placeholder="Auto-filled from PIN" className="w-full px-3 py-2 bg-[#0b0d10] border border-white/20 text-white" /></div>
          </div>
        </div>

        <div className="bg-[#12151b] border border-white/20 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-white"><Activity className="w-4 h-4" /> DISPATCH LOGS ({logs.length})</div>
            <button onClick={handleExportCSV} className="inline-flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-wider transition"><Download className="w-3.5 h-3.5" /> EXPORT CSV</button>
          </div>
          {logs.length === 0 ? <div className="text-center py-8 font-mono-tech text-xs text-[#94a3b8]"><CheckCircle2 className="w-5 h-5 text-[#444444] mx-auto mb-2" />NO EXTERNAL PORTAL INJECTIONS LOGGED YET.</div> : <div className="divide-y divide-white/10 font-mono-tech text-xs">{logs.map((log, i) => (<div key={log.id || i} className="py-3 flex items-center justify-between"><span className="text-white truncate max-w-xs">{log.portal || log.portal_name || "Web Form"}</span><span className="text-[#94a3b8]">{new Date(log.created_at).toLocaleString()}</span></div>))}</div>}
        </div>
        <FounderFeedbackBox userEmail={profile?.email || ''} />
      </main>
    </div>
  );
}
