"use client";

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
  const { lang } = useLanguage();
  
  const text = lang === 'en' 
    ? "© 2026 Ukiyo Digital. All rights reserved." 
    : "© 2026 Ukiyo Digital. 無断複写・転載を禁じます。";

  return (
    <footer className="py-8 text-center border-t border-white/10 text-zinc-600 text-sm font-light mt-auto">
      <p className="transition-opacity duration-300">{text}</p>
    </footer>
  );
}
