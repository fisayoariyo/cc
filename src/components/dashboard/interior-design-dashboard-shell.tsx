'use client';

import { CircleHelp, LayoutDashboard, Paintbrush } from 'lucide-react';
import { DesktopServiceShell } from '@/components/dashboard/DesktopServiceShell';

export function InteriorDesignDashboardShell({
  fullName,
  children,
}: {
  fullName?: string | null;
  children: React.ReactNode;
}) {
  return (
    <DesktopServiceShell
      subtitle="Plan your interior design project and stay in touch with our team."
      fullName={fullName}
      navItems={[
        { href: '/interior-design/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        {
          href: '/interior-design/dashboard#new-request',
          label: 'New design request',
          icon: Paintbrush,
        },
        { href: '/contact', label: 'Help & support', icon: CircleHelp },
      ]}
      primaryActionHref="/interior-design/dashboard#new-request"
      primaryActionLabel="Start a request"
      floatingMobileNav
    >
      {children}
    </DesktopServiceShell>
  );
}
