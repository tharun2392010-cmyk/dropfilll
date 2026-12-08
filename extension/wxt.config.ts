import { defineConfig } from 'wxt';

export default defineConfig({
    manifest: {
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'none'; base-uri 'none';",
    },
    name: 'DropFill',
    description: 'Read order rows from clipboard and auto-fill web portal forms',
    permissions: ['activeTab', 'scripting', 'storage', 'clipboardRead'],
    host_permissions: ['<all_urls>'],
  },
});
