"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import FadeIn from '@/components/FadeIn';
import defaultPagesData from '@/data/pages.json';

export default function About() {
  const { lang } = useLanguage();
  const [aboutData, setAboutData] = useState(defaultPagesData.core.about);

  useEffect(() => {
    const storedPages = localStorage.getItem('ukiyo_pages');
    if (storedPages) {
      try {
        const parsed = JSON.parse(storedPages);
        if (parsed.core && parsed.core.about) {
          setAboutData(parsed.core.about);
        }
      } catch (e) {}
    }
  }, []);

  const t = aboutData[lang as keyof typeof aboutData] || aboutData.en;
  const imageSrc = t.aboutImage || "/assets/about-image.png";

  return (
    <div className="px-6 md:px-12 max-w-6xl mx-auto w-full pb-20">
      <FadeIn>
        <h1 className="text-4xl md:text-6xl font-light mb-16 text-center tracking-tighter transition-opacity duration-300">
          {t.aboutTitle}
        </h1>
      </FadeIn>
      
      <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
        <FadeIn delay={150}>
          <div className="w-full h-[400px] md:h-[600px] relative">
            <Image src={imageSrc} alt="About Ukiyo Digital" fill className="object-cover" />
          </div>
        </FadeIn>
        
        <FadeIn delay={300}>
          <div className="space-y-8">
            <h2 className="text-2xl md:text-3xl font-light transition-opacity duration-300">{t.missionTitle}</h2>
            <div className="space-y-6 text-zinc-400 font-light leading-relaxed text-lg">
              <p className="transition-opacity duration-300">{t.p1}</p>
              <p className="transition-opacity duration-300">{t.p2}</p>
              <p className="transition-opacity duration-300" dangerouslySetInnerHTML={{ __html: t.p3 }}></p>
            </div>
            <div className="pt-6 border-t border-white/10">
              <Link href="/contact" className="inline-block px-8 py-3 bg-white text-black text-sm tracking-widest font-semibold hover:bg-zinc-200 transition duration-300">
                {t.aboutCta}
              </Link>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
