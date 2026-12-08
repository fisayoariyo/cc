'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Building2, Plane, Hammer, ArrowRight, Users, Award, TrendingUp } from 'lucide-react';
import { SuccessStoriesHomeSection } from '@/components/success-stories/success-stories-home-section';
import { landingHeroTitle } from '@/components/landing/landing-hero-title';
import type { SuccessStoryRow } from '@/lib/types/database';
import Image from 'next/image';

/** Deterministic layout/animation — avoids Math.random() hydration mismatch (SSR vs client). */
const HERO_PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  left: ((i * 37 + 11) % 92) + 4,
  top: ((i * 61 + 7) % 88) + 6,
  dx: ((i * 19) % 60) - 30,
  dy: ((i * 29) % 60) - 30,
  duration: 5 + (i % 5) * 0.9,
}));

export default function HomePage({
  featuredStories = [],
}: {
  featuredStories?: SuccessStoryRow[];
}) {
  const [heroParticlesMounted, setHeroParticlesMounted] = useState(false);
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setHeroParticlesMounted(true);
    }
  }, []);

  const scrollToServices = () => {
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -100]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);

  return (
    <div ref={containerRef} className="min-h-screen bg-background">
      {/* Hero — dark cinematic direction */}
      <motion.section
        style={{ y: heroY, opacity: heroOpacity }}
        className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#07192f]"
      >
        <Image
          src="/images/property-inspection-hero.webp"
          alt="Charis Consult property inspector overlooking a city skyline"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div aria-hidden className="absolute inset-0 bg-[#07192f]/25" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#07192f]/10 via-[#07192f]/20 to-[#07192f]/45" />
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_78%_72%,rgba(244,141,32,0.22),transparent_36%),radial-gradient(circle_at_28%_22%,rgba(56,112,206,0.16),transparent_34%),linear-gradient(180deg,rgba(10,31,58,0.32)_0%,rgba(11,36,68,0.26)_58%,rgba(19,43,77,0.40)_100%)]"
        />
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
          {heroParticlesMounted &&
            HERO_PARTICLES.map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0.15, 0.45, 0.15],
                  scale: [1, 1.5, 1],
                  x: [0, p.dx, 0],
                  y: [0, p.dy, 0],
                }}
                transition={{
                  duration: p.duration,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
                className="absolute h-1.5 w-1.5 rounded-full bg-[#f39a1d]/40 blur-[0.2px]"
                style={{
                  left: `${p.left}%`,
                  top: `${p.top}%`,
                }}
              />
            ))}
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.07),transparent_48%)]" />

        <div className="relative z-10 mx-auto max-w-6xl px-6 pt-16 text-center lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            <motion.h1 className={landingHeroTitle('on-dark', 'mb-5')}>
              <span className="block">
                <motion.span
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block"
                >
                  Your Property.
                </motion.span>{' '}
                <motion.span
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block"
                >
                  Your Journey.
                </motion.span>
              </span>
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 1.55 }}
                className="mt-2 block text-[#f39a1d]"
              >
                One consultant.
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.85 }}
              className="mx-auto mb-10 max-w-3xl text-base leading-relaxed text-white/85 md:text-xl"
            >
              From local and international property listings to visa pathways and building projects, one trusted team across the World.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 2.15 }}
              className="flex flex-col justify-center gap-3 sm:flex-row"
            >
              <Link href="/contact">
                <motion.span
                  whileHover={{ scale: 1.03, backgroundColor: '#e48915' }}
                  whileTap={{ scale: 0.95 }}
                  className="group inline-flex cursor-pointer items-center rounded-full bg-[#f39a1d] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(243,154,29,0.26)] transition-[transform,box-shadow,background-color] duration-150 ease-out"
                >
                  Book a consultation
                  <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1.5" />
                </motion.span>
              </Link>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={scrollToServices}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/14 px-8 py-3.5 text-sm font-semibold text-white backdrop-blur-sm"
              >
                Explore our services
              </motion.button>
            </motion.div>
          </motion.div>
        </div>

        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, delay: 2.5 }}
          onClick={scrollToServices}
          aria-label="Scroll to services"
          className="absolute bottom-12 left-1/2 -translate-x-1/2 transform cursor-pointer"
        >
          <div className="w-6 h-10 border-2 border-primary/30 rounded-full flex justify-center p-2">
            <motion.div className="w-1.5 h-3 bg-primary/50 rounded-full" />
          </div>
        </motion.button>
      </motion.section>

      {/* Services Grid */}
      <section id="services" className="scroll-mt-24 py-20 md:py-32 px-6 lg:px-8 bg-background">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12 md:mb-20"
          >
            <h2 className="text-3xl sm:text-4xl md:text-6xl font-medium text-foreground mb-4 md:mb-6">
              Three Services, One Partner
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need under one roof
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Link href="/real-estate">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                whileHover={{ scale: 1.02 }}
                className="group relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-[#fff5eb] to-[#ffe8d4] p-8 lg:p-12 lg:h-96 cursor-pointer shadow-sm"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ duration: 0.4 }}
                  className="absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl opacity-60 bg-primary/25"
                />
                <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Building2 size={28} className="text-primary" />
                </div>
                <h3 className="text-3xl lg:text-4xl font-medium text-foreground mb-4">Real Estate</h3>
                <p className="text-foreground/85 text-lg mb-6">
                  Premium properties across Nigeria. Buy, sell, rent, or invest with confidence.
                </p>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3" />
                    Residential & Commercial
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3" />
                    Verified Listings
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3" />
                    Expert Guidance
                  </li>
                </ul>
                <motion.div whileHover={{ x: 10 }} className="absolute bottom-12 right-12">
                  <ArrowRight size={32} className="text-primary" />
                </motion.div>
              </motion.div>
            </Link>

              <Link href="/travel">
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                whileHover={{ scale: 1.02 }}
                className="group relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-[#e8f6f1] to-[#d4ebe3] p-8 lg:p-12 lg:h-96 cursor-pointer shadow-sm"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: -5 }}
                  transition={{ duration: 0.4 }}
                  className="absolute -left-10 -bottom-10 w-40 h-40 bg-brand-trust/25 rounded-full blur-3xl opacity-70"
                />
                <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-trust/10">
                  <Plane size={28} className="text-brand-trust" />
                </div>
                <h3 className="text-3xl lg:text-4xl font-medium text-foreground mb-4">Travel & Mobility</h3>
                <p className="text-foreground/85 text-lg mb-6">
                  International travel, visa advisory, education, and relocation services.
                </p>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-brand-trust rounded-full mr-3" />
                    Educational Pathways
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-brand-trust rounded-full mr-3" />
                    Work & Immigration
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-brand-trust rounded-full mr-3" />
                    Tourism Planning
                  </li>
                </ul>
                <motion.div whileHover={{ x: 10 }} className="absolute bottom-12 right-12">
                  <ArrowRight size={32} className="text-brand-trust" />
                </motion.div>
              </motion.div>
            </Link>

            <Link
              href="/real-estate/construction"
              className="lg:col-span-2"
            >
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                whileHover={{ scale: 1.02 }}
                className="group relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-[#f0faf5] via-card to-[#fff8f0] p-8 lg:p-12 cursor-pointer shadow-sm"
              >
              <div className="flex flex-col md:flex-row items-start justify-between">
                <div className="max-w-2xl">
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                    <Hammer size={28} className="text-primary" />
                  </div>
                  <h3 className="text-3xl lg:text-4xl font-medium text-foreground mb-4">Construction</h3>
                  <p className="text-muted-foreground text-lg mb-6">
                    Full construction project management and design-build advisory. From land to luxury.
                  </p>
                  <ul className="grid grid-cols-2 gap-3 text-muted-foreground">
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3" />
                      Residential Builds
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3" />
                      Commercial Projects
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3" />
                      Design Advisory
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3" />
                      Project Management
                    </li>
                  </ul>
                </div>
                <motion.div whileHover={{ x: 10 }} className="mt-8 md:mt-0">
                  <ArrowRight size={40} className="text-primary" />
                </motion.div>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
              </motion.div>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-24 px-6 lg:px-8 bg-muted/60">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { icon: Users, value: '500+', label: 'Happy Clients', color: 'text-sky-600' },
              { icon: Award, value: '1200+', label: 'Properties Sold', color: 'text-primary' },
              { icon: TrendingUp, value: '850+', label: 'Successful Applications', color: 'text-brand-trust' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="text-center"
              >
                <stat.icon size={48} className={`${stat.color} mx-auto mb-4`} />
                <motion.h3
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: index * 0.2 + 0.3 }}
                  className="text-5xl font-medium text-foreground mb-2"
                >
                  {stat.value}
                </motion.h3>
                <p className="text-lg text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <SuccessStoriesHomeSection stories={featuredStories} />

      {/* Final CTA */}
      <section className="py-32 px-6 lg:px-8 bg-background">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-5xl md:text-6xl font-medium text-foreground mb-6">
              Ready to Begin Your Journey?
            </h2>
            <p className="text-xl text-muted-foreground mb-12">
              Let&apos;s help you find your dream property or plan your next adventure
            </p>
            <Link href="/contact">
              <motion.span
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-12 py-5 bg-primary text-primary-foreground text-base font-medium rounded-full hover:bg-primary/90 transition-colors inline-flex items-center shadow-md shadow-primary/20 cursor-pointer"
              >
                Get Started Today
                <ArrowRight size={20} className="ml-2" />
              </motion.span>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
