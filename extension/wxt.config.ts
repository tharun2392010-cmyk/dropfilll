import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'none'; base-uri 'none';",
    },
    name: 'XFill',
    description: 'Zero-latency form injection. Paste raw text, fill any portal in 15ms.',
    commands: {
      'autofill-active': {
        suggested_key: { default: 'Alt+Shift+F', mac: 'Command+Shift+F' },
        description: 'Parse clipboard & Auto-Fill active order (auto-advances queue)',
      },
      'quick-fill-alt-x': {
        suggested_key: { default: 'Alt+X', mac: 'Alt+X' },
        description: 'Quick Auto-Fill active order (Alt+X)',
      },
      'quick-fill-alt-x': {
        suggested_key: { default: 'Alt+X', mac: 'Alt+X' },
        description: 'Quick Auto-Fill active order (Alt+X)',
      },
    },
    permissions: ['activeTab', 'scripting', 'storage', 'clipboardRead', 'sidePanel'],
    host_permissions: ['<all_urls>'],
    side_panel: { default_path: 'popup.html?mode=sidepanel' },
  },
});
