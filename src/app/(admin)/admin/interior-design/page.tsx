import Link from 'next/link';
import { ArrowUpRight, Paintbrush } from 'lucide-react';
import { AdminPageShell } from '@/components/admin/admin-page-shell';
import { AdminStatCard } from '@/components/admin/admin-stat-card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getInteriorDesignRequestsForAdmin } from '@/lib/supabase/data';
import { createClient } from '@/lib/supabase/server';
import { interiorDesignStageLabel } from '@/lib/interior-design-stages';

export default async function AdminInteriorDesignPage() {
  const requests = await getInteriorDesignRequestsForAdmin();
  const clientIds = [...new Set(requests.map((request) => request.client_id))];
  const supabase = await createClient();
  const { data: profiles, error: profilesError } =
    supabase && clientIds.length
      ? await supabase.from('profiles').select('id, full_name, email').in('id', clientIds)
      : { data: [], error: null };
  if (profilesError) console.error('AdminInteriorDesignPage profiles', profilesError.message);

  const profilesById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
  const newCount = requests.filter((request) => request.current_stage === 'request_received').length;
  const activeCount = requests.filter((request) => request.current_stage !== 'completed').length;
  const completedCount = requests.length - activeCount;

  return (
    <AdminPageShell
      icon={Paintbrush}
      title="Interior design requests"
      subtitle="Review property briefs, keep clients updated, and move each request through its design stages."
    >
      <section className="grid gap-3 sm:grid-cols-3">
        <AdminStatCard label="New requests" value={newCount} />
        <AdminStatCard label="Active" value={activeCount} />
        <AdminStatCard label="Completed" value={completedCount} />
      </section>

      <div className="overflow-hidden rounded-2xl border border-[#ece8f2] bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Property</TableHead>
              <TableHead className="hidden md:table-cell">Client</TableHead>
              <TableHead className="hidden lg:table-cell">Received</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Open request</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.length ? (
              requests.map((request) => {
                const profile = profilesById.get(request.client_id);
                return (
                  <TableRow key={request.id}>
                    <TableCell>
                      <Link
                        href={`/admin/interior-design/${request.id}`}
                        className="font-semibold text-foreground hover:text-[#4b2e6f]"
                      >
                        {request.property_name}
                      </Link>
                      <span className="mt-1 block max-w-xs truncate text-xs text-muted-foreground">
                        {request.property_address}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <span className="block text-sm font-medium text-foreground">
                        {profile?.full_name || profile?.email || request.client_id.slice(0, 8)}
                      </span>
                      {profile?.email && profile.full_name ? (
                        <span className="block text-xs text-muted-foreground">{profile.email}</span>
                      ) : null}
                    </TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                      {new Date(request.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant={request.current_stage === 'request_received' ? 'default' : 'secondary'}>
                        {interiorDesignStageLabel(request.current_stage)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/admin/interior-design/${request.id}`}
                        aria-label={`Open ${request.property_name} request`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#4b2e6f] hover:bg-[#f4eff8]"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                  No interior design requests yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </AdminPageShell>
  );
}
