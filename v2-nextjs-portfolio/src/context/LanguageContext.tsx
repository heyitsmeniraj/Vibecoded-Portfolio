"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Lang = 'en' | 'jp';

interface LanguageContextType {
  lang: Lang;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line
    setMounted(true);
    const saved = localStorage.getItem('preferredLang') as Lang;
    if (saved === 'jp' || saved === 'en') {
      setLang(saved);
      document.documentElement.lang = saved;
    }
  }, []);

  const toggleLang = () => {
    const newLang = lang === 'en' ? 'jp' : 'en';
    setLang(newLang);
    localStorage.setItem('preferredLang', newLang);
    document.documentElement.lang = newLang;
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLang }}>
      <div style={!mounted ? { visibility: 'hidden' } : undefined}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
