export default defineBackground(() => {
  const url = "https://" + "getdropfill" + ".vercel.app/uninstall";
  chrome.runtime?.setUninstallURL?.(url);
});
