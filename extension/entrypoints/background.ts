export default defineBackground(() => {
  const url = "https://" + "getdropfill" + ".vercel.app/thank-you";
  chrome.runtime?.setUninstallURL?.(url);

  chrome.commands?.onCommand?.addListener(async (cmd) => {
    if (cmd !== "autofill-active") return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    chrome.storage.local.get(
      ["orders", "currentIndex", "mapping", "isPro", "syncCount"],
      async (r) => {
        const orders = r.orders || [];
        const idx = r.currentIndex || 0;
        const row = orders[idx];
        if (!row) return;

        const isSandbox =
          (tab.url || "").includes("/dashboard") ||
          (tab.url || "").includes("/playground") ||
          (tab.url || "").includes("localhost");

        const syncCount = typeof r.syncCount === "number" ? r.syncCount : 0;
        if (!r.isPro && !isSandbox && syncCount >= 15) {
          return;
        }

        let res: any = await chrome.tabs
          .sendMessage(tab.id!, { action: "FILL_ROW", row, mapping: r.mapping || {} })
          .catch(() => null);

        if (!res) {
          await chrome.scripting
            .executeScript({ target: { tabId: tab.id! }, files: ["content-scripts/content.js"] })
            .catch(() => {});
          res = await chrome.tabs
            .sendMessage(tab.id!, { action: "FILL_ROW", row, mapping: r.mapping || {} })
            .catch(() => null);
        }

        if (res?.filledCount > 0) {
          const updates: Record<string, any> = {};
          if (!isSandbox) {
            updates.syncCount = syncCount + 1;
          }
          if (idx < orders.length - 1) {
            updates.currentIndex = idx + 1;
          }
          if (Object.keys(updates).length > 0) {
            chrome.storage.local.set(updates);
          }
        }
      }
    );
  });
});
