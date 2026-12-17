'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Sparkles, ShieldCheck } from 'lucide-react';

export default function PricingSection() {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [annual, setAnnual] = useState<boolean>(true);

  const plans = [
    {
      name: 'Starter Freemium',
      badge: 'Up to 15 orders/day',
      desc: 'For early sellers validating daily orders. Includes a 3-day full Core trial—no card needed.',
      price: currency === 'INR' ? '₹0' : '$0',
      period: '/ forever',
      cta: 'Start 3-Day Free Trial',
      href: '/signup?plan=starter',
      highlight: false,
      features: [
        '3-day full Core access on signup',
        '15 autofills/day free forever after trial',
        'Single-order paste & live PIN lookup',
        '1 saved courier portal & 1 browser seat',
      ],
    },
    {
      name: 'Core Business',
      badge: 'Most Popular · 15–60+ orders/day',
      desc: 'Built for growing D2C & dropship brands. Pays for itself if it prevents just 1 RTO per month.',
      price: currency === 'INR' ? (annual ? '₹649' : '₹799') : (annual ? '$9' : '$12'),
      period: '/ month',
      cta: 'Get Core Business',
      href: '/signup?plan=core',
      highlight: true,
      features: [
        'Unlimited daily autofills (zero row caps)',
        'Bulk multi-order WhatsApp/DM paste',
        '1-click WhatsApp confirmation + tracking',
        'Self-learning memory across unlimited portals',
        '2 browser seats (Owner + Packing Desk)',
      ],
    },
    {
      name: 'Team / Agency',
      badge: '60–250+ orders/day',
      desc: 'For multi-packer fulfillment teams & agencies managing high-volume daily dispatches.',
      price: currency === 'INR' ? (annual ? '₹1,999' : '₹2,499') : (annual ? '$29' : '$39'),
      period: '/ month',
      cta: 'Start Team Plan',
      href: '/signup?plan=team',
      highlight: false,
      features: [
        'Everything in Core Business',
        'Up to 10 team browser seats',
        'Shared portal presets & package defaults',
        'GST-compliant business invoice (ITC)',
        'Priority WhatsApp onboarding & support',
      ],
    },
  ];

  return (
    <section id="pricing" className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Free Under 15 Orders/Day · Scale Without Hiring
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Start Free. Upgrade Only When Your Order Volume Demands It.
          </h2>
          <p className="mt-3 text-slate-600 text-base">
            Every business starts with a <strong>3-day unrestricted Core trial</strong>, then keeps 15 fills/day free forever.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex rounded-lg bg-white p-1 border border-slate-200 shadow-sm">
              <button onClick={() => setCurrency('INR')} className={`px-3 py-1.5 text-xs font-bold rounded-md ${currency === 'INR' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>INR (₹)</button>
              <button onClick={() => setCurrency('USD')} className={`px-3 py-1.5 text-xs font-bold rounded-md ${currency === 'USD' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>USD ($)</button>
            </div>
            <div className="inline-flex rounded-lg bg-white p-1 border border-slate-200 shadow-sm">
              <button onClick={() => setAnnual(false)} className={`px-3 py-1.5 text-xs font-bold rounded-md ${!annual ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>Monthly</button>
              <button onClick={() => setAnnual(true)} className={`px-3 py-1.5 text-xs font-bold rounded-md ${annual ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>Yearly (Save 20%)</button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {plans.map((p) => (
            <div key={p.name} className={`rounded-2xl p-6 flex flex-col justify-between bg-white ${p.highlight ? 'border-2 border-blue-600 shadow-xl relative' : 'border border-slate-200 shadow-sm'}`}>
              <div>
                <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full mb-3 ${p.highlight ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                  {p.badge}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">{p.name}</h3>
                <p className="text-xs text-slate-500 mt-1 min-h-[34px]">{p.desc}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900">{p.price}</span>
                  <span className="text-sm font-semibold text-slate-500">{p.period}</span>
                </div>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={p.href} className={`mt-8 block text-center py-3 px-4 rounded-xl text-sm font-bold transition ${p.highlight ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' : 'bg-slate-900 hover:bg-slate-800 text-white'}`}>
                {p.cta}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>UPI, Cards & NetBanking supported · GST Invoice available for Business Input Tax Credit</span>
        </div>
      </div>
    </section>
  );
}
