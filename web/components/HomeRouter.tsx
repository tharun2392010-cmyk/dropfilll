'use client';

import React, { useEffect, useState } from 'react';
import { supabase, isMockMode } from '@/lib/supabase';
import DashboardPage from '../app/dashboard/page';

export default function HomeRouter({ landing }: { landing: React.ReactNode }) {
  const [isSubscriber, setIsSubscriber] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    async function checkAuth() {
      if (isMockMode) {
        if (active) setIsSubscriber(!!localStorage.getItem('dropfill_mock_profile'));
        return;
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (active) setIsSubscriber(!!session?.user);
    }
    checkAuth();

    const { data: sub } = supabase.auth.onAuthStateChange((_ev, session) => {
      if (active) setIsSubscriber(!!session?.user);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (isSubscriber) {
    return <DashboardPage />;
  }

  return <>{landing}</>;
}
