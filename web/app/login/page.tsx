'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase, isMockMode, updateMockProfile, getMockProfile } from '@/lib/supabase';
import { ArrowLeft, ShieldCheck, Zap } from 'lucide-react';

export default function LoginPage() {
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

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      if (isMockMode) {
        updateMockProfile(getMockProfile('google-user@example.com'));
        router.push('/dashboard');
        return;
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/dashboard` },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isMockMode) {
        updateMockProfile(getMockProfile(email || 'user@business.com'));
        router.push('/dashboard');
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid credentials.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0d10] text-[#f1f5f9] flex flex-col justify-center items-center p-5">
      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-widest text-[#7c8798] hover:text-[#f1f5f9] mb-6 transition">
          <ArrowLeft className="w-3.5 h-3.5" /> XFILL HOME
        </Link>

        <div className="bg-[#12151b] border border-white/20 p-7 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <img src="/boxlogo.svg" alt="XFill" className="w-8 h-8 border border-white/20" />
            <div>
              <h1 className="font-display text-xl font-bold uppercase tracking-wider text-[#f1f5f9]">SIGN IN</h1>
              <p className="font-mono-tech text-[11px] text-[#7c8798]">ACCESS LICENSE KEY &amp; TELEMETRY</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 border border-red-500/50 bg-red-950/30 font-mono-tech text-xs text-red-400">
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

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
            <div className="relative flex justify-center font-mono-tech text-[10px] uppercase tracking-widest"><span className="bg-[#12151b] px-3 text-[#64748b]">OR EMAIL</span></div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-widest text-[#94a3b8] mb-1.5">EMAIL</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@domain.com"
                className="w-full px-3.5 py-3 bg-[#0b0d10] border border-white/20 text-[#f1f5f9] text-sm focus:border-white outline-none"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-widest text-[#94a3b8] mb-1.5">PASSWORD</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-3 bg-[#0b0d10] border border-white/20 text-[#f1f5f9] text-sm focus:border-white outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-[0.18em] transition disabled:opacity-50"
            >
              {loading ? 'AUTHENTICATING...' : 'SIGN IN →'}
            </button>
          </form>

          <p className="mt-6 text-center font-mono-tech text-xs text-[#7c8798]">
            NO ACCOUNT?{' '}
            <Link href="/signup" className="text-[#f1f5f9] underline">
              CREATE XFILL ID
            </Link>
          </p>
        </div>

        <div className="mt-5 flex items-center justify-center gap-6 font-mono-tech text-[10px] uppercase tracking-widest text-[#64748b]">
          <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-[#f1f5f9]" /> ENCRYPTED</span>
          <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-[#f1f5f9]" /> INSTANT KEY</span>
        </div>
      </div>
    </div>
  );
}
