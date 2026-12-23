import PricingSection from '../components/PricingSection';
import AuthNav from '../components/AuthNav';
import CopyExtensionsBtn from '../components/CopyExtensionsBtn';
import Link from 'next/link';
import { ArrowDown, Download, Check, MapPin, Brain, Layers, MessageSquare, Lock, Sparkles } from 'lucide-react';

export default function HomePage() {
  const features = [
    { icon: MapPin, title: 'PIN TO CITY & STATE', desc: 'Type a 6-digit PIN. City and state resolve automatically.' },
    { icon: Layers, title: 'ANTI-OVERWRITE LOCK', desc: 'Waits for slow courier portals to finish loading before locking your address.' },
    { icon: Brain, title: 'PERMANENT MEMORY', desc: 'Fill an unknown box once. XFill remembers it on that site forever.' },
    { icon: MessageSquare, title: 'BATCH QUEUE', desc: 'Paste 20 messy messages at once. Dispatch them one by one.' },
    { icon: Lock, title: '100% LOCAL EXECUTION', desc: 'Runs in 15ms inside Chrome. Customer data never touches a cloud server.' },
    { icon: Sparkles, title: 'SENDER SHIELD', desc: 'Ignores your warehouse pickup box so only buyer fields get filled.' },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-base tracking-[0.2em] uppercase">
            <img src="/boxlogo.svg" alt="XFill" className="w-6 h-6" />
            <span>XFILL</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 font-mono-tech text-xs uppercase tracking-[0.15em] text-[#888888]">
            <a href="#install" className="hover:text-white transition">Install</a>
            <a href="#features" className="hover:text-white transition">Specs</a>
            <a href="#pricing" className="hover:text-white transition">Pricing</a>
          </nav>
          <AuthNav />
        </div>
      </header>

      <section className="pt-20 pb-20 px-5 border-b border-white/10">
        <div className="max-w-5xl mx-auto text-center">
          <p className="font-mono-tech text-xs uppercase tracking-[0.25em] text-[#777777] mb-4">
            CHROME AUTOFILL ENGINE
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight leading-[1.05]">
            PASTE ANY ORDER. <br />
            <span className="text-[#666666]">FILL ANY FORM IN 1 CLICK.</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#999999] max-w-xl mx-auto leading-relaxed">
            Humans should not act as copy-paste robots. Turn raw messages, CSVs, and spreadsheets into filled portal forms in 15ms.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <a
              href="/extension.zip"
              download="XFill-Extension.zip"
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-white hover:bg-[#E5E5E5] text-black font-display font-bold text-xs uppercase tracking-[0.15em] transition"
            >
              <Download className="w-4 h-4" />
              <span>DOWNLOAD EXTENSION (.ZIP)</span>
            </a>
            <a
              href="#install"
              className="inline-flex items-center gap-2 px-7 py-4 bg-black hover:bg-white hover:text-black text-white border border-white font-display font-bold text-xs uppercase tracking-[0.15em] transition"
            >
              <span>HOW TO INSTALL</span>
              <ArrowDown className="w-4 h-4" />
            </a>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-6 font-mono-tech text-xs text-[#777777]">
            <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-white" /> 15 free fills on install</span>
            <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-white" /> 3-day unlimited trial on signup</span>
          </div>

          <div className="mt-12 bg-[#050505] border border-white/15 p-6 sm:p-8 text-left grid md:grid-cols-2 gap-6 items-center">
            <div className="bg-black p-5 border border-white/10">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#666666]">1 · RAW MESSAGE</span>
              <p className="mt-3 font-mono-tech text-xs text-[#CCCCCC] leading-relaxed">
                Riya Sharma, 9840123456<br />
                42 Green Park Main, 641402 · COD 1499
              </p>
            </div>
            <div className="bg-black p-5 border border-white/10 space-y-3">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-white">2 · FILLED IN 15MS</span>
              <div className="grid grid-cols-2 gap-3 text-xs font-mono-tech">
                <div className="bg-[#080808] px-3.5 py-2.5 border border-white/10">
                  <span className="text-[10px] text-[#666666] block mb-0.5">NAME &amp; PHONE</span>
                  <strong className="text-white font-normal">Riya Sharma · 9840123456</strong>
                </div>
                <div className="bg-[#080808] px-3.5 py-2.5 border border-white/10">
                  <span className="text-[10px] text-[#666666] block mb-0.5">RESOLVED PIN</span>
                  <strong className="text-white font-normal">Coimbatore, TN · 641402</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="install" className="py-16 px-5 border-b border-white/10">
        <div className="max-w-5xl mx-auto border border-white/15 bg-[#050505] p-6 sm:p-8">
          <div className="pb-5 border-b border-white/10">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#777777]">30-SECOND SETUP</span>
            <h2 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wide mt-1">ADD XFILL TO CHROME</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 pt-6 text-xs">
            <div className="bg-black border border-white/10 p-5">
              <div className="font-display font-bold uppercase tracking-wider text-white mb-2">1. EXTRACT ZIP</div>
              <p className="text-[#888888] leading-relaxed">Open Downloads, right-click <strong className="text-white">XFill-Extension.zip</strong>, and extract it.</p>
            </div>
            <div className="bg-black border border-white/10 p-5">
              <div className="font-display font-bold uppercase tracking-wider text-white mb-2">2. DEVELOPER MODE</div>
              <p className="text-[#888888] leading-relaxed">Open <strong className="text-white">chrome://extensions</strong> and turn <strong className="text-white">Developer mode</strong> ON (top right).</p>
              <CopyExtensionsBtn />
            </div>
            <div className="bg-black border border-white/10 p-5">
              <div className="font-display font-bold uppercase tracking-wider text-white mb-2">3. LOAD UNPACKED</div>
              <p className="text-[#888888] leading-relaxed">Click <strong className="text-white">Load unpacked</strong>, pick the folder, and pin XFill to your toolbar.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 px-5 border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold uppercase tracking-tight">BUILT TO ELIMINATE MANUAL TYPING.</h2>
            <p className="mt-2 text-sm text-[#888888]">Runs locally inside Chrome. Zero setup.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-[#050505] border border-white/15 p-6">
                  <div className="w-8 h-8 border border-white/20 text-white flex items-center justify-center mb-4">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-display font-bold text-sm uppercase tracking-wider text-white">{f.title}</h3>
                  <p className="mt-2 text-xs text-[#888888] leading-relaxed">{f.desc}</p>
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
