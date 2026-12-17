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
      <Link href="/dashboard" className="text-[13px] font-semibold bg-[#09b4d2] hover:bg-[#089eb8] text-white px-4 py-1.5 rounded-full transition">
        Open Dashboard →
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link href="/login" className="text-[13px] font-medium text-[#424245] hover:text-[#1d1d1f] px-2.5 py-1">
        Sign In
      </Link>
      <Link href="/signup" className="text-[13px] font-semibold bg-[#09b4d2] hover:bg-[#089eb8] text-white px-4 py-1.5 rounded-full transition">
        Get 3-Day Trial
      </Link>
    </div>
  );
}
