import { parseAnyClipboardData } from '../utils/smartParser';
import { autoDetectMapping } from '../utils/mapper';

export default defineBackground(() => {
  chrome.runtime.onInstalled.addListener((details) => {
    chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] }, (tabs) => {
      for (const t of tabs) {
        if (t.id) chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['content-scripts/content.js'] }).catch(() => {});
      }
    });
    if (details.reason === 'install') {
      chrome.storage.local.set({ syncCount: 0, installedAt: Date.now() });
    }
    chrome.runtime.setUninstallURL('https://vercel.app');
  });

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === 'OPEN_REAL_SIDE_PANEL' && msg.windowId) {
      (chrome as any).sidePanel?.open?.({ windowId: msg.windowId }).then(() => sendResponse({ ok: true })).catch(() => sendResponse({ ok: false }));
      return true;
    }
    if ((msg.action === 'FLOAT_PARSE_ONLY' || msg.action === 'FLOAT_FILL_ONLY' || msg.action === 'FLOAT_PARSE_AND_FILL') && sender.tab?.id) {
      (async () => {
        try {
          const rawText = String(msg.rawText || '').trim();
          let row: any = null;
          let mapping: any = {};
          if (rawText) {
            const parsed = await parseAnyClipboardData(rawText);
            row = parsed.rows[0];
            if (!row) { sendResponse({ ok: false, filledCount: 0, message: 'No order detected.' }); return; }
            mapping = autoDetectMapping(parsed.headers);
            await chrome.storage.local.set({ orders: parsed.rows, headers: parsed.headers, currentIndex: 0, mapping });
            if (msg.action === 'FLOAT_PARSE_ONLY') {
              sendResponse({ ok: true, message: `Parsed ${parsed.rows.length} order(s). Ready to fill.` });
              return;
            }
          } else {
            const st: any = await chrome.storage.local.get(['orders', 'currentIndex', 'mapping']);
            row = st.orders?.[st.currentIndex || 0];
            mapping = st.mapping || {};
          }
          if (!row) { sendResponse({ ok: false, filledCount: 0, message: 'Paste & Parse first.' }); return; }
          const res: any = await chrome.tabs.sendMessage(sender.tab!.id!, { action: 'FILL_ROW', row, mapping }, { frameId: 0 }).catch(() => null);
          sendResponse({
            ok: (res?.filledCount || 0) > 0,
            filledCount: res?.filledCount || 0,
            message: res?.filledCount > 0 ? `Filled ${res.filledCount} fields.` : 'No matching fields on page.',
          });
        } catch {
          sendResponse({ ok: false, filledCount: 0, message: 'Error.' });
        }
      })();
      return true;
    }
  });

  chrome.commands?.onCommand?.addListener(async (command) => {
    if (command !== 'autofill-active') return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    let res: any = await chrome.tabs.sendMessage(tab.id, { action: 'RUN_SHORTCUT' }, { frameId: 0 }).catch(() => null);
    if (!res) {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['content-scripts/content.js'] }).catch(() => {});
      await chrome.tabs.sendMessage(tab.id, { action: 'RUN_SHORTCUT' }, { frameId: 0 }).catch(() => null);
    }
  });
});
