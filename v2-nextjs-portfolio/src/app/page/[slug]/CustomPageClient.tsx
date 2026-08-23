"use client";

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import FadeIn from '@/components/FadeIn';
import defaultPagesData from '@/data/pages.json';

interface CustomPageData {
  slug: string;
  translations: {
    en: {
      title: string;
      subtitle: string;
      content: string;
    };
    jp: {
      title: string;
      subtitle: string;
      content: string;
    };
  };
  bannerImage?: string;
  createdAt?: string;
}

export default function CustomPageClient({ slug }: { slug: string }) {
  const { lang } = useLanguage();
  const [page, setPage] = useState<CustomPageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCustomPage = async () => {
      let customList: CustomPageData[] = (defaultPagesData.custom || []) as CustomPageData[];

      try {
        const res = await fetch('/api/save-data', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.pages?.custom && Array.isArray(data.pages.custom) && data.pages.custom.length > 0) {
            customList = data.pages.custom;
          }
        }
      } catch (e) {}

      const storedPages = localStorage.getItem('ukiyo_pages');
      if (storedPages) {
        try {
          const parsed = JSON.parse(storedPages);
          if (parsed.custom && Array.isArray(parsed.custom)) {
            const mergedMap = new Map<string, CustomPageData>();
            customList.forEach(p => mergedMap.set(p.slug, p));
            parsed.custom.forEach((p: CustomPageData) => mergedMap.set(p.slug, p));
            customList = Array.from(mergedMap.values());
          }
        } catch (e) {}
      }

      const found = customList.find(p => p.slug === slug || p.slug?.toLowerCase() === slug?.toLowerCase());
      if (found) {
        setPage(found);
      }
      setLoading(false);
    };

    loadCustomPage();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-zinc-500 font-light">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white mb-4"></div>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <h1 className="text-4xl font-light mb-4">404 - Page Not Found</h1>
        <p className="text-zinc-500 mb-8 font-light">The page &quot;{slug}&quot; does not exist or has been removed.</p>
        <Link href="/" className="px-6 py-2 border border-white/20 hover:bg-white hover:text-black transition">
          Return Home
        </Link>
      </div>
    );
  }

  const t = page.translations[lang as keyof typeof page.translations] || page.translations.en;

  return (
    <>
      <section className="pt-28 pb-16 px-6 md:px-12 max-w-4xl mx-auto text-center">
        <FadeIn>
          <span className="text-xs tracking-[0.3em] text-zinc-500 uppercase mb-4 block">Ukiyo Digital</span>
          <h1 className="text-4xl md:text-6xl font-light tracking-tighter mb-6 transition-opacity duration-300">
            {t.title}
          </h1>
          {t.subtitle && (
            <p className="max-w-2xl mx-auto text-lg text-zinc-400 font-light leading-relaxed transition-opacity duration-300">
              {t.subtitle}
            </p>
          )}
        </FadeIn>
      </section>

      {page.bannerImage && (
        <section className="px-6 md:px-12 max-w-6xl mx-auto mb-16">
          <FadeIn delay={150}>
            <div className="w-full bg-zinc-900 border border-white/10 overflow-hidden shadow-2xl relative h-[40vh] md:h-[60vh]">
              <Image 
                src={page.bannerImage} 
                alt={t.title} 
                fill 
                className="object-cover" 
              />
            </div>
          </FadeIn>
        </section>
      )}

      <section className="px-6 md:px-12 max-w-3xl mx-auto mb-32">
        <FadeIn delay={300}>
          <div className="text-zinc-300 font-light text-lg leading-relaxed whitespace-pre-line border-t border-white/10 pt-12">
            {t.content}
          </div>
        </FadeIn>
      </section>
    </>
  );
}
