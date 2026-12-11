import { redirect } from 'next/navigation';
import { Settings } from 'lucide-react';
import { AdminPageShell } from '@/components/admin/admin-page-shell';
import { getViewerContext } from '@/lib/supabase/dashboard-access';
import { AdminSettingsForm } from './settings-form';

export default async function AdminSettingsPage() {
  const viewer = await getViewerContext();
  if (!viewer || viewer.role !== 'admin') {
    redirect('/admin/login');
  }

  return (
    <AdminPageShell
      title="Settings"
      subtitle="Manage your admin profile and sign-in security."
      icon={Settings}
      iconClassName="bg-[#4b2e6f]/10 text-[#4b2e6f]"
    >
      <AdminSettingsForm
        fullName={viewer.fullName ?? ''}
        phoneNumber={viewer.phone ?? ''}
        email={viewer.email ?? ''}
      />
    </AdminPageShell>
  );
}
