export default defineBackground(() => {
  const url = "https://" + "getdropfill" + ".vercel.app/thank-you";
  chrome.runtime?.setUninstallURL?.(url);

  chrome.commands?.onCommand?.addListener(async (cmd) => {
    if (cmd !== "autofill-active") return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    chrome.storage.local.get(["orders", "currentIndex", "mapping"], async (r) => {
      const row = r.orders?.[r.currentIndex || 0];
      if (!row) return;
      await chrome.tabs.sendMessage(tab.id!, { action: "FILL_ROW", row, mapping: r.mapping || {} }).catch(async () => {
        await chrome.scripting.executeScript({ target: { tabId: tab.id! }, files: ["content-scripts/content.js"] }).catch(() => {});
        await chrome.tabs.sendMessage(tab.id!, { action: "FILL_ROW", row, mapping: r.mapping || {} }).catch(() => {});
      });
    });
  });
});
