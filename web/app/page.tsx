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
    <div className="min-h-screen bg-[#0b0d10] text-white">
      {/* FIXED MINIMAL HEADER */}
      <header className="fixed top-0 inset-x-0 z-50 px-6 sm:px-10 bg-[#0b0d10]/85 backdrop-blur-md border-b border-white/20">
        <div className="max-w-6xl mx-auto w-full h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-base tracking-tight uppercase text-white">
            <img src="/boxlogo.svg" alt="XFill" className="w-6 h-6" />
            <span>XFILL</span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 font-display font-semibold text-xs tracking-normal uppercase text-[#cbd5e1]">
            <Link href="/playground" className="text-white hover:text-[#CCCCCC] transition">SANDBOX</Link>
            <a href="#telemetry" className="hover:text-white transition">01 // TELEMETRY</a>
            <a href="#benchmark" className="hover:text-white transition">02 // BENCHMARK</a>
            <a href="#architecture" className="hover:text-white transition">03 // SYSTEM</a>
            <a href="#deploy" className="hover:text-white transition">04 // DEPLOY</a>
            <a href="#pricing" className="hover:text-white transition">05 // ACCESS</a>
          </nav>
          <AuthNav />
        </div>
      </header>

      {/* STAGE 01: FULL-VIEWPORT HERO (NEW VISITORS + SUBSCRIBER ACCESS) */}
      <section className="min-h-screen flex flex-col justify-center pt-24 pb-16 px-6 sm:px-10 border-b border-white/20">
        <div className="max-w-6xl mx-auto w-full">
          <p className="font-mono-tech text-xs uppercase tracking-[0.28em] text-[#94a3b8] mb-6">
            CHROME AUTOFILL ENGINE // V3
          </p>

          <h1 className="font-display text-5xl sm:text-7xl lg:text-[84px] font-bold uppercase tracking-[-0.03em] leading-[0.96] max-w-4xl">
            PASTE TEXT. <br />
            <span className="text-[#94a3b8]">FILL FORMS.</span>
          </h1>

          <p className="mt-7 text-base sm:text-xl text-[#cbd5e1] max-w-xl font-light leading-relaxed">
            Humans should not act as copy-paste robots. Convert raw messages, CSVs, and spreadsheets into filled portal forms in 15ms.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="/extension.zip"
              download="XFill-Extension.zip"
              className="inline-flex items-center gap-3 px-8 py-4 bg-white hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-[0.18em] transition"
            >
              <Download className="w-4 h-4" />
              <span>DOWNLOAD EXTENSION (.ZIP)</span>
            </a>
            <Link
              href="/playground"
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#0b0d10] hover:bg-white hover:text-[#0f172a] text-white border border-white/40 hover:border-white font-display font-bold text-xs uppercase tracking-[0.18em] transition"
            >
              <span>TRY LIVE SANDBOX</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-10 grid sm:grid-cols-3 border border-white/20 bg-[#12151b] font-mono-tech text-xs">
            <div className="p-4 border-b sm:border-b-0 sm:border-r border-white/20 flex items-center gap-2.5 text-white">
              <Check className="w-4 h-4 shrink-0" />
              <span>ANY PORTAL // SHOPIFY, DHL, FEDEX, SHIPROCKET, CUSTOM</span>
            </div>
            <div className="p-4 border-b sm:border-b-0 sm:border-r border-white/20 flex items-center gap-2.5 text-white">
              <Check className="w-4 h-4 shrink-0" />
              <span>RTO SHIELD // BLOCKS FAKE &amp; DEAD NUMBERS</span>
            </div>
            <div className="p-4 flex items-center gap-2.5 text-white">
              <Check className="w-4 h-4 shrink-0" />
              <span>15 FREE FILLS // ZERO SIGN-UP TO START</span>
            </div>
          </div>
        </div>
      </section>

      {/* STAGE 02: RESERVED VIDEO TELEMETRY VIEWPORT + RAW METRICS */}
      <section id="telemetry" className="py-28 px-6 sm:px-10 border-b border-white/20">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-[0.25em] text-[#94a3b8]">01 // EXECUTION FEED</span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight mt-2">
                15 MILLISECONDS PER PORTAL.
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[#cbd5e1] uppercase tracking-widest">
              100% LOCAL CHROME V8
            </span>
          </div>

          <div className="border border-white/20 bg-[#12151b]">
            <div className="px-5 py-3 border-b border-white/20 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#cbd5e1]">
              <span className="flex items-center gap-2 text-white">
                <span className="w-1.5 h-1.5 bg-white inline-block" />
                VIDEO TELEMETRY // 16:9 VIEWPORT
              </span>
              <span>READY FOR DEMO.MP4</span>
            </div>

            <div className="relative aspect-video bg-[#0b0d10] flex flex-col items-center justify-center p-8 text-center">
              {/* Uncomment below once web/public/demo.mp4 is added */}
              {/* <video src="/demo.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover" /> */}

              <div className="w-16 h-16 border border-white/30 flex items-center justify-center mb-5">
                <Play className="w-6 h-6 text-white ml-0.5" />
              </div>
              <p className="font-display text-sm sm:text-base font-bold uppercase tracking-[0.2em] text-white">
                VIDEO SLOT RESERVED
              </p>
              <p className="font-mono-tech text-xs text-[#94a3b8] mt-2 max-w-md">
                Drop your screen recording at <span className="text-white">web/public/demo.mp4</span> to stream live autoplay execution here.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 border-x border-b border-white/20 bg-[#0b0d10]">
            <div className="p-6 sm:p-8 border-r border-white/20">
              <div className="font-display text-3xl sm:text-5xl font-bold text-white">15 MS</div>
              <div className="font-mono-tech text-[10px] sm:text-xs tracking-[0.18em] uppercase text-[#94a3b8] mt-2">
                INJECTION LATENCY
              </div>
            </div>
            <div className="p-6 sm:p-8 border-r border-white/20">
              <div className="font-display text-3xl sm:text-5xl font-bold text-white">0 KB</div>
              <div className="font-mono-tech text-[10px] sm:text-xs tracking-[0.18em] uppercase text-[#94a3b8] mt-2">
                CLOUD DATA SENT
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <div className="font-display text-3xl sm:text-5xl font-bold text-white">1-CLICK</div>
              <div className="font-mono-tech text-[10px] sm:text-xs tracking-[0.18em] uppercase text-[#94a3b8] mt-2">
                BATCH DISPATCH
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STAGE 02B: FIRST-PRINCIPLES BENCHMARK (NORMAL TOOLS VS CLOUD AI VS XFILL) */}
      <section id="benchmark" className="py-28 px-6 sm:px-10 border-b border-white/20">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 gap-6">
            <div className="max-w-2xl">
              <span className="font-mono-tech text-xs uppercase tracking-[0.25em] text-[#94a3b8]">
                02 // FIRST-PRINCIPLES BENCHMARK
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight mt-2 leading-[1.04]">
                THE BEST CLOUD AI CALL IS NO CLOUD AI CALL.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#cbd5e1] max-w-md leading-relaxed">
              Normal autofill tools fail on messy WhatsApp DMs and React portals. Cloud AI wrappers add 3 seconds of lag and risk altering customer digits. XFill runs deterministic local compilation at <strong className="text-white">15ms</strong>.
            </p>
          </div>

          {/* 3-Column Architectural Telemetry Comparison */}
          <div className="grid lg:grid-cols-3 border border-white/20 bg-[#0b0d10]">
            {/* Column 1: Normal Autofill Tools */}
            <div className="p-7 sm:p-8 border-b lg:border-b-0 lg:border-r border-white/20 flex flex-col justify-between">
              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#94a3b8] mb-2">
                  LEGACY APPROACH
                </div>
                <h3 className="font-display text-lg font-bold uppercase text-white mb-6">
                  NORMAL AUTOFILL TOOLS
                </h3>
                <ul className="space-y-4 font-mono-tech text-xs text-[#94a3b8]">
                  <li className="pb-3 border-b border-white/10">
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">MESSY WHATSAPP / S/O / W/O</span>
                    BREAKS (~58% ACCURACY)
                  </li>
                  <li className="pb-3 border-b border-white/10">
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">REACT PORTALS (SHIPROCKET / SHOPIFY)</span>
                    IGNORED OR OVERWRITTEN BY PIN AJAX
                  </li>
                  <li className="pb-3 border-b border-white/10">
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">BATCH WORKFLOW</span>
                    4-5 MANUAL CLICKS PER ORDER
                  </li>
                  <li>
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">ORIGIN / SENDER PROTECTION</span>
                    OVERWRITES YOUR WAREHOUSE ADDRESS
                  </li>
                </ul>
              </div>
            </div>

            {/* Column 2: Cloud AI Wrappers */}
            <div className="p-7 sm:p-8 border-b lg:border-b-0 lg:border-r border-white/20 flex flex-col justify-between">
              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#94a3b8] mb-2">
                  HIGH-LATENCY WRAPPERS
                </div>
                <h3 className="font-display text-lg font-bold uppercase text-white mb-6">
                  CLOUD AI AUTOFILLERS
                </h3>
                <ul className="space-y-4 font-mono-tech text-xs text-[#94a3b8]">
                  <li className="pb-3 border-b border-white/10">
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">DISPATCH SPEED</span>
                    1,800 MS - 4,000 MS NETWORK LAG
                  </li>
                  <li className="pb-3 border-b border-white/10">
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">DIGIT INTEGRITY</span>
                    PROBABILISTIC (CAN HALLUCINATE #s)
                  </li>
                  <li className="pb-3 border-b border-white/10">
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">CUSTOMER PRIVACY</span>
                    SENDS BUYER PII TO EXTERNAL SERVERS
                  </li>
                  <li>
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">OFFLINE RELIABILITY</span>
                    DEAD WITHOUT API CONNECTION
                  </li>
                </ul>
              </div>
            </div>

            {/* Column 3: XFill Deterministic Engine (Isolated Hero Card) */}
            <div className="p-7 sm:p-8 bg-[#12151b] relative flex flex-col justify-between ring-1 ring-inset ring-white">
              <div>
                <div className="inline-block px-2.5 py-1 bg-white text-[#0f172a] font-mono-tech text-[9.5px] font-bold uppercase tracking-[0.18em] mb-3">
                  XFILL // DETERMINISTIC V8 ENGINE
                </div>
                <h3 className="font-display text-xl font-bold uppercase text-white mb-6">
                  ZERO-ENTROPY EXECUTION
                </h3>
                <ul className="space-y-4 font-mono-tech text-xs text-white">
                  <li className="pb-3 border-b border-white/20">
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">BENCHMARKED ACCURACY</span>
                    98.4% PARSE · 1,000/1,000 PORTAL FILLS
                  </li>
                  <li className="pb-3 border-b border-white/20">
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">INJECTION VELOCITY</span>
                    15 MS LOCAL (150X FASTER THAN AI)
                  </li>
                  <li className="pb-3 border-b border-white/20">
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">SINGLE-KEYSTROKE FLOW</span>
                    1 SHORTCUT = PARSE + FILL + NEXT ORDER
                  </li>
                  <li>
                    <span className="block text-[10px] text-[#cbd5e1] mb-0.5">DATA SOVEREIGNTY</span>
                    100% AIR-GAPPED IN CHROME · 0 KB SENT
                  </li>
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-white/20">
                <Link
                  href="/playground"
                  className="w-full py-3.5 px-4 bg-white hover:bg-[#cbd5e1] text-[#0f172a] font-display font-bold text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition"
                >
                  <span>VERIFY IN LIVE MISSION LAB</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STAGE 03: SYSTEM ARCHITECTURE */}
      <section id="architecture" className="py-28 px-6 sm:px-10 border-b border-white/20">
        <div className="max-w-6xl mx-auto">
          <div className="mb-14">
            <span className="font-mono-tech text-xs uppercase tracking-[0.25em] text-[#94a3b8]">03 // SYSTEM ARCHITECTURE</span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight mt-2">
              BUILT TO ELIMINATE MANUAL TYPING.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-white/20">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-[#0b0d10] hover:bg-[#171b24] border-r border-b border-white/20 p-8 transition">
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono-tech text-xs text-[#94a3b8]">[{f.id}]</span>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-display font-bold text-sm uppercase tracking-[0.12em] text-white">{f.title}</h3>
                  <p className="mt-2.5 text-xs text-[#cbd5e1] leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* STAGE 04A: DEPLOYMENT */}
      <section id="deploy" className="py-28 px-6 sm:px-10 border-b border-white/20">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <span className="font-mono-tech text-xs uppercase tracking-[0.25em] text-[#94a3b8]">04 // 30-SECOND DEPLOYMENT</span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight mt-2">
              LOAD INTO CHROME.
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 border border-white/20 bg-[#12151b]">
            <div className="p-8 border-b sm:border-b-0 sm:border-r border-white/20">
              <div className="font-mono-tech text-xs text-[#94a3b8] mb-3">01</div>
              <div className="font-display font-bold text-base uppercase tracking-wider text-white mb-2">EXTRACT ZIP</div>
              <p className="text-xs text-[#cbd5e1] leading-relaxed">Open Downloads, right-click <strong className="text-white">XFill-Extension.zip</strong>, and extract it.</p>
            </div>
            <div className="p-8 border-b sm:border-b-0 sm:border-r border-white/20">
              <div className="font-mono-tech text-xs text-[#94a3b8] mb-3">02</div>
              <div className="font-display font-bold text-base uppercase tracking-wider text-white mb-2">DEVELOPER MODE</div>
              <p className="text-xs text-[#cbd5e1] leading-relaxed">Open <strong className="text-white">chrome://extensions</strong> and turn <strong className="text-white">Developer mode</strong> ON (top right).</p>
              <CopyExtensionsBtn />
            </div>
            <div className="p-8">
              <div className="font-mono-tech text-xs text-[#94a3b8] mb-3">03</div>
              <div className="font-display font-bold text-base uppercase tracking-wider text-white mb-2">LOAD UNPACKED</div>
              <p className="text-xs text-[#cbd5e1] leading-relaxed">Click <strong className="text-white">Load unpacked</strong>, pick the folder, and pin XFill to your toolbar.</p>
            </div>
          </div>
        </div>
      </section>

      {/* STAGE 04B: ACCESS / PRICING */}
      <PricingSection />

      {/* MINIMAL FOOTER */}
      <footer className="border-t border-white/20 py-12 px-6 sm:px-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono-tech text-xs uppercase tracking-[0.2em] text-[#94a3b8]">
          <div className="flex items-center gap-3">
            <img src="/boxlogo.svg" alt="XFill" className="w-5 h-5" />
            <span>XFILL © 2026</span>
          </div>
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="hover:text-white transition">COMMAND CENTER</Link>
            <Link href="/privacy" className="hover:text-white transition">PRIVACY</Link>
            <Link href="/demo" className="hover:text-white transition">DEMO</Link>
            <Link href="/playground" className="hover:text-white transition">PLAYGROUND</Link>
          </div>
        </div>
      </footer>
    </div>
    } />
  );
}
