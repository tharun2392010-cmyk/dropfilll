import { defineBackground } from 'wxt/sandbox';

export default defineBackground(() => {
  console.log('DropFill background service worker running.');

  chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
      chrome.tabs.create({ url: 'https://getdropfill.vercel.app' });
    }
  });
});
