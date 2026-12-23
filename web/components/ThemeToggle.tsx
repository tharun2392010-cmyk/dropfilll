'use client';

import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('xfill_theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
      setDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setDark(false);
    }
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('xfill_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('xfill_theme', 'light');
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle theme"
      title={dark ? 'Switch to White mode' : 'Switch to Black mode'}
      className="w-7 h-7 inline-flex items-center justify-center border border-[#cbd5e1] dark:border-white/25 hover:border-[#0f172a] dark:hover:border-white text-[#0f172a] dark:text-white transition"
    >
      {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
    </button>
  );
}
