import './globals.css';
import type { Metadata } from 'next';

export const metadata = {
  title: "DropFill - Autofill Anything, From Anywhere",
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
