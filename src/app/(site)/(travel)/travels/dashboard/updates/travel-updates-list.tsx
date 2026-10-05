'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, AlertTriangle, CheckCircle2, GitBranch } from 'lucide-react';
import { markTravelNotificationRead } from './actions';
import type { TravelUpdateDisplay, TravelUpdateTone } from '@/lib/dashboard/travel-notification-display';
import { cn } from '@/components/ui/utils';

function toneIcon(tone: TravelUpdateTone) {
  if (tone === 'success') {
    return {
      wrap: 'bg-emerald-100 text-emerald-700',
      Icon: CheckCircle2,
    };
  }
  if (tone === 'warning') {
    return {
      wrap: 'bg-amber-100 text-amber-700',
      Icon: AlertTriangle,
    };
  }
  if (tone === 'progress') {
    return {
      wrap: 'bg-purple-100 text-purple-700',
      Icon: GitBranch,
    };
  }
  return {
    wrap: 'bg-purple-50 text-purple-700',
    Icon: ArrowRight,
  };
}

export function TravelUpdatesList({ updates }: { updates: TravelUpdateDisplay[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (updates.length === 0) {
    return <p className="text-[15px] text-[#3F4A44]">No notifications yet.</p>;
  }

  return (
    <ul className="space-y-2.5">
      {updates.map((update) => {
        const { wrap, Icon } = toneIcon(update.tone);

        return (
          <li key={update.id}>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                startTransition(() => {
                  void (async () => {
                    if (!update.isRead) {
                      await markTravelNotificationRead(update.id);
                    }
                    router.push(update.href);
                    router.refresh();
                  })();
                });
              }}
              className={cn(
                'flex w-full items-start gap-3 rounded-2xl border bg-white px-3.5 py-3.5 text-left shadow-[0_1px_2px_rgba(31,42,36,0.04)] transition hover:border-[#3B1C5A]/25 hover:shadow-sm active:scale-[0.995]',
                update.isRead ? 'border-[#ece8f2]' : 'border-[#3B1C5A]/20 bg-[#fbf8ff]',
              )}
            >
              <span className={cn('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full', wrap)}>
                <Icon className="h-4 w-4" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2">
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      {!update.isRead ? (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#3B1C5A]" aria-label="Unread" />
                      ) : null}
                      <span className="text-[15px] font-semibold leading-snug text-[#1F2A24]">{update.title}</span>
                    </span>
                    {update.context ? (
                      <span className="mt-0.5 block text-xs font-medium text-[#3B1C5A]">{update.context}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-xs text-[#3F4A44]">{update.relativeTime}</span>
                </span>
                <span className="mt-1 block text-sm leading-5 text-[#3F4A44]">{update.body}</span>
              </span>

              <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-[#3B1C5A]/70" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
