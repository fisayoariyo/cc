'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard } from 'lucide-react';
import logoLockupColor from '@/assets/CC Logo Lockup (color).svg';
import { RouteTransitionFeedback } from '@/components/route-transition-feedback';
import { DashboardMobileBottomNav } from '@/components/dashboard/DashboardMobileBottomNav';
import { DashboardShellHeader } from '@/components/dashboard/dashboard-shell-header';
import { DashboardSidebarLink } from '@/components/dashboard/dashboard-sidebar-link';
import { isNavItemActive, type DashboardNavItem } from '@/components/dashboard/dashboard-nav';
import {
  dashboardMainBottomPaddingClassName,
  dashboardMainBottomPaddingStyle,
} from '@/components/dashboard/DashboardMobileBottomNav';
import { ProfileAvatar } from '@/components/dashboard/profile-avatar';
import { SidebarAccountMenu } from '@/components/dashboard/SidebarAccountMenu';
import { cn } from '@/components/ui/utils';

export function DesktopServiceShell({
  subtitle,
  fullName,
  photoUrl,
  navItems,
  mobileNavItems,
  primaryActionHref,
  primaryActionLabel,
  mobilePrimaryActionLabel,
  primaryActionIcon,
  accountFallbackLabel = 'Client',
  welcomeTitle,
  mobileWelcomeTitle,
  mobileSubtitle,
  accountSlot,
  hideMobileHeader = false,
  hideDesktopHeader = false,
  floatingMobileNav = false,
  showStatusBadge = true,
  showAvatar = false,
  notificationsHref,
  unreadNotificationsCount = 0,
  resolveTitle,
  hideSubtitle = false,
  children,
}: {
  subtitle: string;
  fullName?: string | null;
  photoUrl?: string | null;
  navItems: DashboardNavItem[];
  mobileNavItems?: DashboardNavItem[];
  primaryActionHref?: string;
  primaryActionLabel?: string;
  mobilePrimaryActionLabel?: string;
  primaryActionIcon?: React.ComponentType<{ size?: string | number; className?: string }>;
  accountFallbackLabel?: string;
  welcomeTitle?: string;
  mobileWelcomeTitle?: string;
  mobileSubtitle?: string;
  accountSlot?: React.ReactNode;
  hideMobileHeader?: boolean;
  hideDesktopHeader?: boolean;
  floatingMobileNav?: boolean;
  showStatusBadge?: boolean;
  showAvatar?: boolean;
  notificationsHref?: string;
  unreadNotificationsCount?: number;
  /** When set, header title follows the current route (travel shell). */
  resolveTitle?: (pathname: string) => string;
  hideSubtitle?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const resolvedWelcomeTitle =
    resolveTitle?.(pathname) ?? welcomeTitle ?? `Welcome, ${fullName || accountFallbackLabel}`;
  const resolvedMobileTitle = resolveTitle?.(pathname) ?? mobileWelcomeTitle ?? resolvedWelcomeTitle;
  const resolvedMobileSubtitle = hideSubtitle ? undefined : (mobileSubtitle ?? subtitle);
  const resolvedDesktopSubtitle = hideSubtitle ? undefined : subtitle;
  const bottomNavItems = (mobileNavItems ?? navItems).map((item) => ({
    href: item.href,
    label: item.label,
    icon: item.icon ?? LayoutDashboard,
    badge: item.badge,
    match: item.match ?? ((currentPath: string) => isNavItemActive(currentPath, item)),
  }));

  const avatar = showAvatar ? (
    <Link
      href="/travel/dashboard/profile"
      className="shrink-0 rounded-full ring-offset-2 transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E88A5F]"
      aria-label="Open profile"
    >
      <ProfileAvatar
        photoUrl={photoUrl}
        name={fullName || accountFallbackLabel}
        className="h-9 w-9 text-xs lg:h-10 lg:w-10 lg:text-sm"
        fallbackClassName="bg-[#FFF4EC] text-[#E88A5F]"
      />
    </Link>
  ) : null;

  return (
    <RouteTransitionFeedback themeScope="app">
      <div className="flex min-h-screen flex-col lg:hidden">
        {hideMobileHeader ? null : (
          <header className="shrink-0 border-b border-[#F0EDE6] bg-white px-4 py-4">
            <DashboardShellHeader
              title={resolvedMobileTitle}
              subtitle={resolvedMobileSubtitle}
              primaryActionHref={primaryActionHref}
              primaryActionLabel={mobilePrimaryActionLabel ?? primaryActionLabel}
              primaryActionIcon={primaryActionIcon}
              compact
              showStatusBadge={showStatusBadge}
              leading={avatar}
              notificationsHref={notificationsHref}
              unreadNotificationsCount={unreadNotificationsCount}
            />
          </header>
        )}

        <main
          className={cn(
            'flex-1 overflow-y-auto bg-[#FEFAF4]',
            // Use px/pt (not p-*) so bottom padding below is never overridden by `p-4`.
            hideMobileHeader && !floatingMobileNav ? 'p-0' : 'px-4 pt-4',
            dashboardMainBottomPaddingClassName(floatingMobileNav),
          )}
          style={dashboardMainBottomPaddingStyle(floatingMobileNav)}
        >
          {children}
        </main>
      </div>

      <DashboardMobileBottomNav items={bottomNavItems} floating={floatingMobileNav} />

      <div className="hidden h-screen overflow-hidden bg-white lg:block">
        <div className="grid h-screen lg:grid-cols-[295px_minmax(0,1fr)]">
          <aside className="overflow-y-auto border-r border-[#F0EDE6] bg-white px-4 py-5">
            <div className="mb-8 px-2">
              <Image src={logoLockupColor} alt="Charis Consult" className="h-11 w-auto object-contain" priority />
            </div>

            <nav className="space-y-2">
              {navItems.map((item) => (
                <DashboardSidebarLink
                  key={item.href}
                  item={item}
                  active={isNavItemActive(pathname, item)}
                />
              ))}
            </nav>

            {accountSlot ?? (
              <SidebarAccountMenu fullName={fullName} fallbackLabel={accountFallbackLabel} />
            )}
          </aside>

          <section className="flex h-full min-h-0 min-w-0 flex-col">
            {hideDesktopHeader ? null : (
              <header className="shrink-0 border-b border-[#F0EDE6] bg-white px-6 py-5">
                <DashboardShellHeader
                  title={resolvedWelcomeTitle}
                  subtitle={resolvedDesktopSubtitle}
                  primaryActionHref={primaryActionHref}
                  primaryActionLabel={primaryActionLabel}
                  primaryActionIcon={primaryActionIcon}
                  showStatusBadge={showStatusBadge}
                  leading={avatar}
                  notificationsHref={notificationsHref}
                  unreadNotificationsCount={unreadNotificationsCount}
                />
              </header>
            )}

            <main className="w-full min-w-0 flex-1 overflow-y-auto bg-[#FEFAF4] p-4 sm:p-6 lg:p-8">{children}</main>
          </section>
        </div>
      </div>
    </RouteTransitionFeedback>
  );
}
