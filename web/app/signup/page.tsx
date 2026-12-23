'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase, isMockMode } from '@/lib/supabase';
import { ArrowLeft, Check } from 'lucide-react';

function SignUpForm() {
  const router = useRouter();
  useEffect(() => {
    if (isMockMode) {
      if (localStorage.getItem("dropfill_mock_profile")) router.replace("/dashboard");
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) router.replace("/dashboard");
    });
  }, [router]);

  const searchParams = useSearchParams();
  const initialPlan = searchParams.get('plan') === 'core' ? 'core' : 'free';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      if (isMockMode) {
        const profile = { id: 'mock-id', email: 'google-user@example.com', license_key: 'XFILL-DEMO-KEY', plan: 'free', syncs_used: 0, sync_limit: 15 };
        localStorage.setItem('dropfill_mock_profile', JSON.stringify(profile));
        router.push(initialPlan === 'core' ? '/dashboard?upgrade=core' : '/dashboard');
        return;
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/dashboard` },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Sign-up failed.');
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isMockMode) {
        const profile = { id: 'mock-id', email: email || 'user@business.com', license_key: 'XFILL-DEMO-KEY', plan: 'free', syncs_used: 0, sync_limit: 15 };
        localStorage.setItem('dropfill_mock_profile', JSON.stringify(profile));
        router.push(initialPlan === 'core' ? '/dashboard?upgrade=core' : '/dashboard');
        return;
      }
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      router.push(initialPlan === 'core' ? '/dashboard?upgrade=core' : '/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to create account.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0d10] text-[#f1f5f9] flex flex-col justify-center items-center p-5">
      <div className="w-full max-w-[420px]">
        <Link href="/" className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-widest text-[#7c8798] hover:text-[#f1f5f9] mb-6 transition">
          <ArrowLeft className="w-3.5 h-3.5" /> XFILL HOME
        </Link>

        <div className="bg-[#12151b] border border-white/20 p-8">
          <div className="flex flex-col items-center text-center mb-6">
            <img src="/boxlogo.svg" alt="XFill" className="w-12 h-12 mb-4 border border-white/20" />
            <h1 className="font-display text-2xl font-bold uppercase tracking-wider">CREATE XFILL ID</h1>
            <p className="font-mono-tech text-[11px] text-[#7c8798] mt-1">3-DAY UNLIMITED TRIAL · ZERO CARD REQUIRED</p>
          </div>

          {error && (
            <div className="mb-4 p-3 border border-red-500/50 bg-red-950/30 font-mono-tech text-xs text-red-400 text-center">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 border border-white/25 bg-[#0b0d10] hover:bg-[#e2e8f0] hover:text-[#0f172a] text-[#f1f5f9] font-display font-bold text-xs uppercase tracking-[0.15em] transition disabled:opacity-50"
          >
            <span>CONTINUE WITH GOOGLE</span>
          </button>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
            <div className="relative flex justify-center font-mono-tech text-[10px]"><span className="bg-[#12151b] px-3 text-[#64748b]">OR</span></div>
          </div>

          <form onSubmit={handleSignUp} className="space-y-3.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work email"
              className="w-full px-4 py-3 bg-[#0b0d10] border border-white/20 text-[#f1f5f9] text-sm focus:border-white outline-none transition"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (6+ chars)"
              className="w-full px-4 py-3 bg-[#0b0d10] border border-white/20 text-[#f1f5f9] text-sm focus:border-white outline-none transition"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-[0.18em] transition disabled:opacity-50"
            >
              {loading ? 'INITIALIZING...' : 'CREATE ACCOUNT'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/10 space-y-2 font-mono-tech text-[11px] text-[#94a3b8]">
            <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#f1f5f9]" /> 15 fills/day free forever after trial</div>
            <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#f1f5f9]" /> Instant license key in workspace</div>
          </div>

          <p className="mt-5 text-center font-mono-tech text-xs text-[#7c8798]">
            HAVE AN ACCOUNT?{' '}
            <Link href="/login" className="text-[#f1f5f9] underline">
              SIGN IN
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0b0d10]" />}>
      <SignUpForm />
    </Suspense>
  );
}
