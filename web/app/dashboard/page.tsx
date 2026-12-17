'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase, isMockMode, getMockProfile, getMockLogs, UserProfile, SyncLogEntry } from '@/lib/supabase';
import { Key, Copy, Check, LogOut, Download, Sparkles, CheckCircle2, Activity } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        if (isMockMode) {
          if (!active) return;
          setProfile(getMockProfile());
          setLogs(getMockLogs());
          return;
        }
        const { data: { session } } = await supabase.auth.getSession();
        const user = session?.user;
        if (!user) {
          router.push('/login');
          return;
        }
        let { data: dbProf } = await supabase
          .from('profiles')
          .select('id, email, license_key, plan, credits_remaining')
          .eq('id', user.id)
          .single();

        if (!dbProf) {
          const arr = new Uint8Array(12);
          crypto.getRandomValues(arr);
          const hex = Array.from(arr, b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
          const newKey = `DF-FREE-${hex}`;
          const { data: created } = await supabase
            .from('profiles')
            .insert({ id: user.id, email: user.email, license_key: newKey, plan: 'free', credits_remaining: 15 })
            .select('id, email, license_key, plan, credits_remaining')
            .single();
          dbProf = created;
        }

        if (dbProf && active) {
          const isCore = dbProf.plan === 'core' || dbProf.plan === 'pro' || dbProf.plan === 'team';
          setProfile({
            id: dbProf.id,
            email: dbProf.email || user.email || '',
            license_key: dbProf.license_key,
            plan: isCore ? 'pro' : 'free',
            syncs_used: isCore ? 0 : Math.max(0, 15 - (dbProf.credits_remaining ?? 15)),
            sync_limit: isCore ? 999999 : 15,
          } as any);
        }

        const { data: dbLogs } = await supabase
          .from('sync_logs')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10);

        if (dbLogs && active) {
          setLogs(dbLogs as any[]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => { active = false; };
  }, [router]);

  const handleCopyKey = () => {
    if (!(profile?.licenseKey || profile?.license_key)) return;
    navigator.clipboard.writeText((profile.licenseKey || profile.license_key));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSignOut = async () => {
    if (!isMockMode) await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center text-[#6e6e73] text-sm font-medium">
        Loading workspace...
      </div>
    );
  }

  const isCore = profile?.plan === 'pro';

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/[0.08]">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-[17px] tracking-tight">
            <img src="/boxlogo.png" alt="DropFill" className="w-6 h-6 rounded-md" />
            <span>DropFill</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs text-[#6e6e73]">{profile?.email}</span>
            <button onClick={handleSignOut} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#424245] hover:text-[#1d1d1f] bg-[#f5f5f7] px-3.5 py-1.5 rounded-full transition">
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-10 space-y-6">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white rounded-[24px] border border-black/[0.07] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0071e3]">
                <Key className="w-3.5 h-3.5" /> Extension License Key
              </span>
              <span className={`text-[11px] font-semibold px-3 py-0.5 rounded-full ${isCore ? 'bg-amber-100 text-amber-800' : 'bg-[#0071e3]/10 text-[#0071e3]'}`}>
                {isCore ? 'Core Business' : 'Starter Plan'}
              </span>
            </div>
            <p className="text-xs text-[#6e6e73] mb-4">
              Paste this key inside the DropFill Chrome extension to activate 1-click autofills.
            </p>
            <div className="flex items-center gap-2.5">
              <code className="flex-1 bg-[#f5f5f7] text-[#1d1d1f] font-mono text-xs sm:text-sm px-4 py-3 rounded-2xl border border-black/[0.06] overflow-x-auto">
                {(profile?.licenseKey || profile?.license_key) || 'DF-LOADING...'}
              </code>
              <button onClick={handleCopyKey} className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white font-semibold text-xs shrink-0 transition">
                {copied ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy Key</>}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-[24px] border border-black/[0.07] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold text-[#86868b]">Daily Autofills</span>
              <div className="mt-1.5 text-3xl font-bold tracking-tight text-[#1d1d1f]">
                {isCore ? 'Unlimited' : `${profile?.syncs_used ?? 0} / 15`}
              </div>
              <p className="text-xs text-[#6e6e73] mt-1">
                {isCore ? 'No daily caps active.' : 'Resets every 24 hours.'}
              </p>
            </div>
            {!isCore && (
              <Link href="/#pricing" className="mt-4 inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-full bg-[#1d1d1f] hover:bg-black text-white font-semibold text-xs transition">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Upgrade to Unlimited
              </Link>
            )}
          </div>
        </div>

        <div className="bg-white rounded-[24px] border border-black/[0.07] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <h2 className="text-base font-bold mb-4">Quick Start · Connect in 60 Seconds</h2>
          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            <div className="bg-[#f5f5f7] rounded-2xl p-4">
              <div className="font-bold text-[#1d1d1f] mb-1">1. Download Extension</div>
              <p className="text-[#6e6e73] leading-relaxed mb-3">Download the Chrome package and load unpacked in chrome://extensions.</p>
              <a href="https://github.com" className="inline-flex items-center gap-1.5 text-white font-semibold bg-[#0071e3] hover:bg-[#0077ed] px-3.5 py-1.5 rounded-full">
                <Download className="w-3.5 h-3.5" /> Download ZIP
              </a>
            </div>
            <div className="bg-[#f5f5f7] rounded-2xl p-4">
              <div className="font-bold text-[#1d1d1f] mb-1">2. Paste License Key</div>
              <p className="text-[#6e6e73] leading-relaxed">Click the DropFill icon in Chrome and paste the license key copied above.</p>
            </div>
            <div className="bg-[#f5f5f7] rounded-2xl p-4">
              <div className="font-bold text-[#1d1d1f] mb-1">3. 1-Click Autofill</div>
              <p className="text-[#6e6e73] leading-relaxed">Paste any order message or sheet row and click Auto-Fill on your portal.</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[24px] border border-black/[0.07] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1d1d1f] mb-4">
            <Activity className="w-4 h-4 text-[#0071e3]" /> Recent Activity
          </div>
          {logs.length === 0 ? (
            <div className="text-center py-8 text-xs text-[#6e6e73]">
              <CheckCircle2 className="w-6 h-6 text-[#86868b] mx-auto mb-2" />
              No autofills recorded yet. Use the Chrome extension on any web form to see live activity here.
            </div>
          ) : (
            <div className="divide-y divide-black/[0.06] text-xs">
              {logs.map((log, i) => (
                <div key={log.id || i} className="py-3 flex items-center justify-between">
                  <span className="font-medium text-[#1d1d1f] truncate max-w-xs">{((log.portal || log.portal_name) || log.portal_name) || 'Web Form'}</span>
                  <span className="text-[#86868b]">{new Date(log.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
