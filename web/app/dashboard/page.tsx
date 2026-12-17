'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase, isMockMode, getMockProfile, getMockLogs } from '@/lib/supabase';
import { Key, Copy, Check, LogOut, Download, Sparkles, CheckCircle2, Activity, RotateCcw, FlaskConical } from 'lucide-react';

const SAMPLES = [
  { title: 'Sample 1 · Messy DM (PIN Auto-Lookup)', text: 'Riya Sharma, 9840123456\n42 Green Park Main, Near Metro Gate, 641402\nItem: Cotton Kurta Set · COD 1499' },
  { title: 'Sample 2 · Bulk 2-Order Batch', text: '1. Priya Nair, 9988776655, Flat 3B Rose Villa, Kochi, Kerala 682001, Prepaid 850\n\n2. Karthik R, 8877665544, 12 Lake View Street, Chennai 600001, COD 1200' },
];

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [copiedSample, setCopiedSample] = useState<number | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [loading, setLoading] = useState(true);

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
          setProfile({ id: dbProf.id, email: dbProf.email || session.user.email || '', license_key: dbProf.license_key, plan: isCore ? 'pro' : 'free' });
        }
        const { data: dbLogs } = await supabase.from('sync_logs').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(10);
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
    if (!logs.length) return;
    const csv = ['Date,Portal,Status', ...logs.map(l => [new Date(l.created_at).toISOString(), l.portal || l.portal_name || 'Web Form', 'Filled'].join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'dropfill-activity.csv'; a.click();
  };

  if (loading) return <div className="min-h-screen bg-[#f4fafc] flex items-center justify-center text-slate-600 text-sm font-semibold">Loading workspace...</div>;
  const isCore = profile?.plan === 'pro';
  const fullKey = profile?.license_key || 'DF-FREE-ACTIVE';

  return (
    <div className="min-h-screen bg-[#f4fafc] text-[#0f172a]">
      <header className="sticky top-0 z-50 bg-[#274488] border-b border-[#36569e] text-white">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 font-black text-xl sm:text-2xl tracking-wide">
            <span className="inline-flex items-center justify-center bg-white rounded-xl p-1 shadow-sm"><img src="/boxlogo.png" alt="DropFill" className="w-9 h-9 rounded-xl object-contain shadow-sm" /></span>
            <span>DropFill</span>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#09b4d2]/25 text-[#c7edf3] border border-[#5ce1e6]/40">Workspace</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-slate-400">{profile?.email}</span>
            <a href="/extension.zip" download="DropFill-Extension.zip" className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#09b4d2] hover:bg-[#089eb8] text-white px-3.5 py-1.5 rounded-full transition"><Download className="w-3.5 h-3.5" /> Extension (.zip)</a>
            <button onClick={async () => { if (!isMockMode) await supabase.auth.signOut(); router.push('/login'); }} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white bg-[#1d346b] border border-[#36569e] px-3 py-1.5 rounded-full"><LogOut className="w-3.5 h-3.5" /> Sign Out</button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-8 space-y-6">
        <div className="grid md:grid-cols-3 gap-5">
          <div className="md:col-span-2 bg-[#274488] text-white rounded-[24px] p-6 border border-[#36569e] shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5ce1e6]"><Key className="w-3.5 h-3.5" /> Your 3-Day Trial &amp; License Key</span>
              <span className="text-[11px] font-bold px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">{isCore ? 'Core Business' : '3-Day Unlimited Trial Active'}</span>
            </div>
            <p className="text-xs text-slate-400 mb-4">Click <strong>🔑 Key</strong> inside your DropFill Chrome extension and paste this key to unlock your 3-Day Unlimited Trial.</p>
            <div className="flex items-center gap-2.5">
              <code className="flex-1 bg-[#1d346b] text-emerald-300 font-mono text-xs sm:text-sm px-4 py-3 rounded-xl border border-[#36569e] overflow-x-auto select-all">{fullKey}</code>
              <button onClick={() => copyText(fullKey, () => { setCopied(true); setTimeout(() => setCopied(false), 2000); })} className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#09b4d2] hover:bg-[#089eb8] text-white font-bold text-xs shrink-0 transition">{copied ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy Key</>}</button>
            </div>
          </div>

          <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Account Status</span>
              <div className="mt-1.5 text-2xl font-extrabold text-[#0f172a]">{isCore ? 'Unlimited Core' : '3-Day Trial'}</div>
              <p className="text-xs text-slate-500 mt-1">{isCore ? 'Unlimited daily autofills active.' : 'Unlimited fills for 3 days, then 15/day free forever.'}</p>
            </div>
            {!isCore && <Link href="/#pricing" className="mt-4 inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-full bg-[#274488] hover:bg-slate-800 text-white font-bold text-xs transition"><Sparkles className="w-3.5 h-3.5 text-amber-400" /> View Core Plans</Link>}
          </div>
        </div>

        <div key={formKey} className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#09b4d2]"><FlaskConical className="w-3.5 h-3.5" /> Interactive Test Lab · Zero Quota Used</span>
              <h2 className="text-lg font-extrabold text-[#0f172a]">Test DropFill Right Here</h2>
            </div>
            <button onClick={() => setFormKey(k => k + 1)} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f4fafc] hover:bg-slate-200 text-xs font-bold text-[#0f172a]"><RotateCcw className="w-3.5 h-3.5" /> Reset Test Form</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {SAMPLES.map((s, idx) => (
              <div key={s.title} className="bg-[#f4fafc] rounded-2xl p-4 border border-slate-200/80 flex flex-col justify-between">
                <div><div className="text-xs font-extrabold text-[#0f172a] mb-1.5">{s.title}</div><pre className="text-[11px] font-mono text-slate-700 whitespace-pre-wrap leading-relaxed mb-3">{s.text}</pre></div>
                <button onClick={() => copyText(s.text, () => { setCopiedSample(idx); setTimeout(() => setCopiedSample(null), 2000); })} className="w-full py-2 px-3 rounded-full bg-[#09b4d2] hover:bg-[#089eb8] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition">{copiedSample === idx ? <><Check className="w-3.5 h-3.5" /> Copied! Open Extension → Parse</> : <><Copy className="w-3.5 h-3.5" /> Copy Sample Order</>}</button>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-4 gap-3 text-xs pt-2">
            <div><label className="block font-bold mb-1">Customer Name</label><input name="customerName" placeholder="Full Name" className="w-full px-3 py-2 rounded-xl bg-[#f4fafc] border border-slate-200" /></div>
            <div><label className="block font-bold mb-1">Mobile #</label><input name="phone" maxLength={10} placeholder="10-digit mobile" className="w-full px-3 py-2 rounded-xl bg-[#f4fafc] border border-slate-200" /></div>
            <div><label className="block font-bold mb-1">Pincode</label><input name="pincode" maxLength={6} placeholder="6-digit PIN" className="w-full px-3 py-2 rounded-xl bg-[#f4fafc] border border-slate-200" /></div>
            <div><label className="block font-bold mb-1">COD / Price</label><input name="price" placeholder="0.00" className="w-full px-3 py-2 rounded-xl bg-[#f4fafc] border border-slate-200" /></div>
            <div className="sm:col-span-2"><label className="block font-bold mb-1">Street Address</label><input name="address1" placeholder="House / Street" className="w-full px-3 py-2 rounded-xl bg-[#f4fafc] border border-slate-200" /></div>
            <div><label className="block font-bold mb-1">City / District</label><input name="city" placeholder="Auto-filled from PIN" className="w-full px-3 py-2 rounded-xl bg-[#f4fafc] border border-slate-200" /></div>
            <div><label className="block font-bold mb-1">State</label><input name="state" placeholder="Auto-filled from PIN" className="w-full px-3 py-2 rounded-xl bg-[#f4fafc] border border-slate-200" /></div>
          </div>
        </div>
        <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0f172a]"><Activity className="w-4 h-4 text-[#09b4d2]" /> Recent Dispatch Activity</div>
            {logs.length > 0 && <button onClick={handleExportCSV} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f4fafc] hover:bg-slate-200 text-xs font-bold text-[#0f172a]"><Download className="w-3.5 h-3.5 text-[#09b4d2]" /> Export CSV</button>}
          </div>
          {logs.length === 0 ? <div className="text-center py-8 text-xs text-slate-500"><CheckCircle2 className="w-6 h-6 text-slate-300 mx-auto mb-2" />No external portal fills recorded yet.</div> : <div className="divide-y divide-slate-100 text-xs">{logs.map((log, i) => (<div key={log.id || i} className="py-3 flex items-center justify-between"><span className="font-semibold text-[#0f172a] truncate max-w-xs">{log.portal || log.portal_name || "Web Form"}</span><span className="text-slate-400">{new Date(log.created_at).toLocaleString()}</span></div>))}</div>}
        </div>
      </main>
    </div>
  );
}
