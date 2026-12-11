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
                  whileHover={{ backgroundColor: '#f39a1d' }}
                  whileTap={{ scale: 0.95 }}
                  className="group inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-[#c26324] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(194,99,36,0.24)] transition-colors duration-150 ease-out sm:w-[15rem]"
                >
                  Book a consultation
                  <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1.5" />
                </motion.span>
              </Link>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={scrollToServices}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl border border-white/25 bg-white/14 px-8 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors duration-150 hover:border-[#c26324] hover:bg-[#c26324] sm:w-[15rem]"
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
      <section id="services" className="scroll-mt-24 bg-background px-5 py-16 sm:px-8 md:py-24 lg:px-12 xl:px-16">
        <div className="mx-auto max-w-[1440px]">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12 md:mb-20"
          >
            <h2 className="text-3xl sm:text-4xl md:text-6xl font-medium text-foreground mb-4 md:mb-6">
              Four Services, One Partner
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need under one roof
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-4">
            {[
              {
                title: 'Real Estate',
                description: 'Find a home, invest in land, or sell with guidance from our property team.',
                href: '/real-estate',
                image: '/images/property-inspection-hero.webp',
                icon: Building2,
                action: 'Explore properties',
                imageAlt: 'Property inspection in progress',
              },
              {
                title: 'Travel & Mobility',
                description: 'Plan your next move with support for visas, education, travel, and relocation.',
                href: '/travel',
                image: '/images/travel-auth-hero.webp',
                icon: Plane,
                action: 'Explore travel services',
                imageAlt: 'Travel and mobility services',
              },
              {
                title: 'Construction',
                description: 'Take a project from idea to build with design, advisory, and project support.',
                href: '/real-estate/construction',
                image: '/images/construction-hero-bk.jpg',
                icon: Hammer,
                action: 'Explore construction',
                imageAlt: 'Construction project',
              },
              {
                title: 'Interior Design',
                description: 'Share your property and goals, then follow each design update in your dashboard.',
                href: '/register?role=client&service=interior_design',
                image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80',
                icon: Building2,
                action: 'Start a design request',
                imageAlt: 'Warm, contemporary living room interior',
              },
            ].map((service, index) => (
              <Link key={service.title} href={service.href} className="group block h-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4">
                <motion.article
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.55, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="relative flex h-full min-h-[27rem] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-shadow duration-300 group-hover:shadow-xl"
                >
                  <div className="relative h-52 overflow-hidden sm:h-60">
                    <Image
                      src={service.image}
                      alt={service.imageAlt}
                      fill
                      sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#07192f]/65 via-[#07192f]/10 to-transparent" />
                    <div className="absolute bottom-4 left-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/95 text-primary shadow-md">
                      <service.icon size={24} aria-hidden="true" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <h3 className="mb-3 text-2xl font-semibold text-foreground">{service.title}</h3>
                    <p className="mb-7 text-base leading-relaxed text-muted-foreground">{service.description}</p>
                    <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-primary">
                      {service.action}
                      <ArrowRight size={17} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </motion.article>
              </Link>
            ))}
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
                whileHover={{ backgroundColor: '#c26324' }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex cursor-pointer items-center rounded-xl bg-[#c26324] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(194,99,36,0.24)] transition-colors duration-150 ease-out"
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
