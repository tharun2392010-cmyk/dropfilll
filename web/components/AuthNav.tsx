'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase, isMockMode } from '@/lib/supabase';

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

  if (signedIn) {
    return (
      <Link
        href="/dashboard"
        className="font-display text-xs font-bold uppercase tracking-[0.14em] bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#0f172a] px-5 py-2.5 transition"
      >
        DASHBOARD →
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <Link
        href="/login"
        className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#94a3b8] hover:text-[#f1f5f9] px-2 py-1 transition"
      >
        SIGN IN
      </Link>
      <Link
        href="/signup"
        className="font-display text-xs font-bold uppercase tracking-[0.14em] bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#0f172a] px-5 py-2.5 transition"
      >
        3-DAY TRIAL
      </Link>
    </div>
  );
}
