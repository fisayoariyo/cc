'use client';

import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Target, Eye, Award, Users } from 'lucide-react';
import { LandingHeroTitle } from '@/components/landing/landing-hero-title';
import { CompanyPhotoGallery } from '@/components/pages/about/company-photo-gallery';

const AboutTeamGallery = dynamic(
  () => import('@/components/pages/about/about-team-gallery').then((m) => m.AboutTeamGallery),
  {
    ssr: false,
    loading: () => <div className="min-h-[50vh] animate-pulse bg-[#FEFAF4]" aria-hidden />,
  },
);

const ABOUT_HERO_SLIDES = [
  {
    image: '/images/company-gallery/IMG_4108.webp',
    alt: 'Charis team in discussion with international partners',
  },
  {
    image: '/images/company-gallery/IMG_4199.webp',
    alt: 'Charis team and international partners gathered during a group outing',
  },
];

export default function AboutPage() {
  const [heroSlide, setHeroSlide] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setHeroSlide((current) => (current + 1) % ABOUT_HERO_SLIDES.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <section className="relative flex min-h-[780px] items-center overflow-hidden bg-[#07192f] px-6 pb-40 pt-28 md:min-h-screen md:px-8 md:pb-24 md:pt-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={heroSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            <Image
              src={ABOUT_HERO_SLIDES[heroSlide].image}
              alt={ABOUT_HERO_SLIDES[heroSlide].alt}
              fill
              priority={heroSlide === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#07192f]/90 via-[#07192f]/68 to-[#07192f]/35" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#07192f]/65 via-transparent to-[#07192f]/25" />
        <div className="absolute inset-0 opacity-[0.07]">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzFmMmEyNCIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')]" />
        </div>

        <div className="relative max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl text-center md:text-left"
          >
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.22em] text-white/80">About Charis Consult</p>
            <LandingHeroTitle tone="on-dark" className="mb-6">
              Connecting people to <span className="text-[#f39a1d]">opportunity.</span>
            </LandingHeroTitle>
            <p className="mx-auto max-w-3xl text-lg leading-relaxed text-white/85 md:mx-0 md:text-xl">
              From property and construction to travel and interior design, we bring people, expertise, and global partnerships together to make important plans move forward.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
              <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#c26324] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#f39a1d]">
                Talk to our team
              </Link>
              <a href="#our-mission" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/35 bg-white/10 px-7 py-3 text-sm font-semibold text-white transition-colors hover:border-[#f39a1d] hover:bg-[#c26324]">
                Get to know us
              </a>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2" role="group" aria-label="About hero photos">
          {ABOUT_HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              onClick={() => setHeroSlide(index)}
              aria-label={`Show photo ${index + 1}: ${slide.alt}`}
              aria-pressed={heroSlide === index}
              className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07192f] ${heroSlide === index ? 'w-8 bg-white' : 'w-2.5 bg-white/55 hover:bg-white/80'}`}
            />
          ))}
        </div>
      </section>

      <section id="our-mission" className="scroll-mt-24 py-24 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="bg-gradient-to-br from-[#fff5eb] to-[#ffe8d4] rounded-3xl p-12 border border-border shadow-sm"
            >
              <Target size={48} className="text-primary mb-6" />
              <h2 className="text-3xl font-light text-foreground mb-4">Our Mission</h2>
              <p className="text-foreground/85 text-lg leading-relaxed">
                To provide world-class consultancy services that empower individuals and businesses to achieve their real
                estate, construction, and global mobility goals with confidence and ease.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="bg-gradient-to-br from-[#e8f6f1] to-[#d4ebe3] rounded-3xl p-12 border border-border shadow-sm"
            >
              <Eye size={48} className="text-brand-trust mb-6" />
              <h2 className="text-3xl font-light text-foreground mb-4">Our Vision</h2>
              <p className="text-foreground/85 text-lg leading-relaxed">
                To be the most trusted and innovative consultancy firm in Nigeria, recognized for seamlessly connecting
                people with exceptional properties and global opportunities.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-24 px-6 lg:px-8 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-light text-foreground mb-4">Our Values</h2>
            <p className="text-lg text-muted-foreground">The principles that guide everything we do</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Excellence',
                desc: 'We deliver nothing but the highest quality in every service',
                icon: Award,
              },
              {
                title: 'Integrity',
                desc: 'Transparency and honesty form the foundation of our relationships',
                icon: Users,
              },
              {
                title: 'Innovation',
                desc: 'We embrace technology and creative solutions to serve you better',
                icon: Target,
              },
            ].map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="bg-card rounded-2xl p-8 border border-border shadow-sm"
              >
                <value.icon size={40} className="text-primary mb-4" />
                <h3 className="text-xl font-medium text-foreground mb-3">{value.title}</h3>
                <p className="text-muted-foreground">{value.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CompanyPhotoGallery />

      <AboutTeamGallery />

      <section className="py-24 px-6 lg:px-8 bg-gradient-to-br from-[#fff8f0] via-background to-[#e8f6f1] border-t border-border">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-4xl md:text-5xl font-light text-foreground mb-6">Serving Nigeria, Reaching the World</h2>
            <p className="text-xl text-muted-foreground mb-12 max-w-3xl mx-auto">
              Based in Ibadan, we operate across Lagos, Abuja, Ogun, Osun, and beyond. Our international network extends
              to Turkey, Northern Cyprus, UK, Dubai, Canada, and more.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { number: '6+', label: 'States Covered' },
                { number: '15+', label: 'Countries Served' },
                { number: '500+', label: 'Happy Clients' },
                { number: '1200+', label: 'Properties Sold' },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <div className="text-5xl font-light text-primary mb-2">{stat.number}</div>
                  <div className="text-muted-foreground">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-t border-border bg-white px-6 py-24 lg:px-8">
        <div className="mx-auto max-w-5xl rounded-[32px] border border-border/70 bg-[#fbfafc] p-8 shadow-sm md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl space-y-3">
              <p className="inline-flex rounded-full bg-[#efe8f7] px-3 py-1 text-sm font-medium text-[#4b2e6f]">
                Success Stories
              </p>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground md:text-4xl">
                See the projects and client journeys behind our reputation.
              </h2>
              <p className="text-[16px] leading-7 text-muted-foreground">
                Explore selected travel, property, and construction outcomes through photos, videos, and story-led highlights from our recent work.
              </p>
            </div>

            <Link
              href="/success-stories"
              className="inline-flex items-center justify-center rounded-xl bg-[#c88a2d] px-5 py-3 text-sm font-medium text-white hover:bg-[#b67b25]"
            >
              Browse stories
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
