"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';

export default function Navbar() {
  const { lang, toggleLang } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const t = {
    en: { about: "About", services: "Services", contact: "Contact" },
    jp: { about: "概要", services: "サービス", contact: "お問い合わせ" }
  };

  return (
    <>
      <nav className="fixed w-full z-50 flex justify-between items-center px-6 md:px-12 py-6 bg-[#0a0a0a]/70 backdrop-blur-md border-b border-white/5 transition-all">
        <Link href="/" className="flex items-center gap-3 hover:opacity-70 transition duration-300 z-50">
          <div className="relative flex items-center pr-2">
            <Image src="/assets/logo.png" alt="Ukiyo Digital Logo" width={32} height={32} className="object-contain" />
            <sup className="absolute top-0 right-0 text-[8px] text-zinc-400 select-none font-semibold">™</sup>
          </div>
          <span className="text-xl tracking-[0.2em] font-semibold hidden sm:block">
            UKIYO<sup className="text-[9px] text-zinc-500 font-normal select-none align-super ml-0.5">™</sup>
          </span>
        </Link>
        
        <div className="hidden md:flex gap-10 items-center text-sm tracking-wide font-light">
          <Link href="/about" className="hover:text-gray-400 transition">{t[lang].about}</Link>
          <Link href="/work" className="hover:text-gray-400 transition">{t[lang].services}</Link>
          <Link href="/contact" className="hover:text-gray-400 transition">{t[lang].contact}</Link>
          <Link href="/admin" className="text-xs uppercase tracking-widest text-zinc-400 hover:text-white px-3 py-1 border border-white/10 rounded-full hover:border-white/30 transition">Admin</Link>
          
          <button onClick={toggleLang} className="group relative px-4 py-1.5 border border-white/20 rounded-full hover:bg-white hover:text-black transition duration-300">
            <span className="text-xs font-semibold tracking-wider">{lang === 'en' ? '日本語' : 'ENG'}</span>
          </button>
        </div>

        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)} 
          className="md:hidden text-white focus:outline-none z-50 transition-transform duration-300"
        >
          {isMenuOpen ? (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M6 18L18 6M6 6l12 12"></path></svg>
          ) : (
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 6h16M4 12h16M4 18h16"></path></svg>
          )}
        </button>
      </nav>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 bg-[#0a0a0a]/95 backdrop-blur-2xl z-40 flex flex-col items-center justify-center gap-8 transition-opacity duration-300 ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <Link href="/about" onClick={() => setIsMenuOpen(false)} className="text-3xl tracking-widest font-light hover:text-gray-400 transition">{t[lang].about}</Link>
        <Link href="/work" onClick={() => setIsMenuOpen(false)} className="text-3xl tracking-widest font-light hover:text-gray-400 transition">{t[lang].services}</Link>
        <Link href="/contact" onClick={() => setIsMenuOpen(false)} className="text-3xl tracking-widest font-light hover:text-gray-400 transition">{t[lang].contact}</Link>
        <Link href="/admin" onClick={() => setIsMenuOpen(false)} className="text-xl tracking-widest font-light text-zinc-400 hover:text-white transition">Admin Dashboard</Link>
        
        <button onClick={() => { toggleLang(); setIsMenuOpen(false); }} className="mt-8 px-8 py-3 border border-white/20 rounded-full hover:bg-white hover:text-black transition duration-300">
          <span className="text-sm font-semibold tracking-wider">{lang === 'en' ? '日本語' : 'ENG'}</span>
        </button>
      </div>
    </>
  );
}
