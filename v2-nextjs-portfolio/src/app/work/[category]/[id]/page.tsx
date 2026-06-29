"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import FadeIn from '@/components/FadeIn';
import projectsData from '@/data/projects.json';

export default function ProjectPage({ params }: { params: Promise<{ id: string, category: string }> }) {
  const { lang } = useLanguage();
  const { id, category } = React.use(params);
  const project = projectsData.find(p => p.id === id && p.category === category);

  if (!project) {
    notFound();
  }

  const { translations, image, nextProjectLink } = project;
  const t = translations[lang];
  const enTranslations = translations.en;

  return (
    <>
      <section className="pt-24 pb-12 px-6 md:px-12 max-w-4xl mx-auto text-center">
        <FadeIn>
          <h1 className="text-4xl md:text-6xl font-light mb-8 transition-opacity duration-300">{t.projectTitle}</h1>
          <p className="text-zinc-400 font-light text-lg leading-relaxed max-w-2xl mx-auto transition-opacity duration-300">
            {t.projectDesc}
          </p>
        </FadeIn>
      </section>

      <section className="px-6 md:px-12 max-w-6xl mx-auto mb-16">
        <FadeIn delay={150}>
          <div className="w-full bg-zinc-900 border border-white/10 overflow-hidden shadow-2xl relative h-[50vh] md:h-[80vh]">
            <Image src={image} alt={enTranslations.projectTitle} fill className="object-cover hover:scale-[1.02] transition duration-700 ease-in-out" />
          </div>
        </FadeIn>
      </section>

      <section className="px-6 md:px-12 max-w-6xl mx-auto mb-32 text-center">
        <FadeIn delay={300}>
          <div className="inline-block border-t border-b border-white/10 py-6 px-12">
            <h3 className="text-xs tracking-[0.3em] text-zinc-500 mb-4 transition-opacity duration-300">{t.softwareTitle}</h3>
            <p className="text-zinc-200 font-light tracking-wide transition-opacity duration-300">
              {t.softwareList}
            </p>
          </div>
        </FadeIn>
      </section>

      <section className="py-20 px-6 md:px-12 border-t border-white/5 bg-white/5 text-center">
        <FadeIn>
          <h3 className="text-xs tracking-[0.3em] text-zinc-500 mb-8 transition-opacity duration-300">{t.nextTitle}</h3>
          <Link href={nextProjectLink} className="inline-block group">
            <h4 className="text-2xl md:text-4xl font-light group-hover:text-zinc-400 transition duration-300">
              {t.nextProject}
            </h4>
          </Link>
        </FadeIn>
      </section>
    </>
  );
}
