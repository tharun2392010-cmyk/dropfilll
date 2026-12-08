import PricingSection from "../components/PricingSection";
import Link from 'next/link';
import { CheckCircle, Zap, Shield, ArrowRight, Download, Database, Layers, RefreshCw } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img src="/boxlogo.svg" alt="DropFill" className="w-9 h-9 object-contain block shrink-0" />
            <span className="text-3xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-blue-600 bg-clip-text text-transparent">
              DropFill
            </span>
          </div>
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
            <a href="#setup" className="hover:text-blue-600 transition-colors">Setup Guide</a>
            <a href="#pricing" className="hover:text-blue-600 transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center space-x-4">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-700 hover:text-blue-600 px-3 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg shadow-sm transition-all hover:shadow"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32 bg-gradient-to-b from-blue-50/50 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold mb-6">
            <Zap className="w-3.5 h-3.5" />
            <span>WhatsApp DMs • Google Sheets • CSVs → Any Web Form</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            Turn WhatsApp Orders, Sheets & CSVs Into <span className="bg-gradient-to-r from-blue-600 to-blue-600 bg-clip-text text-transparent">1-Click Form Fills</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
            Stop copy-pasting field by field. Paste messy WhatsApp/Instagram DMs, Shopify exports, or Google Sheets—DropFill smart-detects names, phones, addresses, and SKUs to autofill courier portals (Shiprocket, Delhivery), CRMs, invoices, and any web form.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link
              href="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-200 transition-all transform hover:-translate-y-0.5"
            >
              Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <a
              href="#setup"
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-all"
            >
              Test Autofill Live
            </a>
          </div>
          <p className="mt-4 text-xs text-slate-500">No credit card required • 3-day full Core trial included, then 15 daily fills free</p>
          <div className="mt-8 flex flex-wrap justify-center gap-2.5 max-w-3xl mx-auto">
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">⚡ Auto PIN → District &amp; State</span>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-slate-900 text-sky-300 border border-blue-500/40">🧠 Self-Healing Field Memory</span>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">📦 Multi-Order WhatsApp Batching</span>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">🔒 100% Local • Zero AI Delay</span>
          </div>
          <p className="hidden"></p>
        </div>
      </section>

      {/* Demo Preview Section */}
      <section id="setup" className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight">How DropFill Works</h2>
          <div className="max-w-3xl mx-auto mt-6"></div>
          <div className="max-w-3xl mx-auto mt-6"></div>
            <p className="mt-4 text-slate-400">
              Seamlessly bridge your order spreadsheets to legacy and modern vendor portals without custom APIs.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-800/80 border border-slate-700 p-8 rounded-2xl relative">
              <div className="w-12 h-12 bg-blue-500/20 text-sky-400 rounded-xl flex items-center justify-center font-bold text-xl mb-6">
                1
              </div>
              <h3 className="text-xl font-semibold mb-3">Copy From Anywhere</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Copy messy WhatsApp/Instagram DM orders, Shopify/WooCommerce CSVs, or Google Sheets rows—even without column headers.
              </p>
            </div>
            <div className="bg-slate-800/80 border border-slate-700 p-8 rounded-2xl relative">
              <div className="w-12 h-12 bg-blue-500/20 text-sky-400 rounded-xl flex items-center justify-center font-bold text-xl mb-6">
                2
              </div>
              <h3 className="text-xl font-semibold mb-3">Connect Extension</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Activate our Chrome extension using your secure SaaS API License Key. Map columns intelligently or use auto-detection.
              </p>
            </div>
            <div className="bg-slate-800/80 border border-slate-700 p-8 rounded-2xl relative">
              <div className="w-12 h-12 bg-blue-500/20 text-sky-400 rounded-xl flex items-center justify-center font-bold text-xl mb-6">
                3
              </div>
              <h3 className="text-xl font-semibold mb-3">Fill Any Web Portal</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Works on Shiprocket, Delhivery, India Post, vendor portals, billing forms, and CRMs using fuzzy label matching.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Engineered for High-Volume Fulfillment</h2>
            <p className="mt-4 text-slate-600">Everything you need to automate vendor order submission securely and reliably.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Smart Auto-Mapping</h3>
              <p className="text-slate-600 text-sm">Recognizes common aliases for order numbers, customer names, SKUs, and addresses instantly.</p>
            </div>
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Supabase Sync Logs</h3>
              <p className="text-slate-600 text-sm">Real-time tracking of every synced order with status timestamps and order IDs stored securely.</p>
            </div>
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Secure License Keys</h3>
              <p className="text-slate-600 text-sm">Unique API keys link your Chrome extension to your subscription and credit quota.</p>
            </div>
          </div>
        </div>
      </section>

                        {/* Exclusive Capabilities Section */}
      <section className="py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="inline-block bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
              Built Different • Zero AI Latency
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Capabilities You Won’t Find in Basic Form Fillers
            </h2>
            <p className="mt-4 text-slate-600">
              Engineered specifically for messy Indian &amp; global e-commerce workflows—running 100% locally in your browser with instant precision.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:border-blue-300 transition-colors">
              <div className="text-xs font-extrabold text-blue-600 uppercase tracking-wider mb-2">01 • Live Postal Intelligence</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Auto PIN-to-District &amp; State</h3>
              <p className="text-sm text-slate-600">
                Customer forgot their city or state? DropFill resolves any 6-digit PIN live via India Post and expands shortcuts like <strong>CBE, BLR, CHN &amp; HYD</strong> automatically.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:border-blue-300 transition-colors">
              <div className="text-xs font-extrabold text-blue-600 uppercase tracking-wider mb-2">02 • Adaptive AI-Free Memory</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Self-Healing Domain Memory</h3>
              <p className="text-sm text-slate-600">
                If a courier portal uses a bizarre field name and you fix it once manually, DropFill remembers that exact input for that website forever.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:border-blue-300 transition-colors">
              <div className="text-xs font-extrabold text-blue-600 uppercase tracking-wider mb-2">03 • Anti-Overwrite Timing</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">2-Stage PIN Cascade Filling</h3>
              <p className="text-sm text-slate-600">
                Fills Pincode first, waits for Shiprocket/Delhivery PIN auto-lookups to settle, and then locks in City, State, and Address Line 1/2/Landmark.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:border-blue-300 transition-colors">
              <div className="text-xs font-extrabold text-blue-600 uppercase tracking-wider mb-2">04 • Bulk DM Splitter</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Multi-Order WhatsApp Batching</h3>
              <p className="text-sm text-slate-600">
                Copy 10 forwarded WhatsApp DMs at once—even with emojis, bullet icons, <code>+91</code> prefixes, or <code>S/o</code> notes—and step through them in one queue.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:border-blue-300 transition-colors">
              <div className="text-xs font-extrabold text-blue-600 uppercase tracking-wider mb-2">05 • Deep DOM Engine</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Shadow DOM, Iframes &amp; Comboboxes</h3>
              <p className="text-sm text-slate-600">
                Penetrates nested Shadow Roots, same-origin iframes, searchable React/MUI dropdowns, and COD/Prepaid radio buttons with a cobalt visual flash.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:border-blue-300 transition-colors">
              <div className="text-xs font-extrabold text-blue-600 uppercase tracking-wider mb-2">06 • 100% Local Speed</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Zero Cloud AI Delay or Data Leak</h3>
              <p className="text-sm text-slate-600">
                Your customer addresses and phone numbers are parsed instantaneously inside your browser—never sent to external third-party LLM servers.
              </p>
            </div>
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-slate-950 hover:bg-blue-950 border border-blue-500 shadow-md transition-colors"
            >
              Launch Complex Portal Stress-Test Sandbox →
            </Link>
          </div>
        </div>
      </section>

      <PricingSection />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-sm text-slate-500">
          <div className="flex items-center space-x-2 mb-4 sm:mb-0">
            <span className="font-bold text-slate-900">DropFill SaaS</span>
            <span>© {new Date().getFullYear()} All rights reserved.</span>
          </div>
          <div className="flex space-x-6">
            <Link href="/login" className="hover:text-blue-600">Sign In</Link>
            <Link href="/signup" className="hover:text-blue-600">Sign Up</Link>
            <Link href="/dashboard" className="hover:text-blue-600">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
