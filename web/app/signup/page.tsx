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
        const profile = { id: 'mock-id', email: 'google-user@example.com', license_key: 'DROPFILL-DEMO-KEY', plan: 'free', syncs_used: 0, sync_limit: 15 };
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
      setError(err.message || 'Google sign-up failed.');
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isMockMode) {
        const profile = { id: 'mock-id', email: email || 'user@business.com', license_key: 'DROPFILL-DEMO-KEY', plan: 'free', syncs_used: 0, sync_limit: 15 };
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
    <div className="min-h-screen bg-[#274488] text-slate-900 flex flex-col justify-center items-center p-5">
      <div className="w-full max-w-[400px]">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6e6e73] hover:text-slate-900 mb-6 transition">
          <ArrowLeft className="w-3.5 h-3.5" /> DropFill Home
        </Link>

        <div className="bg-white rounded-[28px] border border-black/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.05)] p-8">
          <div className="flex flex-col items-center text-center mb-6">
            <span className="inline-flex items-center justify-center bg-white rounded-xl p-1 shadow-sm"><img src="/boxlogo.png" alt="DropFill" className="w-14 h-14 rounded-2xl mb-3 shadow-sm object-contain [image-rendering:-webkit-optimize-contrast]" /></span>
            <h1 className="text-2xl font-bold tracking-tight">Create your DropFill ID</h1>
            <p className="text-xs text-[#6e6e73] mt-1">3-day full Core trial · No card needed</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 text-center">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-full border border-black/15 bg-white hover:bg-[#274488] text-slate-900 font-semibold text-sm transition disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
              <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>
              <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"/>
              <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-black/[0.08]" /></div>
            <div className="relative flex justify-center text-[11px]"><span className="bg-white px-3 text-[#86868b]">or</span></div>
          </div>

          <form onSubmit={handleSignUp} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work email"
              className="w-full px-4 py-3 rounded-2xl bg-[#274488] border border-transparent focus:bg-white focus:border-[#09b4d2] text-sm outline-none transition"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create password (6+ chars)"
              className="w-full px-4 py-3 rounded-2xl bg-[#274488] border border-transparent focus:bg-white focus:border-[#09b4d2] text-sm outline-none transition"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-full bg-[#09b4d2] hover:bg-[#089eb8] text-white font-semibold text-sm transition disabled:opacity-50"
            >
              {loading ? 'Creating ID...' : 'Create Free Account'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-black/[0.06] space-y-1.5 text-[11px] text-[#6e6e73]">
            <div className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-[#09b4d2]" /> 15 autofills/day free forever after trial</div>
            <div className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-[#09b4d2]" /> Instant license key ready in your dashboard</div>
          </div>

          <p className="mt-5 text-center text-xs text-[#6e6e73]">
            Already have a DropFill ID?{' '}
            <Link href="/login" className="font-semibold text-[#09b4d2] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#274488]" />}>
      <SignUpForm />
    </Suspense>
  );
}
