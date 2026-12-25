import PricingSection from '../components/PricingSection';
import AuthNav from '../components/AuthNav';
import HomeRouter from '../components/HomeRouter';
import CopyExtensionsBtn from '../components/CopyExtensionsBtn';
import Link from 'next/link';
import { ArrowUpRight, Download, Check, MapPin, Brain, Layers, MessageSquare, Lock, Sparkles, Zap } from 'lucide-react';

export default function HomePage() {
  const features = [
    { icon: MessageSquare, title: 'Batch Order Queue', desc: 'Paste 20 raw WhatsApp messages, CSVs, or sheet rows at once. Dispatch them one by one in 15ms.' },
    { icon: MapPin, title: 'Auto PIN & ZIP Lookup', desc: 'Resolves US ZIPs and Indian PINs to City & State offline and locks them against portal resets.' },
    { icon: Sparkles, title: 'Bad-Number Guard', desc: 'Catches and blocks fake, incomplete, or repeated digits before you create a shipment.' },
    { icon: Layers, title: 'Smart Address Split', desc: 'Separates Apt/Suite and Address Line 1/2, selects COD or Prepaid, and skips pickup fields.' },
    { icon: Brain, title: '1-Shot Site Memory', desc: 'Fill an unfamiliar field once. XFill remembers that selector on the portal automatically.' },
    { icon: Lock, title: '100% Local & Instant Undo', desc: 'Runs entirely inside Chrome with zero customer data uploaded, plus 1-press Undo (Alt + Z).' },
  ];

  return (
    <HomeRouter landing={
    <div className="min-h-screen bg-[#07080b] text-white">
      {/* MINIMAL GLASS HEADER */}
      <header className="fixed top-0 inset-x-0 z-50 px-6 sm:px-10 bg-white/95 dark:bg-[#07080b]/85 backdrop-blur-xl border-b border-slate-200 dark:border-white/10">
        <div className="max-w-6xl mx-auto w-full h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-display font-bold text-base tracking-tight text-white">
            <img src="/boxlogo.svg" alt="XFill" className="w-6 h-6 rounded" />
            <span>XFill</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-[#94a3b8]">
            <Link href="/playground" className="text-white hover:opacity-80 transition">Sandbox</Link>
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#install" className="hover:text-white transition">Install</a>
            <a href="#pricing" className="hover:text-white transition">Pricing</a>
          </nav>
          <AuthNav />
        </div>
      </header>

      {/* HERO */}
      <section className="bg-studio-grid pt-32 pb-24 px-6 sm:px-10 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs text-[#cbd5e1] mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Chrome Extension · 15ms Local Autofill</span>
              </div>

              <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-[-0.03em] leading-[0.98]">
                Paste text. <br />
                <span className="text-[#94a3b8]">Fill any form.</span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-[#cbd5e1] max-w-lg leading-relaxed">
                Turn raw WhatsApp orders, CSVs, and spreadsheets into filled shipping and checkout forms in <strong className="text-white font-semibold">15 milliseconds</strong>—with zero AI lag.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <a
                  href="/extension.zip"
                  download="XFill-Extension.zip"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-white hover:bg-slate-200 text-[#09090b] font-semibold text-sm shadow-[0_10px_30px_rgba(255,255,255,0.14)] transition"
                >
                  <Download className="w-4 h-4" />
                  <span>Download for Chrome</span>
                </a>
                <Link
                  href="/playground"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-white border border-white/15 font-semibold text-sm transition"
                >
                  <span>Try Live Sandbox</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Clean Live Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-[#0f1219] border border-white/15 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.1)]">
                <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-white/10 text-xs text-[#94a3b8]">
                  <span className="flex items-center gap-2 font-medium text-white">
                    <Zap className="w-3.5 h-3.5" /> Instant Compilation
                  </span>
                  <span className="font-mono-tech text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                    14.2 ms
                  </span>
                </div>

                <div className="rounded-xl bg-[#090b10] border border-white/10 p-3.5 font-mono-tech text-xs text-[#cbd5e1] leading-relaxed">
                  Sarah Jenkins, +1 (415) 890-1234<br />
                  742 Market Street Apt 4B, San Francisco 94107<br />
                  Prepaid $89.50
                </div>

                <div className="my-3.5 flex justify-center">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white text-[#09090b] font-display text-[11px] font-bold tracking-wide shadow">
                    <img src="/boxlogo.svg" alt="XFill" className="w-3.5 h-3.5" />
                    <span>XFill Extension · 1-Click Fill</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-[#151a24] border border-white/10 px-3.5 py-2.5">
                    <span className="block text-[10px] text-[#64748b]">Name</span>
                    <span className="text-white font-medium">Sarah Jenkins</span>
                  </div>
                  <div className="rounded-xl bg-[#151a24] border border-white/10 px-3.5 py-2.5">
                    <span className="block text-[10px] text-[#64748b]">Phone</span>
                    <span className="text-white font-medium">4158901234</span>
                  </div>
                  <div className="rounded-xl bg-[#151a24] border border-white/10 px-3.5 py-2.5">
                    <span className="block text-[10px] text-[#64748b]">Address 1</span>
                    <span className="text-white font-medium">742 Market Street</span>
                  </div>
                  <div className="rounded-xl bg-[#151a24] border border-white/10 px-3.5 py-2.5">
                    <span className="block text-[10px] text-[#64748b]">Address 2</span>
                    <span className="text-white font-medium">Apt 4B</span>
                  </div>
                  <div className="rounded-xl bg-[#151a24] border border-white/10 px-3.5 py-2.5">
                    <span className="block text-[10px] text-[#64748b]">City &amp; State</span>
                    <span className="text-white font-medium">San Francisco, CA</span>
                  </div>
                  <div className="rounded-xl bg-[#151a24] border border-white/10 px-3.5 py-2.5">
                    <span className="block text-[10px] text-[#64748b]">ZIP &amp; Mode</span>
                    <span className="text-white font-medium">94107 · Prepaid</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Simple 3-Metric Strip */}
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f1219]/80 shadow-sm">
            <div className="p-6 sm:p-7 border-b sm:border-b-0 sm:border-r border-white/10">
              <div className="font-display text-3xl font-bold text-white">15 ms</div>
              <div className="text-xs text-[#94a3b8] mt-1">Local injection speed with zero network lag</div>
            </div>
            <div className="p-6 sm:p-7 border-b sm:border-b-0 sm:border-r border-white/10">
              <div className="font-display text-3xl font-bold text-white">100% Local</div>
              <div className="text-xs text-[#94a3b8] mt-1">Customer data never leaves your browser</div>
            </div>
            <div className="p-6 sm:p-7">
              <div className="font-display text-3xl font-bold text-white">15 Free Fills</div>
              <div className="text-xs text-[#94a3b8] mt-1">Start immediately with no credit card required</div>
            </div>
          </div>
        </div>
      </section>

      
      {/* LAPTOP DEMO VIDEO */}
      <section className="py-20 px-6 sm:px-10 border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#94a3b8]">Real Laptop Workflow</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2">
                See it fill a real portal in 15ms.
              </h2>
            </div>
            <Link href="/playground" className="text-xs font-semibold text-white hover:opacity-80 inline-flex items-center gap-1.5 transition">
              <span>Try it yourself in Sandbox</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="rounded-2xl overflow-hidden bg-[#0f1219] border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.1)]">
            <div className="px-4 py-3 bg-[#131722] border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
              </div>
              <span className="font-mono-tech text-[11px] text-[#94a3b8]">xfill-live-dispatch.mp4</span>
              <span className="font-mono-tech text-[10px] text-emerald-400">60 FPS</span>
            </div>
            <div className="relative aspect-video bg-[#07080b]">
              <video
                src="/demo.mp4"
                autoPlay
                loop
                muted
                playsInline
                controls
                poster="/boxlogo.svg"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 px-6 sm:px-10 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-xl mb-14">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#94a3b8]">Capabilities</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2">
              Built to eliminate manual typing.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-2xl bg-[#0f1219] border border-white/10 hover:border-white/25 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center mb-5">
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-display font-bold text-base text-white">{f.title}</h3>
                  <p className="mt-2 text-sm text-[#94a3b8] leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3-STEP INSTALL */}
      <section id="install" className="py-24 px-6 sm:px-10 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#94a3b8]">Quick Setup</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-2">
              Ready in 30 seconds.
            </h2>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            <div className="rounded-2xl p-7 bg-[#0f1219] border border-white/10">
              <div className="text-xs font-mono-tech text-[#94a3b8] mb-3">Step 1</div>
              <div className="font-display font-bold text-base text-white mb-2">Extract the ZIP</div>
              <p className="text-sm text-[#94a3b8] leading-relaxed">Open Downloads, right-click <strong className="text-white font-medium">XFill-Extension.zip</strong>, and extract it.</p>
            </div>
            <div className="rounded-2xl p-7 bg-[#0f1219] border border-white/10">
              <div className="text-xs font-mono-tech text-[#94a3b8] mb-3">Step 2</div>
              <div className="font-display font-bold text-base text-white mb-2">Enable Developer Mode</div>
              <p className="text-sm text-[#94a3b8] leading-relaxed">Open <strong className="text-white font-medium">chrome://extensions</strong> and toggle <strong className="text-white font-medium">Developer mode</strong> on.</p>
              <CopyExtensionsBtn />
            </div>
            <div className="rounded-2xl p-7 bg-[#0f1219] border border-white/10">
              <div className="text-xs font-mono-tech text-[#94a3b8] mb-3">Step 3</div>
              <div className="font-display font-bold text-base text-white mb-2">Load Unpacked</div>
              <p className="text-sm text-[#94a3b8] leading-relaxed">Click <strong className="text-white font-medium">Load unpacked</strong>, select the extracted folder, and pin XFill.</p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <PricingSection />

      {/* CLEAN FOOTER */}
      <footer className="border-t border-white/10 py-12 px-6 sm:px-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94a3b8]">
          <div className="flex items-center gap-2.5">
            <img src="/boxlogo.svg" alt="XFill" className="w-5 h-5 rounded" />
            <span>XFill © 2026</span>
          </div>
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="hover:text-white transition">Dashboard</Link>
            <Link href="/playground" className="hover:text-white transition">Sandbox</Link>
            <Link href="/demo" className="hover:text-white transition">Demo</Link>
            <Link href="/privacy" className="hover:text-white transition">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
    } />
  );
}
