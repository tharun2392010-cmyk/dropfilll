'use client';

import React, { useEffect, useState } from 'react';
import { supabase, isMockMode } from '@/lib/supabase';
import { Inbox, RefreshCw } from 'lucide-react';

export default function FounderFeedbackBox({ userEmail }: { userEmail: string }) {
  const [items, setItems] = useState<any[]>([]);
  const [allowed, setAllowed] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const loadReports = async () => {
    setLoading(true);
    try {
      if (isMockMode) {
        setAllowed(true);
        const local = JSON.parse(localStorage.getItem('xfill_local_reports') || '[]');
        setItems(local);
        setLoading(false);
        return;
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) return;
      const res = await fetch('/api/report-issue', {
        headers: { Authorization: 'Bearer ' + session.access_token },
      });
      if (res.status === 403) {
        setAllowed(false);
        return;
      }
      const json = await res.json();
      setAllowed(true);
      setItems(json.items || []);
    } catch {} finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userEmail) loadReports();
  }, [userEmail]);

  if (!allowed) return null;

  return (
    <div className="bg-[#12151b] border border-white p-6">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/15">
        <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-[#f1f5f9]">
          <Inbox className="w-4 h-4" />
          <span>FOUNDER INBOX // USER PROBLEMS &amp; EXIT LOGS ({items.length})</span>
        </div>
        <button
          type="button"
          onClick={loadReports}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 hover:border-white font-mono-tech text-[11px] uppercase text-[#f1f5f9]"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          <span>REFRESH</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="py-6 text-center font-mono-tech text-xs text-[#64748b]">
          NO USER COMPLAINTS OR EXIT NOTES LOGGED YET.
        </div>
      ) : (
        <div className="divide-y divide-white/10">
          {items.map((item, idx) => (
            <div key={item.id || idx} className="py-4 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-wider">
                <span className="bg-[#e2e8f0] text-[#0f172a] px-2 py-0.5 font-bold">
                  {item.type || 'REPORT'} {item.reason ? `· ${item.reason}` : ''}
                </span>
                <span className="text-[#64748b]">
                  {item.created_at ? new Date(item.created_at).toLocaleString() : 'JUST NOW'}
                </span>
              </div>
              <p className="text-sm text-[#f1f5f9] leading-relaxed">{item.details}</p>
              {item.portal_url && (
                <div className="font-mono-tech text-xs text-[#94a3b8]">
                  CONTACT / URL: <span className="text-[#f1f5f9]">{item.portal_url}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
