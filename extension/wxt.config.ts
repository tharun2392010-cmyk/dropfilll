import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'none'; base-uri 'none';",
    },
    name: 'XFill',
    description: 'Zero-latency form injection. Paste raw text, fill any portal in 15ms.',
    commands: { "autofill-active": { suggested_key: { default: "Alt+Shift+F", mac: "Command+Shift+F" }, description: "Execute XFill injection" } },
    permissions: ['activeTab', 'scripting', 'storage', 'clipboardRead', 'sidePanel'],
    host_permissions: ['<all_urls>'],
    action: { default_title: 'Open XFill Panel' },
    side_panel: { default_path: 'popup.html' },
  },
  hooks: {
    'build:manifestGenerated': (_wxt, manifest) => {
      if (manifest.action) {
        delete (manifest.action as any).default_popup;
      }
    },
  },
});
