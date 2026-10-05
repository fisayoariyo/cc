/** Resolve travel client shell header title from the current pathname. */
export function travelDashboardPageTitle(pathname: string): string {
  const path = pathname.replace(/\/travels\//, '/travel/');

  if (path.startsWith('/travel/dashboard/applications')) return 'Applications';
  if (path.startsWith('/travel/dashboard/updates')) return 'Updates';
  if (path.startsWith('/travel/dashboard/profile')) return 'Profile';
  if (path.startsWith('/travel/dashboard/help')) return 'Help & support';
  return 'Dashboard';
}

export function firstNameFromFullName(fullName?: string | null): string {
  const first = fullName?.trim().split(/\s+/).filter(Boolean)[0];
  return first || 'there';
}

/** Display-only client reference (not a route param). */
export function travelClientReference(userId: string): string {
  const year = new Date().getFullYear();
  const tail = userId.replace(/-/g, '').slice(-6).toUpperCase();
  return `CC-TRV-${year}-${tail}`;
}
