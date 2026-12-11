import { InteriorDesignDashboardShell } from '@/components/dashboard/interior-design-dashboard-shell';
import { requireClientDashboardAccess } from '@/lib/supabase/dashboard-access';

export default async function InteriorDesignDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const viewer = await requireClientDashboardAccess({
    service: 'interior_design',
    loginNext: '/interior-design/dashboard',
  });

  return (
    <InteriorDesignDashboardShell fullName={viewer.fullName ?? viewer.email}>
      {children}
    </InteriorDesignDashboardShell>
  );
}
