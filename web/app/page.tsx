import PricingSection from '../components/PricingSection';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin, Brain, Layers, MessageSquare, Lock, Zap } from 'lucide-react';

export default function HomePage() {
  const features = [
    { icon: MapPin, title: 'Auto Postal Lookup', desc: 'Fills missing city and state from any postal code automatically.' },
    { icon: Layers, title: '2-Stage Cascade Fill', desc: 'Locks in address lines after carrier postal lookups settle.' },
    { icon: Brain, title: 'Self-Healing Memory', desc: 'Fix a weird portal box once—DropFill remembers it forever.' },
    { icon: MessageSquare, title: 'Bulk Order Splitter', desc: 'Paste 20 messy DMs or rows at once into a 1-by-1 queue.' },
    { icon: Lock, title: '100% Local Speed', desc: 'Runs in 15ms inside Chrome. Customer data never leaves your PC.' },
    { icon: Zap, title: '1-Click Confirmation', desc: 'Copies a formatted order + tracking message for your buyer.' },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur border-b border-slate-800 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-extrabold text-lg">
            <img src="/boxlogo.png" alt="DropFill" className="w-7 h-7 rounded-md" />
            <span>DropFill</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-300">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#how-it-works" className="hover:text-white transition">How It Works</a>
            <a href="#pricing" className="hover:text-white transition">Pricing</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-xs sm:text-sm font-semibold text-slate-300 hover:text-white px-2.5 py-1.5">
              Sign In
            </Link>
            <Link href="/signup?plan=core" className="text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition">
              Start Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero with Visual Input -> Output Map */}
      <section className="bg-slate-950 text-white pt-14 pb-20 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-bold mb-5">
              Chrome Extension for E-Commerce &amp; Ops Teams
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
              Paste Any Order. <br />
              <span className="text-blue-400">Autofill Any Portal</span> in 1 Click.
            </h1>
            <p className="mt-4 text-base text-slate-300 max-w-lg leading-relaxed">
              Stop copy-pasting names, phones, and addresses line by line from WhatsApp DMs, CSVs, or Google Sheets.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/signup?plan=core" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-sm shadow-lg shadow-blue-600/30 transition">
                <span>Start 3-Day Free Core Trial</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#pricing" className="px-5 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sm font-bold text-slate-200 transition">
                View Pricing
              </a>
            </div>

            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-400 font-medium">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> No card required</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 15 fills/day free forever</span>
            </div>
          </div>

          {/* Visual 2-Step Map Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">1. Paste Messy Order Message</div>
              <p className="font-mono text-xs text-slate-300 leading-relaxed">
                Alex Morgan, 9840123456<br />
                42 Oak Street, Apt 4B, 641402 · COD $49
              </p>
            </div>

            <div className="flex items-center justify-center text-xs font-extrabold text-blue-400">
              ↓ 1-Click DropFill Engine (15ms) ↓
            </div>

            <div className="bg-white text-slate-900 rounded-xl p-4 grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5"><span className="text-slate-400 block text-[10px]">Full Name</span><strong>Alex Morgan</strong></div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5"><span className="text-slate-400 block text-[10px]">Phone</span><strong>9840123456</strong></div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 col-span-2"><span className="text-slate-400 block text-[10px]">Verified Address &amp; Postal</span><strong>42 Oak Street, Apt 4B · 641402</strong></div>
            </div>
          </div>
        </div>
      </section>

      {/* Special Features First */}
      <section id="features" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold tracking-tight">Built for Fast Fulfillment</h2>
            <p className="mt-2 text-sm text-slate-500">Six smart capabilities designed to eliminate manual typing mistakes.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-2xl border border-slate-200 p-5 hover:border-blue-300 hover:shadow-md transition">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-extrabold text-base text-slate-900">{f.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Simple 3-Step Visual Map */}
      <section id="how-it-works" className="py-14 bg-slate-50 border-y border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-extrabold text-center mb-8">How It Works in 30 Seconds</h2>
          <div className="grid md:grid-cols-3 gap-5 text-center">
            {[
              { num: '1', title: 'Copy Orders', text: 'Copy DMs, CSV rows, or spreadsheet cells.' },
              { num: '2', title: 'Click Parse', text: 'DropFill cleans fields & verifies postal codes.' },
              { num: '3', title: 'Click Autofill', text: 'Fills your carrier or vendor form instantly.' },
            ].map((s) => (
              <div key={s.num} className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="w-8 h-8 rounded-full bg-slate-950 text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-3">{s.num}</div>
                <h3 className="font-extrabold text-base">{s.title}</h3>
                <p className="mt-1 text-xs text-slate-500">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PricingSection />
    </div>
  );
}
