"use client";

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';

import Link from 'next/link';

export default function Footer() {
  const { lang } = useLanguage();
  
  const text = lang === 'en' 
    ? "© 2026 Ukiyo Digital. All rights reserved." 
    : "© 2026 Ukiyo Digital. 無断複写・転載を禁じます。";

  return (
    <footer className="py-8 text-center border-t border-white/10 text-zinc-600 text-sm font-light mt-auto flex flex-col items-center justify-center gap-2">
      <p className="transition-opacity duration-300">{text}</p>
      <Link href="/admin" className="text-[11px] text-zinc-600 hover:text-zinc-400 transition tracking-widest uppercase flex items-center gap-1">
        <span>Admin Dashboard</span>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      </Link>
    </footer>
  );
}
