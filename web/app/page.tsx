import PricingSection from '../components/PricingSection';
import AuthNav from '../components/AuthNav';
import CopyExtensionsBtn from '../components/CopyExtensionsBtn';
import Link from 'next/link';
import { ArrowDown, Download, Check, MapPin, Brain, Layers, MessageSquare, Lock, Sparkles } from 'lucide-react';

export default function HomePage() {
  const features = [
    { icon: MapPin, title: 'Auto PIN Lookup', desc: 'Resolves city and state automatically from any 6-digit postal code.' },
    { icon: Layers, title: 'Anti-Overwrite Fill', desc: 'Waits for courier postal lookups to settle before locking in address lines.' },
    { icon: Brain, title: 'Self-Learning Memory', desc: 'Fill an unrecognized box once—DropFill remembers it for that site forever.' },
    { icon: MessageSquare, title: 'Bulk Order Queue', desc: 'Paste 20 messy messages or rows at once and dispatch them 1 by 1.' },
    { icon: Lock, title: '100% Local Privacy', desc: 'Runs in 15ms inside Chrome. Customer details never leave your computer.' },
    { icon: Sparkles, title: 'Pickup Guard', desc: 'Skips your warehouse/sender address so only buyer fields get filled.' },
  ];

  return (
    <div className="min-h-screen bg-[#f4fafc] text-[#1d1d1f]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/[0.08]">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-[17px] tracking-tight">
            <span className="inline-flex items-center justify-center bg-white rounded-xl p-1 shadow-sm"><img src="/boxlogo.png" alt="DropFill" className="w-6 h-6 rounded-md object-contain" /></span>
            <span>DropFill</span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#424245]">
            <a href="#install" className="hover:text-[#1d1d1f] transition">How to Install</a>
            <a href="#features" className="hover:text-[#1d1d1f] transition">Features</a>
            <a href="#pricing" className="hover:text-[#1d1d1f] transition">Pricing</a>
          </nav>
          <AuthNav />
        </div>
      </header>

      <section className="pt-14 pb-16 px-5">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#09b4d2] mb-3">
            1-Click Order Autofill for Chrome
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] leading-[1.06]">
            Paste any order. <br />
            <span className="text-[#86868b]">Fill any portal in 1 click.</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#6e6e73] max-w-xl mx-auto leading-relaxed">
            Turn messy customer messages, CSVs, and spreadsheets into verified portal entries without typing a single line.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="/extension.zip" download="DropFill-Extension.zip" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#09b4d2] hover:bg-[#089eb8] text-white font-semibold text-sm shadow-sm transition">
              <Download className="w-4 h-4" />
              <span>Download Extension (.zip)</span>
            </a>
            <a href="#install" className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-full bg-white hover:bg-neutral-50 text-[#1d1d1f] border border-black/10 font-semibold text-sm transition">
              <span>How to Install</span>
              <ArrowDown className="w-4 h-4 text-[#09b4d2]" />
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-5 text-xs text-[#6e6e73] font-medium">
            <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-[#09b4d2]" /> 15 free fills right after install</span>
            <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-[#09b4d2]" /> Sign up free for 3-Day Unlimited Trial</span>
          </div>

          <div className="mt-10 bg-white rounded-[28px] border border-black/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.05)] p-6 sm:p-7 text-left grid md:grid-cols-2 gap-5 items-center">
            <div className="bg-[#f4fafc] rounded-2xl p-4 border border-black/[0.05]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#86868b]">1 · Copy Messy Message</span>
              <p className="mt-2 font-mono text-xs text-[#1d1d1f] leading-relaxed">
                Riya Sharma, 9840123456<br />
                42 Green Park Main, 641402 · COD 1499
              </p>
            </div>
            <div className="bg-[#f4fafc] rounded-2xl p-4 border border-black/[0.05] space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#09b4d2]">2 · Autofilled in 15ms</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white rounded-xl px-3 py-2 border border-black/[0.06]"><span className="text-[10px] text-[#86868b] block">Name &amp; Phone</span><strong>Riya Sharma · 9840123456</strong></div>
                <div className="bg-white rounded-xl px-3 py-2 border border-black/[0.06]"><span className="text-[10px] text-[#86868b] block">Auto-Resolved PIN</span><strong>Coimbatore, TN · 641402</strong></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="install" className="py-12 px-5">
        <div className="max-w-5xl mx-auto bg-white rounded-[28px] border border-black/[0.08] p-6 sm:p-8 shadow-sm">
          <div className="pb-5 border-b border-black/[0.06]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#09b4d2]">30-Second Setup · No Tech Skills Needed</span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">How to Add DropFill to Chrome</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 pt-5 text-xs">
            <div className="bg-[#f4fafc] rounded-2xl p-4">
              <div className="font-bold text-[#1d1d1f] mb-1">1. Extract the ZIP</div>
              <p className="text-[#6e6e73] leading-relaxed">Open your Downloads folder, right-click <strong>DropFill-Extension.zip</strong>, and click <strong>Extract</strong>.</p>
            </div>
            <div className="bg-[#f4fafc] rounded-2xl p-4">
              <div className="font-bold text-[#1d1d1f] mb-1">2. Open chrome://extensions</div>
              <p className="text-[#6e6e73] leading-relaxed">Paste <strong>chrome://extensions</strong> in a new tab and switch <strong>Developer mode</strong> ON (top right).</p>
              <CopyExtensionsBtn />
            </div>
            <div className="bg-[#f4fafc] rounded-2xl p-4">
              <div className="font-bold text-[#1d1d1f] mb-1">3. Load Unpacked &amp; Pin</div>
              <p className="text-[#6e6e73] leading-relaxed">Click <strong>Load unpacked</strong> (top left), pick the extracted folder, and pin DropFill to your toolbar.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-16 px-5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold tracking-[-0.025em]">Built to eliminate manual typing.</h2>
            <p className="mt-1.5 text-sm text-[#6e6e73]">Everything works locally inside your browser—zero setup required.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-white rounded-[22px] border border-black/[0.07] p-5 shadow-sm">
                  <div className="w-8 h-8 rounded-full bg-[#09b4d2]/10 text-[#09b4d2] flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-sm text-[#1d1d1f]">{f.title}</h3>
                  <p className="mt-1 text-xs text-[#6e6e73] leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PricingSection />
    </div>
  );
}
