import './globals.css';
import ReportIssueWidget from '../components/ReportIssueWidget';

export const metadata = {
  title: 'XFill — Autofill Anything',
  description: 'Turn raw messages and sheets into filled web forms in 15ms.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased selection:bg-[#0f172a] selection:text-white dark:selection:bg-white dark:selection:text-[#0f172a]">
        {children}
        <ReportIssueWidget />
      </body>
    </html>
  );
}
