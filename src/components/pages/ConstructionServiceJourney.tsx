'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  ClipboardList,
  HardHat,
  Hammer,
  Home,
  Paintbrush,
} from 'lucide-react';
import { CONSTRUCTION_CONSULTATION_URL } from '@/lib/consultation';
import {
  featuredProjects,
  processSteps,
  services,
  type ServiceIconName,
} from '@/components/pages/construction/construction-landing-data';

const serviceIcons = {
  home: Home,
  building: Building2,
  hammer: Hammer,
  clipboard: ClipboardList,
  paintbrush: Paintbrush,
  'hard-hat': HardHat,
} satisfies Record<ServiceIconName, typeof Home>;

export function ConstructionServiceJourney() {
  return (
    <div className="bg-background">
      <section className="bg-[#FEFAF4] px-6 py-16 lg:px-8 lg:py-20" aria-labelledby="construction-overview-title">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl border border-[#F0EDE6] bg-[#FFFDF9] shadow-sm md:grid-cols-2">
          <div className="relative min-h-64 md:min-h-[25rem]">
            <Image
              src="/images/construction-hero-bk.jpg"
              alt="Charis construction team reviewing work at a development site"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col items-start justify-center p-7 sm:p-10 lg:p-14">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E88A5F]">Charis Construction</p>
            <h2 id="construction-overview-title" className="mt-4 text-3xl font-semibold tracking-tight text-[#1F2A24] sm:text-4xl">
              From blueprint to reality
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-[#3F4A44]">
              Commercial and residential construction, planned with care and delivered with clear milestones.
            </p>
            <a
              href={CONSTRUCTION_CONSULTATION_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex items-center justify-center rounded-xl bg-[#E88A5F] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#d97a4f]"
            >
              Get a construction consultation <ArrowRight size={17} className="ml-2" />
            </a>
          </div>
        </div>
      </section>

      <section className="bg-[#FFFDF9] px-6 py-16 lg:px-8 lg:py-20" aria-labelledby="construction-services-title">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E88A5F]">Services</p>
            <h2 id="construction-services-title" className="mt-3 text-3xl font-semibold tracking-tight text-[#1F2A24] sm:text-4xl">
              Built for every scale of project
            </h2>
            <p className="mt-3 text-base leading-7 text-[#3F4A44]">
              From individual homes to commercial developments, get support across the build.
            </p>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => {
              const Icon = serviceIcons[service.icon];
              return (
                <motion.article
                  key={service.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="rounded-2xl border border-[#F0EDE6] bg-[#FEFAF4] p-6 sm:p-7"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#E88A5F]/12 text-[#E88A5F]">
                    <Icon size={22} strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-[#1F2A24]">{service.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#3F4A44]">{service.description}</p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#FEFAF4] px-6 py-16 lg:px-8 lg:py-20" aria-labelledby="construction-projects-title">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E88A5F]">Portfolio</p>
            <h2 id="construction-projects-title" className="mt-3 text-3xl font-semibold tracking-tight text-[#1F2A24] sm:text-4xl">
              Selected projects
            </h2>
            <p className="mt-3 text-base leading-7 text-[#3F4A44]">
              A selection of residential, commercial, and industrial work.
            </p>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.slice(0, 3).map((project, index) => (
              <motion.article
                key={project.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="group overflow-hidden rounded-2xl border border-[#F0EDE6] bg-[#FFFDF9]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={project.image}
                    alt={project.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#E88A5F]">{project.category} · {project.year}</p>
                  <h3 className="mt-2 text-lg font-semibold text-[#1F2A24]">{project.name}</h3>
                  <p className="mt-1 text-sm text-[#3F4A44]">{project.location}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#FFFDF9] px-6 py-16 lg:px-8 lg:py-20" aria-labelledby="construction-process-title">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E88A5F]">Our process</p>
            <h2 id="construction-process-title" className="mt-3 text-3xl font-semibold tracking-tight text-[#1F2A24] sm:text-4xl">
              A clear path from first conversation to handover
            </h2>
          </div>
          <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {processSteps.map((step) => (
              <li key={step.step} className="rounded-2xl border border-[#F0EDE6] bg-[#FEFAF4] p-6">
                <span className="text-sm font-semibold text-[#E88A5F]">Step {step.step}</span>
                <h3 className="mt-3 text-lg font-semibold text-[#1F2A24]">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#3F4A44]">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-[#1F2A24] px-6 py-16 text-white lg:px-8 lg:py-20" aria-labelledby="construction-enquiry-title">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#E88A5F]">Start a project</p>
            <h2 id="construction-enquiry-title" className="mt-3 text-3xl font-semibold sm:text-4xl">
              Let&apos;s talk about what you want to build.
            </h2>
            <p className="mt-3 leading-7 text-white/75">Share your plans with our construction team and arrange a consultation.</p>
          </div>
          <a
            href={CONSTRUCTION_CONSULTATION_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit shrink-0 items-center justify-center rounded-xl bg-[#E88A5F] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#d97a4f]"
          >
            Book a consultation <ArrowRight size={17} className="ml-2" />
          </a>
        </div>
      </section>
    </div>
  );
}
