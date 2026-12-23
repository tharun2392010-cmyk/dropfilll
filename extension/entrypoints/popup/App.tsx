import React, { useState, useEffect } from 'react';
import { parseAnyClipboardData } from '../../utils/smartParser';
import { OrderRow } from '../../utils/parser';
import { autoDetectMapping, FieldMapping } from '../../utils/mapper';

const FREE_LIMIT = 15;
const SITE = 'https://' + 'getdropfill' + '.vercel.app';

const isInvalidPhone = (v: string) => {
  if (!v) return false;
  const d = String(v).replace(/\D/g, '');
  if (d.length < 7 || d.length > 15 || /^(\d)\1+$/.test(d)) return true;
  return ['1234567890', '0123456789', '9876543210', '5555555555'].includes(d.slice(-10));
};

export default function App() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [mapping, setMapping] = useState<FieldMapping>({});
  const [status, setStatus] = useState<{ message: string; type: 'success' | 'error' | 'info' }>({ message: '', type: 'info' });
  const [isLoading, setIsLoading] = useState(false);
  const [licenseKey, setLicenseKey] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [showFields, setShowFields] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [trialDaysLeft, setTrialDaysLeft] = useState(0);
  const [syncCount, setSyncCount] = useState(0);
  const [manualText, setManualText] = useState('');

  const getDeviceId = () => {
    let id = localStorage.getItem('xf_dev_id');
    if (!id) {
      id = 'PC-' + Math.random().toString(36).slice(2, 10).toUpperCase();
      localStorage.setItem('xf_dev_id', id);
    }
    return id;
  };

  useEffect(() => {
    chrome.storage?.local?.get(['orders', 'headers', 'currentIndex', 'mapping', 'licenseKey', 'isPro', 'syncCount'], (r) => {
      if (r.orders?.length) {
        setOrders(r.orders);
        setHeaders(r.headers || []);
        setCurrentIndex(r.currentIndex || 0);
        setMapping(r.mapping || {});
      }
      if (r.licenseKey) {
        setLicenseKey(r.licenseKey);
        fetch(`${SITE}/api/verify-license`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ licenseKey: r.licenseKey, deviceId: getDeviceId() }),
        })
          .then((res) => res.json())
          .then((d) => {
            if (d.valid) {
              setIsPro(!!d.isCore);
              setTrialDaysLeft(Number(d.trialDaysLeft ?? 0));
              chrome.storage.local.set({ isPro: !!d.isCore });
            }
          })
          .catch(() => {});
      }
      if (r.isPro) setIsPro(true);
      if (typeof r.syncCount === 'number') setSyncCount(r.syncCount);
    });
  }, []);

  const saveState = (o: OrderRow[], h: string[], idx: number, m: FieldMapping) => {
    chrome.storage?.local?.set({ orders: o, headers: h, currentIndex: idx, mapping: m });
  };

  const handleSaveLicenseKey = async () => {
    const clean = licenseKey.trim();
    if (!clean) {
      setStatus({ message: 'Enter key.', type: 'error' });
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${SITE}/api/verify-license`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: clean, deviceId: getDeviceId() }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setIsPro(!!data.isCore);
        setTrialDaysLeft(Number(data.trialDaysLeft ?? 0));
        chrome.storage?.local?.set({ licenseKey: clean, isPro: !!data.isCore });
        setShowKeyModal(false);
        setStatus({ message: 'Active.', type: 'success' });
      } else {
        setStatus({ message: data?.error || 'Invalid key.', type: 'error' });
      }
    } catch {
      setStatus({ message: 'Offline.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleParse = async () => {
    setIsLoading(true);
    try {
      let text = manualText.trim();
      if (!text && navigator.clipboard?.readText) {
        try { text = await navigator.clipboard.readText(); } catch {}
      }
      if (!text) throw new Error('Empty.');
      const parsed = await parseAnyClipboardData(text);
      if (!parsed.rows.length) throw new Error('No match.');
      const det = autoDetectMapping(parsed.headers);
      setOrders(parsed.rows);
      setHeaders(parsed.headers);
      setCurrentIndex(0);
      setMapping(det);
      setManualText('');
      saveState(parsed.rows, parsed.headers, 0, det);
      const badCount = parsed.rows.filter((r) => isInvalidPhone(r.phone)).length;
      setStatus({
        message: badCount > 0 ? `${parsed.rows.length} · ${badCount} invalid #` : `${parsed.rows.length} ready.`,
        type: badCount > 0 ? 'error' : 'success',
      });
    } catch (e: any) {
      setStatus({ message: e.message || 'Error.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutoFill = async () => {
    const row = orders[currentIndex];
    if (!row) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      setStatus({ message: 'No tab.', type: 'error' });
      return;
    }

    const isSandbox = (tab.url || '').includes('/dashboard') || (tab.url || '').includes('/playground') || (tab.url || '').includes('localhost');
    const hasUnlimited = isPro || trialDaysLeft > 0 || isSandbox;
    if (!hasUnlimited && syncCount >= FREE_LIMIT) {
      setStatus({ message: 'Limit reached.', type: 'error' });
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
      setStatus({ message: `Filled ${res.filledCount}.`, type: 'success' });
      if (currentIndex < orders.length - 1) {
        const next = currentIndex + 1;
        setCurrentIndex(next);
        saveState(orders, headers, next, mapping);
      }
    } else {
      setStatus({ message: 'No fields.', type: 'error' });
    }
  };

  const handleUndo = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    const res: any = await chrome.tabs.sendMessage(tab.id, { action: 'UNDO_FILL' }).catch(() => null);
    setStatus({
      message: res?.restoredCount ? `Undid ${res.restoredCount}.` : 'Empty.',
      type: 'info',
    });
  };

  const cur = orders[currentIndex] || {};
  const badPhone = isInvalidPhone(cur.phone);

  const fields: Array<{ key: string; label: string; full?: boolean }> = [
    { key: 'customerName', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'address', label: 'Address', full: true },
    { key: 'city', label: 'City' },
    { key: 'state', label: 'State' },
    { key: 'pincode', label: 'ZIP / PIN' },
    { key: 'price', label: 'Amount' },
    { key: 'productName', label: 'Item' },
    { key: 'paymentMode', label: 'Mode' },
  ];

  return (
    <div className="container">
      {/* Compact Black Top Bar */}
      <div className="header">
        <div className="title">
          <img src="/icon/48.png" alt="XFill" style={{ width: 20, height: 20 }} />
          <span>XFILL</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span className={`badge ${isPro ? 'badge-pro' : ''}`}>
            {isPro ? 'Pro' : trialDaysLeft > 0 ? `${trialDaysLeft}d` : `${Math.max(0, FREE_LIMIT - syncCount)}/15`}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => chrome.tabs?.create?.({ url: 'chrome://extensions/shortcuts' })}
          >
            Alt+Shift+F
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowKeyModal(!showKeyModal)}>
            {licenseKey ? 'Key ✓' : 'Key'}
          </button>
        </div>
      </div>

      {showKeyModal && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', fontWeight: 700 }}>
            <span>Key</span>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowKeyModal(false)}>✕</button>
          </div>
          <input value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} />
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="btn btn-primary" onClick={handleSaveLicenseKey} disabled={isLoading}>
              {isLoading ? '...' : 'Save'}
            </button>
            <a
              href={`${SITE}/dashboard`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-inject btn-sm"
              style={{ textDecoration: 'none', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}
            >
              Get ↗
            </a>
          </div>
        </div>
      )}

      {/* White Box 1: Compact 2-Row Input + Purple/Violet Buttons */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <textarea
          rows={2}
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          style={{ resize: 'none' }}
        />
        <div style={{ display: 'flex', gap: '6px' }}>
          <button className="btn btn-primary" onClick={handleParse} disabled={isLoading}>
            {isLoading ? '...' : 'Parse'}
          </button>
          <button className="btn btn-inject" onClick={handleAutoFill} disabled={!orders.length}>
            Fill
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleUndo}>
            Undo
          </button>
        </div>
      </div>

      {/* White Box 2: Compact Summary Row (Expands only if "Edit" is clicked) */}
      <div className="card" style={{ minHeight: orders.length ? 'auto' : '44px' }}>
        {orders.length > 0 && (
          <>
            <div className="queue-nav">
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '145px' }}>
                {currentIndex + 1}/{orders.length} · {cur.customerName || 'Order'}
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {orders.length > 1 && (
                  <>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={currentIndex === 0}
                      onClick={() => {
                        const i = currentIndex - 1;
                        setCurrentIndex(i);
                        saveState(orders, headers, i, mapping);
                      }}
                    >
                      ←
                    </button>
                    <button
                      className="btn btn-inject btn-sm"
                      disabled={currentIndex === orders.length - 1}
                      onClick={() => {
                        const i = currentIndex + 1;
                        setCurrentIndex(i);
                        saveState(orders, headers, i, mapping);
                      }}
                    >
                      →
                    </button>
                  </>
                )}
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowFields(!showFields)}
                >
                  {showFields ? 'Hide' : 'Edit'}
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setOrders([]);
                    saveState([], [], 0, {});
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {badPhone && (
              <div className="status-box status-error" style={{ marginTop: '6px' }}>
                Invalid number
              </div>
            )}

            {showFields && (
              <div className="fields-grid">
                {fields.map(({ key, label, full }) => {
                  const isBad = key === 'phone' && isInvalidPhone(cur[key]);
                  return (
                    <div key={key} className={full ? 'field-full' : ''}>
                      <label className="field-label" style={{ color: isBad ? '#b91c1c' : '#3f3f46' }}>
                        {label}
                      </label>
                      <input
                        value={cur[key] || ''}
                        onChange={(e) => {
                          const u = orders.map((r, i) => (i === currentIndex ? { ...r, [key]: e.target.value } : r));
                          setOrders(u);
                          saveState(u, headers, currentIndex, mapping);
                        }}
                        style={{
                          borderColor: isBad ? '#dc2626' : '#d4d4d8',
                          color: isBad ? '#b91c1c' : '#09090b',
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {status.message && <div className={`status-box status-${status.type}`}>{status.message}</div>}
    </div>
  );
}
