import type { Metadata } from 'next';
import { getNotificationsForUser, getTravelApplicationsForClient } from '@/lib/supabase/data';
import { getViewerContext } from '@/lib/supabase/dashboard-access';
import { formatTravelUpdateDisplay } from '@/lib/dashboard/travel-notification-display';
import { MarkAllUpdatesReadButton } from './mark-all-updates-read-button';
import { TravelUpdatesList } from './travel-updates-list';

export const metadata: Metadata = {
  title: 'Travel updates',
};

export default async function TravelUpdatesPage() {
  const viewer = await getViewerContext();
  if (!viewer) return null;

  const [notices, applications] = await Promise.all([
    getNotificationsForUser(viewer.userId, 40),
    getTravelApplicationsForClient(viewer.userId),
  ]);

  const appsById = new Map(applications.map((application) => [application.id, application]));
  const updates = notices.map((notice) => formatTravelUpdateDisplay(notice, appsById));
  const hasUnread = updates.some((update) => !update.isRead);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <section className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#1F2A24] sm:text-2xl">Recent updates</h1>
          <p className="text-sm text-[#3F4A44]">Stage changes and document reviews for your travel cases.</p>
        </div>
        <MarkAllUpdatesReadButton hasUnread={hasUnread} />
      </section>

      <TravelUpdatesList updates={updates} />
    </div>
  );
}
