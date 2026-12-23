import React, { useState, useEffect } from 'react';
import { parseAnyClipboardData } from '../../utils/smartParser';
import { OrderRow } from '../../utils/parser';
import { autoDetectMapping, FieldMapping } from '../../utils/mapper';

const FREE_LIMIT = 15;
const TRIAL_DAYS = 3;
const SITE = 'https://' + 'getdropfill' + '.vercel.app';

export default function App() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [mapping, setMapping] = useState<FieldMapping>({});
  const [status, setStatus] = useState<{ message: string; type: 'success' | 'error' | 'info' }>({ message: '', type: 'info' });
  const [isLoading, setIsLoading] = useState(false);
  const [licenseKey, setLicenseKey] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [trialDaysLeft, setTrialDaysLeft] = useState(0);
  const [syncCount, setSyncCount] = useState(0);
  const [manualText, setManualText] = useState('');

  useEffect(() => {
    chrome.storage?.local?.get(['orders', 'headers', 'currentIndex', 'mapping', 'licenseKey', 'isPro', 'syncCount', 'syncDate', 'installedAt'], (r) => {
      if (r.orders?.length) { setOrders(r.orders); setHeaders(r.headers || []); setCurrentIndex(r.currentIndex || 0); setMapping(r.mapping || {}); }
      if (r.licenseKey) {
        setLicenseKey(r.licenseKey);
        fetch(`${SITE}/api/verify-license`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ licenseKey: r.licenseKey, deviceId: r.deviceId || ("PC-" + Math.random().toString(36).slice(2, 10).toUpperCase()) }) })
          .then(res => res.json())
          .then(d => { if (d.valid) { setIsPro(!!d.isCore); setTrialDaysLeft(Number(d.trialDaysLeft ?? 0)); chrome.storage.local.set({ isPro: !!d.isCore }); } })
          .catch(() => {});
      }
      if (r.isPro) setIsPro(true);

      setTrialDaysLeft(0);

      if (typeof r.syncCount === 'number') setSyncCount(r.syncCount);
    });
  }, []);

  const saveState = (o: OrderRow[], h: string[], idx: number, m: FieldMapping) => {
    chrome.storage?.local?.set({ orders: o, headers: h, currentIndex: idx, mapping: m });
  };

  const handleSaveLicenseKey = async () => {
    const clean = licenseKey.trim();
    if (!clean) { setStatus({ message: 'Paste a valid License Key first.', type: 'error' }); return; }
    setIsLoading(true);
    try {
      const res = await fetch(`${SITE}/api/verify-license`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: clean, deviceId: (localStorage.getItem('xf_dev_id') || (() => { const id = 'PC-' + Math.random().toString(36).slice(2, 10).toUpperCase(); localStorage.setItem('xf_dev_id', id); return id; })()) }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setIsPro(!!data.isCore);
        setTrialDaysLeft(Number(data.trialDaysLeft ?? 0));
        chrome.storage?.local?.set({ licenseKey: clean, isPro: !!data.isCore });
        setShowKeyModal(false);
        setStatus({ message: data.isCore ? 'PRO LICENSE ACTIVE.' : 'License Key Linked!', type: 'success' });
      } else {
        setStatus({ message: data?.error || 'Invalid License Key.', type: 'error' });
      }
    } catch {
      setStatus({ message: 'Could not reach server. Check internet.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleParse = async () => {
    setIsLoading(true);
    try {
      let text = manualText.trim();
      if (!text && navigator.clipboard?.readText) { try { text = await navigator.clipboard.readText(); } catch {} }
      if (!text) throw new Error('Paste order text above or copy it first.');
      const parsed = await parseAnyClipboardData(text);
      if (!parsed.rows.length) throw new Error('Could not detect order fields.');
      const det = autoDetectMapping(parsed.headers);
      setOrders(parsed.rows); setHeaders(parsed.headers); setCurrentIndex(0); setMapping(det); setManualText('');
      saveState(parsed.rows, parsed.headers, 0, det);
      setStatus({ message: `Loaded ${parsed.rows.length} order(s). Click 2. INJECT!`, type: 'success' });
    } catch (e: any) {
      setStatus({ message: e.message || 'Parse failed.', type: 'error' });
    } finally { setIsLoading(false); }
  };

  const handleAutoFill = async () => {
    const row = orders[currentIndex];
    if (!row) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) { setStatus({ message: 'No active tab found.', type: 'error' }); return; }

    const isSandbox = (tab.url || '').includes('/dashboard') || (tab.url || '').includes('localhost');
    const hasUnlimited = isPro || trialDaysLeft > 0 || isSandbox;
    if (!hasUnlimited && syncCount >= FREE_LIMIT) {
      setStatus({ message: '15/15 guest fills used. Sign up free to unlock 3-Day Unlimited Trial!', type: 'error' });
      setShowKeyModal(true);
      return;
    }

    let res: any = await chrome.tabs.sendMessage(tab.id, { action: 'FILL_ROW', row, mapping }).catch(() => null);
    if (!res) {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content-scripts/content.js'] }).catch(() => {});
      res = await chrome.tabs.sendMessage(tab.id, { action: 'FILL_ROW', row, mapping }).catch(() => null);
    }

    if (res?.filledCount > 0) {
      if (!isSandbox) {
        const nextCount = syncCount + 1;
        setSyncCount(nextCount);
        chrome.storage?.local?.set({ syncCount: nextCount });
      }
      setStatus({ message: `Filled ${res.filledCount} field(s)!`, type: 'success' });
      if (currentIndex < orders.length - 1) {
        const next = currentIndex + 1;
        setCurrentIndex(next);
        saveState(orders, headers, next, mapping);
      }
    } else {
      setStatus({ message: 'No matching form fields found on this page.', type: 'error' });
    }
  };

  const handleUndo = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    const res: any = await chrome.tabs.sendMessage(tab.id, { action: 'UNDO_FILL' }).catch(() => null);
    setStatus({ message: res?.restoredCount ? `Restored ${res.restoredCount} field(s).` : 'Nothing to undo.', type: 'info' });
  };

  const isInvalidPhone = (v: string) => {
  if (!v) return false;
  const d = String(v).replace(/\D/g, "").slice(-10);
  if (d.length !== 10 || !/^[6-9]\d{9}$/.test(d) || /^(\d)\1{9}$/.test(d)) return true;
  return ["1234567890", "0123456789", "9876543210"].includes(d);
};

  const cur = orders[currentIndex] || {};
  const fields: Array<[string, string]> = [
    ['customerName', 'Name'], ['phone', 'Phone'], ['address', 'Address'], ['landmark', 'Landmark'],
    ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode'], ['productName', 'Item'],
    ['price', 'Price/COD'], ['paymentMode', 'Payment']
  ];

  return (
    <div className="container">
      <div className="header">
        <div className="title"><img src="/icon/48.png" alt="XFill" style={{ width: 28, height: 28, borderRadius: 6 }} /><span>XFill</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className="badge">
            {isPro ? 'CORE' : trialDaysLeft > 0 ? `3D TRIAL · ${trialDaysLeft}d` : `${Math.max(0, FREE_LIMIT - syncCount)}/15 free`}
          </span>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowKeyModal(!showKeyModal)} title="Enter or change License Key">
            🔑 {licenseKey ? 'Key ✓' : 'Key'}
          </button>
        </div>
      </div>

      {showKeyModal && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: '12px' }}>ACTIVATE LICENSE KEY</span>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowKeyModal(false)}>✕</button>
          </div>
          <input value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} placeholder="Paste DF-FREE-... or Core Key" style={{ padding: '8px 10px', borderRadius: '10px', border: '1px solid #d1d5db', fontSize: '12px' }} />
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="btn btn-primary" onClick={handleSaveLicenseKey} disabled={isLoading}>{isLoading ? 'Checking...' : 'Activate Key'}</button>
            <a href={`${SITE}/dashboard`} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>Get Key ↗</a>
          </div>
        </div>
      )}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <textarea rows={3} value={manualText} onChange={(e) => setManualText(e.target.value)} placeholder="Paste raw messages, CSV, or sheet rows..." style={{ width: '100%', padding: '8px', borderRadius: '10px', border: '1px solid #d1d5db', fontSize: '12px', fontFamily: 'inherit' }} />
        <div style={{ display: 'flex', gap: '6px' }}>
          <button className="btn btn-primary" onClick={handleParse} disabled={isLoading}>{isLoading ? 'Parsing...' : '1. PARSE'}</button>
          <button className="btn btn-success" onClick={handleAutoFill} disabled={!orders.length}>2. INJECT</button>
          <button className="btn btn-secondary btn-sm" onClick={handleUndo} title="Restore previous values">↺ Undo</button>
        </div>
      </div>

      <div className="card">
        <div className="queue-nav">
          <span>Queue {orders.length ? `(${currentIndex + 1} of ${orders.length})` : '(Empty)'}</span>
          <div style={{ display: 'flex', gap: '4px' }}>
            {orders.length > 1 && (
              <>
                <button className="btn btn-secondary btn-sm" disabled={currentIndex === 0} onClick={() => { const i = currentIndex - 1; setCurrentIndex(i); saveState(orders, headers, i, mapping); }}>←</button>
                <button className="btn btn-secondary btn-sm" disabled={currentIndex === orders.length - 1} onClick={() => { const i = currentIndex + 1; setCurrentIndex(i); saveState(orders, headers, i, mapping); }}>→</button>
              </>
            )}
            {orders.length > 0 && <button className="btn btn-secondary btn-sm" onClick={() => { setOrders([]); saveState([], [], 0, {}); }}>Clear</button>}
          </div>
        </div>
        {orders.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '185px', overflowY: 'auto' }}>
            {fields.map(([k, lbl]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                <span style={{ width: '62px', color: '#6e6e73', fontWeight: 600, flexShrink: 0 }}>{lbl}</span>
                <input value={cur[k] || ''} onChange={(e) => { const u = orders.map((r, i) => i === currentIndex ? { ...r, [k]: e.target.value } : r); setOrders(u); saveState(u, headers, currentIndex, mapping); }} style={{ flex: 1, padding: '4px 6px', border: k === 'phone' && isInvalidPhone(cur[k]) ? '1px solid #ef4444' : '1px solid #2a2a2a', color: k === 'phone' && isInvalidPhone(cur[k]) ? '#f87171' : '#ffffff', fontSize: '11px' }} />
              </div>
            ))}
          </div>
        ) : <div style={{ fontSize: '11px', color: '#6e6e73', textAlign: 'center', padding: '6px 0' }}>Paste an order above and click 1. PARSE.</div>}
      </div>

      {status.message && <div className={`status-box status-${status.type}`}>{status.message}</div>}
    </div>
  );
}
