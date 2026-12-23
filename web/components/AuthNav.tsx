'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, isMockMode } from '@/lib/supabase';
import ThemeToggle from './ThemeToggle';

export default function AuthNav() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    if (isMockMode) {
      setSignedIn(!!localStorage.getItem('dropfill_mock_profile'));
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) setSignedIn(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
      setSignedIn(!!session?.user);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <div className="flex items-center gap-3">
      {signedIn ? (
        <Link
          href="/dashboard"
          className="font-display text-xs font-bold uppercase tracking-[0.14em] bg-white text-[#0f172a] px-4 py-2 transition"
        >
          DASHBOARD →
        </Link>
      ) : (
        <>
          <Link
            href="/login"
            className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#cbd5e1] hover:text-white px-2 py-1 transition"
          >
            SIGN IN
          </Link>
          <Link
            href="/signup"
            className="font-display text-xs font-bold uppercase tracking-[0.14em] bg-white text-[#0f172a] px-4 py-2 transition"
          >
            3-DAY TRIAL
          </Link>
        </>
      )}
      <ThemeToggle />
    </div>
  );
}
