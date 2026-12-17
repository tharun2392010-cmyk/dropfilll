import PricingSection from '../components/PricingSection';
import Link from 'next/link';
import {
  Zap, ArrowRight, Sparkles, CheckCircle2,
  MapPin, Brain, Layers, MessageSquare, Lock, Clock
} from 'lucide-react';

export default function HomePage() {
  const unfairAdvantages = [
    {
      tag: '01 · Zero-RTO Postal Intelligence',
      title: 'Turns Incomplete DMs Into Verified Postal Data',
      pain: 'Customers forget their state, province, or region—or type abbreviations. One bad postal code causes costly return-to-origin shipments.',
      gain: 'Resolves postal codes to city and state/region automatically and expands city shortcuts before you ever click book.',
      icon: MapPin,
      accent: 'text-blue-600 bg-blue-50 border-blue-200',
    },
    {
      tag: '02 · Anti-Overwrite Timing Engine',
      title: '2-Stage Postal Cascade That Portals Cannot Erase',
      pain: 'Carrier and courier portals wipe out your typed city and address the moment their own postal lookup finishes loading.',
      gain: 'Fills Postal/ZIP code first, waits for carrier auto-lookups to settle, then locks in City, State/Region, and Address Lines 1 & 2.',
      icon: Layers,
      accent: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    },
    {
      tag: '03 · Self-Healing Domain Memory',
      title: 'Fix a Custom Portal Field Once. Never Again.',
      pain: 'Legacy vendor portals, 3PL dashboards, and custom CRMs use non-standard field names that break basic autofill tools.',
      gain: 'Manually fix an unrecognized input once, and DropFill remembers that exact field mapping for that domain permanently.',
      icon: Brain,
      accent: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    },
    {
      tag: '04 · Bulk DM & Sheet Splitter',
      title: 'Paste 20 Forwarded Orders in One Click',
      pain: 'Copying name, phone, address, and order total line by line from WhatsApp, Instagram, or spreadsheets wastes 90+ minutes daily.',
      gain: 'Strips emojis, country calling codes, and delivery notes automatically—turning messy chats or rows into a 1-by-1 dispatch queue.',
      icon: MessageSquare,
      accent: 'text-amber-600 bg-amber-50 border-amber-200',
    },
    {
      tag: '05 · 100% Local Browser Execution',
      title: 'Zero Cloud AI Delay. Zero Customer Data Leaks.',
      pain: 'Cloud AI parsers take 5–8 seconds per order and send your customers’ private addresses to third-party servers.',
      gain: 'Parses and fills forms in under 15 milliseconds inside Chrome—your customer records never leave your browser.',
      icon: Lock,
      accent: 'text-slate-700 bg-slate-100 border-slate-300',
    },
    {
      tag: '06 · Instant Order Confirmation Copy',
      title: '1-Click Customer Summary & Tracking Message',
      pain: 'Unconfirmed orders and missing tracking updates increase cancellations and support tickets.',
      gain: 'Generates a formatted confirmation message with items, payment status, and tracking link the second you book.',
      icon: Zap,
      accent: 'text-sky-600 bg-sky-50 border-sky-200',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-600 selection:text-white">
      <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-extrabold text-lg tracking-tight">
            <img src="/boxlogo.png" alt="DropFill" className="w-7 h-7 rounded-md" />
            <span>DropFill</span>
            <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
              For Sellers &amp; Ops
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-300">
            <a href="#features" className="hover:text-white transition">Unfair Advantages</a>
            <a href="#how-it-works" className="hover:text-white transition">30-Second Workflow</a>
            <a href="#pricing" className="hover:text-white transition">Pricing</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-xs sm:text-sm font-semibold text-slate-300 hover:text-white px-2.5 py-1.5">
              Sign In
            </Link>
            <Link href="/signup?plan=core" className="text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg shadow-blue-600/25 transition">
              Start Free Trial
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-slate-950 text-white pt-16 pb-24 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-bold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Saves 90+ Mins of Daily Data Entry · Free Under 15 Orders/Day</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08]">
            Stop Losing <span className="text-blue-400">Hours &amp; Misrouted Shipments</span> Every Day to Copy-Pasting Orders.
          </h1>

          <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Paste messy WhatsApp DMs, Instagram orders, Shopify exports, or Google Sheets—DropFill verifies postal codes and fills <strong className="text-white">carrier portals, 3PL dashboards, CRMs, and any web form</strong> in 1 click.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link href="/signup?plan=core" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-base shadow-xl shadow-blue-600/30 transition">
              <span>Start 3-Day Unrestricted Core Trial</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#pricing" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-base transition">
              <span>Compare Plans (Free → Team)</span>
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> No credit card required</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 15 fills/day free forever after trial</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 100% local speed · Zero data leaks</span>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mb-14">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
              Engineered for High-Speed Fulfillment Desks
            </span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              6 Capabilities Generic Form Fillers Simply Don’t Have
            </h2>
            <p className="mt-3 text-slate-600 text-base">
              Built around the exact failure points of modern e-commerce dispatch—messy chat addresses, dynamic carrier dropdowns, and order confirmation.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {unfairAdvantages.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.tag} className="rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:shadow-xl hover:border-blue-200 transition p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wide">{item.tag}</span>
                      <span className={`p-2 rounded-lg border ${item.accent}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900 leading-snug">{item.title}</h3>
                    <p className="mt-3 text-xs text-rose-700 bg-rose-50 border border-rose-100 rounded-lg p-2.5 leading-relaxed">
                      <strong>The Cost:</strong> {item.pain}
                    </p>
                    <p className="mt-2.5 text-xs text-slate-700 leading-relaxed">
                      <strong className="text-emerald-700">The Fix:</strong> {item.gain}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-16 bg-slate-950 text-white border-y border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-400">Zero API Setup Required</span>
            <h2 className="mt-2 text-3xl font-extrabold">From Order Message to Booked Label in 3 Clicks</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Copy Messy Orders Anywhere', desc: 'Highlight 1 or 20 WhatsApp/Instagram DMs, store CSV exports, or Google Sheets rows—even without headers.' },
              { step: '02', title: 'Auto-Clean & Verify Postal Data', desc: 'DropFill extracts Name, Phone, Payment Mode, and resolves missing cities/states automatically.' },
              { step: '03', title: '1-Click Fill & Confirm', desc: 'Click Auto-Fill on any carrier or vendor portal, then copy a ready-to-send customer confirmation.' },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
                <div className="text-xs font-extrabold text-blue-400 mb-2">STEP {s.step}</div>
                <h3 className="text-lg font-extrabold text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PricingSection />

      <section className="py-16 bg-slate-950 text-white text-center border-t border-slate-800">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 mb-3">
            <Clock className="w-4 h-4" /> Every Afternoon Spent Copy-Pasting Is Growth Left on the Table
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Dispatch 3× Faster Without Hiring Another Operator?
          </h2>
          <p className="mt-3 text-slate-400 text-sm sm:text-base">
            Install DropFill in 60 seconds. Test every Core feature free for 3 days—keep 15 fills/day free forever.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/signup?plan=core" className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 font-extrabold text-sm shadow-lg shadow-blue-600/30 transition">
              Create Free Business Account →
            </Link>
            <a href="#pricing" className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 font-bold text-sm text-slate-200 transition">
              View Pricing Plans
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
