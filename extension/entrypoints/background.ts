export default defineBackground(() => {
  chrome.runtime?.setUninstallURL?.("https://vercel.app");
});
