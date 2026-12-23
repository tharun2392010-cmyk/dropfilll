import './globals.css';

export const metadata = {
  title: 'XFill — Autofill Anything',
  description: 'Turn order messages, CSVs, and spreadsheets into 1-click web form autofills.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-black text-white antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}
