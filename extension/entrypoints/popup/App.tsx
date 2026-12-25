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
  const [editLocked, setEditLocked] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [trialDaysLeft, setTrialDaysLeft] = useState(0);
  const [syncCount, setSyncCount] = useState(0);
  const [manualText, setManualText] = useState('');
  const isSidePanel = typeof window !== 'undefined' && (window.location.search.includes('mode=pinned') || window.location.search.includes('mode=sidepanel'));

  useEffect(() => {
    chrome.storage?.local?.get(['orders', 'headers', 'currentIndex', 'mapping', 'licenseKey', 'isPro', 'syncCount'], (r) => {
      if (r.orders?.length) { setOrders(r.orders); setHeaders(r.headers || []); setCurrentIndex(r.currentIndex || 0); setMapping(r.mapping || {}); }
      if (r.licenseKey) setLicenseKey(r.licenseKey);
      if (r.licenseKey) {
        fetch(`${SITE}/api/verify-license`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ licenseKey: r.licenseKey, deviceId: r.df_device_id || "PC-VERIFY" }),
        })
          .then((res) => res.json())
          .then((d) => {
            if (d && d.valid) {
              setIsPro(!!d.isCore);
              setTrialDaysLeft(Number(d.trialDaysLeft ?? 0));
              if (typeof d.usedToday === "number") setSyncCount(d.usedToday);
              chrome.storage?.local?.set({ isPro: !!d.isCore, trialDaysLeft: Number(d.trialDaysLeft ?? 0), syncCount: Number(d.usedToday ?? r.syncCount ?? 0) });
            } else {
              setIsPro(false);
              chrome.storage?.local?.set({ isPro: false });
            }
          })
          .catch(() => { if (r.isPro) setIsPro(true); });
      }
      if (typeof r.syncCount === 'number') setSyncCount(r.syncCount);
    });
  }, []);

  const saveState = (o: OrderRow[], h: string[], idx: number, m: FieldMapping) => {
    chrome.storage?.local?.set({ orders: o, headers: h, currentIndex: idx, mapping: m });
  };

  const openSidePanel = async () => {
    try {
      const url = chrome.runtime.getURL('popup.html?mode=pinned');
      const left = Math.max(40, (window.screen?.availWidth || 1366) - 410);
      await chrome.windows.create({
        url,
        type: 'popup',
        width: 385,
        height: 540,
        top: 72,
        left,
        focused: true,
      });
      window.close();
    } catch {
      openFloatPanel();
    }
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

  const handleParseOnly = async () => {
    setIsLoading(true);
    try {
      let text = manualText.trim();
      if (!text && navigator.clipboard?.readText) {
        try { text = await navigator.clipboard.readText(); } catch {}
      }
      if (!text) throw new Error('Paste or copy order text first.');
      const parsed = await parseAnyClipboardData(text);
      if (!parsed.rows.length) throw new Error('No order detected.');
      const det = autoDetectMapping(parsed.headers);
      setOrders(parsed.rows);
      setHeaders(parsed.headers);
      setCurrentIndex(0);
      setMapping(det);
      saveState(parsed.rows, parsed.headers, 0, det);
      setStatus({ message: `Parsed ${parsed.rows.length} order(s). Ready to auto-fill.`, type: 'success' });
    } catch (e: any) {
      setStatus({ message: e.message || 'Error.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  // SIDEPANEL_SHORTCUT_HOOK: Alt+X or Alt+Shift+F works even when Side Panel is focused!
  useEffect(() => {
    const onKey = async (e: KeyboardEvent) => {
      const isAltShiftF = e.altKey && e.shiftKey && (e.code === 'KeyF' || e.key.toLowerCase() === 'f');
      const isAltX = e.altKey && !e.ctrlKey && !e.metaKey && (e.code === 'KeyX' || e.key.toLowerCase() === 'x');
      if (!isAltShiftF && !isAltX) return;
      e.preventDefault();
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return;
      let res: any = await chrome.tabs.sendMessage(tab.id, { action: "RUN_SHORTCUT" }, {}).catch(() => null);
      if (!res) {
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content-scripts/content.js"] }).catch(() => {});
        res = await chrome.tabs.sendMessage(tab.id, { action: "RUN_SHORTCUT" }, {}).catch(() => null);
      }
      if (res?.filledCount > 0) setStatus({ message: "Filled " + res.filledCount + " fields.", type: "success" });
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const handleFillOnly = async () => {
    const row = orders[currentIndex];
    if (!row) { setStatus({ message: 'Parse an order first.', type: 'error' }); return; }
    if (!isPro && trialDaysLeft <= 0 && syncCount >= FREE_LIMIT) {
      setStatus({ message: 'Free limit (15/day) reached. Enter a Pro License Key.', type: 'error' });
      setMaximized(true);
      setShowKeyBox(true);
      return;
    }
    setIsLoading(true);
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw new Error('No active tab.');
      let res: any = await chrome.tabs.sendMessage(tab.id, { action: 'FILL_ROW', row, mapping }, {}).catch(() => null);
      if (!res || !res.filledCount) {
        await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content-scripts/content.js'] }).catch(() => {});
        res = await chrome.tabs.sendMessage(tab.id, { action: 'FILL_ROW', row, mapping }, {}).catch(() => null);
      }
      if (!res || !res.filledCount) {
        const exec = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          args: [row],
          func: (r: Record<string, any>) => {
            const rules: Array<[string, RegExp]> = [
              ["customerName", /name|consignee|buyer|recipient|customer/i],
              ["phone", /phone|mobile|mob|tel|contact/i],
              ["address", /address|addr|street|house/i],
              ["landmark", /landmark|near/i],
              ["pincode", /pin|zip|postal|postcode/i],
              ["city", /city|town|district/i],
              ["state", /state|province|region/i],
              ["productName", /product|item|sku/i],
              ["price", /price|amount|cod|total/i],
            ];
            let count = 0;
            const used = new Set<string>();
            document.querySelectorAll("input, textarea, select").forEach((node) => {
              const el = node as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
              if (el.closest("[data-xfill-ignore]") || el.disabled || (el as HTMLInputElement).readOnly) return;
              const type = (el.getAttribute("type") || "").toLowerCase();
              if (["hidden", "submit", "button", "file", "search"].includes(type)) return;
              const sig = (el.name || "") + " " + (el.id || "") + " " + (el.getAttribute("placeholder") || "");
              if (type === "radio" && /payment/i.test(el.name || "")) {
                const mode = String(r.paymentMode || "COD").toLowerCase();
                if (el.value.toLowerCase() === mode) { (el as HTMLInputElement).click(); count++; }
                return;
              }
              for (const [key, rx] of rules) {
                if (used.has(key) || !r[key]) continue;
                if (rx.test(sig)) {
                  let val = String(r[key]);
                  if (key === "phone" && (el as HTMLInputElement).maxLength === 10) val = val.replace(/\D/g, "").slice(-10);
                  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
                  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
                  if (setter && !(el instanceof HTMLSelectElement)) setter.call(el, val);
                  else el.value = val;
                  if ((el as any)._valueTracker) (el as any)._valueTracker.setValue("");
                  el.dispatchEvent(new Event("input", { bubbles: true }));
                  el.dispatchEvent(new Event("change", { bubbles: true }));
                  used.add(key);
                  count++;
                  break;
                }
              }
            });
            return { filledCount: count };
          },
        }).catch(() => []);
        res = exec?.[0]?.result || res;
      }
      if (res?.filledCount > 0) {
        if (!isPro && licenseKey) {
          try {
            const qRes = await fetch(`${SITE}/api/sync-log`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ licenseKey, portal: tab.url || "web-form" }),
            });
            const qData = await qRes.json();
            if (!qRes.ok || qData?.canFill === false) {
              await chrome.tabs.sendMessage(tab.id, { action: "UNDO_FILL" }).catch(() => null);
              setStatus({ message: qData?.error || "Daily free quota exhausted. Upgrade to Pro.", type: "error" });
              setMaximized(true);
              setShowKeyBox(true);
              return;
            }
          } catch {}
        }
        const nextSync = syncCount + 1;
        setSyncCount(nextSync);
        chrome.storage?.local?.set({ syncCount: nextSync });
        setStatus({ message: `Filled ${res.filledCount} fields.`, type: 'success' });
      } else {
        setStatus({ message: 'No matching fields on page.', type: 'error' });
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
    let res: any = await chrome.tabs.sendMessage(tab.id, { action: 'UNDO_FILL' }, {}).catch(() => null);
    if (!res?.restoredCount) {
      const exec = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          let count = 0;
          document.querySelectorAll('input, textarea, select').forEach((node) => {
            const el = node as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
            if (el.closest('[data-xfill-ignore]') || el.disabled || (el as HTMLInputElement).readOnly) return;
            const type = (el.getAttribute('type') || '').toLowerCase();
            if (['hidden', 'submit', 'button', 'file', 'search'].includes(type)) return;
            if (type === 'radio' || type === 'checkbox') {
              if ((el as HTMLInputElement).checked) { (el as HTMLInputElement).checked = false; count++; }
              return;
            }
            const defVal = "defaultValue" in el ? (el.defaultValue || "") : ""; if (el.dataset.dfFilled === "1" || (el.value && defVal !== el.value)) {
              const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
              const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
              if (setter && !(el instanceof HTMLSelectElement)) setter.call(el, defVal);
              else el.value = defVal;
              if ((el as any)._valueTracker) (el as any)._valueTracker.setValue('');
              el.dispatchEvent(new Event('input', { bubbles: true }));
              el.dispatchEvent(new Event('change', { bubbles: true }));
              delete el.dataset.dfFilled;
              count++;
            }
          });
          return { restoredCount: count };
        },
      }).catch(() => []);
      res = exec?.[0]?.result || res;
    }
    setStatus({ message: res?.restoredCount ? `Undid ${res.restoredCount} fields.` : 'Nothing to undo.', type: 'info' });
  };

  const handleSaveKey = async () => {
    const clean = licenseKey.trim();
    if (!clean) return;
    setIsLoading(true);
    try {
      const storedDev: any = await new Promise(r => chrome.storage?.local?.get(["df_device_id"], r));
      let devId = storedDev?.df_device_id;
      if (!devId) {
        devId = "XF-" + Math.random().toString(36).slice(2, 10).toUpperCase() + "-" + Date.now().toString(36).toUpperCase();
        chrome.storage?.local?.set({ df_device_id: devId });
      }
      const res = await fetch(`${SITE}/api/verify-license`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ licenseKey: clean, deviceId: devId }) });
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

  const handleReportSite = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    try {
      await fetch(`${SITE}/api/report-issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'extension_portal_miss', portalUrl: tab?.url || 'unknown', details: 'Reported from XFill extension' }),
      });
      setStatus({ message: 'Portal reported. Fixed within 24h.', type: 'success' });
    } catch {
      setStatus({ message: 'Report queued.', type: 'info' });
    }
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
      {/* Top Bar: Full-Width Logo + Customer Name + Close */}
      <div className="header" style={{ flexDirection: "column", alignItems: "stretch", gap: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
          <div className="title" style={{ flex: 1, minWidth: 0 }}>
            <img src="/icon/48.png" alt="XFill" style={{ width: 18, height: 18, flexShrink: 0 }} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: "13px" }}>
              {orders.length > 0 ? `${currentIndex + 1}/${orders.length} - ${cur.customerName || 'Order'}` : 'XFILL'}
            </span>
            {isPro && (
              <span style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                padding: "2px 7px",
                borderRadius: "999px",
                background: "linear-gradient(135deg, #ffffff 0%, #e2e8f0 100%)",
                color: "#09090b",
                fontSize: "9px",
                fontWeight: 900,
                letterSpacing: "0.08em",
                boxShadow: "0 0 14px rgba(255,255,255,0.45)",
                border: "1px solid #ffffff",
                flexShrink: 0
              }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#09090b" strokeWidth="2.4" strokeLinecap="square"><path d="M12 2L21 7V17L12 22L3 17V7L12 2Z"/><path d="M12 22V12"/><path d="M21 7L12 12L3 7"/><circle cx="12" cy="7" r="1.5" fill="#09090b" stroke="none"/></svg>
                PRO
              </span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-utility"
            title="Close Panel"
            onClick={() => window.close()}
          >
            CLOSE
          </button>
        </div>

        {/* Dedicated Controls Row: Queue < > + Edit + Maximize */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px", paddingTop: "6px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", gap: "5px" }}>
            <button
              type="button"
              className="btn btn-utility"
              style={{ padding: "5px 9px" }}
              disabled={orders.length <= 1 || currentIndex === 0}
              title="Previous Order"
              onClick={() => { const i = currentIndex - 1; setCurrentIndex(i); saveState(orders, headers, i, mapping); }}
            >
              &lt;
            </button>
            <button
              type="button"
              className="btn btn-utility"
              style={{ padding: "5px 9px" }}
              disabled={orders.length <= 1 || currentIndex >= orders.length - 1}
              title="Next Order"
              onClick={() => { const i = currentIndex + 1; setCurrentIndex(i); saveState(orders, headers, i, mapping); }}
            >
              &gt;
            </button>
          </div>
          <div style={{ display: "flex", gap: "5px" }}>
            <button
              type="button"
              className={`btn btn-utility ${showFields ? 'btn-utility-active' : ''}`}
              title="Click to toggle Edit · Double-click to lock Edit open"
              onClick={() => {
                if (editLocked) {
                  setEditLocked(false);
                  setShowFields(false);
                } else {
                  setShowFields(!showFields);
                }
              }}
              onDoubleClick={() => {
                setEditLocked(true);
                setShowFields(true);
              }}
            >
              {editLocked ? 'EDIT LOCKED' : showFields ? 'CLOSE EDIT' : 'EDIT'}
            </button>
            <button
              type="button"
              className={`btn btn-utility ${maximized ? 'btn-utility-active' : ''}`}
              onClick={() => setMaximized(!maximized)}
            >
              {maximized ? 'MINIMIZE' : 'MAXIMIZE'}
            </button>
          </div>
        </div>
      </div>

      {/* Maximized Workspace: Symmetrical 2x2 Grid */}
      {maximized && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ fontSize: '10px', fontWeight: 800, letterSpacing: '0.06em', color: '#cbd5e1', textAlign: 'center', paddingBottom: '4px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            {isPro ? 'PLAN // PRO ACTIVE' : trialDaysLeft > 0 ? `PLAN // ${trialDaysLeft}D TRIAL` : `FREE QUOTA // ${Math.max(0, FREE_LIMIT - syncCount)} OF 15 LEFT`}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
            <button type="button" className="btn btn-utility" onClick={() => setShowKeyBox(!showKeyBox)}>
              {licenseKey ? 'LICENSE KEY SET' : 'LICENSE KEY'}
            </button>
            <button type="button" className="btn btn-utility" onClick={() => chrome.tabs?.create?.({ url: 'chrome://extensions/shortcuts' })}>
              SHORTCUT
            </button>
            <button type="button" className="btn btn-utility" onClick={handleReportSite}>
              REPORT SITE
            </button>
            <a href={`${SITE}/dashboard`} target="_blank" rel="noreferrer" className="btn btn-utility" style={{ textDecoration: 'none' }}>
              DASHBOARD
            </a>
          </div>
          {showKeyBox && (
            <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
              <input value={licenseKey} onChange={(e) => setLicenseKey(e.target.value)} placeholder="XF-XXXX-XXXX" />
              <button type="button" className="btn btn-primary" style={{ padding: '7px 11px' }} onClick={handleSaveKey}>SAVE</button>
              <a href={`${SITE}/dashboard`} target="_blank" rel="noreferrer" className="btn btn-secondary" style={{ padding: '7px 10px', textDecoration: 'none', whiteSpace: 'nowrap' }}>GET LICENSE KEY</a>
            </div>
          )}
        </div>
      )}

      {/* Core Workspace Card: White Paste Box + Structured 2-Tier Button Hierarchy */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
        <textarea
          rows={2}
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
          placeholder="Paste customer order text..."
          style={{ resize: 'none' }}
        />

        {/* Tier 1: Primary Workflow Buttons (Separate PARSE & AUTO-FILL) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: '7px' }}>
          <button type="button" className="btn btn-secondary" onClick={handleParseOnly} disabled={isLoading}>
            {isLoading ? 'PARSING...' : 'PARSE'}
          </button>
          <button type="button" className="btn btn-primary" onClick={handleFillOnly} disabled={!orders.length || isLoading}>
            AUTO-FILL
          </button>
        </div>

        {/* Tier 2: Distinct Utility Bar (FLOAT + UNDO) */}
        <div style={{ display: 'grid', gridTemplateColumns: isSidePanel ? '1fr 1fr 1fr' : '1.2fr 1fr 0.9fr 0.9fr', gap: '5px', paddingTop: '2px' }}>
          {!isSidePanel && (
            <button type="button" className="btn btn-utility" onClick={() => {
                chrome.windows.getCurrent((win) => {
                  const sp = (chrome as any).sidePanel;
                  if (win?.id && sp?.open) {
                    sp.open({ windowId: win.id }).then(() => window.close()).catch(() => {
                      setStatus({ message: 'Click Chrome Side Panel icon at top-right.', type: 'info' });
                    });
                  } else {
                    setStatus({ message: 'Click Chrome Side Panel icon at top-right.', type: 'info' });
                  }
                });
              }}>
              SIDE PANEL
            </button>
          )}
          <button type="button" className="btn btn-utility" onClick={openFloatPanel} title="Open draggable floating window on page">
            FLOAT
          </button>
          <button type="button" className="btn btn-utility" onClick={handleUndo}>
            UNDO
          </button>
          <button type="button" className="btn btn-utility" onClick={() => { setManualText(''); setOrders([]); saveState([], [], 0, {}); setStatus({ message: 'Cleared.', type: 'info' }); }}>
            CLEAR
          </button>
        </div>
      </div>

      {/* Inline Editable Grid (Toggled via EDIT) */}
      {showFields && (
        <div className="card">
          {orders.length > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', paddingBottom: '7px', borderBottom: '1px solid rgba(255,255,255,0.12)', fontSize: '10.5px', fontWeight: 800 }}>
              <span>ORDER {currentIndex + 1} OF {orders.length}</span>
              <div style={{ display: 'flex', gap: '5px' }}>
                <button type="button" className="btn btn-utility" disabled={currentIndex === 0} onClick={() => { const i = currentIndex - 1; setCurrentIndex(i); saveState(orders, headers, i, mapping); }}>PREV</button>
                <button type="button" className="btn btn-utility" disabled={currentIndex === orders.length - 1} onClick={() => { const i = currentIndex + 1; setCurrentIndex(i); saveState(orders, headers, i, mapping); }}>NEXT</button>
              </div>
            </div>
          )}
          <div className="fields-grid">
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
