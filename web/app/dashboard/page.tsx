'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase, isMockMode, getMockProfile, updateMockProfile, getMockLogs, addMockLog, UserProfile, SyncLogEntry } from '@/lib/supabase';
import { RefreshCw, Key, Copy, Check, LogOut, Plus, ArrowRight, Zap } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [logs, setLogs] = useState<SyncLogEntry[]>([]);
  const [copied, setCopied] = useState(false);
  const [simulating, setSimulating] = useState(false);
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
          setProfile({
            id: dbProf.id,
            email: dbProf.email || user.email || '',
            licenseKey: dbProf.license_key,
            plan: (dbProf.plan === 'core' || dbProf.plan === 'pro') ? 'pro' : 'free',
            creditsRemaining: dbProf.credits_remaining ?? 15,
          });
        }

        const { data: dbLogs } = await supabase
          .from('sync_logs')
          .select('id, user_id, portal, status, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20);

        if (dbLogs && active) {
          setLogs(dbLogs.map((l: any) => ({
            id: l.id,
            userId: l.user_id,
            orderId: l.id.slice(0, 8).toUpperCase(),
            portalUrl: l.portal || 'web-form',
            status: l.status === 'failed' ? 'failed' : 'success',
            timestamp: l.created_at,
          })));
        }
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => { active = false; };
  }, [router]);

  const handleCopyKey = () => {
    if (!profile) return;
    navigator.clipboard.writeText(profile.licenseKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulateSync = () => {
    if (!profile) return;
    setSimulating(true);
    setTimeout(() => {
      const newLog = addMockLog({
        userId: profile.id,
        orderId: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
        portalUrl: 'https://supplier-portal.com/orders',
        status: Math.random() > 0.1 ? 'success' : 'failed',
      });
      setLogs([newLog, ...logs]);

      if (profile.plan === 'free' && profile.creditsRemaining > 0) {
        const updated = { ...profile, creditsRemaining: profile.creditsRemaining - 1 };
        setProfile(updated);
        updateMockProfile(updated);
      }
      setSimulating(false);
    }, 600);
  };

  const handleSignOut = async () => {
    if (!isMockMode) {
      await supabase.auth.signOut();
    }
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center space-x-2 text-blue-600">
          <RefreshCw className="w-6 h-6 animate-spin" />
          <span className="font-semibold">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-2">
              <div className="bg-blue-600 text-white p-2 rounded-lg font-bold flex items-center justify-center">
                <RefreshCw className="w-5 h-5" />
              </div>
              <span className="text-xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-600 bg-clip-text text-transparent">
                DropFill
              </span>
            </Link>
            <span className="text-xs bg-slate-100 text-slate-600 font-medium px-2.5 py-1 rounded-full">
              Dashboard
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-slate-600 hidden sm:inline">
              {profile?.email}
            </span>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center text-sm font-medium text-slate-700 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4 mr-1.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow w-full space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-900 to-slate-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center">
          <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 mb-6 md:mb-0">
            <div className="inline-flex items-center space-x-2 bg-blue-500/20 text-sky-300 px-3 py-1 rounded-full text-xs font-semibold mb-3">
              <Zap className="w-3.5 h-3.5" />
              <span>{profile?.plan !== 'free' ? '◆ DropFill Core' : 'Starter + 3-Day Core Trial'}</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Welcome back, Fulfillment Pro</h1>
            <p className="mt-2 text-slate-300 text-sm max-w-xl">
              Manage your Chrome extension license key, track real-time sync logs, and automate your supplier order portals effortlessly.
            </p>
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 w-full md:w-auto">
            <button
              onClick={handleSimulateSync}
              disabled={simulating || (profile?.plan === 'free' && profile.creditsRemaining <= 0)}
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-all disabled:opacity-50"
            >
              {simulating ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
              Simulate Test Sync
            </button>
          </div>
        </div>

        {/* Stats & License Key Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Credits Remaining Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-slate-600">Remaining Sync Credits</span>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${profile?.plan !== 'free' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                  {profile?.plan !== 'free' ? 'Unlimited' : `${profile?.creditsRemaining} / 15`}
                </span>
              </div>
              <div className="text-3xl font-extrabold text-slate-900 mb-2">
                {profile?.plan !== 'free' ? '∞' : profile?.creditsRemaining}
              </div>
              <p className="text-xs text-slate-500">
                {profile?.plan === 'free' ? 'Upgrade to DropFill Core ($9/mo) for unlimited daily autofills.' : 'DropFill Core active — unlimited daily autofills unlocked.'}
              </p>
            </div>
            {profile?.plan === 'free' && (
              <div className="mt-6">
                <Link
                  href="/signup?plan=core"
                  className="w-full inline-flex justify-center items-center py-2.5 px-4 rounded-xl text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
                >
                  Upgrade to Core <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </div>
            )}
          </div>

          {/* License Key Box Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm md:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                    <Key className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Chrome Extension License Key</h3>
                </div>
                <span className="text-xs text-slate-500">Use this key in your WXT extension settings</span>
              </div>
              <p className="text-xs text-slate-600 mb-4">
                Paste this secure API license key into the DropFill Chrome extension popup to link your browser to your SaaS account and sync quota.
              </p>
              <div className="flex items-center space-x-3 bg-slate-50 border border-slate-200 p-3 rounded-xl font-mono text-sm text-slate-800">
                <span className="flex-grow select-all font-semibold tracking-wide">
                  {profile?.licenseKey || 'STP-FREE-XXXX-XXXX'}
                </span>
                <button
                  onClick={handleCopyKey}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
                >
                  {copied ? <Check className="w-4 h-4 mr-1.5" /> : <Copy className="w-4 h-4 mr-1.5" />}
                  {copied ? 'Copied!' : 'Copy Key'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sync History Log Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Sync History Log</h3>
              <p className="text-xs text-slate-500">Real-time record of all orders submitted via Chrome extension or simulation.</p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg font-medium">
              Total Syncs Recorded: {logs.length}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Order ID</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Portal URL</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Timestamp</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200 text-sm">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                      No sync logs recorded yet. Click "Simulate Test Sync" above or use the Chrome extension.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-900">
                        {log.orderId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-600 text-xs font-mono">
                        {log.portalUrl}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          log.status === 'success'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {log.status === 'success' ? 'Success' : 'Failed'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-sm text-slate-500">
          <div className="flex items-center space-x-2 mb-3 sm:mb-0">
            <span className="font-bold text-slate-900">DropFill SaaS</span>
            <span>• Secure Order Sync</span>
          </div>
          <div className="flex space-x-6">
            <Link href="/" className="hover:text-blue-600">Home</Link>
            <Link href="/login" className="hover:text-blue-600">Sign In</Link>
            <Link href="/signup" className="hover:text-blue-600">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
