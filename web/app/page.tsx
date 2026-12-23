import PricingSection from '../components/PricingSection';
import AuthNav from '../components/AuthNav';
import CopyExtensionsBtn from '../components/CopyExtensionsBtn';
import Link from 'next/link';
import { ArrowDown, Download, Check, MapPin, Brain, Layers, MessageSquare, Lock, Sparkles } from 'lucide-react';

export default function HomePage() {
  const features = [
    { id: '01', icon: MapPin, title: 'AUTO PIN LOOKUP', desc: 'Resolves city and state automatically from any 6-digit postal code.' },
    { id: '02', icon: Layers, title: 'ANTI-OVERWRITE FILL', desc: 'Waits for courier postal lookups to settle before locking in address lines.' },
    { id: '03', icon: Brain, title: 'SELF-LEARNING MEMORY', desc: 'Fill an unrecognized box once—XFill remembers it for that site forever.' },
    { id: '04', icon: MessageSquare, title: 'BULK ORDER QUEUE', desc: 'Paste 20 messy messages or rows at once and dispatch them 1 by 1.' },
    { id: '05', icon: Lock, title: '100% LOCAL PRIVACY', desc: 'Runs in 15ms inside Chrome. Customer details never leave your machine.' },
    { id: '06', icon: Sparkles, title: 'PICKUP GUARD', desc: 'Skips your warehouse/sender address so only buyer fields get filled.' },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-[#222222]">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 font-display font-bold text-lg tracking-[0.15em] uppercase">
            <img src="/boxlogo.svg" alt="XFill" className="w-7 h-7 border border-[#333333]" />
            <span>XFILL</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 font-mono-tech text-xs tracking-[0.15em] uppercase text-[#888888]">
            <a href="#install" className="hover:text-white transition">01 // DEPLOY</a>
            <a href="#features" className="hover:text-white transition">02 // ARCHITECTURE</a>
            <a href="#pricing" className="hover:text-white transition">03 // ACCESS</a>
          </nav>
          <AuthNav />
        </div>
      </header>

      <section className="pt-20 pb-20 px-5 border-b border-[#222222]">
        <div className="max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 border border-[#333333] bg-[#0A0A0A] px-3 py-1 mb-6">
            <span className="w-1.5 h-1.5 bg-white inline-block" />
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#A0A0A0]">
              SYS.AUTOFILL // CHROME ENGINE V3
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-[-0.02em] leading-[1.02] max-w-4xl">
            PASTE ANY ORDER. <br />
            <span className="text-[#666666]">FILL ANY PORTAL IN 15MS.</span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#999999] max-w-xl leading-relaxed font-normal">
            Zero-latency form injection. Convert raw customer messages, CSVs, and spreadsheets into verified portal entries without typing a single keystroke.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="/extension.zip"
              download="XFill-Extension.zip"
              className="inline-flex items-center gap-3 px-8 py-4 bg-white hover:bg-[#E5E5E5] text-black font-display font-bold text-xs uppercase tracking-[0.15em] transition"
            >
              <Download className="w-4 h-4" />
              <span>DOWNLOAD EXTENSION (.ZIP)</span>
            </a>
            <a
              href="#install"
              className="inline-flex items-center gap-3 px-8 py-4 bg-black hover:bg-white hover:text-black text-white border border-white font-display font-bold text-xs uppercase tracking-[0.15em] transition"
            >
              <span>DEPLOYMENT PROTOCOL</span>
              <ArrowDown className="w-4 h-4" />
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-6 font-mono-tech text-xs text-[#888888]">
            <span className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-white" /> 15 FREE FILLS ON INSTALL</span>
            <span className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-white" /> 3-DAY UNLIMITED TRIAL ON SIGNUP</span>
          </div>

          <div className="mt-14 grid md:grid-cols-2 border border-[#222222] bg-[#050505]">
            <div className="p-6 sm:p-8 border-b md:border-b-0 md:border-r border-[#222222]">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#777777]">INPUT // RAW PAYLOAD</span>
                <span className="font-mono-tech text-[11px] text-[#555555]">UNSTRUCTURED</span>
              </div>
              <p className="font-mono-tech text-xs sm:text-sm text-[#CCCCCC] leading-relaxed bg-black p-4 border border-[#1A1A1A]">
                Riya Sharma, 9840123456<br />
                42 Green Park Main, 641402 · COD 1499
              </p>
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-white">OUTPUT // INJECTED IN 15MS</span>
                <span className="font-mono-tech text-[11px] text-white">VERIFIED</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-black p-3.5 border border-[#222222]">
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#666666] block mb-1">RECIPIENT &amp; CONTACT</span>
                  <strong className="font-mono-tech text-xs text-white font-medium">Riya Sharma · 9840123456</strong>
                </div>
                <div className="bg-black p-3.5 border border-[#222222]">
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#666666] block mb-1">RESOLVED TELEMETRY</span>
                  <strong className="font-mono-tech text-xs text-white font-medium">Coimbatore, TN · 641402</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="install" className="py-20 px-5 border-b border-[#222222]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-10">
            <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#777777]">01 // 30-SECOND DEPLOYMENT</span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight mt-2">
              INSTALL XFILL ON CHROME
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 border border-[#222222] bg-[#050505]">
            <div className="p-6 sm:p-8 border-b sm:border-b-0 sm:border-r border-[#222222]">
              <div className="font-mono-tech text-xs text-[#666666] mb-3">STEP 01</div>
              <div className="font-display font-bold text-base uppercase tracking-wider text-white mb-2">EXTRACT ARCHIVE</div>
              <p className="text-xs text-[#888888] leading-relaxed">
                Open your Downloads folder, right-click <strong className="text-white">XFill-Extension.zip</strong>, and extract all files.
              </p>
            </div>
            <div className="p-6 sm:p-8 border-b sm:border-b-0 sm:border-r border-[#222222]">
              <div className="font-mono-tech text-xs text-[#666666] mb-3">STEP 02</div>
              <div className="font-display font-bold text-base uppercase tracking-wider text-white mb-2">ENABLE DEVELOPER MODE</div>
              <p className="text-xs text-[#888888] leading-relaxed">
                Navigate to <strong className="text-white">chrome://extensions</strong> in a new tab and toggle <strong className="text-white">Developer mode</strong> ON (top right).
              </p>
              <CopyExtensionsBtn />
            </div>
            <div className="p-6 sm:p-8">
              <div className="font-mono-tech text-xs text-[#666666] mb-3">STEP 03</div>
              <div className="font-display font-bold text-base uppercase tracking-wider text-white mb-2">LOAD UNPACKED &amp; PIN</div>
              <p className="text-xs text-[#888888] leading-relaxed">
                Click <strong className="text-white">Load unpacked</strong>, select the extracted folder, and pin XFill to your browser bar.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 px-5 border-b border-[#222222]">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#777777]">02 // CORE ARCHITECTURE</span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight mt-2">
              ENGINEERED TO ELIMINATE MANUAL INPUT.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#222222]">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-black hover:bg-[#080808] border-r border-b border-[#222222] p-7 transition">
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono-tech text-xs text-[#555555]">[{f.id}]</span>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-display font-bold text-sm tracking-[0.1em] uppercase text-white">{f.title}</h3>
                  <p className="mt-2 text-xs text-[#888888] leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PricingSection />

      <footer className="border-t border-[#222222] py-10 px-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-tech text-xs text-[#666666]">
          <div className="flex items-center gap-3">
            <img src="/boxlogo.svg" alt="XFill" className="w-5 h-5" />
            <span>XFILL // ALL RIGHTS RESERVED</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-white transition">PRIVACY</Link>
            <Link href="/demo" className="hover:text-white transition">DEMO</Link>
            <Link href="/playground" className="hover:text-white transition">PLAYGROUND</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
