import './globals.css';

export const metadata = {
  title: 'DropFill - Autofill Anything',
  description: 'Turn order messages, CSVs, and spreadsheets into 1-click web form autofills.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
