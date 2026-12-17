import CopyExtensionsBtn from '../components/CopyExtensionsBtn';
import PricingSection from '../components/PricingSection';
import Link from 'next/link';
import { ArrowRight, Check, MapPin, Brain, Layers, MessageSquare, Lock, Zap } from 'lucide-react';

export default function HomePage() {
  const features = [
    { icon: MapPin, title: 'Auto Postal Lookup', desc: 'Resolves city and state from any postal code automatically.' },
    { icon: Layers, title: '2-Stage Cascade Fill', desc: 'Locks in address lines after carrier postal lookups settle.' },
    { icon: Brain, title: 'Self-Healing Memory', desc: 'Fix a custom field once—DropFill remembers it permanently.' },
    { icon: MessageSquare, title: 'Bulk Order Splitter', desc: 'Turns 20 messy messages or rows into a clean 1-by-1 queue.' },
    { icon: Lock, title: '100% Local Privacy', desc: 'Runs in 15ms inside Chrome. Customer data never leaves your device.' },
    { icon: Zap, title: '1-Click Confirmation', desc: 'Copies a clean order & tracking summary for your customer.' },
  ];

  return (
    <div className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f]">
      {/* Frosted Apple-Style Glass Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/[0.08]">
        <div className="max-w-6xl mx-auto px-5 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-[17px] tracking-tight text-[#1d1d1f]">
            <img src="/boxlogo.png" alt="DropFill" className="w-6 h-6 rounded-md object-contain [image-rendering:-webkit-optimize-contrast]" />
            <span>DropFill</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#424245]">
            <a href="#features" className="hover:text-[#1d1d1f] transition">Capabilities</a>
            <a href="#workflow" className="hover:text-[#1d1d1f] transition">How It Works</a>
            <a href="#pricing" className="hover:text-[#1d1d1f] transition">Pricing</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-[13px] font-medium text-[#424245] hover:text-[#1d1d1f] px-2.5 py-1">
              Sign In
            </Link>
            <Link href="/signup?plan=core" className="text-[13px] font-semibold bg-[#0071e3] hover:bg-[#0077ed] text-white px-4 py-1.5 rounded-full transition">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Clean Apple-Style Hero + Live Connected Preview */}
      <section className="pt-16 pb-20 px-5">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0071e3] mb-3">
            Designed for High-Speed Fulfillment
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[#1d1d1f] leading-[1.06]">
            Paste any order. <br />
            <span className="text-[#86868b]">Autofill any portal.</span>
          </h1>
          <p className="mt-5 text-base sm:text-xl text-[#6e6e73] max-w-2xl mx-auto font-normal leading-relaxed">
            Turn messy messages, CSVs, and spreadsheets into verified, 1-click form fills—all locally inside your browser.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a href="/extension.zip" download="DropFill-Extension.zip" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white font-semibold text-sm shadow-sm transition">
              <span>Download for Chrome (.zip)</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link href="/playground" className="px-6 py-3.5 rounded-full bg-white hover:bg-neutral-50 text-[#1d1d1f] border border-black/10 font-semibold text-sm transition">
              Try Free Test Lab
            </Link>
          </div>

          <div className="mt-5 flex items-center justify-center gap-5 text-xs text-[#6e6e73] font-medium">
            <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-[#0071e3]" /> No card required</span>
            <span className="flex items-center gap-1"><Check className="w-3.5 h-3.5 text-[#0071e3]" /> 15 fills/day free forever</span>
          </div>

          {/* Connected Hardware-Style Showcase Card */}
          <div className="mt-12 bg-white rounded-[28px] border border-black/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.06)] p-6 sm:p-8 text-left grid md:grid-cols-2 gap-6 items-center">
            <div className="bg-[#f5f5f7] rounded-2xl p-5 border border-black/[0.05]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#86868b]">1 · Raw Order Message</span>
              <p className="mt-2 font-mono text-xs text-[#1d1d1f] leading-relaxed">
                Alex Morgan, 9840123456<br />
                42 Oak Street, Apt 4B, 641402 · COD $49
              </p>
            </div>
            <div className="bg-[#f5f5f7] rounded-2xl p-5 border border-black/[0.05] space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0071e3]">2 · Autofilled in 15ms</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white rounded-xl px-3 py-2 border border-black/[0.06]"><span className="text-[10px] text-[#86868b] block">Recipient</span><strong>Alex Morgan</strong></div>
                <div className="bg-white rounded-xl px-3 py-2 border border-black/[0.06]"><span className="text-[10px] text-[#86868b] block">Phone</span><strong>9840123456</strong></div>
                <div className="bg-white rounded-xl px-3 py-2 border border-black/[0.06] col-span-2"><span className="text-[10px] text-[#86868b] block">Verified Street &amp; Postal</span><strong>42 Oak Street, Apt 4B · 641402</strong></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      
      <section className="px-5 pb-12"><div className="max-w-5xl mx-auto bg-white rounded-[28px] border border-black/[0.08] p-6 sm:p-8 shadow-sm"><div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-black/[0.06]"><div><span className="text-[11px] font-bold uppercase tracking-wider text-[#0071e3]">Easy Setup · No Tech Skills Needed</span><h2 className="text-lg sm:text-xl font-bold tracking-tight">Install in 30 Seconds After Downloading</h2></div><Link href="/playground" className="text-xs font-semibold text-[#0071e3] hover:underline">Open Unlimited Test Lab →</Link></div><div className="grid sm:grid-cols-3 gap-4 pt-5 text-xs"><div className="bg-[#f5f5f7] rounded-2xl p-4"><div className="font-bold text-[#1d1d1f] mb-1">1. Extract the ZIP</div><p className="text-[#6e6e73] leading-relaxed">Right-click <strong>DropFill-Extension.zip</strong> in Downloads and click <strong>Extract</strong>.</p></div><div className="bg-[#f5f5f7] rounded-2xl p-4"><div className="font-bold text-[#1d1d1f] mb-1">2. Open chrome://extensions</div><p className="text-[#6e6e73] leading-relaxed">Open a new Chrome tab, type <strong>chrome://extensions</strong>, and switch <strong>Developer mode</strong> ON (top right).</p><CopyExtensionsBtn /></div><div className="bg-[#f5f5f7] rounded-2xl p-4"><div className="font-bold text-[#1d1d1f] mb-1">3. Load Unpacked &amp; Pin</div><p className="text-[#6e6e73] leading-relaxed">Click <strong>Load unpacked</strong> (top left), choose the extracted folder, and pin DropFill to your toolbar.</p></div></div></div></section>

      {/* Capabilities Grid */}
      <section id="features" className="py-16 px-5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em]">Built for effortless speed.</h2>
            <p className="mt-2 text-sm text-[#6e6e73]">Everything works together automatically—zero setup required.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-white rounded-[22px] border border-black/[0.07] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_30px_rgba(0,0,0,0.06)] transition">
                  <div className="w-9 h-9 rounded-full bg-[#0071e3]/10 text-[#0071e3] flex items-center justify-center mb-4">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-base text-[#1d1d1f]">{f.title}</h3>
                  <p className="mt-1.5 text-xs text-[#6e6e73] leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3-Step Visual Strip */}
      <section id="workflow" className="py-14 px-5">
        <div className="max-w-5xl mx-auto bg-white rounded-[28px] border border-black/[0.07] p-8 sm:p-10 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <h2 className="text-2xl font-bold tracking-tight text-center mb-8">Three steps. Thirty seconds.</h2>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            {[
              { n: '1', t: 'Copy Orders', d: 'Copy any chat order, CSV, or sheet row.' },
              { n: '2', t: 'Parse & Verify', d: 'DropFill cleans fields & checks postal data.' },
              { n: '3', t: '1-Click Autofill', d: 'Fills your carrier or vendor portal instantly.' },
            ].map((s) => (
              <div key={s.n} className="p-4">
                <div className="w-8 h-8 rounded-full bg-[#1d1d1f] text-white text-xs font-bold flex items-center justify-center mx-auto mb-3">{s.n}</div>
                <h3 className="font-bold text-sm text-[#1d1d1f]">{s.t}</h3>
                <p className="mt-1 text-xs text-[#6e6e73]">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PricingSection />
    </div>
  );
}
