'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';

export default function PricingSection() {
  const [currency, setCurrency] = useState<'INR' | 'USD'>('USD');
  const [yearly, setYearly] = useState<boolean>(true);

  const plans = [
    {
      name: 'FREE',
      tag: 'UNDER 15 ORDERS / DAY',
      desc: '15 free fills immediately. Sign up free to unlock 3 days of unlimited fills.',
      price: currency === 'INR' ? '₹0' : '$0',
      period: 'FOREVER',
      cta: 'START FREE TRIAL',
      href: '/signup',
      featured: false,
      bullets: [
        '15 free fills on install (no account)',
        '3-Day Unlimited Trial on free signup',
        '15 fills/day free forever after trial',
        'Automatic PIN-to-City & State lookup',
      ],
    },
    {
      name: 'PRO',
      tag: 'MOST POPULAR',
      desc: 'For daily dispatch. Saves 90+ minutes every afternoon and stops wrong-address returns.',
      price: currency === 'INR' ? (yearly ? '₹649' : '₹799') : (yearly ? '$9' : '$12'),
      period: '/ MONTH',
      cta: 'GET PRO',
      href: '/signup?plan=core',
      featured: true,
      bullets: [
        'Unlimited daily fills, zero caps',
        'Paste 20+ orders into a 1-by-1 queue',
        '2 computers (Owner + Packing Desk)',
        'Remembers custom fields across all sites',
      ],
    },
    {
      name: 'FLEET',
      tag: 'HIGH-VOLUME OPS',
      desc: 'For warehouses and agencies running multiple packing desks simultaneously.',
      price: currency === 'INR' ? (yearly ? '₹1,999' : '₹2,499') : (yearly ? '$29' : '$39'),
      period: '/ MONTH',
      cta: 'GET FLEET',
      href: '/signup?plan=team',
      featured: false,
      bullets: [
        'Everything in Pro',
        'Up to 10 computers across your team',
        'Export full dispatch history as CSV',
        'Priority direct support & tax invoice',
      ],
    },
  ];

  return (
    <section id="pricing" className="py-20 px-5">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="font-mono-tech text-xs uppercase tracking-[0.25em] text-[#cbd5e1] mb-2">PRICING</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white">
            FREE TO START. UPGRADE WHEN YOU SCALE.
          </h2>
          <p className="mt-2.5 text-sm text-[#cbd5e1]">
            Test 15 fills without an account, or sign up free for 3 days unlimited.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 font-mono-tech">
            <div className="inline-flex rounded-xl p-1 bg-[#0f1219] border border-white/15">
              <button onClick={() => setCurrency('INR')} className={`px-4 py-1.5 rounded-lg text-xs uppercase transition ${currency === 'INR' ? 'bg-white text-[#09090b] font-bold' : 'text-[#94a3b8] hover:text-white'}`}>INR (₹)</button>
              <button onClick={() => setCurrency('USD')} className={`px-4 py-1.5 rounded-lg text-xs uppercase transition ${currency === 'USD' ? 'bg-white text-[#09090b] font-bold' : 'text-[#94a3b8] hover:text-white'}`}>USD ($)</button>
            </div>
            <div className="inline-flex rounded-xl p-1 bg-[#0f1219] border border-white/15">
              <button onClick={() => setYearly(false)} className={`px-4 py-1.5 rounded-lg text-xs uppercase transition ${!yearly ? 'bg-white text-[#09090b] font-bold' : 'text-[#94a3b8] hover:text-white'}`}>MONTHLY</button>
              <button onClick={() => setYearly(true)} className={`px-4 py-1.5 rounded-lg text-xs uppercase transition ${yearly ? 'bg-white text-[#09090b] font-bold' : 'text-[#94a3b8] hover:text-white'}`}>YEARLY · -20%</button>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-5 items-stretch">
          {plans.map((p) => (
            <div key={p.name} className={`rounded-2xl p-7 flex flex-col justify-between transition ${p.featured ? 'bg-[#141925] border-2 border-white shadow-[0_24px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.2)]' : 'bg-[#0f1219] border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'}`}>
              <div>
                <span className={`inline-block font-mono-tech text-[10px] tracking-widest px-2.5 py-1 mb-4 ${p.featured ? 'bg-white text-[#0f172a] font-bold' : 'border border-white/20 text-[#cbd5e1]'}`}>
                  {p.tag}
                </span>
                <h3 className="font-display text-xl font-bold uppercase tracking-wider text-white">{p.name}</h3>
                <p className="text-xs text-[#cbd5e1] mt-2 leading-relaxed">{p.desc}</p>
                <div className="mt-5 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold tracking-tight text-white">{p.price}</span>
                  <span className="font-mono-tech text-xs text-[#94a3b8]">{p.period}</span>
                </div>
                <ul className="mt-6 space-y-3 text-xs text-[#CCCCCC]">
                  {p.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-white shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={p.href} className={`mt-8 block text-center py-3.5 px-5 rounded-xl font-display text-xs font-bold uppercase tracking-[0.15em] transition ${p.featured ? 'bg-white hover:bg-slate-200 text-[#09090b] shadow-[0_10px_25px_rgba(255,255,255,0.14)]' : 'bg-white/[0.05] hover:bg-white text-white hover:text-[#09090b] border border-white/25 hover:border-white'}`}>
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
