import type { ComponentType, ReactNode } from 'react';
import Link from 'next/link';
import { Bell, ChevronDown, Plus } from 'lucide-react';
import {
  dashboardHeaderCtaClass,
  dashboardHeaderCtaCompactClass,
} from '@/lib/dashboard-theme';
import { Badge } from '@/components/ui/badge';
import { DashboardPageTitle } from '@/components/dashboard/DashboardPageTitle';
import { cn } from '@/components/ui/utils';

export function DashboardShellHeader({
  title,
  subtitle,
  primaryActionHref,
  primaryActionLabel,
  primaryActionIcon: PrimaryActionIcon = Plus,
  compact = false,
  accentButtonClassName,
  showStatusBadge = true,
  leading,
  notificationsHref,
  unreadNotificationsCount = 0,
}: {
  title: string;
  subtitle?: string;
  primaryActionHref?: string;
  primaryActionLabel?: string;
  primaryActionIcon?: ComponentType<{ size?: string | number; strokeWidth?: string | number; className?: string }>;
  compact?: boolean;
  accentButtonClassName?: string;
  /** Decorative Online pill — off for travel client shell. */
  showStatusBadge?: boolean;
  leading?: ReactNode;
  notificationsHref?: string;
  unreadNotificationsCount?: number;
}) {
  const ctaClass = cn(
    compact ? dashboardHeaderCtaCompactClass : dashboardHeaderCtaClass,
    accentButtonClassName,
  );
  const showPrimaryAction = Boolean(primaryActionHref && primaryActionLabel);
  const showNotifications = Boolean(notificationsHref);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {leading}
        <div className="min-w-0">
          <DashboardPageTitle className="truncate">{title}</DashboardPageTitle>
          {subtitle ? (
            <p className={compact ? 'mt-1 text-sm text-muted-foreground' : 'mt-1 text-[15px] text-muted-foreground'}>
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {showNotifications ? (
          <Link
            href={notificationsHref!}
            className={cn(
              'relative inline-flex items-center justify-center rounded-xl border border-[#F0EDE6] bg-white text-[#1F2A24] transition hover:bg-[#FEFAF4]',
              compact ? 'h-9 w-9' : 'h-10 w-10',
            )}
            aria-label={
              unreadNotificationsCount > 0
                ? `Updates, ${unreadNotificationsCount} unread`
                : 'Updates'
            }
          >
            <Bell size={compact ? 16 : 18} strokeWidth={2.2} />
            {unreadNotificationsCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E88A5F] px-1 text-[10px] font-bold text-white">
                {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
              </span>
            ) : null}
          </Link>
        ) : null}
        {showStatusBadge ? (
          <Badge
            className={
              compact
                ? 'rounded-lg bg-[#efe8f7] text-[#4b2e6f] hover:bg-[#efe8f7]'
                : 'inline-flex items-center gap-1 rounded-lg bg-[#efe8f7] px-[10px] py-1.5 text-[12px] font-bold text-[#4b2e6f] hover:bg-[#efe8f7]'
            }
          >
            Online
            {!compact ? <ChevronDown size={10} strokeWidth={2.4} /> : null}
          </Badge>
        ) : null}
        {showPrimaryAction ? (
          <Link href={primaryActionHref!} className={ctaClass}>
            <PrimaryActionIcon size={compact ? 14 : 16} strokeWidth={2.4} />
            {primaryActionLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
