'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

const FALLBACK_HREF = '/travel/dashboard/applications';

function isTravelClientPath(pathname: string) {
  return /\/travel(?:s)?\/dashboard/.test(pathname);
}

/**
 * Prefer returning to the previous travel client screen (Applications, Updates, Dashboard).
 * Falls back to Applications if there is no in-app history.
 */
export function TravelDetailBackLink() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        try {
          const referrer = document.referrer;
          if (referrer) {
            const url = new URL(referrer);
            if (url.origin === window.location.origin && isTravelClientPath(url.pathname)) {
              router.back();
              return;
            }
          }
        } catch {
          // ignore invalid referrer
        }

        if (window.history.length > 1) {
          router.back();
          return;
        }

        router.push(FALLBACK_HREF);
      }}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B1C5A] hover:underline"
    >
      <ArrowLeft className="h-4 w-4" />
      Back
    </button>
  );
}
