"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import FadeIn from '@/components/FadeIn';

export default function About() {
  const { lang } = useLanguage();

  const t = {
    en: {
      aboutTitle: "About Ukiyo",
      missionTitle: "Bringing Imagination to Life",
      p1: "Based in India, Ukiyo Digital is a creative studio born out of a profound passion for 3D art and visual storytelling. We founded this studio with a singular mission: to make premium 3D services accessible to everyone, regardless of where they are in the world.",
      p2: "We believe that distance or technical barriers should never prevent a great idea from being seen. Whether you are an architect visualizing a new space, a director storyboarding a film, or a brand launching a product, we are here to ensure your imagination comes to real life in stunning, high-fidelity detail.",
      p3: "In Japanese art, Ukiyo refers to the \"floating world\"—the beauty of a fleeting moment. Our goal is to capture those exact moments for you, building living, breathing digital realities that leave a lasting impression.",
      aboutCta: "START A PROJECT"
    },
    jp: {
      aboutTitle: "Ukiyoについて",
      missionTitle: "想像を現実に",
      p1: "インドを拠点とするUkiyo Digitalは、3Dアートとビジュアルストーリーテリングへの深い情熱から生まれたクリエイティブスタジオです。私たちは、世界中の誰もがプレミアムな3Dサービスを利用できるようにするという、たった一つの使命を持ってこのスタジオを設立しました。",
      p2: "距離や技術的な障壁が、素晴らしいアイデアの妨げになってはならないと私たちは信じています。新しい空間を視覚化する建築家、映画の絵コンテを描く監督、製品を発売するブランドなど、お客様の想像力が驚くほど高精細なディテールで「現実」になるようサポートします。",
      p3: "日本美術における「浮世」とは、儚い瞬間の美しさを意味します。私たちの目標は、まさにその瞬間をあなたのために捉え、記憶に残る、息づくデジタルリアリティを構築することです。",
      aboutCta: "プロジェクトを始める"
    }
  };

  return (
    <div className="px-6 md:px-12 max-w-6xl mx-auto w-full pb-20">
      <FadeIn>
        <h1 className="text-4xl md:text-6xl font-light mb-16 text-center tracking-tighter transition-opacity duration-300">
          {t[lang].aboutTitle}
        </h1>
      </FadeIn>
      
      <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
        <FadeIn delay={150}>
          <div className="w-full h-[400px] md:h-[600px] relative">
            <Image src="/assets/about-image.png" alt="About Ukiyo Digital" fill className="object-cover" />
          </div>
        </FadeIn>
        
        <FadeIn delay={300}>
          <div className="space-y-8">
            <h2 className="text-2xl md:text-3xl font-light transition-opacity duration-300">{t[lang].missionTitle}</h2>
            <div className="space-y-6 text-zinc-400 font-light leading-relaxed text-lg">
              <p className="transition-opacity duration-300">{t[lang].p1}</p>
              <p className="transition-opacity duration-300">{t[lang].p2}</p>
              <p className="transition-opacity duration-300" dangerouslySetInnerHTML={{ __html: t[lang].p3 }}></p>
            </div>
            <div className="pt-6 border-t border-white/10">
              <Link href="/contact" className="inline-block px-8 py-3 bg-white text-black text-sm tracking-widest font-semibold hover:bg-zinc-200 transition duration-300">
                {t[lang].aboutCta}
              </Link>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
