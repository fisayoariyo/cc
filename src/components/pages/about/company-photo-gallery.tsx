'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

type GalleryCategory = 'Partnerships' | 'Group Trips' | 'Property inspections' | 'Community Events';

type GalleryPhoto = {
  src: string;
  alt: string;
  caption: string;
  category: GalleryCategory;
  width: number;
  height: number;
};

const photos: GalleryPhoto[] = [
  { src: '/images/company-gallery/IMG_2918.webp', alt: 'Property inspector on site overlooking the city', caption: 'Property inspection on a city high-rise', category: 'Property inspections', width: 1080, height: 1920 },
  { src: '/images/company-gallery/IMG_4082.webp', alt: 'Charis team meeting with international partners', caption: 'Meeting with international partners', category: 'Partnerships', width: 2268, height: 4032 },
  { src: '/images/company-gallery/IMG_4108.webp', alt: 'International partners meeting around a table', caption: 'International partners in discussion', category: 'Partnerships', width: 4032, height: 2268 },
  { src: '/images/company-gallery/IMG_4121.webp', alt: 'Partners in discussion during a meeting', caption: 'A working session with our partners', category: 'Partnerships', width: 2268, height: 4032 },
  { src: '/images/company-gallery/IMG_4137.webp', alt: 'Team gathering at a partner event', caption: 'Team gathering at a partner event', category: 'Partnerships', width: 2268, height: 4032 },
  { src: '/images/company-gallery/IMG_4140.webp', alt: 'Charis team presenting a recognition to a partner', caption: 'Recognising a valued partnership', category: 'Partnerships', width: 2268, height: 4032 },
  { src: '/images/company-gallery/IMG_4189.webp', alt: 'Charis team with international partners', caption: 'Charis team with international partners', category: 'Partnerships', width: 2947, height: 3929 },
  { src: '/images/company-gallery/IMG_4222.webp', alt: 'Partners marking a successful collaboration', caption: 'Celebrating a successful collaboration', category: 'Partnerships', width: 3024, height: 4032 },
  { src: '/images/company-gallery/IMG_4284.webp', alt: 'International partners sharing a meal', caption: 'Continuing the conversation over lunch', category: 'Partnerships', width: 3024, height: 4032 },
  { src: '/images/company-gallery/IMG_9256.webp', alt: 'Charis team at an international partner gathering', caption: 'Charis team at a partner gathering', category: 'Partnerships', width: 2243, height: 3988 },
  { src: '/images/company-gallery/IMG_4199.webp', alt: 'Group gathered outdoors during a team outing', caption: 'Group outing with the team', category: 'Group Trips', width: 3899, height: 2924 },
  { src: '/images/company-gallery/IMG_4285.webp', alt: 'Team group photo outdoors', caption: 'A day out together', category: 'Group Trips', width: 2836, height: 3781 },
  { src: '/images/company-gallery/IMG_4287.webp', alt: 'Team gathering beside a pool during an outing', caption: 'Team outing by the pool', category: 'Group Trips', width: 2268, height: 4032 },
  { src: '/images/company-gallery/IMG_4354.webp', alt: 'Colleagues together outside during a group trip', caption: 'Colleagues on a group trip', category: 'Group Trips', width: 2253, height: 4006 },
  { src: '/images/charis/community-event.webp', alt: 'A large group gathered outside a brick building during an event', caption: 'A community gathering outside the event venue', category: 'Community Events', width: 2000, height: 1333 },
];

const categories = ['All moments', 'Partnerships', 'Group Trips', 'Property inspections', 'Community Events'] as const;
type CategoryFilter = (typeof categories)[number];

export function CompanyPhotoGallery() {
  const [category, setCategory] = useState<CategoryFilter>('All moments');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const visiblePhotos = useMemo(
    () => (category === 'All moments' ? photos : photos.filter((photo) => photo.category === category)),
    [category],
  );
  const activePhoto = activeIndex === null ? null : visiblePhotos[activeIndex];

  const movePhoto = (direction: -1 | 1) => {
    setActiveIndex((index) => {
      if (index === null) return null;
      return (index + direction + visiblePhotos.length) % visiblePhotos.length;
    });
  };

  useEffect(() => {
    if (!activePhoto) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveIndex(null);
      if (event.key === 'ArrowLeft') movePhoto(-1);
      if (event.key === 'ArrowRight') movePhoto(1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activePhoto, visiblePhotos.length]);

  const countFor = (item: CategoryFilter) =>
    item === 'All moments' ? photos.length : photos.filter((photo) => photo.category === item).length;

  return (
    <section className="bg-[#f8f7f4] px-5 py-16 sm:px-8 md:py-24" aria-labelledby="company-gallery-title">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 max-w-2xl md:mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Life at Charis</p>
          <h2 id="company-gallery-title" className="mt-3 text-3xl font-light text-foreground sm:text-4xl md:text-5xl">
            Partnerships and moments together
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            A look at the people, meetings, and shared experiences behind our work.
          </p>
        </div>

        <div className="mb-8 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Gallery categories">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => {
                setCategory(item);
                setActiveIndex(null);
              }}
              className={`shrink-0 rounded-xl border px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                category === item
                  ? 'border-[#1f2a24] bg-[#1f2a24] text-white'
                  : 'border-[#d8d4ca] bg-white text-[#343a35] hover:border-[#9a9589] hover:bg-[#f0eee8]'
              }`}
            >
              {item} <span className={category === item ? 'text-white/70' : 'text-[#77756f]'}>({countFor(item)})</span>
            </button>
          ))}
        </div>

        <div className="gallery-justified-rows">
          {visiblePhotos.map((photo, index) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group relative mb-3 block shrink-0 overflow-hidden rounded-xl bg-[#e8e5de] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:mb-4"
              aria-label={`View photo: ${photo.caption}`}
              style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.025]"
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
              <span className="pointer-events-none absolute bottom-3 left-3 right-3 translate-y-1 text-sm font-medium text-white opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                {photo.caption}
              </span>
            </button>
          ))}
        </div>
      </div>

      <style jsx>{`
        .gallery-justified-rows {
          display: flex;
          flex-wrap: wrap;
          gap: 0 0.75rem;
          align-items: flex-start;
        }

        .gallery-justified-rows::after {
          content: '';
          flex-grow: 999;
        }

        .gallery-justified-rows > button {
          --row-height: 10rem;
          height: var(--row-height);
          width: auto;
        }

        .gallery-justified-rows > button img {
          width: auto;
          height: 100%;
        }

        @media (min-width: 640px) {
          .gallery-justified-rows { gap: 0 1rem; }
          .gallery-justified-rows > button { --row-height: 13rem; }
        }

        @media (min-width: 1024px) {
          .gallery-justified-rows { gap: 0 1.25rem; }
          .gallery-justified-rows > button { --row-height: 15rem; }
        }
      `}</style>

      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 p-4 pt-16 sm:p-8 sm:pt-16"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close photo viewer"
            className="absolute right-4 top-4 z-10 rounded-xl border border-white/20 bg-white/10 p-3 text-white hover:bg-white/20"
          >
            <X size={22} />
          </button>
          <button
            type="button"
            onClick={(event) => { event.stopPropagation(); movePhoto(-1); }}
            aria-label="Previous photo"
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-xl border border-white/20 bg-white/10 p-3 text-white hover:bg-white/20 sm:left-6"
          >
            <ChevronLeft size={26} />
          </button>
          <div
            className="relative min-h-0 w-full max-w-6xl flex-1"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={activePhoto.src}
              alt={activePhoto.alt}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />
          </div>
          <div className="w-full max-w-4xl px-12 pt-4 text-center text-white" onClick={(event) => event.stopPropagation()}>
            <p className="text-base font-medium sm:text-lg">{activePhoto.caption}</p>
            <p className="mt-1 text-sm text-white/65">{activePhoto.category} · {activeIndex + 1} of {visiblePhotos.length}</p>
          </div>
          <button
            type="button"
            onClick={(event) => { event.stopPropagation(); movePhoto(1); }}
            aria-label="Next photo"
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-xl border border-white/20 bg-white/10 p-3 text-white hover:bg-white/20 sm:right-6"
          >
            <ChevronRight size={26} />
          </button>
        </div>
      )}
    </section>
  );
}
