import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock3, Paintbrush } from 'lucide-react';
import { getInteriorDesignRequestsForClient } from '@/lib/supabase/data';
import { getViewerContext } from '@/lib/supabase/dashboard-access';
import { interiorDesignStageLabel } from '@/lib/interior-design-stages';
import { InteriorDesignRequestForm } from './request-form';

export const metadata: Metadata = {
  title: 'Interior Design dashboard',
};

export default async function InteriorDesignDashboardPage() {
  const viewer = await getViewerContext();
  if (!viewer) return null;

  const requests = await getInteriorDesignRequestsForClient(viewer.userId);
  const completedCount = requests.filter((request) => request.current_stage === 'completed').length;
  const activeCount = requests.length - completedCount;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="rounded-[1.35rem] bg-gradient-to-br from-[#3B1C5A] via-[#4b2e6f] to-[#2a1242] p-6 text-white shadow-[0_12px_32px_rgba(59,28,90,0.2)] sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
            <Paintbrush className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm font-medium text-white/75">Interior Design workspace</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              Make your space feel like yours{viewer.fullName ? `, ${viewer.fullName.split(' ')[0]}` : ''}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
              Tell us about the property and what you have in mind. Our team will follow up and keep
              your project updates here.
            </p>
          </div>
        </div>
        <div className="mt-6 grid max-w-md grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/15 bg-white/5 p-4">
            <p className="text-xs text-white/70">Active requests</p>
            <p className="mt-1 text-2xl font-semibold">{activeCount}</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/5 p-4">
            <p className="text-xs text-white/70">Completed</p>
            <p className="mt-1 text-2xl font-semibold">{completedCount}</p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">Your design requests</h2>
            <p className="mt-1 text-sm text-muted-foreground">Check the latest stage and continue a conversation.</p>
          </div>
          {requests.length ? (
            <span className="rounded-full bg-[#efe8f7] px-3 py-1 text-xs font-semibold text-[#4b2e6f]">
              {requests.length} total
            </span>
          ) : null}
        </div>

        {requests.length ? (
          <div className="grid gap-3 md:grid-cols-2">
            {requests.map((request) => (
              <Link
                key={request.id}
                href={`/interior-design/dashboard/requests/${request.id}`}
                className="group rounded-2xl border border-border/70 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#4b2e6f]/25 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
                      {request.property_type}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-foreground">{request.property_name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{request.property_address}</p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#4b2e6f] transition group-hover:translate-x-1" />
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#efe8f7] px-3 py-1 text-xs font-semibold text-[#4b2e6f]">
                    {request.current_stage === 'completed' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock3 className="h-3.5 w-3.5" />
                    )}
                    {interiorDesignStageLabel(request.current_stage)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Sent {new Date(request.created_at).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-white px-5 py-8 text-center">
            <h3 className="font-semibold text-foreground">No design requests yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Add your property details below to start a conversation with our team.
            </p>
          </div>
        )}
      </section>

      <section id="new-request" className="scroll-mt-6">
        <InteriorDesignRequestForm />
      </section>
    </div>
  );
}
