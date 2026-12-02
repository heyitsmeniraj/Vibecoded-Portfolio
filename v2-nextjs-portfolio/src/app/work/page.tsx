"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import FadeIn from '@/components/FadeIn';
import defaultPagesData from '@/data/pages.json';

export default function Services() {
  const { lang } = useLanguage();
  const [workData, setWorkData] = useState(defaultPagesData.core.work);

  useEffect(() => {
    const storedPages = localStorage.getItem('ukiyo_pages');
    if (storedPages) {
      try {
        const parsed = JSON.parse(storedPages);
        if (parsed.core && parsed.core.work) {
          setWorkData(parsed.core.work);
        }
      } catch (e) { }
    }
  }, []);

  const t = (workData && workData[lang as keyof typeof workData]) || workData?.en || {
    pageTitle: "Our Services",
    pageSubtitle: "Premium 3D environment design and product rendering."
  };

  const catLabels = {
    en: {
      proj1Title: "Environment Design",
      proj1Desc: "Crafting immersive, high-fidelity 3D spaces.",
      proj2Title: "Product Visualization",
      proj2Desc: "Turning concepts into photorealistic realities.",
      proj3Title: "Architectural Visualization",
      proj3Desc: "Turning blueprints into warm visions"
    },
    jp: {
      proj1Title: "環境デザイン",
      proj1Desc: "没入感のある高精細な3D空間の制作。",
      proj2Title: "プロダクトビジュアライゼーション",
      proj2Desc: "コンセプトを写真のようにリアルな現実に変える。",
      proj3Title: "建築ビジュアライゼーション",
      proj3Desc: "設計図を、温かみのあるビジョンへと変える"
    }
  };
  const cat = catLabels[lang] || catLabels.en;

  return (
    <>
      <section className="pt-24 pb-20 px-6 md:px-12 max-w-7xl mx-auto text-center">
        <FadeIn>
          <h1 className="text-4xl md:text-6xl font-light tracking-tighter mb-6 transition-opacity duration-300">
            {t.pageTitle}
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-zinc-400 font-light leading-relaxed transition-opacity duration-300">
            {t.pageSubtitle}
          </p>
        </FadeIn>
      </section>

      <section className="pb-32 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8">

          <FadeIn>
            <Link href="/work/environment-design" className="group relative overflow-hidden border border-white/10 hover:border-white/30 transition duration-500 bg-[#0f0f0f] block">
              <div className="h-[400px] w-full overflow-hidden bg-zinc-900 relative">
                <Image src="/assets/environment-design.jpg" alt={cat.proj1Title} fill className="object-cover opacity-70 group-hover:opacity-100 group-hover:scale-105 transition duration-700 ease-in-out" />
              </div>
              <div className="p-8 flex justify-between items-end">
                <div>
                  <h3 className="text-2xl mb-2 font-light transition-opacity duration-300">{cat.proj1Title}</h3>
                  <p className="text-zinc-500 font-light text-sm transition-opacity duration-300">{cat.proj1Desc}</p>
                </div>
                <span className="text-zinc-600 text-sm font-light tracking-widest">2026</span>
              </div>
            </Link>
          </FadeIn>

          <FadeIn delay={150}>
            <Link href="/work/product-visualization" className="group relative overflow-hidden border border-white/10 hover:border-white/30 transition duration-500 bg-[#0f0f0f] block">
              <div className="h-[400px] w-full overflow-hidden bg-zinc-900 relative">
                <Image src="/assets/product-vizualisation.png" alt={cat.proj2Title} fill className="object-cover opacity-70 group-hover:opacity-100 group-hover:scale-105 transition duration-700 ease-in-out" />
              </div>
              <div className="p-8 flex justify-between items-end">
                <div>
                  <h3 className="text-2xl mb-2 font-light transition-opacity duration-300">{cat.proj2Title}</h3>
                  <p className="text-zinc-500 font-light text-sm transition-opacity duration-300">{cat.proj2Desc}</p>
                </div>
                <span className="text-zinc-600 text-sm font-light tracking-widest">2026</span>
              </div>
            </Link>
          </FadeIn>

          <FadeIn>
            <Link href="/work/architectural-visualization" className="group relative overflow-hidden border border-white/10 hover:border-white/30 transition duration-500 bg-[#0f0f0f] block">
              <div className="h-[400px] w-full overflow-hidden bg-zinc-900 relative">
                <Image src="/assets/architectural-visualization.png" alt={cat.proj3Title} fill className="object-cover opacity-70 group-hover:opacity-100 group-hover:scale-105 transition duration-700 ease-in-out" />
              </div>
              <div className="p-8 flex justify-between items-end">
                <div>
                  <h3 className="text-2xl mb-2 font-light transition-opacity duration-300">{cat.proj3Title}</h3>
                  <p className="text-zinc-500 font-light text-sm transition-opacity duration-300">{cat.proj3Desc}</p>
                </div>
                <span className="text-zinc-600 text-sm font-light tracking-widest">2026</span>
              </div>
            </Link>
          </FadeIn>

        </div>
      </section>
    </>
  );
}
