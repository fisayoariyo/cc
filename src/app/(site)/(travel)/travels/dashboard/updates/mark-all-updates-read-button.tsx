'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { markTravelNotificationsRead } from './actions';

export function MarkAllUpdatesReadButton({ hasUnread }: { hasUnread: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (!hasUnread) return null;

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        startTransition(() => {
          void (async () => {
            await markTravelNotificationsRead();
            router.refresh();
          })();
        });
      }}
      className="text-sm font-medium text-[#3B1C5A] transition hover:underline disabled:opacity-60"
    >
      {pending ? 'Marking…' : 'Mark all as read'}
    </button>
  );
}
