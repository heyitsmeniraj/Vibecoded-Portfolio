"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import FadeIn from '@/components/FadeIn';
import defaultProjectsData from '@/data/projects.json';

export default function CategoryClient({ category }: { category: string }) {
  const { lang } = useLanguage();
  const [projectsList, setProjectsList] = useState<any[]>(defaultProjectsData);

  useEffect(() => {
    const loadProjects = async () => {
      let currentProjects = defaultProjectsData;
      try {
        const res = await fetch('/api/save-data', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.projects && Array.isArray(data.projects) && data.projects.length > 0) {
            currentProjects = data.projects;
          }
        }
      } catch (e) { }

      const storedProjects = localStorage.getItem('ukiyo_projects');
      if (storedProjects) {
        try {
          const parsed = JSON.parse(storedProjects);
          if (Array.isArray(parsed)) {
            const mergedMap = new Map<string, any>();
            currentProjects.forEach((p: any) => mergedMap.set(p.id, p));
            parsed.forEach((p: any) => mergedMap.set(p.id, p));
            currentProjects = Array.from(mergedMap.values());
          }
        } catch (e) {
          console.error('Failed to parse ukiyo_projects from localStorage', e);
        }
      }
      setProjectsList(currentProjects);
    };

    loadProjects();
  }, []);

  const categoryData = {
    'environment-design': {
      en: {
        title: "Environment Design",
        desc: "A truly immersive environment doesn't just look good; it tells a story before a single word is spoken. At Ukiyo Digital, we understand that while laying out a scene might be simple, crafting a living, breathing world from your imaginations is a process requiring profound attention and care to put together.",
        nextTitle: "YOU MAY ALSO LIKE",
        nextProject: "Product Visualization →",
        nextLink: "/work/product-visualization"
      },
      jp: {
        title: "環境デザイン",
        desc: "真に没入感のある環境は、ただ美しく見えるだけではありません。言葉が発せられる前に、物語を伝えてくれるのです。Ukiyo Digitalでは、シーンを配置するのは簡単でも、想像から生きた呼吸する世界を創り上げるには、細心の注意と配慮が必要なプロセスであると理解しています。",
        nextTitle: "こちらもおすすめ",
        nextProject: "プロダクトビジュアライゼーション →",
        nextLink: "/work/product-visualization"
      }
    },
    'product-visualization': {
      en: {
        title: "Product Visualization",
        desc: "Great products deserve to be seen exactly as you envision them. We specialize in turning concepts into photorealistic realities, emphasizing materials, lighting, and mood to make your product stand out.",
        nextTitle: "YOU MAY ALSO LIKE",
        nextProject: "Environment Design →",
        nextLink: "/work/environment-design"
      },
      jp: {
        title: "製品ビジュアライゼーション",
        desc: "優れた製品は、あなたが思い描いた通りに見られるべきです。私たちはコンセプトを写真のようにリアルな現実に変えることを専門とし、素材、照明、雰囲気を強調して製品を際立たせます。",
        nextTitle: "こちらもおすすめ",
        nextProject: "環境デザイン →",
        nextLink: "/work/environment-design"
      }
    },
    'architectural-visualization': {
      en: {
        title: "Architectural Visualization",
        desc: "Turning technical vision into unmistakable clarity. Our photorealistic interior and exterior renders bridge the divide between architectural drawings and client expectations, making design decisions faster and easier.",
        nextTitle: "YOU MAY ALSO LIKE",
        nextProject: "Environment Design →",
        nextLink: "/work/environment-design"
      },
      jp: {
        title: "建築ビジュアライゼーション",
        desc: "技術的な構想を、誰の目にも明らかな形へと昇華させます。フォトリアルな内外観のレンダリングが、建築図面とクライアントの期待との間のギャップを埋め、設計に関する意思決定をより迅速かつ容易なものにします。",
        nextTitle: "こちらもおすすめ",
        nextProject: "環境デザイン →",
        nextLink: "/work/environment-design"
      }
    }
  };

  if (category !== 'environment-design' && category !== 'product-visualization' && category !== 'architectural-visualization') {
    notFound();
  }

  const catData = categoryData[category as keyof typeof categoryData];
  const t = catData[lang];
  const projects = projectsList.filter(p => p.category === category);

  return (
    <>
      <section className="pt-24 pb-16 px-6 md:px-12 max-w-4xl mx-auto text-center">
        <FadeIn>
          <h1 className="text-4xl md:text-6xl font-light mb-10 transition-opacity duration-300">{t.title}</h1>
          <p className="text-zinc-400 font-light text-lg leading-relaxed transition-opacity duration-300">
            {t.desc}
          </p>
        </FadeIn>
      </section>

      <section className="px-6 md:px-12 max-w-7xl mx-auto mb-32 space-y-8">
        {projects.map((p: any) => {
          const projectTitle = p.translations?.[lang]?.projectTitle || p.translations?.en?.projectTitle || p.id;
          return (
            <FadeIn key={p.id} delay={150}>
              <Link href={`/work/${category}/${p.id}`} className="group relative overflow-hidden border border-white/10 hover:border-white/30 transition duration-500 bg-[#0f0f0f] block">
                <div className="w-full bg-zinc-900 border border-white/10">
                  <Image
                    src={p.image}
                    alt={projectTitle}
                    width={1200}
                    height={800}
                    className="w-full h-auto object-cover opacity-90 hover:opacity-100 transition duration-500"
                  />
                </div>
              </Link>
            </FadeIn>
          );
        })}
      </section>

      <section className="py-20 px-6 md:px-12 border-t border-white/5 bg-white/5 text-center">
        <FadeIn>
          <h3 className="text-xs tracking-[0.3em] text-zinc-500 mb-8 transition-opacity duration-300">{t.nextTitle}</h3>
          <Link href={t.nextLink} className="inline-block group">
            <h4 className="text-2xl md:text-4xl font-light group-hover:text-zinc-400 transition duration-300">
              {t.nextProject}
            </h4>
          </Link>
        </FadeIn>
      </section>
    </>
  );
}
