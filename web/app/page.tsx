import Link from 'next/link';
import { CheckCircle, Zap, Shield, ArrowRight, Download, Database, Layers, RefreshCw } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <img src="/boxlogo.png" alt="DropFill" className="w-9 h-9 object-contain block shrink-0" />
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

                  {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Simple, Transparent Pricing</h2>
            <p className="mt-4 text-slate-600">Start with a 3-day full Core trial—no card required. Keep using Starter free forever.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Starter Tier */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-slate-900">Starter</h3>
                  <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold px-2.5 py-1 rounded-full">Includes 3-Day Core Trial</span>
                </div>
                <p className="text-slate-600 text-sm mb-6">Test full automation for 3 days, then continue free for light daily volume.</p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-slate-900">$0</span>
                  <span className="text-slate-500 text-sm ml-1">/ forever</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-600 mb-8">
                  <li className="flex items-center"><CheckCircle className="w-4 h-4 text-blue-600 mr-2 shrink-0" /> 15 autofills per day (after 3-day full trial)</li>
                  <li className="flex items-center"><CheckCircle className="w-4 h-4 text-blue-600 mr-2 shrink-0" /> Smart column auto-mapping for courier portals</li>
                  <li className="flex items-center"><CheckCircle className="w-4 h-4 text-blue-600 mr-2 shrink-0" /> 1 saved portal preset & default package profile</li>
                </ul>
              </div>
              <Link
                href="/signup"
                className="w-full py-3 px-4 text-center font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
              >
                Start 3-Day Free Trial
              </Link>
            </div>

            {/* DropFill Core Tier */}
            <div className="bg-slate-900 text-white p-8 rounded-3xl border-2 border-amber-400/70 shadow-xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-xs font-extrabold px-4 py-1 rounded-bl-xl tracking-wider">
                ◆ CORE
              </div>
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">DropFill Core</h3>
                  <span className="bg-blue-500/20 text-sky-300 border border-sky-400/30 text-xs font-semibold px-2.5 py-1 rounded-full">Unlimited</span>
                </div>
                <p className="text-slate-400 text-sm mb-6">Built for daily sellers handling dozens of orders across portals without manual cleanup.</p>
                <div className="mb-6 flex items-baseline">
                  <span className="text-4xl font-extrabold">$9</span>
                  <span className="text-slate-400 text-sm ml-1.5">/ month</span>
                </div>
                <ul className="space-y-3 text-sm text-slate-200 mb-8">
                  <li className="flex items-center"><CheckCircle className="w-4 h-4 text-amber-400 mr-2 shrink-0" /> Unlimited daily autofills with zero row caps</li>
                  <li className="flex items-center"><CheckCircle className="w-4 h-4 text-amber-400 mr-2 shrink-0" /> Auto-clean messy WhatsApp/DM addresses & phones</li>
                  <li className="flex items-center"><CheckCircle className="w-4 h-4 text-amber-400 mr-2 shrink-0" /> Unlimited saved portal presets across couriers</li>
                </ul>
              </div>
              <Link
                href="/signup?plan=core"
                className="w-full py-3 px-4 text-center font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-lg shadow-blue-500/30"
              >
                Get DropFill Core
              </Link>
            </div>
          </div>
        </div>
      </section>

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
