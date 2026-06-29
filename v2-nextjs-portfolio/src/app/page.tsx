"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import FadeIn from '@/components/FadeIn';

export default function Home() {
  const { lang } = useLanguage();
  
  const t = {
    en: {
      heroSubtitle: "In Japanese art, Ukiyo refers to the 'floating world'—the beauty of a fleeting moment. At Ukiyo Digital, we capture those moments.",
      ctaServices: "VIEW OUR WORK",
      galleryTitle: "SELECTED RENDERS",
      galleryLink: "View All →"
    },
    jp: {
      heroSubtitle: "日本美術において「浮世」とは「儚い世界」、つまり一瞬の美しさを意味します。Ukiyo Digitalでは、その瞬間をデジタルで表現します。",
      ctaServices: "制作実績を見る",
      galleryTitle: "厳選されたレンダリング",
      galleryLink: "すべて見る →"
    }
  };

  return (
    <>
      <section className="h-[80vh] flex flex-col justify-center items-center text-center px-6 relative">
        <FadeIn>
          <div className="relative flex items-center pr-6 mb-6">
            <Image src="/assets/logo.png" alt="Ukiyo Digital Brand Mark" width={128} height={128} className="h-24 md:h-32 w-auto object-contain" />
            <sup className="absolute top-2 right-0 text-xs md:text-sm text-zinc-400 select-none font-semibold">™</sup>
          </div>
        </FadeIn>
        
        <FadeIn delay={150}>
          <h1 className="text-5xl md:text-8xl font-light tracking-tighter mb-8">
            UKIYO DIGITAL<sup className="text-2xl md:text-4xl text-zinc-400 select-none font-semibold ml-1 align-super">™</sup>
          </h1>
        </FadeIn>

        <FadeIn delay={300}>
          <p className="max-w-2xl text-lg md:text-xl text-zinc-400 font-light leading-relaxed transition-opacity duration-300">
            {t[lang].heroSubtitle}
          </p>
        </FadeIn>
        
        <FadeIn delay={450}>
          <Link href="/work" className="mt-12 inline-block px-8 py-3 border border-white/30 text-sm tracking-widest hover:bg-white hover:text-black transition duration-300">
            {t[lang].ctaServices}
          </Link>
        </FadeIn>
      </section>

      <section className="py-24 border-t border-white/5 overflow-hidden">
        <FadeIn>
          <div className="px-6 md:px-12 mb-10 max-w-7xl mx-auto flex justify-between items-end">
            <h2 className="text-xs tracking-[0.3em] text-zinc-500 transition-opacity duration-300">{t[lang].galleryTitle}</h2>
            <Link href="/work" className="text-sm font-light hover:text-zinc-400 transition-opacity duration-300">{t[lang].galleryLink}</Link>
          </div>
          
          <div className="w-full relative">
            <div className="absolute top-0 left-0 w-24 h-full bg-gradient-to-r from-[#0a0a0a] to-transparent z-10 pointer-events-none"></div>
            <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-[#0a0a0a] to-transparent z-10 pointer-events-none"></div>
            
            <Link href="/work" className="block">
              <div className="scrolling-wrapper">
                {[1,2,3,4,5,6,7,8,9, 1,2,3,4,5,6,7,8,9].map((num, i) => (
                  <div key={i} className="gallery-item">
                    <Image src={`/assets/gallery/env-${num}.${num === 3 || num === 6 || num === 8 ? 'png' : 'jpg'}`} alt={`Render ${num}`} width={400} height={500} className="w-full h-full object-cover opacity-80 hover:opacity-100 transition duration-500" />
                  </div>
                ))}
              </div>
            </Link>
          </div>
        </FadeIn>
      </section>
    </>
  );
}
