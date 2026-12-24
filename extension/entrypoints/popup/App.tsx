import React, { useState, useEffect } from 'react';
import { parseAnyClipboardData } from '../../utils/smartParser';
import { OrderRow } from '../../utils/parser';
import { autoDetectMapping, FieldMapping } from '../../utils/mapper';

const FREE_LIMIT = 15;
const SITE = 'https://' + 'getdropfill' + '.vercel.app';

export default function App() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mapping, setMapping] = useState<FieldMapping>({});
  const [status, setStatus] = useState<{ message: string; type: 'success' | 'error' | 'info' }>({ message: '', type: 'info' });
  const [isLoading, setIsLoading] = useState(false);
  const [licenseKey, setLicenseKey] = useState('');
  const [maximized, setMaximized] = useState(false);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [showFields, setShowFields] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [trialDaysLeft, setTrialDaysLeft] = useState(0);
  const [syncCount, setSyncCount] = useState(0);
  const [manualText, setManualText] = useState('');

  useEffect(() => {
    chrome.storage?.local?.get(['orders', 'headers', 'currentIndex', 'mapping', 'licenseKey', 'isPro', 'syncCount'], (r) => {
      if (r.orders?.length) { setOrders(r.orders); setHeaders(r.headers || []); setCurrentIndex(r.currentIndex || 0); setMapping(r.mapping || {}); }
      if (r.licenseKey) setLicenseKey(r.licenseKey);
      if (r.isPro) setIsPro(true);
      if (typeof r.syncCount === 'number') setSyncCount(r.syncCount);
    });
  }, []);

  const saveState = (o: OrderRow[], h: string[], idx: number, m: FieldMapping) => {
    chrome.storage?.local?.set({ orders: o, headers: h, currentIndex: idx, mapping: m });
  };

  const openFloatPanel = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) { setStatus({ message: 'Open a webpage first.', type: 'error' }); return; }
    let ok = await chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_FLOAT' }).catch(() => null);
    if (!ok) {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content-scripts/content.js'] }).catch(() => {});
      ok = await chrome.tabs.sendMessage(tab.id, { action: 'TOGGLE_FLOAT' }).catch(() => null);
    }
    if (ok) window.close();
    else setStatus({ message: 'Refresh webpage and try Float.', type: 'error' });
  };

  const handleParseAndFill = async () => {
    setIsLoading(true);
    try {
      let text = manualText.trim();
      if (!text && navigator.clipboard?.readText) {
        try { text = await navigator.clipboard.readText(); } catch {}
      }
      let activeOrders = orders;
      let activeMapping = mapping;
      let activeIdx = currentIndex;
      if (text) {
        const parsed = await parseAnyClipboardData(text);
        if (!parsed.rows.length) throw new Error('No order detected.');
        activeMapping = autoDetectMapping(parsed.headers);
        activeOrders = parsed.rows;
        activeIdx = 0;
        setOrders(parsed.rows);
        setHeaders(parsed.headers);
        setCurrentIndex(0);
        setMapping(activeMapping);
        setManualText('');
        saveState(parsed.rows, parsed.headers, 0, activeMapping);
      }
      const row = activeOrders[activeIdx];
      if (!row) throw new Error('Paste text first.');
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw new Error('No active tab.');
      let res: any = await chrome.tabs.sendMessage(tab.id, { action: 'FILL_ROW', row, mapping: activeMapping }).catch(() => null);
      if (!res) {
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content-scripts/content.js'] }).catch(() => {});
        res = await chrome.tabs.sendMessage(tab.id, { action: 'FILL_ROW', row, mapping: activeMapping }).catch(() => null);
      }
      if (res?.filledCount > 0) {
        setStatus({ message: `Filled ${res.filledCount} fields.`, type: 'success' });
      } else {
        setStatus({ message: 'Parsed. No matching fields on page.', type: 'info' });
      }
    } catch (e: any) {
      setStatus({ message: e.message || 'Error.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUndo = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    const res: any = await chrome.tabs.sendMessage(tab.id, { action: 'UNDO_FILL' }).catch(() => null);
    setStatus({ message: res?.restoredCount ? `Undid ${res.restoredCount} fields.` : 'Nothing to undo.', type: 'info' });
  };

  const handleSaveKey = async () => {
    const clean = licenseKey.trim();
    if (!clean) return;
    setIsLoading(true);
    try {
      const res = await fetch(`${SITE}/api/verify-license`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ licenseKey: clean, deviceId: 'PC-EXT' }) });
      const data = await res.json();
      if (res.ok && data.valid) {
        setIsPro(!!data.isCore);
        setTrialDaysLeft(Number(data.trialDaysLeft ?? 0));
        chrome.storage?.local?.set({ licenseKey: clean, isPro: !!data.isCore });
        setShowKeyBox(false);
        setStatus({ message: 'License active.', type: 'success' });
      } else {
        setStatus({ message: data?.error || 'Invalid key.', type: 'error' });
      }
    } catch { setStatus({ message: 'Offline.', type: 'error' }); }
    finally { setIsLoading(false); }
  };

  const cur = orders[currentIndex] || {};
  const fields = [
    { key: 'customerName', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'address', label: 'Address', full: true },
    { key: 'city', label: 'City' },
    { key: 'state', label: 'State' },
    { key: 'pincode', label: 'PIN / ZIP' },
    { key: 'price', label: 'Amount' },
    { key: 'productName', label: 'Item' },
    { key: 'paymentMode', label: 'Mode' },
  ];

  return (
    <div className="container">
      <div className="header">
        <div className="title">
          <img src="/icon/48.png" alt="XFill" style={{ width: 18, height: 18 }} />
          <span style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {cur.customerName || 'XFILL'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <button type="button" className="btn btn-ghost" onClick={() => setShowFields(!showFields)}>
            {showFields ? 'HIDE' : 'EDIT'}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMaximized(!maximized)}>
            {maximized ? 'MINIMIZE' : 'MAXIMIZE'}
          </button>
        </div>
      </div>

      {maximized && (
        <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '10px', fontWeight: 800, color: '#cbd5e1' }}>
            {isPro ? 'PRO ACTIVE' : trialDaysLeft > 0 ? `${trialDaysLeft}D TRIAL` : `${Math.max(0, FREE_LIMIT - syncCount)}/15 LEFT`}
          </span>
          <div style={{ display: 'flex', gap: '5px' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setShowKeyBox(!showKeyBox)}>
              {licenseKey ? 'KEY SET' : 'KEY'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => chrome.tabs?.create?.({ url: 'chrome://extensions/shortcuts' })}>
              SHORTCUT
            </button>
            <button type="button" className="btn btn-ghost" onClick={handleUndo}>
              UNDO
            </button>
          </div>
          {showKeyBox && (
            <div style={{ width: '100%', display: 'flex', gap: '6px', marginTop: '6px' }}>
              <input value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} placeholder="XF-XXXX-XXXX" />
              <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveKey}>SAVE</button>
            </div>
          )}
        </div>
      )}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <textarea
          rows={2}
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          placeholder="Paste customer order text..."
          style={{ resize: 'none' }}
        />
        <div style={{ display: 'flex', gap: '6px' }}>
          <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={handleParseOnly} disabled={isLoading}>
            {isLoading ? '...' : 'PARSE'}
          </button>
          <button type="button" className="btn btn-primary" onClick={handleFillOnly} disabled={!orders.length || isLoading}>
            AUTO-FILL
          </button>
          <button type="button" className="btn btn-secondary" onClick={openFloatPanel}>
            FLOAT
          </button>
        </div>
      </div>

      {showFields && (
        <div className="card">
          {orders.length > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', fontSize: '11px', fontWeight: 800 }}>
              <span>ORDER {currentIndex + 1} OF {orders.length}</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button type="button" className="btn btn-ghost" disabled={currentIndex === 0} onClick={() => { const i = currentIndex - 1; setCurrentIndex(i); saveState(orders, headers, i, mapping); }}>PREV</button>
                <button type="button" className="btn btn-ghost" disabled={currentIndex === orders.length - 1} onClick={() => { const i = currentIndex + 1; setCurrentIndex(i); saveState(orders, headers, i, mapping); }}>NEXT</button>
              </div>
            </div>
          )}
          <div className="fields-grid" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
            {fields.map(({ key, label, full }) => (
              <div key={key} className={full ? 'field-full' : ''}>
                <label className="field-label">{label}</label>
                <input
                  value={cur[key] || ''}
                  onChange={(e) => {
                    const u = orders.map((r, i) => (i === currentIndex ? { ...r, [key]: e.target.value } : r));
                    setOrders(u);
                    saveState(u, headers, currentIndex, mapping);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {status.message && <div className={`status-box status-${status.type}`}>{status.message}</div>}
    </div>
  );
}
