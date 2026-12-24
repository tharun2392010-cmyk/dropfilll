'use client';
import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
export default function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => { const s = localStorage.getItem('xfill_theme'); const d = s !== 'light'; document.documentElement.classList.toggle('dark', d); setDark(d); }, []);
  const toggle = () => { const n = !dark; setDark(n); document.documentElement.classList.toggle('dark', n); localStorage.setItem('xfill_theme', n ? 'dark' : 'light'); };
  return <button type="button" onClick={toggle} aria-label="Toggle theme" className="w-8 h-8 inline-flex items-center justify-center border border-[#09090b]/25 dark:border-white/35 bg-white dark:bg-[#161a22] text-[#09090b] dark:text-white hover:bg-[#09090b] hover:text-white dark:hover:bg-white dark:hover:text-[#0b0d10] transition">{dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>;
}
