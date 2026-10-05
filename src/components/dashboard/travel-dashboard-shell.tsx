'use client';

import { DesktopServiceShell } from '@/components/dashboard/DesktopServiceShell';
import {
  travelMobileNavItems,
  travelSidebarNavItems,
} from '@/lib/dashboard/travel-dashboard-nav';

export function TravelDashboardShell({
  fullName,
  photoUrl,
  unreadUpdatesCount,
  children,
}: {
  fullName?: string | null;
  photoUrl?: string | null;
  unreadUpdatesCount: number;
  children: React.ReactNode;
}) {
  return (
    <DesktopServiceShell
      subtitle="Manage travel applications and track updates."
      fullName={fullName}
      photoUrl={photoUrl}
      navItems={travelSidebarNavItems(unreadUpdatesCount)}
      mobileNavItems={travelMobileNavItems(unreadUpdatesCount)}
      accountFallbackLabel="Travel Client"
      showStatusBadge={false}
      hideSubtitle
      hideMobileHeader
      hideDesktopHeader
      floatingMobileNav
    >
      {children}
    </DesktopServiceShell>
  );
}
