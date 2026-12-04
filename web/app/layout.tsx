import './globals.css';
import type { Metadata } from 'next';

export const metadata = {
  title: 'SheetToPortal Sync SaaS - Google Sheets to Order Portals in 1-Click',
  description: 'Instantly sync Google Sheets rows into vendor portals with automated Chrome extension and SaaS management.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
