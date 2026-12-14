"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import FadeIn from '@/components/FadeIn';
import ImageLightbox from '@/components/ImageLightbox';
import defaultProjectsData from '@/data/projects';
import { isVideoSrc } from '@/lib/media';

export default function ProjectClient({ id, category }: { id: string, category: string }) {
  const { lang } = useLanguage();
  const [projectsList, setProjectsList] = useState<any[]>(defaultProjectsData);
  const [isLoaded, setIsLoaded] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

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
      } catch (e) {}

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
      setIsLoaded(true);
    };

    loadProjects();
  }, []);

  const project = projectsList.find(
    p => (p.id === id || p.id?.toLowerCase() === id?.toLowerCase())
  );

  if (!project) {
    if (!isLoaded) {
      return (
        <div className="min-h-[70vh] flex items-center justify-center text-zinc-500 font-light">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white mb-4"></div>
        </div>
      );
    }
    notFound();
  }

  const { translations, image, images, nextProjectLink } = project;
  const validImages = Array.isArray(images)
    ? images.filter((src): src is string => typeof src === 'string' && src.trim().length > 0)
    : [];
  const projectImages = validImages.length > 0 ? validImages : [image];
  const t = (translations && translations[lang as keyof typeof translations]) || translations?.en || {
    projectTitle: '',
    projectDesc: '',
    softwareTitle: 'SOFTWARE & TOOLS',
    softwareList: '',
    nextTitle: 'YOU MAY ALSO LIKE',
    nextProject: ''
  };
  const enTranslations = translations?.en || t;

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

      <section className="px-6 md:px-12 max-w-6xl mx-auto mb-16 space-y-8">
        {projectImages.map((mediaSrc, idx) => (
          <FadeIn key={`${mediaSrc}-${idx}`} delay={150 + idx * 100}>
            {isVideoSrc(mediaSrc) ? (
              <div className="w-full bg-zinc-900 border border-white/10 overflow-hidden shadow-2xl">
                <video
                  src={mediaSrc}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-auto block"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`View ${t.projectTitle || enTranslations.projectTitle} image ${idx + 1} fullscreen`}
                className="group relative block w-full text-left bg-zinc-900 border border-white/10 hover:border-white/30 overflow-hidden shadow-2xl cursor-zoom-in transition"
              >
                <Image
                  src={mediaSrc}
                  alt={projectImages.length > 1 ? `${enTranslations.projectTitle} ${idx + 1}` : enTranslations.projectTitle}
                  width={1600}
                  height={900}
                  className="w-full h-auto block group-hover:scale-[1.02] transition duration-700 ease-in-out"
                />
                <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-black/60 backdrop-blur-sm border border-white/15 text-[11px] tracking-wider uppercase text-zinc-200 opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.35-4.35" />
                    <path d="M11 8v6M8 11h6" />
                  </svg>
                  <span className="hidden sm:inline">Zoom</span>
                </span>
              </button>
            )}
          </FadeIn>
        ))}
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
          <Link href={nextProjectLink || '/work'} className="inline-block group">
            <h4 className="text-2xl md:text-4xl font-light group-hover:text-zinc-400 transition duration-300">
              {t.nextProject}
            </h4>
          </Link>
        </FadeIn>
      </section>

      {lightboxIndex !== null && (
        <ImageLightbox
          key={lightboxIndex}
          images={projectImages}
          initialIndex={lightboxIndex}
          title={t.projectTitle || enTranslations.projectTitle}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}
