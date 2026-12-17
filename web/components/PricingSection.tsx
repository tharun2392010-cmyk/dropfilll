'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';

export default function PricingSection() {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [yearly, setYearly] = useState<boolean>(true);

  const plans = [
    {
      name: 'Free Starter',
      tag: 'Under 15 orders/day',
      desc: 'Test right away with 15 free fills, then sign up free to unlock a 3-Day Unlimited Trial.',
      price: currency === 'INR' ? '₹0' : '$0',
      period: 'forever',
      cta: 'Start Free Trial',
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
      name: 'Core Business',
      tag: 'Most Popular · Growing Stores',
      desc: 'For daily order dispatch. Saves 90+ minutes every afternoon and prevents wrong-address returns.',
      price: currency === 'INR' ? (yearly ? '₹649' : '₹799') : (yearly ? '$9' : '$12'),
      period: '/ month',
      cta: 'Get Core Business',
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
      name: 'Team Operations',
      tag: 'High-Volume Fulfillment',
      desc: 'For busy warehouses and agencies running multiple packing desks every day.',
      price: currency === 'INR' ? (yearly ? '₹1,999' : '₹2,499') : (yearly ? '$29' : '$39'),
      period: '/ month',
      cta: 'Start Team Plan',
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
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0071e3] mb-2">Simple, Honest Pricing</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#1d1d1f]">
            Free to start. Upgrade only when orders scale.
          </h2>
          <p className="mt-2.5 text-sm text-[#6e6e73]">
            Try 15 fills without an account, or sign up free for 3 full days of unlimited access.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <div className="inline-flex rounded-full bg-white p-1 border border-black/[0.08]">
              <button onClick={() => setCurrency('INR')} className={`px-3.5 py-1 text-xs font-semibold rounded-full transition ${currency === 'INR' ? 'bg-[#1d1d1f] text-white' : 'text-[#6e6e73]'}`}>INR (₹)</button>
              <button onClick={() => setCurrency('USD')} className={`px-3.5 py-1 text-xs font-semibold rounded-full transition ${currency === 'USD' ? 'bg-[#1d1d1f] text-white' : 'text-[#6e6e73]'}`}>USD ($)</button>
            </div>
            <div className="inline-flex rounded-full bg-white p-1 border border-black/[0.08]">
              <button onClick={() => setYearly(false)} className={`px-3.5 py-1 text-xs font-semibold rounded-full transition ${!yearly ? 'bg-[#0071e3] text-white' : 'text-[#6e6e73]'}`}>Monthly</button>
              <button onClick={() => setYearly(true)} className={`px-3.5 py-1 text-xs font-semibold rounded-full transition ${yearly ? 'bg-[#0071e3] text-white' : 'text-[#6e6e73]'}`}>Yearly · Save 20%</button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5 items-stretch">
          {plans.map((p) => (
            <div key={p.name} className={`rounded-[26px] p-7 flex flex-col justify-between bg-white transition ${p.featured ? 'border-2 border-[#0071e3] shadow-[0_20px_50px_rgba(0,113,227,0.12)]' : 'border border-black/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.03)]'}`}>
              <div>
                <span className={`inline-block text-[11px] font-semibold px-3 py-1 rounded-full mb-3 ${p.featured ? 'bg-[#0071e3] text-white' : 'bg-[#f5f5f7] text-[#424245]'}`}>
                  {p.tag}
                </span>
                <h3 className="text-xl font-bold text-[#1d1d1f]">{p.name}</h3>
                <p className="text-xs text-[#6e6e73] mt-1.5 leading-relaxed">{p.desc}</p>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold tracking-tight text-[#1d1d1f]">{p.price}</span>
                  <span className="text-xs font-medium text-[#86868b]">{p.period}</span>
                </div>
                <ul className="mt-6 space-y-3 text-xs text-[#424245]">
                  {p.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#0071e3] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={p.href} className={`mt-8 block text-center py-3 px-5 rounded-full text-xs font-semibold transition ${p.featured ? 'bg-[#0071e3] hover:bg-[#0077ed] text-white' : 'bg-[#1d1d1f] hover:bg-black text-white'}`}>
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
