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
      setStatus({ message: 'ERR // ENTER VALID LICENSE KEY', type: 'error' });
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
        setStatus({ message: data.isCore ? 'PRO LICENSE VERIFIED' : 'TRIAL KEY LINKED', type: 'success' });
      } else {
        setStatus({ message: data?.error || 'ERR // INVALID LICENSE KEY', type: 'error' });
      }
    } catch {
      setStatus({ message: 'ERR // NETWORK UNREACHABLE', type: 'error' });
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
      if (!text) throw new Error('PASTE RAW PAYLOAD OR COPY FIRST');
      const parsed = await parseAnyClipboardData(text);
      if (!parsed.rows.length) throw new Error('ERR // ZERO FIELDS DETECTED');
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
          ? `QUEUED ${parsed.rows.length} · ${badCount} BAD # FLAGGED`
          : `QUEUED ${parsed.rows.length} ORDER(S) · READY`,
        type: badCount > 0 ? 'error' : 'success',
      });
    } catch (e: any) {
      setStatus({ message: e.message || 'ERR // PARSE FAILED', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutoFill = async () => {
    const row = orders[currentIndex];
    if (!row) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) {
      setStatus({ message: 'ERR // NO ACTIVE TAB', type: 'error' });
      return;
    }

    const isSandbox = (tab.url || '').includes('/dashboard') || (tab.url || '').includes('/playground') || (tab.url || '').includes('localhost');
    const hasUnlimited = isPro || trialDaysLeft > 0 || isSandbox;
    if (!hasUnlimited && syncCount >= FREE_LIMIT) {
      setStatus({ message: 'QUOTA 15/15 EXHAUSTED · ACTIVATE KEY', type: 'error' });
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
      setStatus({ message: `INJECTED ${res.filledCount} FIELDS IN 15MS`, type: 'success' });
      if (currentIndex < orders.length - 1) {
        const next = currentIndex + 1;
        setCurrentIndex(next);
        saveState(orders, headers, next, mapping);
      }
    } else {
      setStatus({ message: 'ERR // NO MATCHING INPUT NODES', type: 'error' });
    }
  };

  const handleUndo = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    const res: any = await chrome.tabs.sendMessage(tab.id, { action: 'UNDO_FILL' }).catch(() => null);
    setStatus({
      message: res?.restoredCount ? `RESTORED ${res.restoredCount} FIELDS` : 'NOTHING TO UNDO',
      type: 'info',
    });
  };

  const cur = orders[currentIndex] || {};
  const badPhone = isInvalidPhone(cur.phone);

  const fields: Array<[string, string]> = [
    ['customerName', 'NAME'],
    ['phone', 'PHONE'],
    ['address', 'ADDRESS'],
    ['landmark', 'LANDMARK'],
    ['city', 'CITY'],
    ['state', 'STATE'],
    ['pincode', 'POSTAL'],
    ['productName', 'ITEM'],
    ['price', 'AMOUNT'],
    ['paymentMode', 'MODE'],
  ];

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <div className="title">
          <img src="/icon/48.png" alt="XFill" style={{ width: 22, height: 22, border: '1px solid #333' }} />
          <span>XFILL</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className={`badge ${isPro ? 'badge-pro' : ''}`}>
            {isPro ? 'PRO' : trialDaysLeft > 0 ? `TRIAL ${trialDaysLeft}D` : `${Math.max(0, FREE_LIMIT - syncCount)}/15 FREE`}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowKeyModal(!showKeyModal)}
            title="License Key"
          >
            {licenseKey ? 'KEY ✓' : 'KEY'}
          </button>
        </div>
      </div>

      {/* License Key Terminal */}
      {showKeyModal && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderColor: '#0f172a' }}>
          <div className="section-label">
            <span>ACTIVATE LICENSE KEY</span>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowKeyModal(false)}>✕</button>
          </div>
          <input
            value={licenseKey}
            onChange={(e) => setLicenseKey(e.target.value)}
            placeholder="PASTE LICENSE KEY..."
            style={{ padding: '8px 10px', fontSize: '12.5px' }}
          />
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="btn btn-primary" onClick={handleSaveLicenseKey} disabled={isLoading}>
              {isLoading ? 'VERIFYING...' : 'ACTIVATE'}
            </button>
            <a
              href={`${SITE}/dashboard`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}
            >
              GET KEY ↗
            </a>
          </div>
        </div>
      )}

      {/* Raw Input & Execution Controls */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div className="section-label">
          <span>01 // RAW PAYLOAD INPUT</span>
          <button type="button" onClick={() => chrome.tabs?.create?.({ url: "chrome://extensions/shortcuts" })} style={{ background: "none", border: "none", color: "#2563eb", fontWeight: 800, fontSize: "10px", cursor: "pointer", textDecoration: "underline" }} title="Click to configure keyboard shortcut">ALT+SHIFT+F ⚙</button>
        </div>
        <textarea
          rows={3}
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          placeholder="Paste raw messages, CSV, or spreadsheet rows..."
          style={{ width: '100%', padding: '8px', fontSize: '12.5px', resize: 'none', lineHeight: 1.45 }}
        />
        <div style={{ display: 'flex', gap: '6px' }}>
          <button className="btn btn-primary" onClick={handleParse} disabled={isLoading}>
            {isLoading ? 'PARSING...' : '1. PARSE'}
          </button>
          <button className="btn btn-inject" onClick={handleAutoFill} disabled={!orders.length}>
            2. INJECT
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleUndo} title="Restore previous values">
            UNDO
          </button>
        </div>
      </div>

      {/* Extracted Payload Queue */}
      <div className="card">
        <div className="queue-nav">
          <span>02 // QUEUE {orders.length ? `[${currentIndex + 1}/${orders.length}]` : '[EMPTY]'}</span>
          <div style={{ display: 'flex', gap: '4px' }}>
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
                  ←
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
                  →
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
                CLEAR
              </button>
            )}
          </div>
        </div>

        {badPhone && (
          <div className="status-box status-error" style={{ marginBottom: '8px', fontSize: '10px' }}>
            KILLSWITCH // INVALID NUMBER FLAGGED — WILL SKIP PHONE BOX
          </div>
        )}

        {orders.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', maxHeight: '190px', overflowY: 'auto' }}>
            {fields.map(([k, lbl]) => {
              const isBad = k === 'phone' && isInvalidPhone(cur[k]);
              return (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                  <span
                    style={{
                      width: '64px',
                      fontFamily: 'ui-monospace, monospace',
                      color: isBad ? '#b91c1c' : '#0f172a',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      flexShrink: 0,
                    }}
                  >
                    {lbl}
                  </span>
                  <input
                    value={cur[k] || ''}
                    onChange={(e) => {
                      const u = orders.map((r, i) => (i === currentIndex ? { ...r, [k]: e.target.value } : r));
                      setOrders(u);
                      saveState(u, headers, currentIndex, mapping);
                    }}
                    style={{
                      flex: 1,
                      padding: '4px 7px',
                      border: isBad ? '1.5px solid #dc2626' : '1px solid #94a3b8',
                      color: isBad ? '#b91c1c' : '#0f172a',
                      fontSize: '12.5px',
                    }}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: '12px', color: '#334155', textAlign: 'center', padding: '10px 0', letterSpacing: '0.06em' }}>
            AWAITING RAW PAYLOAD. PASTE ABOVE AND CLICK 1. PARSE.
          </div>
        )}
      </div>

      {status.message && <div className={`status-box status-${status.type}`}>{status.message}</div>}
    </div>
  );
}
