import React, { useState, useEffect } from 'react';
import { parseClipboardData, OrderRow } from '../../utils/parser';
import { autoDetectMapping, FieldMapping } from '../../utils/mapper';

export default function App() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [mapping, setMapping] = useState<FieldMapping>({});
  const [status, setStatus] = useState<{ message: string; type: 'success' | 'error' | 'info' | '' }>({
    message: 'Ready to load orders from clipboard.',
    type: 'info',
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    // Load saved orders from storage if available
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(['orders', 'headers', 'currentIndex', 'mapping'], (result) => {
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
      });
    }
  }, []);

  const saveToStorage = (newOrders: OrderRow[], newHeaders: string[], newIndex: number, newMapping: FieldMapping) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({
        orders: newOrders,
        headers: newHeaders,
        currentIndex: newIndex,
        mapping: newMapping,
      });
    }
  };

  const handleLoadFromClipboard = async () => {
    setIsLoading(true);
    try {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        throw new Error('Clipboard API not supported in this browser context.');
      }
      const text = await navigator.clipboard.readText();
      const parsed = parseClipboardData(text);

      if (parsed.rows.length === 0) {
        throw new Error('No valid order rows found in clipboard data. Ensure it has headers and tab/comma separation.');
      }

      const detectedMapping = autoDetectMapping(parsed.headers);

      setOrders(parsed.rows);
      setHeaders(parsed.headers);
      setCurrentIndex(0);
      setMapping(detectedMapping);

      saveToStorage(parsed.rows, parsed.headers, 0, detectedMapping);

      setStatus({
        message: `Successfully loaded ${parsed.rows.length} order(s) from clipboard!`,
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

    setStatus({ message: 'Filling current page form...', type: 'info' });

    try {
      if (typeof chrome === 'undefined' || !chrome.tabs) {
        throw new Error('Chrome tabs API not available.');
      }

      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id) {
        throw new Error('No active browser tab found.');
      }

      chrome.tabs.sendMessage(
        tab.id,
        { action: 'FILL_ROW', row: currentOrder, mapping },
        (response) => {
          if (chrome.runtime.lastError) {
            setStatus({
              message: `Error: ${chrome.runtime.lastError.message}. Make sure you are on a webpage.`,
              type: 'error',
            });
            return;
          }

          if (response && response.filledCount !== undefined) {
            const errText = response.errors && response.errors.length > 0 ? ` (${response.errors.length} warnings)` : '';
            setStatus({
              message: `Successfully filled ${response.filledCount} field(s)${errText}!`,
              type: 'success',
            });

            // Automatically advance to next order if not at the end
            if (currentIndex < orders.length - 1) {
              const nextIdx = currentIndex + 1;
              setCurrentIndex(nextIdx);
              saveToStorage(orders, headers, nextIdx, mapping);
            }
          } else {
            setStatus({ message: 'Fill completed, but received no response details.', type: 'info' });
          }
        }
      );
    } catch (err: any) {
      setStatus({
        message: err.message || 'Failed to communicate with active tab.',
        type: 'error',
      });
    }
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

  return (
    <div className="container">
      <div className="header">
        <div className="title">
          <span>SheetToPortal Sync</span>
        </div>
        <span className="badge">v1.0.0</span>
      </div>

      {/* Action Buttons */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button
          className="btn btn-primary"
          onClick={handleLoadFromClipboard}
          disabled={isLoading}
        >
          {isLoading ? 'Loading...' : '📋 Paste / Load Orders from Clipboard'}
        </button>

        <button
          className="btn btn-success"
          onClick={handleAutoFill}
          disabled={orders.length === 0}
        >
          ⚡ Auto-Fill Current Page
        </button>
      </div>

      {/* Status Box */}
      {status.message && (
        <div className={`status-box status-${status.type || 'info'}`}>
          {status.message}
        </div>
      )}

      {/* Queue View Card */}
      <div className="card">
        <div className="queue-nav">
          <span>
            Order Queue {orders.length > 0 ? `(${currentIndex + 1} of ${orders.length})` : '(Empty)'}
          </span>
          {orders.length > 0 && (
            <button className="btn btn-secondary btn-sm" onClick={handleClear}>
              Clear Queue
            </button>
          )}
        </div>

        {orders.length > 0 ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={handlePrev}
                disabled={currentIndex === 0}
              >
                ◀ Prev
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={handleNext}
                disabled={currentIndex === orders.length - 1}
              >
                Next ▶
              </button>
            </div>

            <div className="order-details">
              {Object.keys(currentOrder).length === 0 ? (
                <div style={{ padding: '8px', color: '#64748b' }}>No data in this row.</div>
              ) : (
                Object.entries(currentOrder).map(([key, val]) => (
                  <div className="order-row-item" key={key}>
                    <span className="order-row-key">{key}:</span>
                    <span className="order-row-val">{val || '(empty)'}</span>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '24px 12px', color: '#64748b', fontSize: '13px' }}>
            No orders loaded. Copy table data from Google Sheets / Excel and click &quot;Paste / Load Orders from Clipboard&quot;.
          </div>
        )}
      </div>
    </div>
  );
}
