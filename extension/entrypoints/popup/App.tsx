import React, { useState, useEffect } from 'react';
import { parseAnyClipboardData } from '../../utils/smartParser';
import { OrderRow } from '../../utils/parser';
import { autoDetectMapping, FieldMapping, COMMON_FIELD_ALIASES } from '../../utils/mapper';

const FREE_LIMIT = 15;


async function getOrCreateDeviceId(): Promise<string> {
  return new Promise((resolve) => {
    if (typeof chrome === "undefined" || !chrome.storage?.local) return resolve("web-preview");
    chrome.storage.local.get(["dfDeviceId"], (res) => {
      if (res.dfDeviceId) return resolve(res.dfDeviceId);
      const id = "DEV-" + crypto.randomUUID();
      chrome.storage.local.set({ dfDeviceId: id }, () => resolve(id));
    });
  });
}

export default function App() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [mapping, setMapping] = useState<FieldMapping>({});
  const [status, setStatus] = useState<{ message: string; type: 'success' | 'error' | 'info' | '' }>({
    message: '',
    type: 'info',
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [licenseKey, setLicenseKey] = useState<string>('');
  const [isPro, setIsPro] = useState<boolean>(false);
  const [syncCount, setSyncCount] = useState<number>(0);
  const [isActivated, setIsActivated] = useState<boolean>(false);

  // Defaults state for E-Commerce Sellers / Dropshippers
  const [showDefaults, setShowDefaults] = useState<boolean>(false);
  const [defaultWeight, setDefaultWeight] = useState<string>('0.5');
  const [defaultLength, setDefaultLength] = useState<string>('10');
  const [defaultBreadth, setDefaultBreadth] = useState<string>('10');
  const [defaultHeight, setDefaultHeight] = useState<string>('10');
  const [defaultPaymentMode, setDefaultPaymentMode] = useState<string>('COD');
  const [trackingDetails, setTrackingDetails] = useState<string>('');
  const [manualText, setManualText] = useState<string>('');

  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(
        [
          'orders',
          'headers',
          'currentIndex',
          'mapping',
          'licenseKey',
          'isPro',
          'syncCount',
          'syncDate',
          'installedAt',
          'isActivated',
          'defaultWeight',
          'defaultLength',
          'defaultBreadth',
          'defaultHeight',
          'defaultPaymentMode',
        ],
        (result) => {
          if (result.orders && result.orders.length > 0) {
            setOrders(result.orders);
            setHeaders(result.headers || []);
            setCurrentIndex(result.currentIndex || 0);
            setMapping(result.mapping || {});
            setStatus({
              message: `Loaded ${result.orders.length} order(s) from storage.`,
              type: 'success',
            });
          }
          if (result.licenseKey) setLicenseKey(result.licenseKey);
          const today = new Date().toISOString().slice(0, 10);
          let installedAt = result.installedAt;
          if (!installedAt) {
            installedAt = Date.now();
            chrome.storage.local.set({ installedAt });
          }
          const trialDaysLeft = Math.max(0, Math.ceil((installedAt + 3 * 86400000 - Date.now()) / 86400000));
          (window as any).__dfTrialDays = trialDaysLeft;
          if (result.isPro) setIsPro(true);
          if (result.syncDate !== today) {
            setSyncCount(0);
            chrome.storage.local.set({ syncCount: 0, syncDate: today });
          } else if (typeof result.syncCount === 'number') {
            setSyncCount(result.syncCount);
          }
          if (result.isActivated || result.licenseKey) setIsActivated(true);

          if (result.defaultWeight) setDefaultWeight(result.defaultWeight);
          if (result.defaultLength) setDefaultLength(result.defaultLength);
          if (result.defaultBreadth) setDefaultBreadth(result.defaultBreadth);
          if (result.defaultHeight) setDefaultHeight(result.defaultHeight);
          if (result.defaultPaymentMode) setDefaultPaymentMode(result.defaultPaymentMode);
        }
      );
    }
  }, []);

    useEffect(() => {
    if (!licenseKey) return;
    getOrCreateDeviceId().then((deviceId) => fetch("https://getdropfill.vercel.app/api/sync-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ licenseKey, deviceId }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!data.valid) {
          setIsActivated(false);
          setIsPro(false);
          chrome.storage.local.remove(["licenseKey", "isPro", "isActivated"]);
          return;
        }
        setIsPro(!!data.isCore);
        setSyncCount(data.usedToday || 0);
        (window as any).__dfTrialDays = data.trialDaysLeft || 0;
        chrome.storage.local.set({ isPro: !!data.isCore, syncCount: data.usedToday || 0 });
      })
      .catch(() => {}));
  }, [licenseKey]);

  const saveToStorage = (newOrders: OrderRow[], newHeaders: string[], newIndex: number, newMapping: FieldMapping) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({
        orders: newOrders,
        headers: newHeaders,
        currentIndex: newIndex,
        mapping: newMapping,
        defaultWeight,
        defaultLength,
        defaultBreadth,
        defaultHeight,
        defaultPaymentMode,
      });
    }
  };

  const saveDefaultsToStorage = (weight: string, len: string, breadth: string, height: string, payMode: string) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({
        defaultWeight: weight,
        defaultLength: len,
        defaultBreadth: breadth,
        defaultHeight: height,
        defaultPaymentMode: payMode,
      });
    }
  };

  const handleInstantFreeStart = async () => {
    setIsLoading(true);
    try {
      const devId = await getOrCreateDeviceId();
      const raw = devId.replace(/[^A-Za-z0-9]/g, "").toUpperCase().padEnd(20, "X").slice(0, 20);
      const guestKey = "DF-FREE-" + raw;
      setLicenseKey(guestKey);
      setIsActivated(true);
      setIsPro(false);
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        chrome.storage.local.set({ licenseKey: guestKey, isPro: false, isActivated: true });
      }
      setStatus({ message: "✓ Free Starter active (15 fills/day)!", type: "success" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUndoFill = async () => {
    if (typeof chrome === "undefined" || !chrome.tabs) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    const res: any = await chrome.tabs.sendMessage(tab.id, { action: "UNDO_FILL" }).catch(() => null);
    if (res?.restoredCount) {
      setStatus({ message: "↺ Restored " + res.restoredCount + " field(s).", type: "info" });
    }
  };

  const handleActivateLicense = async () => {
    const cleanKey = licenseKey.trim();
    if (!cleanKey) {
      setStatus({ message: 'Please enter a License Key first.', type: 'error' });
      return;
    }

    setIsLoading(true);
    setStatus({ message: 'Verifying license key...', type: 'info' });

    try {
      let isValid = false;
      try {
        const deviceId = await getOrCreateDeviceId();
        const apiUrl = "https://" + "getdropfill" + ".vercel.app/api/verify-license";
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ licenseKey: cleanKey, deviceId }),
        });

        const data = await res.json();
        if (res.ok && data.valid) {
          isValid = true;
          setIsPro(!!data.isCore);
          setSyncCount(data.usedToday || 0);
          (window as any).__dfTrialDays = data.trialDaysLeft || 0;
          if (typeof chrome !== "undefined" && chrome.storage?.local) {
            chrome.storage.local.set({
              licenseKey: cleanKey,
              isPro: !!data.isCore,
              isActivated: true,
              syncCount: data.usedToday || 0,
            });
          }
          setIsActivated(true);
          setStatus({ message: data.isCore ? "◆ DropFill Core Activated!" : "License Activated! 3-Day Core Trial / Starter unlocked.", type: "success" });
          setIsLoading(false);
          return;
        } else if (data?.error) {
          setStatus({ message: data.error, type: "error" });
          setIsLoading(false);
          return;
        }
      } catch (err) {}

      if (!isValid) {
        setStatus({ message: "Invalid or inactive License Key. Get yours at getdropfill.vercel.app.", type: "error" });
      }
    } catch (err: any) {
      setStatus({ message: err.message || 'Failed to verify license key.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadFromClipboard = async () => {
    setIsLoading(true);
    try {
      let text = manualText.trim();
      if (!text) {
        try {
          if (navigator.clipboard && navigator.clipboard.readText) {
            text = await navigator.clipboard.readText();
          }
        } catch (err) {
          // Clipboard read denied or not supported
        }
      }
      if (!text) {
        throw new Error('Clipboard is empty and manual textarea is also empty. Please copy orders or paste text into the box.');
      }
      const parsed = await parseAnyClipboardData(text);

      if (parsed.rows.length === 0) {
        throw new Error('No valid order rows found. Copy spreadsheet cells or WhatsApp/Instagram DM orders.');
      }

      const detectedMapping = autoDetectMapping(parsed.headers);

      setOrders(parsed.rows);
      setHeaders(parsed.headers);
      setCurrentIndex(0);
      setMapping(detectedMapping);

      saveToStorage(parsed.rows, parsed.headers, 0, detectedMapping);

      setStatus({
        message: `Successfully loaded ${parsed.rows.length} order(s) via Smart Parser!`,
        type: 'success',
      });
    } catch (err: any) {
      setStatus({
        message: err.message || 'Failed to read clipboard.',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAutoFill = async () => {
    if (orders.length === 0) {
      setStatus({ message: 'No orders in queue. Please load orders first.', type: 'error' });
      return;
    }

    const currentOrder = orders[currentIndex];
    if (!currentOrder) {
      setStatus({ message: 'Selected order not found.', type: 'error' });
      return;
    }

    setStatus({ message: 'Filling current page form with defaults & order data...', type: 'info' });

    try {
      if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.scripting) {
        throw new Error('Chrome tabs or scripting API not available.');
      }

      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id) {
        throw new Error('No active browser tab found.');
      }

      // Mandatory Server-Side Quota & License Gate (prevents DevTools/offline tampering)
      const isSandbox = (tab.url || "").includes("getdropfill.vercel.app/playground") || (tab.url || "").includes("localhost");
      if (!isSandbox && !licenseKey) throw new Error("Activate your License Key first.");
      const gateRes = isSandbox ? { ok: true, status: 200, json: async () => ({ success: true, isCore: isPro }) } as any : await fetch("https://getdropfill.vercel.app/api/sync-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenseKey, portal: tab.url || "web-form" }),
      });
      const gateData = await gateRes.json();
      if (!gateRes.ok || !gateData.success) {
        if (gateRes.status === 401) {
          setIsActivated(false);
          setIsPro(false);
          chrome.storage.local.remove(["licenseKey", "isPro", "isActivated"]);
        }
        throw new Error(gateData.error || "License or daily limit check failed.");
      }
      setIsPro(!!gateData.isCore);
      if (typeof gateData.usedToday === "number") {
        setSyncCount(gateData.usedToday);
        chrome.storage.local.set({ isPro: !!gateData.isCore, syncCount: gateData.usedToday });
      }

      const defaultsPayload = {
        defaultWeight,
        defaultLength,
        defaultBreadth,
        defaultHeight,
        defaultPaymentMode,
      };

      // Try sending message to content script first
      let response: any = null;
      try {
        response = await chrome.tabs.sendMessage(tab.id, {
          action: 'FILL_ROW',
          row: currentOrder,
          mapping,
          defaults: defaultsPayload,
        });
      } catch (e) {
        // Fallback to executeScript if content script not loaded
      }

      if (!response || response.filledCount === undefined) {
        const injectionResults = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: (row: any, map: any, defs: any) => {
            // Fallback inline execution if content script didn't respond
            function getFieldContextText(el: HTMLElement): string {
              const inputEl = el as HTMLInputElement;
              const parts: string[] = [
                el.id || '',
                inputEl.name || '',
                ('placeholder' in inputEl ? (inputEl as HTMLInputElement | HTMLTextAreaElement).placeholder : '') || '',
                el.getAttribute('aria-label') || '',
                el.getAttribute('title') || '',
                el.getAttribute('data-testid') || '',
                el.getAttribute('value') || '',
              ];
              if (el.id) {
                const labelEl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
                if (labelEl) parts.push(labelEl.textContent || '');
              }
              const parentLabel = el.closest('label');
              if (parentLabel) parts.push(parentLabel.textContent || '');
              const wrapper = el.closest('div, td, li, fieldset, tr, span');
              if (wrapper) {
                const nearbyLabel = wrapper.querySelector('label, span, p, div, th, legend');
                if (nearbyLabel && nearbyLabel !== el && (nearbyLabel.textContent || '').length < 80) {
                  parts.push(nearbyLabel.textContent || '');
                }
              }
              return parts.join(' ').toLowerCase().replace(/[_-]+/g, ' ');
            }

            function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) {
              const prototype = Object.getPrototypeOf(element);
              const valueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set ||
                                  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
              if (valueSetter) {
                valueSetter.call(element, value);
              } else {
                element.value = value;
              }
              const tracker = (element as any)._valueTracker;
              if (tracker) tracker.setValue(value);
            }

            const augmentedRow = { ...row };
            if (defs) {
              if (!augmentedRow.weight && defs.defaultWeight) augmentedRow.weight = defs.defaultWeight;
              if (!augmentedRow.paymentMode && defs.defaultPaymentMode) augmentedRow.paymentMode = defs.defaultPaymentMode;
              if (!augmentedRow.length && defs.defaultLength) augmentedRow.length = defs.defaultLength;
              if (!augmentedRow.breadth && defs.defaultBreadth) augmentedRow.breadth = defs.defaultBreadth;
              if (!augmentedRow.height && defs.defaultHeight) augmentedRow.height = defs.defaultHeight;
            }

            let filledCount = 0;
            const errors: string[] = [];
            const elements = document.querySelectorAll('input, select, textarea');

            elements.forEach((el) => {
              const htmlEl = el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
              if (['hidden', 'submit', 'button', 'file'].includes(htmlEl.type)) return;
              if (htmlEl.disabled || ('readOnly' in htmlEl && htmlEl.readOnly)) return;

              const contextText = getFieldContextText(htmlEl);
              let valueToFill = '';

              if (htmlEl.type === 'radio') {
                const radioEl = htmlEl as HTMLInputElement;
                const radioVal = (radioEl.value + ' ' + radioEl.name + ' ' + contextText).toLowerCase();
                const targetMode = (augmentedRow.paymentMode || defs?.defaultPaymentMode || 'COD').toLowerCase();
                if (radioVal.includes(targetMode) || (targetMode === 'cod' && (radioVal.includes('cod') || radioVal.includes('cash on delivery'))) || (targetMode === 'prepaid' && (radioVal.includes('prepaid') || radioVal.includes('online')))) {
                  try {
                    radioEl.click();
                    radioEl.checked = true;
                    radioEl.dispatchEvent(new Event('change', { bubbles: true }));
                    filledCount++;
                    return;
                  } catch (e) {}
                }
              }

              for (const [orderHeader, category] of Object.entries(map)) {
                const val = augmentedRow[orderHeader] || (category === 'weight' ? augmentedRow['weight'] : '') || (category === 'paymentMode' ? augmentedRow['paymentMode'] : '');
                if (!val || !String(val).trim()) continue;

                const cleanCat = String(category).toLowerCase().trim();
                const cleanHeader = orderHeader.toLowerCase().trim();
                const keywords = [cleanCat, cleanHeader];

                if (keywords.some((kw) => kw && contextText.includes(kw))) {
                  valueToFill = String(val).trim();
                  break;
                }
              }

              if (valueToFill !== '') {
                try {
                  htmlEl.focus();
                  if (htmlEl.tagName.toLowerCase() === 'select') {
                    const selectEl = htmlEl as HTMLSelectElement;
                    let matched = false;
                    for (let i = 0; i < selectEl.options.length; i++) {
                      const opt = selectEl.options[i];
                      if (opt.text.toLowerCase().includes(valueToFill.toLowerCase()) || opt.value.toLowerCase() === valueToFill.toLowerCase()) {
                        selectEl.selectedIndex = i;
                        matched = true;
                        break;
                      }
                    }
                    if (!matched) setNativeValue(selectEl, valueToFill);
                  } else {
                    setNativeValue(htmlEl, valueToFill);
                  }
                  htmlEl.dispatchEvent(new Event('input', { bubbles: true }));
                  htmlEl.dispatchEvent(new Event('change', { bubbles: true }));
                  htmlEl.dispatchEvent(new Event('blur', { bubbles: true }));
                  htmlEl.blur();
                  filledCount++;
                } catch (err: any) {
                  errors.push(err.message);
                }
              }
            });

            return { filledCount, errors };
          },
          args: [currentOrder, mapping, defaultsPayload],
        });
        response = injectionResults && injectionResults[0] ? injectionResults[0].result : null;
      }

      if (response && response.filledCount !== undefined) {
        setStatus({
          message: `Successfully filled ${response.filledCount} field(s) with defaults!`,
          type: 'success',
        });

        if (!isPro && response.filledCount > 0) {
          const newCount = syncCount + 1;
          setSyncCount(newCount);
          if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
            chrome.storage.local.set({ syncCount: newCount });
          }
        }

        if (currentIndex < orders.length - 1) {
          const nextIdx = currentIndex + 1;
          setCurrentIndex(nextIdx);
          saveToStorage(orders, headers, nextIdx, mapping);
        }
      } else {
        setStatus({ message: 'Fill completed.', type: 'info' });
      }
    } catch (err: any) {
      setStatus({
        message: err.message || 'Failed to execute auto-fill.',
        type: 'error',
      });
    }
  };

  const handleCopyWhatsApp = () => {
    const currentOrder = orders[currentIndex];
    if (!currentOrder) {
      setStatus({ message: 'No order selected to copy.', type: 'error' });
      return;
    }

    const payMode = currentOrder.paymentMode || defaultPaymentMode;
    const amount = currentOrder.codAmount || currentOrder.price || 'N/A';
    const prodName = currentOrder.productName || currentOrder.sku || 'Ordered Item';
    const qty = currentOrder.quantity || '1';

    const msg = `Hello ${currentOrder.customerName || 'Customer'}! 👋\n\nYour order #${currentOrder.orderId || 'N/A'} for *${prodName}* (Qty: ${qty}) has been confirmed and packed! 📦\n\nPayment: ${payMode} ${payMode === 'COD' ? `(Amount: ₹${amount})` : '(Paid Online)'}\n\nShipping Address:\n${currentOrder.address || ''}, ${currentOrder.city || ''}, ${currentOrder.state || ''} - ${currentOrder.pincode || ''}\n\n${trackingDetails ? `🚚 Tracking Details:\n${trackingDetails}\n\n` : ''}Thank you for your business! 🙏`;

    navigator.clipboard.writeText(msg);
    setStatus({ message: 'WhatsApp Confirmation message copied to clipboard!', type: 'success' });
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      const newIdx = currentIndex - 1;
      setCurrentIndex(newIdx);
      saveToStorage(orders, headers, newIdx, mapping);
    }
  };

  const handleNext = () => {
    if (currentIndex < orders.length - 1) {
      const newIdx = currentIndex + 1;
      setCurrentIndex(newIdx);
      saveToStorage(orders, headers, newIdx, mapping);
    }
  };

  const handleClear = () => {
    setOrders([]);
    setHeaders([]);
    setCurrentIndex(0);
    setMapping({});
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.remove(['orders', 'headers', 'currentIndex', 'mapping']);
    }
    setStatus({ message: 'Queue cleared.', type: 'info' });
  };

  const currentOrder = orders[currentIndex] || {};
  const remainingFree = Math.max(0, FREE_LIMIT - syncCount);

  const trialDays = typeof window !== 'undefined' ? ((window as any).__dfTrialDays || 0) : 0;
  const hasCoreAccess = isPro || trialDays > 0;

  return (
    <div
      className="container"
      style={
        isPro
          ? {
              border: "2px solid #f59e0b",
              boxShadow: "0 0 0 1px rgba(245, 158, 11, 0.25), inset 0 1px 0 rgba(251, 191, 36, 0.2)",
              background: "linear-gradient(180deg, #fffbeb 0%, #f8fafc 22%)",
            }
          : trialDays > 0
          ? { border: "1.5px solid #0284c7" }
          : undefined
      }
    >
      <div className="header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div className="title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <img src="/icon/48.png" alt="DropFill" style={{ width: 22, height: 22, objectFit: "contain" }} />
          <span>DropFill</span>
        </div>
        {isPro ? (
          <span
            title="DropFill Core Active"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "3px 9px",
              borderRadius: "999px",
              fontSize: "11px",
              fontWeight: 800,
              letterSpacing: "0.04em",
              background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)",
              color: "#fbbf24",
              border: "1px solid #f59e0b",
              boxShadow: "0 1px 4px rgba(245, 158, 11, 0.28)",
            }}
          >
            ◆ CORE
          </span>
        ) : trialDays > 0 ? (
          <span
            title="3-Day Full Core Trial Active"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              padding: "3px 8px",
              borderRadius: "999px",
              fontSize: "10.5px",
              fontWeight: 700,
              background: "#e0f2fe",
              color: "#0369a1",
              border: "1px solid #7dd3fc",
            }}
          >
            ◆ TRIAL · {trialDays}d left
          </span>
        ) : (
          <span className="badge">{`${remainingFree}/${FREE_LIMIT} today`}</span>
        )}
      </div>

      {!isActivated ? (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '16px' }}>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>
            License Activation Required
          </div>
          <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>
            Enter your license key to unlock zero-server-cost order syncing & WhatsApp confirmation tools.
          </p>
          <div>
            <a
              href="https://getdropfill.vercel.app"
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: '12px', color: '#2563eb', textDecoration: 'underline', fontWeight: 600 }}
            >
              Get License Key
            </a>
          </div>
          <input
            type="text"
            placeholder="Paste your License Key..."
            value={licenseKey}
            onChange={(e) => setLicenseKey(e.target.value)}
            style={{
              padding: '8px 10px',
              fontSize: '13px',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
            }}
          />
          <button className="btn btn-primary" onClick={handleActivateLicense} disabled={isLoading}>
            {isLoading ? 'Verifying...' : 'Activate Extension'}
          </button>
        </div>
      ) : (
        <>
          <div className="card" style={{ padding: '8px', marginBottom: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '12px', color: '#059669', fontWeight: 600 }}>
                {hasCoreAccess ? `◆ Core Active (${licenseKey})` : `● Starter Active (${licenseKey})`}
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setIsActivated(false);
                  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
                    chrome.storage.local.remove(['licenseKey', 'isPro', 'isActivated']);
                  }
                }}
                style={{ fontSize: '10px', padding: '2px 6px' }}
              >
                Change Key
              </button>
            </div>
          </div>

          {/* Compact 'Defaults' Toggle */}
          <div className="card" style={{ padding: '8px', marginBottom: '8px' }}>
            <div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
              onClick={() => setShowDefaults(!showDefaults)}
            >
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
                Package Defaults
              </span>
              <span style={{ fontSize: '12px', color: '#2563eb', fontWeight: 600 }}>
                {showDefaults ? '▲ Hide' : '▼ Edit'}
              </span>
            </div>

            {showDefaults && (
              <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px' }}>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <label style={{ width: '80px', color: '#475569' }}>Weight (kg):</label>
                  <input
                    type="text"
                    value={defaultWeight}
                    onChange={(e) => {
                      setDefaultWeight(e.target.value);
                      saveDefaultsToStorage(e.target.value, defaultLength, defaultBreadth, defaultHeight, defaultPaymentMode);
                    }}
                    style={{ flex: 1, padding: '4px 6px', fontSize: '11px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <label style={{ width: '80px', color: '#475569' }}>L x B x H (cm):</label>
                  <input
                    type="text"
                    value={defaultLength}
                    onChange={(e) => {
                      setDefaultLength(e.target.value);
                      saveDefaultsToStorage(defaultWeight, e.target.value, defaultBreadth, defaultHeight, defaultPaymentMode);
                    }}
                    placeholder="L"
                    style={{ width: '35px', padding: '4px 4px', fontSize: '11px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                  />
                  <span>x</span>
                  <input
                    type="text"
                    value={defaultBreadth}
                    onChange={(e) => {
                      setDefaultBreadth(e.target.value);
                      saveDefaultsToStorage(defaultWeight, defaultLength, e.target.value, defaultHeight, defaultPaymentMode);
                    }}
                    placeholder="B"
                    style={{ width: '35px', padding: '4px 4px', fontSize: '11px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                  />
                  <span>x</span>
                  <input
                    type="text"
                    value={defaultHeight}
                    onChange={(e) => {
                      setDefaultHeight(e.target.value);
                      saveDefaultsToStorage(defaultWeight, defaultLength, defaultBreadth, e.target.value, defaultPaymentMode);
                    }}
                    placeholder="H"
                    style={{ width: '35px', padding: '4px 4px', fontSize: '11px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <label style={{ width: '80px', color: '#475569' }}>Payment Mode:</label>
                  <select
                    value={defaultPaymentMode}
                    onChange={(e) => {
                      setDefaultPaymentMode(e.target.value);
                      saveDefaultsToStorage(defaultWeight, defaultLength, defaultBreadth, defaultHeight, e.target.value);
                    }}
                    style={{ flex: 1, padding: '4px 6px', fontSize: '11px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
                  >
                    <option value="COD">COD</option>
                    <option value="Prepaid">Prepaid</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            
            <textarea rows={3} value={manualText} onChange={(e) => setManualText(e.target.value)} placeholder="Paste WhatsApp DM, CSV, or Sheets rows here..." style={{ width: "100%", padding: "7px", fontSize: "11.5px", border: "1px solid #cbd5e1", borderRadius: "8px" }} />
            <button className="btn btn-primary" onClick={handleLoadFromClipboard} disabled={isLoading}>
              {isLoading ? 'Parsing...' : 'Load Orders'}
            </button>

            <button className="btn btn-success" onClick={handleAutoFill} disabled={orders.length === 0}>
              Auto-Fill Form
            </button>
          </div>

          <div className="card">
            <div className="queue-nav">
              <span>
                Order Queue {orders.length > 0 ? `(${currentIndex + 1} of ${orders.length})` : '(Empty)'}
              </span>
              {orders.length > 0 && (
                <button className="btn btn-secondary btn-sm" onClick={handleClear}>
                  Clear
                </button>
              )}
            </div>

            {orders.length > 0 ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={handlePrev} disabled={currentIndex === 0}>
                    Prev
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={handleNext} disabled={currentIndex === orders.length - 1}>
                    Next
                  </button>
                </div>

                {Object.keys(currentOrder).length === 0 ? (
                  <div style={{ padding: '8px', color: '#64748b' }}>No data in this row.</div>
                ) : (
                  Object.entries(currentOrder).map(([key, val]) => (
                    <div key={key} style={{ fontSize: '11px', marginBottom: '3px', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600, color: '#475569' }}>{key}:</span>
                      <span style={{ color: '#1e293b', textAlign: 'right', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {String(val)}
                      </span>
                    </div>
                  ))
                )}
                <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "8px", marginTop: "8px", display: "flex", flexDirection: "column", gap: "6px" }}>
                  <input type="text" value={trackingDetails} onChange={(e) => setTrackingDetails(e.target.value)} placeholder="Optional AWB / Tracking link..." style={{ width: "100%", padding: "5px 8px", fontSize: "11px", border: "1px solid #cbd5e1", borderRadius: "6px" }} />
                  <button className="btn btn-secondary btn-sm" style={{ width: "100%", padding: "7px" }} onClick={handleCopyWhatsApp}>Copy WhatsApp Confirmation</button>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: '11px', color: '#64748b', textAlign: 'center', padding: '10px 0' }}>
                Paste Shopify/WooCommerce CSV, Google Sheets TSV, or WhatsApp DM orders above.
              </div>
            )}
          </div>
        </>
      )}

      {status.message && <div className={`status-box status-${status.type || 'info'}`}>{status.message}</div>}
    </div>
  );
}
