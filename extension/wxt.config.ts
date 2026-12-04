import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    name: 'SheetToPortal Sync',
    description: 'Read order rows from clipboard and auto-fill web portal forms',
    permissions: ['activeTab', 'scripting', 'storage', 'clipboardRead'],
  },
});
