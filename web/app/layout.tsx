import './globals.css';
import ReportIssueWidget from '../components/ReportIssueWidget';

export const metadata = {
  title: 'XFill — Autofill Anything',
  description: 'Humans should not act as copy-paste robots. Paste raw text, fill any portal in 15ms.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0b0d10] text-white antialiased selection:bg-white selection:text-[#0f172a]">
        {children}
        <ReportIssueWidget />
      </body>
    </html>
  );
}
