"use client";

import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import FadeIn from '@/components/FadeIn';
import defaultPagesData from '@/data/pages.json';

export default function Contact() {
  const { lang } = useLanguage();
  const [contactData, setContactData] = useState(defaultPagesData.core.contact);

  useEffect(() => {
    const storedPages = localStorage.getItem('ukiyo_pages');
    if (storedPages) {
      try {
        const parsed = JSON.parse(storedPages);
        if (parsed.core && parsed.core.contact) {
          setContactData(parsed.core.contact);
        }
      } catch (e) {}
    }
  }, []);

  const t = contactData[lang as keyof typeof contactData] || contactData.en;
  const formAction = t.formspreeUrl || "https://formspree.io/f/xvznvwzk";

  return (
    <div className="flex flex-col justify-center pb-20 w-full h-[70vh]">
      <section className="px-6 md:px-12 max-w-3xl mx-auto w-full text-center">
        <FadeIn>
          <h1 className="text-4xl md:text-6xl font-light tracking-tighter mb-6 transition-opacity duration-300">
            {t.contactTitle}
          </h1>
          <p className="text-zinc-400 font-light mb-16 text-lg transition-opacity duration-300">
            {t.contactText}
          </p>
        </FadeIn>
        
        <FadeIn delay={300}>
          <form action={formAction} method="POST" className="space-y-10 text-left">
            <div className="grid md:grid-cols-2 gap-10">
              <div className="relative">
                <input type="text" name="name" id="name" required placeholder={t.contactName} className="peer w-full bg-transparent border-b border-white/20 px-0 py-3 text-[#f5f5f5] focus:outline-none focus:border-white transition placeholder-transparent" />
                <label htmlFor="name" className="absolute left-0 -top-3.5 text-xs text-zinc-500 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-zinc-600 peer-placeholder-shown:top-3 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-zinc-400">
                  {t.contactName}
                </label>
              </div>
              
              <div className="relative">
                <input type="email" name="email" id="email" required placeholder={t.contactEmail} className="peer w-full bg-transparent border-b border-white/20 px-0 py-3 text-[#f5f5f5] focus:outline-none focus:border-white transition placeholder-transparent" />
                <label htmlFor="email" className="absolute left-0 -top-3.5 text-xs text-zinc-500 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-zinc-600 peer-placeholder-shown:top-3 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-zinc-400">
                  {t.contactEmail}
                </label>
              </div>
            </div>
            
            <div className="relative mt-10">
              <textarea name="message" id="message" rows={4} required placeholder={t.contactMessage} className="peer w-full bg-transparent border-b border-white/20 px-0 py-3 text-[#f5f5f5] focus:outline-none focus:border-white transition placeholder-transparent resize-none"></textarea>
              <label htmlFor="message" className="absolute left-0 -top-3.5 text-xs text-zinc-500 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-zinc-600 peer-placeholder-shown:top-3 peer-focus:-top-3.5 peer-focus:text-xs peer-focus:text-zinc-400">
                {t.contactMessage}
              </label>
            </div>
            
            <div className="text-center md:text-left mt-8">
              <button type="submit" className="w-full md:w-auto px-12 py-4 bg-white text-black text-sm tracking-widest font-semibold hover:bg-zinc-200 hover:scale-[1.02] transition-all duration-300">
                {t.contactSend}
              </button>
            </div>
          </form>
        </FadeIn>
      </section>
    </div>
  );
}
