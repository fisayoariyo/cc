'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/components/ui/utils';

export const DASHBOARD_BOTTOM_NAV_HEIGHT = 72;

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
  // Full literal class strings so Tailwind's scanner generates them (dynamic
  // template-literal class names are not detected and silently produce no padding,
  // which lets page content slide under the fixed mobile bottom nav).
  return floating
    ? 'pb-[calc(96px+env(safe-area-inset-bottom,0px))]'
    : 'pb-[calc(72px+env(safe-area-inset-bottom,0px))]';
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
        'fixed z-50 lg:hidden',
        floating
          ? 'inset-x-0 bottom-0 flex justify-center px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-2 pointer-events-none'
          : 'inset-x-0 bottom-0 border-t border-border/70 bg-white/96 backdrop-blur-md',
      )}
      aria-label="Dashboard navigation"
    >
      <div
        className={cn(
          'flex items-stretch justify-around',
          floating
            ? 'pointer-events-auto h-[64px] w-full max-w-md rounded-full border border-white/70 bg-white/92 px-2 shadow-[0_10px_40px_rgba(31,42,36,0.16),0_2px_8px_rgba(59,28,90,0.08)] backdrop-blur-xl'
            : 'h-[72px] w-full px-1',
          !floating && 'pb-[env(safe-area-inset-bottom,0px)]',
        )}
      >
        {items.map((item) => {
          const active = item.match ? item.match(pathname) : defaultMatch(pathname, item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium transition-colors',
                active ? 'text-[#3B1C5A]' : 'text-[#6b7280]',
              )}
            >
              <span
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200',
                  active
                    ? 'bg-[#3B1C5A] text-white shadow-[0_4px_12px_rgba(59,28,90,0.35)] scale-105'
                    : 'bg-transparent text-[#6b7280]',
                )}
              >
                <Icon size={18} className={active ? 'text-white' : undefined} />
              </span>
              <span
                className={cn(
                  'max-w-full truncate leading-none',
                  active ? 'font-semibold text-[#3B1C5A]' : 'font-medium',
                )}
              >
                {item.label}
              </span>
              {item.badge && item.badge > 0 ? (
                <span
                  className={cn(
                    'absolute right-[calc(50%-20px)] top-0.5 inline-flex min-w-4 items-center justify-center rounded-full px-1 py-0.5 text-[9px] font-bold leading-none text-white',
                    active ? 'bg-[#D97706]' : 'bg-[#3B1C5A]',
                  )}
                >
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
