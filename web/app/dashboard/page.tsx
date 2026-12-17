'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase, isMockMode, getMockProfile, getMockLogs, UserProfile, SyncLogEntry } from '@/lib/supabase';
import { Key, Copy, Check, LogOut, Download, Sparkles, CheckCircle2, Activity } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [logs, setLogs] = useState<SyncLogEntry[]>([]);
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
            plan: isCore ? 'core' : 'free',
            syncs_used: isCore ? 0 : Math.max(0, 15 - (dbProf.credits_remaining ?? 15)),
            sync_limit: isCore ? 999999 : 15,
          });
        }

        const { data: dbLogs } = await supabase
          .from('sync_logs')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10);

        if (dbLogs && active) {
          setLogs(dbLogs as SyncLogEntry[]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => { active = false; };
  }, [router]);

  const handleCopyKey = () => {
    if (!profile?.license_key) return;
    navigator.clipboard.writeText(profile.license_key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSignOut = async () => {
    if (!isMockMode) await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 text-sm font-semibold">
        Loading workspace...
      </div>
    );
  }

  const isCore = profile?.plan === 'core';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-extrabold text-lg">
            <img src="/boxlogo.png" alt="DropFill" className="w-7 h-7 rounded-md" />
            <span>DropFill</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs text-slate-400">{profile?.email}</span>
            <button onClick={handleSignOut} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-lg transition">
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {/* Top License Key & Plan Row */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-600">
                <Key className="w-3.5 h-3.5" /> Your Extension License Key
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${isCore ? 'bg-amber-100 text-amber-800' : 'bg-blue-50 text-blue-700'}`}>
                {isCore ? '◆ Core Business' : 'Starter Freemium'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Paste this key inside the DropFill Chrome extension to activate 1-click autofills.
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-slate-950 text-emerald-400 font-mono text-xs sm:text-sm px-4 py-3 rounded-xl overflow-x-auto">
                {profile?.license_key || 'DF-LOADING...'}
              </code>
              <button onClick={handleCopyKey} className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shrink-0 transition">
                {copied ? <><Check className="w-4 h-4" /> Copied</> : <><Copy className="w-4 h-4" /> Copy Key</>}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Daily Autofill Quota</span>
              <div className="mt-2 text-3xl font-extrabold text-slate-900">
                {isCore ? 'Unlimited' : `${profile?.syncs_used ?? 0} / 15`}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {isCore ? 'Zero daily row caps active.' : 'Resets every 24 hours automatically.'}
              </p>
            </div>
            {!isCore && (
              <Link href="/#pricing" className="mt-4 inline-flex items-center justify-center gap-1.5 w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Upgrade to Unlimited
              </Link>
            )}
          </div>
        </div>

        {/* Clear 3-Step Quick Start */}
        <div className="bg-slate-950 text-white rounded-2xl p-6 border border-slate-800">
          <h2 className="text-base font-extrabold mb-4">Quick Start: Connect Chrome Extension in 60 Seconds</h2>
          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="font-extrabold text-blue-400 mb-1">1. Install Extension</div>
              <p className="text-slate-400 leading-relaxed mb-3">Download the DropFill Chrome extension package and load it into Chrome.</p>
              <a href="https://github.com" className="inline-flex items-center gap-1.5 text-white font-bold bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-lg">
                <Download className="w-3.5 h-3.5" /> Download Extension
              </a>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="font-extrabold text-emerald-400 mb-1">2. Paste License Key</div>
              <p className="text-slate-400 leading-relaxed">Click the DropFill icon in your Chrome toolbar and paste the key copied above.</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="font-extrabold text-amber-400 mb-1">3. Paste &amp; 1-Click Fill</div>
              <p className="text-slate-400 leading-relaxed">Paste any order DM, CSV, or sheet row and click Auto-Fill on your shipping portal.</p>
            </div>
          </div>
        </div>

        {/* Recent Autofill Activity */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 mb-4">
            <Activity className="w-4 h-4 text-blue-600" /> Recent Extension Activity
          </div>
          {logs.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              <CheckCircle2 className="w-6 h-6 text-slate-300 mx-auto mb-2" />
              No autofills recorded yet. Use the Chrome extension on any web form to see live logs here.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {logs.map((log, i) => (
                <div key={log.id || i} className="py-2.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-800 truncate max-w-xs">{log.portal || 'Web Form'}</span>
                  <span className="text-slate-400">{new Date(log.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
