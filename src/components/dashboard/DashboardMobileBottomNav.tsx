'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/components/ui/utils';

export const DASHBOARD_BOTTOM_NAV_HEIGHT = 72;
/** Floating pill sits 12px above the safe-area edge. */
export const DASHBOARD_FLOATING_NAV_GAP = 12;
/** Extra space so the last list row clears the pill cleanly. */
export const DASHBOARD_FLOATING_NAV_CLEARANCE = 24;

export type DashboardBottomNavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: string | number; className?: string }>;
  badge?: number;
  match?: (pathname: string) => boolean;
};

function defaultMatch(pathname: string, href: string) {
  const [path] = href.split('#');
  if (path.endsWith('/dashboard') || path === '/admin' || path === '/agent') {
    return pathname === path;
  }
  return pathname === path || pathname.startsWith(`${path}/`);
}

export function dashboardMainBottomPaddingClassName(floating = false) {
  // Prefer standard Tailwind sizes so clearance always ships even if arbitrary
  // calc utilities are missed by the scanner. Extra room clears floating pill + gap.
  return floating ? 'pb-36' : 'pb-24';
}

/** Inline fallback — wins even if utility classes conflict. */
export function dashboardMainBottomPaddingStyle(floating = false): CSSProperties {
  return {
    paddingBottom: floating
      ? 'calc(128px + env(safe-area-inset-bottom, 0px))'
      : 'calc(88px + env(safe-area-inset-bottom, 0px))',
  };
}

export function DashboardMobileBottomNav({
  items,
  floating = false,
}: {
  items: DashboardBottomNavItem[];
  floating?: boolean;
}) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        'fixed z-50 flex h-[72px] items-stretch justify-around px-1 backdrop-blur-md lg:hidden',
        floating
          ? 'inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] left-1/2 mx-auto w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-[#ece8f2] bg-white/98 shadow-[0_8px_30px_rgba(31,42,36,0.12)]'
          : 'inset-x-0 bottom-0 border-t border-border/70 bg-white/96 pb-[env(safe-area-inset-bottom,0px)]',
      )}
      aria-label="Dashboard navigation"
    >
      {items.map((item) => {
        const active = item.match ? item.match(pathname) : defaultMatch(pathname, item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-medium transition-colors',
              active ? 'text-[#4b2e6f]' : 'text-[#64748B]',
            )}
          >
            <span
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full transition-colors',
                active ? 'bg-[#4b2e6f] text-white shadow-sm' : 'bg-transparent text-[#64748B]',
              )}
            >
              <Icon size={18} className={active ? 'text-white' : 'text-[#64748B]'} />
            </span>
            <span
              className={cn(
                'max-w-full truncate leading-none',
                active ? 'font-semibold text-[#4b2e6f]' : 'font-medium text-[#64748B]',
              )}
            >
              {item.label}
            </span>
            {item.badge && item.badge > 0 ? (
              <span className="absolute right-[calc(50%-22px)] top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-[#4b2e6f] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
