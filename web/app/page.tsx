import PricingSection from '../components/PricingSection';
import AuthNav from '../components/AuthNav';
import HomeRouter from '../components/HomeRouter';
import CopyExtensionsBtn from '../components/CopyExtensionsBtn';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Download, Check, MapPin, Brain, Layers, MessageSquare, Lock, Sparkles, Play } from 'lucide-react';

export default function HomePage() {
  const features = [
    { id: '01', icon: MessageSquare, title: 'CHAOS-TO-QUEUE', desc: 'Paste 20 raw WhatsApp messages or Excel rows at once. Dispatch them 1 by 1 in 15ms.' },
    { id: '02', icon: MapPin, title: 'AUTO-PIN & LOCK', desc: 'Resolves postal/ZIP codes to City & State and locks them against slow portal auto-resets.' },
    { id: '03', icon: Sparkles, title: 'BAD-NUMBER KILLSWITCH', desc: 'Detects and blocks fake, incomplete, or repeated digits before you ship.' },
    { id: '04', icon: Layers, title: 'SMART FIELD SPLITTER', desc: 'Auto-splits long addresses into Line 1/Line 2, selects COD vs. Prepaid, and skips pickup boxes.' },
    { id: '05', icon: Brain, title: '1-SHOT SITE MEMORY', desc: 'Fill an unknown box once. XFill maps the selector and remembers it on that portal forever.' },
    { id: '06', icon: Lock, title: 'AIR-GAPPED + INSTANT UNDO', desc: 'Runs 100% inside Chrome with zero cloud data sent, plus 1-click Undo on any form.' },
  ];

  return (
    <HomeRouter landing={
    <div className="min-h-screen bg-[#0b0d10] text-[#f1f5f9]">
      {/* FIXED MINIMAL HEADER */}
      <header className="fixed top-0 inset-x-0 z-50 bg-[#0b0d10]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 font-display font-bold text-base tracking-[0.25em] uppercase">
            <img src="/boxlogo.svg" alt="XFill" className="w-6 h-6" />
            <span>XFILL</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#7c8798]">
            <Link href="/playground" className="text-[#f1f5f9] hover:text-[#CCCCCC] transition">SANDBOX</Link>
            <a href="#telemetry" className="hover:text-[#f1f5f9] transition">01 // TELEMETRY</a>
            <a href="#architecture" className="hover:text-[#f1f5f9] transition">02 // SYSTEM</a>
            <a href="#deploy" className="hover:text-[#f1f5f9] transition">03 // DEPLOY</a>
            <a href="#pricing" className="hover:text-[#f1f5f9] transition">04 // ACCESS</a>
          </nav>
          <AuthNav />
        </div>
      </header>

      {/* STAGE 01: FULL-VIEWPORT HERO (NEW VISITORS + SUBSCRIBER ACCESS) */}
      <section className="min-h-screen flex flex-col justify-center pt-24 pb-16 px-6 border-b border-white/10">
        <div className="max-w-6xl mx-auto w-full">
          <p className="font-mono-tech text-xs uppercase tracking-[0.28em] text-[#64748b] mb-6">
            CHROME AUTOFILL ENGINE // V3
          </p>

          <h1 className="font-display text-5xl sm:text-7xl lg:text-[84px] font-bold uppercase tracking-[-0.03em] leading-[0.96] max-w-4xl">
            PASTE TEXT. <br />
            <span className="text-[#64748b]">FILL FORMS.</span>
          </h1>

          <p className="mt-7 text-base sm:text-xl text-[#94a3b8] max-w-xl font-light leading-relaxed">
            Humans should not act as copy-paste robots. Convert raw messages, CSVs, and spreadsheets into filled portal forms in 15ms.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="/extension.zip"
              download="XFill-Extension.zip"
              className="inline-flex items-center gap-3 px-8 py-4 bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-[0.18em] transition"
            >
              <Download className="w-4 h-4" />
              <span>DOWNLOAD EXTENSION (.ZIP)</span>
            </a>
            <Link
              href="/playground"
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#0b0d10] hover:bg-[#e2e8f0] hover:text-[#0f172a] text-[#f1f5f9] border border-white/40 hover:border-white font-display font-bold text-xs uppercase tracking-[0.18em] transition"
            >
              <span>TRY LIVE SANDBOX</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-10 grid sm:grid-cols-3 border border-white/15 bg-[#12151b] font-mono-tech text-xs">
            <div className="p-4 border-b sm:border-b-0 sm:border-r border-white/15 flex items-center gap-2.5 text-[#f1f5f9]">
              <Check className="w-4 h-4 shrink-0" />
              <span>ANY PORTAL // SHOPIFY, DHL, FEDEX, SHIPROCKET, CUSTOM</span>
            </div>
            <div className="p-4 border-b sm:border-b-0 sm:border-r border-white/15 flex items-center gap-2.5 text-[#f1f5f9]">
              <Check className="w-4 h-4 shrink-0" />
              <span>RTO SHIELD // BLOCKS FAKE &amp; DEAD NUMBERS</span>
            </div>
            <div className="p-4 flex items-center gap-2.5 text-[#f1f5f9]">
              <Check className="w-4 h-4 shrink-0" />
              <span>15 FREE FILLS // ZERO SIGN-UP TO START</span>
            </div>
          </div>
        </div>
      </section>

      {/* STAGE 02: RESERVED VIDEO TELEMETRY VIEWPORT + RAW METRICS */}
      <section id="telemetry" className="py-28 px-6 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-[0.25em] text-[#64748b]">01 // EXECUTION FEED</span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight mt-2">
                15 MILLISECONDS PER PORTAL.
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[#7c8798] uppercase tracking-widest">
              100% LOCAL CHROME V8
            </span>
          </div>

          <div className="border border-white/20 bg-[#12151b]">
            <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#7c8798]">
              <span className="flex items-center gap-2 text-[#f1f5f9]">
                <span className="w-1.5 h-1.5 bg-[#e2e8f0] inline-block" />
                VIDEO TELEMETRY // 16:9 VIEWPORT
              </span>
              <span>READY FOR DEMO.MP4</span>
            </div>

            <div className="relative aspect-video bg-[#0b0d10] flex flex-col items-center justify-center p-8 text-center">
              {/* Uncomment below once web/public/demo.mp4 is added */}
              {/* <video src="/demo.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover" /> */}

              <div className="w-16 h-16 border border-white/30 flex items-center justify-center mb-5">
                <Play className="w-6 h-6 text-[#f1f5f9] ml-0.5" />
              </div>
              <p className="font-display text-sm sm:text-base font-bold uppercase tracking-[0.2em] text-[#f1f5f9]">
                VIDEO SLOT RESERVED
              </p>
              <p className="font-mono-tech text-xs text-[#64748b] mt-2 max-w-md">
                Drop your screen recording at <span className="text-[#f1f5f9]">web/public/demo.mp4</span> to stream live autoplay execution here.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 border-x border-b border-white/20 bg-[#0b0d10]">
            <div className="p-6 sm:p-8 border-r border-white/15">
              <div className="font-display text-3xl sm:text-5xl font-bold text-[#f1f5f9]">15 MS</div>
              <div className="font-mono-tech text-[10px] sm:text-xs tracking-[0.18em] uppercase text-[#64748b] mt-2">
                INJECTION LATENCY
              </div>
            </div>
            <div className="p-6 sm:p-8 border-r border-white/15">
              <div className="font-display text-3xl sm:text-5xl font-bold text-[#f1f5f9]">0 KB</div>
              <div className="font-mono-tech text-[10px] sm:text-xs tracking-[0.18em] uppercase text-[#64748b] mt-2">
                CLOUD DATA SENT
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <div className="font-display text-3xl sm:text-5xl font-bold text-[#f1f5f9]">1-CLICK</div>
              <div className="font-mono-tech text-[10px] sm:text-xs tracking-[0.18em] uppercase text-[#64748b] mt-2">
                BATCH DISPATCH
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STAGE 03: SYSTEM ARCHITECTURE */}
      <section id="architecture" className="py-28 px-6 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="mb-14">
            <span className="font-mono-tech text-xs uppercase tracking-[0.25em] text-[#64748b]">02 // SYSTEM ARCHITECTURE</span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight mt-2">
              BUILT TO ELIMINATE MANUAL TYPING.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-white/15">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-[#0b0d10] hover:bg-[#171b24] border-r border-b border-white/15 p-8 transition">
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono-tech text-xs text-[#64748b]">[{f.id}]</span>
                    <Icon className="w-4 h-4 text-[#f1f5f9]" />
                  </div>
                  <h3 className="font-display font-bold text-sm uppercase tracking-[0.12em] text-[#f1f5f9]">{f.title}</h3>
                  <p className="mt-2.5 text-xs text-[#94a3b8] leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* STAGE 04A: DEPLOYMENT */}
      <section id="deploy" className="py-28 px-6 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <span className="font-mono-tech text-xs uppercase tracking-[0.25em] text-[#64748b]">03 // 30-SECOND DEPLOYMENT</span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight mt-2">
              LOAD INTO CHROME.
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 border border-white/15 bg-[#12151b]">
            <div className="p-8 border-b sm:border-b-0 sm:border-r border-white/15">
              <div className="font-mono-tech text-xs text-[#64748b] mb-3">01</div>
              <div className="font-display font-bold text-base uppercase tracking-wider text-[#f1f5f9] mb-2">EXTRACT ZIP</div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">Open Downloads, right-click <strong className="text-[#f1f5f9]">XFill-Extension.zip</strong>, and extract it.</p>
            </div>
            <div className="p-8 border-b sm:border-b-0 sm:border-r border-white/15">
              <div className="font-mono-tech text-xs text-[#64748b] mb-3">02</div>
              <div className="font-display font-bold text-base uppercase tracking-wider text-[#f1f5f9] mb-2">DEVELOPER MODE</div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">Open <strong className="text-[#f1f5f9]">chrome://extensions</strong> and turn <strong className="text-[#f1f5f9]">Developer mode</strong> ON (top right).</p>
              <CopyExtensionsBtn />
            </div>
            <div className="p-8">
              <div className="font-mono-tech text-xs text-[#64748b] mb-3">03</div>
              <div className="font-display font-bold text-base uppercase tracking-wider text-[#f1f5f9] mb-2">LOAD UNPACKED</div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">Click <strong className="text-[#f1f5f9]">Load unpacked</strong>, pick the folder, and pin XFill to your toolbar.</p>
            </div>
          </div>
        </div>
      </section>

      {/* STAGE 04B: ACCESS / PRICING */}
      <PricingSection />

      {/* MINIMAL FOOTER */}
      <footer className="border-t border-white/10 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-tech text-xs uppercase tracking-[0.2em] text-[#64748b]">
          <div className="flex items-center gap-3">
            <img src="/boxlogo.svg" alt="XFill" className="w-5 h-5" />
            <span>XFILL © 2026</span>
          </div>
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="hover:text-[#f1f5f9] transition">COMMAND CENTER</Link>
            <Link href="/privacy" className="hover:text-[#f1f5f9] transition">PRIVACY</Link>
            <Link href="/demo" className="hover:text-[#f1f5f9] transition">DEMO</Link>
            <Link href="/playground" className="hover:text-[#f1f5f9] transition">PLAYGROUND</Link>
          </div>
        </div>
      </footer>
    </div>
    } />
  );
}
