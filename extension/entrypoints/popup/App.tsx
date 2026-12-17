import React, { useState, useEffect } from 'react';
import { parseAnyClipboardData } from '../../utils/smartParser';
import { OrderRow } from '../../utils/parser';
import { autoDetectMapping, FieldMapping } from '../../utils/mapper';

const FREE_LIMIT = 15;

export default function App() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [mapping, setMapping] = useState<FieldMapping>({});
  const [status, setStatus] = useState<{ message: string; type: 'success' | 'error' | 'info' }>({ message: '', type: 'info' });
  const [isLoading, setIsLoading] = useState(false);
  const [licenseKey, setLicenseKey] = useState('');
  const [isActivated, setIsActivated] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [syncCount, setSyncCount] = useState(0);
  const [manualText, setManualText] = useState('');

  useEffect(() => {
    chrome.storage?.local?.get(['orders', 'headers', 'currentIndex', 'mapping', 'licenseKey', 'isPro', 'syncCount', 'syncDate', 'isActivated'], (r) => {
      if (r.orders?.length) { setOrders(r.orders); setHeaders(r.headers || []); setCurrentIndex(r.currentIndex || 0); setMapping(r.mapping || {}); }
      if (r.licenseKey) { setLicenseKey(r.licenseKey); setIsActivated(true); }
      if (r.isActivated) setIsActivated(true);
      if (r.isPro) setIsPro(true);
      const today = new Date().toISOString().slice(0, 10);
      if (r.syncDate !== today) chrome.storage.local.set({ syncCount: 0, syncDate: today });
      else if (typeof r.syncCount === 'number') setSyncCount(r.syncCount);
    });
  }, []);

  const saveState = (o: OrderRow[], h: string[], idx: number, m: FieldMapping) => {
    chrome.storage?.local?.set({ orders: o, headers: h, currentIndex: idx, mapping: m });
  };

  const handleStartFree = () => {
    const key = 'DF-FREE-' + Math.random().toString(36).slice(2, 12).toUpperCase();
    setLicenseKey(key);
    setIsActivated(true);
    chrome.storage?.local?.set({ licenseKey: key, isActivated: true, isPro: false });
    setStatus({ message: 'Free mode active (15 fills/day).', type: 'success' });
  };

  const handleActivateKey = async () => {
    const clean = licenseKey.trim();
    if (!clean) { setStatus({ message: 'Paste a license key or click Start Free below.', type: 'error' }); return; }
    setIsActivated(true);
    chrome.storage?.local?.set({ licenseKey: clean, isActivated: true });
    setStatus({ message: 'License saved & activated!', type: 'success' });
  };

  const handleParse = async () => {
    setIsLoading(true);
    try {
      let text = manualText.trim();
      if (!text && navigator.clipboard?.readText) { try { text = await navigator.clipboard.readText(); } catch {} }
      if (!text) throw new Error('Paste order text in the box above first.');
      const parsed = await parseAnyClipboardData(text);
      if (!parsed.rows.length) throw new Error('Could not find order fields in text.');
      const det = autoDetectMapping(parsed.headers);
      setOrders(parsed.rows); setHeaders(parsed.headers); setCurrentIndex(0); setMapping(det); setManualText('');
      saveState(parsed.rows, parsed.headers, 0, det);
      setStatus({ message: `Loaded ${parsed.rows.length} order(s). Ready to Auto-Fill!`, type: 'success' });
    } catch (e: any) {
      setStatus({ message: e.message || 'Parse failed.', type: 'error' });
    } finally { setIsLoading(false); }
  };

  const handleAutoFill = async () => {
    const row = orders[currentIndex];
    if (!row) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) { setStatus({ message: 'No active tab found.', type: 'error' }); return; }

    let res: any = await chrome.tabs.sendMessage(tab.id, { action: 'FILL_ROW', row, mapping }).catch(() => null);
    if (!res) {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content-scripts/content.js'] }).catch(() => {});
      res = await chrome.tabs.sendMessage(tab.id, { action: 'FILL_ROW', row, mapping }).catch(() => null);
    }

    if (res?.filledCount > 0) {
      const nextCount = syncCount + 1;
      setSyncCount(nextCount);
      chrome.storage?.local?.set({ syncCount: nextCount });
      setStatus({ message: `Filled ${res.filledCount} field(s)!`, type: 'success' });
      if (currentIndex < orders.length - 1) {
        const next = currentIndex + 1;
        setCurrentIndex(next);
        saveState(orders, headers, next, mapping);
      }
    } else {
      setStatus({ message: 'No matching form inputs found on this tab.', type: 'error' });
    }
  };

  const handleUndo = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    const res: any = await chrome.tabs.sendMessage(tab.id, { action: 'UNDO_FILL' }).catch(() => null);
    setStatus({ message: res?.restoredCount ? `Restored ${res.restoredCount} field(s).` : 'Nothing to undo.', type: 'info' });
  };

  const cur = orders[currentIndex] || {};
  const fields: Array<[string, string]> = [['customerName', 'Name'], ['phone', 'Phone'], ['address', 'Address'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode'], ['productName', 'Item'], ['price', 'Price']];

  return (
    <div className="container">
      <div className="header">
        <div className="title"><img src="/icon/48.png" alt="DropFill" style={{ width: 20, height: 20 }} /><span>DropFill</span></div>
        <span className="badge">{isPro ? 'CORE' : `${Math.max(0, FREE_LIMIT - syncCount)}/${FREE_LIMIT} left`}</span>
      </div>

      {!isActivated ? (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ fontWeight: 700, fontSize: '13px' }}>Activate DropFill</div>
          <button className="btn btn-primary" onClick={handleStartFree}>Start Free · 15 Fills/Day (No Account)</button>
          <div style={{ textAlign: 'center', fontSize: '11px', color: '#86868b' }}>or paste license key</div>
          <input value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} placeholder="DF-FREE-..." style={{ padding: '8px 10px', borderRadius: '10px', border: '1px solid #d1d5db', fontSize: '12px' }} />
          <button className="btn btn-secondary" onClick={handleActivateKey}>Activate Key</button>
        </div>
      ) : (
        <>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <textarea rows={3} value={manualText} onChange={(e) => setManualText(e.target.value)} placeholder="Paste order message, CSV, or spreadsheet row..." style={{ width: '100%', padding: '8px', borderRadius: '10px', border: '1px solid #d1d5db', fontSize: '12px', fontFamily: 'inherit' }} />
            <div style={{ display: 'flex', gap: '6px' }}>
              <button className="btn btn-primary" onClick={handleParse} disabled={isLoading}>{isLoading ? 'Parsing...' : '1. Parse Order'}</button>
              <button className="btn btn-success" onClick={handleAutoFill} disabled={!orders.length}>2. Auto-Fill</button>
              <button className="btn btn-secondary btn-sm" onClick={handleUndo} title="Undo last fill">↺ Undo</button>
            </div>
          </div>

          <div className="card">
            <div className="queue-nav">
              <span>Queue {orders.length ? `(${currentIndex + 1}/${orders.length})` : '(Empty)'}</span>
              {orders.length > 0 && <button className="btn btn-secondary btn-sm" onClick={() => { setOrders([]); saveState([], [], 0, {}); }}>Clear</button>}
            </div>
            {orders.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {fields.map(([k, lbl]) => (
                  <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                    <span style={{ width: '58px', color: '#6e6e73', fontWeight: 600 }}>{lbl}</span>
                    <input value={cur[k] || ''} onChange={(e) => { const u = orders.map((r, i) => i === currentIndex ? { ...r, [k]: e.target.value } : r); setOrders(u); saveState(u, headers, currentIndex, mapping); }} style={{ flex: 1, padding: '4px 6px', borderRadius: '6px', border: '1px solid #e5e7eb', fontSize: '11px' }} />
                  </div>
                ))}
              </div>
            ) : <div style={{ fontSize: '11px', color: '#6e6e73', textAlign: 'center', padding: '6px 0' }}>Paste an order above and click 1. Parse Order.</div>}
          </div>
        </>
      )}

      {status.message && <div className={`status-box status-${status.type}`}>{status.message}</div>}
    </div>
  );
}
