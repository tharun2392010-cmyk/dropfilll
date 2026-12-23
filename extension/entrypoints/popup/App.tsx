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
      setStatus({ message: 'Please paste a valid license key first.', type: 'error' });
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
        setStatus({ message: data.isCore ? 'Pro license activated.' : '3-Day trial key linked.', type: 'success' });
      } else {
        setStatus({ message: data?.error || 'Invalid license key.', type: 'error' });
      }
    } catch {
      setStatus({ message: 'Network unreachable. Check connection.', type: 'error' });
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
      if (!text) throw new Error('Paste order text above or copy it first.');
      const parsed = await parseAnyClipboardData(text);
      if (!parsed.rows.length) throw new Error('No order details detected in text.');
      const det = autoDetectMapping(parsed.headers);
      setOrders(parsed.rows);
      setHeaders(parsed.headers);
      setCurrentIndex(0);
      setMapping(det);
      setManualText('');
      saveState(parsed.rows, parsed.headers, 0, det);
      const badCount = parsed.rows.filter((r) => isInvalidPhone(r.phone)).length;
      setStatus({
        message: badCount > 0
          ? `Loaded ${parsed.rows.length} order(s) — ${badCount} invalid phone number flagged.`
          : `Loaded ${parsed.rows.length} order(s). Ready to auto-fill.`,
        type: badCount > 0 ? 'error' : 'success',
      });
    } catch (e: any) {
      setStatus({ message: e.message || 'Could not parse order.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutoFill = async () => {
    const row = orders[currentIndex];
    if (!row) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      setStatus({ message: 'No active browser tab found.', type: 'error' });
      return;
    }

    const isSandbox = (tab.url || '').includes('/dashboard') || (tab.url || '').includes('/playground') || (tab.url || '').includes('localhost');
    const hasUnlimited = isPro || trialDaysLeft > 0 || isSandbox;
    if (!hasUnlimited && syncCount >= FREE_LIMIT) {
      setStatus({ message: '15 free fills used. Enter your key to continue.', type: 'error' });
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
      setStatus({ message: `Filled ${res.filledCount} fields.`, type: 'success' });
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
    setStatus({
      message: res?.restoredCount ? `Restored ${res.restoredCount} fields.` : 'Nothing to undo.',
      type: 'info',
    });
  };

  const cur = orders[currentIndex] || {};
  const badPhone = isInvalidPhone(cur.phone);

  const fields: Array<{ key: string; label: string; full?: boolean }> = [
    { key: 'customerName', label: 'Customer Name' },
    { key: 'phone', label: 'Phone Number' },
    { key: 'address', label: 'Street Address', full: true },
    { key: 'city', label: 'City' },
    { key: 'state', label: 'State / Region' },
    { key: 'pincode', label: 'Postal / ZIP' },
    { key: 'price', label: 'Amount / COD' },
    { key: 'productName', label: 'Item' },
    { key: 'paymentMode', label: 'Payment Mode' },
  ];

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <div className="title">
          <img src="/icon/48.png" alt="XFill" style={{ width: 24, height: 24 }} />
          <span>XFILL</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className={`badge ${isPro ? 'badge-pro' : ''}`}>
            {isPro ? 'Pro' : trialDaysLeft > 0 ? `${trialDaysLeft}d Trial` : `${Math.max(0, FREE_LIMIT - syncCount)}/15 Free`}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowKeyModal(!showKeyModal)}
          >
            {licenseKey ? 'Key ✓' : 'License Key'}
          </button>
        </div>
      </div>

      {/* License Key Card */}
      {showKeyModal && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderColor: '#0f172a' }}>
          <div className="section-label" style={{ marginBottom: 0 }}>
            <span>Activate License Key</span>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowKeyModal(false)}>Close</button>
          </div>
          <input
            value={licenseKey}
            onChange={(e) => setLicenseKey(e.target.value)}
            placeholder="Paste your license key here..."
          />
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-primary" onClick={handleSaveLicenseKey} disabled={isLoading}>
              {isLoading ? 'Checking...' : 'Activate Key'}
            </button>
            <a
              href={`${SITE}/dashboard`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ textDecoration: 'none', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}
            >
              Get Key ↗
            </a>
          </div>
        </div>
      )}

      {/* Input Card */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div className="section-label" style={{ marginBottom: 0 }}>
          <span>Paste Order Text</span>
          <button
            type="button"
            onClick={() => chrome.tabs?.create?.({ url: 'chrome://extensions/shortcuts' })}
            style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 700, fontSize: '11px', cursor: 'pointer' }}
            title="Set keyboard shortcut"
          >
            Shortcut: Alt+Shift+F ⚙
          </button>
        </div>
        <textarea
          rows={3}
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          placeholder="Paste 1 or 20 customer messages, CSV, or sheet rows..."
          style={{ resize: 'none' }}
        />
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-primary" onClick={handleParse} disabled={isLoading}>
            {isLoading ? 'Reading...' : '1. Parse'}
          </button>
          <button className="btn btn-inject" onClick={handleAutoFill} disabled={!orders.length}>
            2. Auto-Fill
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleUndo} title="Restore previous values">
            Undo
          </button>
        </div>
      </div>

      {/* Queue Card */}
      <div className="card">
        <div className="queue-nav">
          <span>{orders.length ? `Order ${currentIndex + 1} of ${orders.length}` : 'Order Queue (Empty)'}</span>
          <div style={{ display: 'flex', gap: '6px' }}>
            {orders.length > 1 && (
              <>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={currentIndex === 0}
                  onClick={() => {
                    const i = currentIndex - 1;
                    setCurrentIndex(i);
                    saveState(orders, headers, i, mapping);
                  }}
                >
                  Prev
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={currentIndex === orders.length - 1}
                  onClick={() => {
                    const i = currentIndex + 1;
                    setCurrentIndex(i);
                    saveState(orders, headers, i, mapping);
                  }}
                >
                  Next
                </button>
              </>
            )}
            {orders.length > 0 && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setOrders([]);
                  saveState([], [], 0, {});
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {badPhone && (
          <div className="status-box status-error" style={{ marginBottom: '10px' }}>
            Invalid phone number detected — phone field will be skipped.
          </div>
        )}

        {orders.length > 0 ? (
          <div className="fields-grid">
            {fields.map(({ key, label, full }) => {
              const isBad = key === 'phone' && isInvalidPhone(cur[key]);
              return (
                <div key={key} className={full ? 'field-full' : ''}>
                  <label className="field-label" style={{ color: isBad ? '#b91c1c' : '#475569' }}>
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
                      borderColor: isBad ? '#dc2626' : '#94a3b8',
                      color: isBad ? '#b91c1c' : '#0f172a',
                    }}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ fontSize: '12.5px', color: '#64748b', textAlign: 'center', padding: '14px 8px' }}>
            Paste an order message above and click <strong>1. Parse</strong>.
          </div>
        )}
      </div>

      {status.message && <div className={`status-box status-${status.type}`}>{status.message}</div>}
    </div>
  );
}
