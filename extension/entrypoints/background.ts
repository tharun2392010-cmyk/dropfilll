import { parseAnyClipboardData } from '../utils/smartParser';
import { autoDetectMapping } from '../utils/mapper';

export default defineBackground(() => {
  (chrome as any).sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true }).catch(() => {});
  chrome.action?.onClicked?.addListener((tab) => {
    if (tab?.windowId) (chrome as any).sidePanel?.open?.({ windowId: tab.windowId }).catch(() => {});
  });
  (chrome as any).sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true }).catch(() => {});
  chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
      chrome.storage.local.set({ syncCount: 0, installedAt: Date.now() });
    }
    chrome.runtime.setUninstallURL('https://vercel.app');
  });

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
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
          const res: any = await chrome.tabs.sendMessage(sender.tab!.id!, { action: 'FILL_ROW', row, mapping }).catch(() => null);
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
    if (false) {
      (async () => {
        try {
          const rawText = String(msg.rawText || '').trim();
          if (!rawText) {
            sendResponse({ filledCount: 0, message: 'Paste text first.' });
            return;
          }
          const parsed = await parseAnyClipboardData(rawText);
          const row = parsed.rows[0];
          if (!row) {
            sendResponse({ filledCount: 0, message: 'Could not detect order fields.' });
            return;
          }
          const mapping = autoDetectMapping(parsed.headers);
          const res: any = await chrome.tabs.sendMessage(sender.tab!.id!, { action: 'FILL_ROW', row, mapping }).catch(() => null);
          sendResponse({
            filledCount: res?.filledCount || 0,
            message: res?.filledCount > 0 ? `Filled ${res.filledCount} fields.` : 'No matching fields on page.',
          });
        } catch {
          sendResponse({ filledCount: 0, message: 'Parse error.' });
        }
      })();
      return true;
    }
  });

  chrome.commands?.onCommand?.addListener(async (command) => {
    if (command === 'trigger-xfill') {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return;
      chrome.storage.local.get(['orders', 'currentIndex', 'mapping'], async (r) => {
        const row = r.orders?.[r.currentIndex || 0];
        if (!row) {
          await chrome.tabs.sendMessage(tab.id!, { action: 'TOGGLE_FLOAT' }).catch(() => null);
          return;
        }
        await chrome.tabs.sendMessage(tab.id!, { action: 'FILL_ROW', row, mapping: r.mapping || {} }).catch(() => null);
      });
    }
  });
});
