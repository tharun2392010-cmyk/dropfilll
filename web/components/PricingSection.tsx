'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';

export default function PricingSection() {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [yearly, setYearly] = useState<boolean>(true);

  const plans = [
    {
      name: 'FREE STARTER',
      tag: 'TIER 01 // UNDER 15 ORDERS/DAY',
      desc: 'Test immediately with 15 free fills, then sign up free to unlock a 3-Day Unlimited Trial.',
      price: currency === 'INR' ? '₹0' : '$0',
      period: 'FOREVER',
      cta: 'START FREE TRIAL',
      href: '/signup',
      featured: false,
      bullets: [
        '15 free autofills right after install (no sign-up)',
        '3-Day Unlimited Trial when you create a free account',
        '15 autofills/day free forever after trial ends',
        'Automatic PIN-to-City & State lookup',
      ],
    },
    {
      name: 'CORE BUSINESS',
      tag: 'TIER 02 // MOST POPULAR',
      desc: 'Built for daily order dispatch. Saves 90+ minutes daily and eliminates wrong-address returns.',
      price: currency === 'INR' ? (yearly ? '₹649' : '₹799') : (yearly ? '$9' : '$12'),
      period: '/ MONTH',
      cta: 'DEPLOY CORE PLAN',
      href: '/signup?plan=core',
      featured: true,
      bullets: [
        'Unlimited daily autofills with zero caps',
        'Paste 20+ orders at once into a 1-by-1 queue',
        'Use on 2 computers (Owner + Packing Desk)',
        'Remembers custom fields across all portals',
      ],
    },
    {
      name: 'TEAM OPERATIONS',
      tag: 'TIER 03 // HIGH-VOLUME',
      desc: 'For high-throughput warehouses and agencies running multiple packing stations simultaneously.',
      price: currency === 'INR' ? (yearly ? '₹1,999' : '₹2,499') : (yearly ? '$29' : '$39'),
      period: '/ MONTH',
      cta: 'DEPLOY TEAM PLAN',
      href: '/signup?plan=team',
      featured: false,
      bullets: [
        'Everything included in Core Business',
        'Use on up to 10 computers across your team',
        'Download full dispatch history as CSV anytime',
        'Priority direct support & GST tax invoice',
      ],
    },
  ];

  return (
    <section id="pricing" className="py-20 px-5">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#777777]">03 // ACCESS TIERS</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mt-2">
              FREE TO START. SCALE ON DEMAND.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex border border-[#333333] bg-black">
              <button
                onClick={() => setCurrency('INR')}
                className={`px-4 py-2 font-mono-tech text-xs uppercase tracking-wider transition ${currency === 'INR' ? 'bg-white text-black font-bold' : 'text-[#888888] hover:text-white'}`}
              >
                INR (₹)
              </button>
              <button
                onClick={() => setCurrency('USD')}
                className={`px-4 py-2 font-mono-tech text-xs uppercase tracking-wider transition ${currency === 'USD' ? 'bg-white text-black font-bold' : 'text-[#888888] hover:text-white'}`}
              >
                USD ($)
              </button>
            </div>

            <div className="inline-flex border border-[#333333] bg-black">
              <button
                onClick={() => setYearly(false)}
                className={`px-4 py-2 font-mono-tech text-xs uppercase tracking-wider transition ${!yearly ? 'bg-white text-black font-bold' : 'text-[#888888] hover:text-white'}`}
              >
                MONTHLY
              </button>
              <button
                onClick={() => setYearly(true)}
                className={`px-4 py-2 font-mono-tech text-xs uppercase tracking-wider transition ${yearly ? 'bg-white text-black font-bold' : 'text-[#888888] hover:text-white'}`}
              >
                YEARLY [-20%]
              </button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`p-8 flex flex-col justify-between bg-[#050505] transition ${
                p.featured ? 'border-2 border-white' : 'border border-[#222222]'
              }`}
            >
              <div>
                <span
                  className={`inline-block font-mono-tech text-[10px] tracking-[0.15em] px-2.5 py-1 mb-5 ${
                    p.featured ? 'bg-white text-black font-bold' : 'border border-[#333333] text-[#888888]'
                  }`}
                >
                  {p.tag}
                </span>
                <h3 className="font-display text-xl font-bold tracking-wider text-white">{p.name}</h3>
                <p className="text-xs text-[#888888] mt-2 leading-relaxed">{p.desc}</p>
                <div className="mt-6 pb-6 border-b border-[#222222] flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold tracking-tight text-white">{p.price}</span>
                  <span className="font-mono-tech text-xs text-[#666666]">{p.period}</span>
                </div>
                <ul className="mt-6 space-y-3.5 text-xs text-[#CCCCCC]">
                  {p.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-white shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={p.href}
                className={`mt-8 block text-center py-3.5 px-5 font-display text-xs font-bold uppercase tracking-[0.15em] transition ${
                  p.featured
                    ? 'bg-white hover:bg-[#E5E5E5] text-black'
                    : 'bg-black hover:bg-white text-white hover:text-black border border-white'
                }`}
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
