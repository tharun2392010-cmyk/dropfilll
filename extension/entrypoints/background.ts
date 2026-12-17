export default defineBackground(() => {
  if (typeof chrome !== 'undefined' && chrome.runtime?.setUninstallURL) {
    chrome.runtime.setUninstallURL('https://vercel.app');
  }
});
