import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock3, MapPin, Paintbrush } from 'lucide-react';
import { ClientCaseMessageForm } from '@/components/communications/ClientCaseMessageForm';
import { CaseMessagesFeed } from '@/components/communications/CaseMessagesFeed';
import { Badge } from '@/components/ui/badge';
import { postInteriorDesignClientMessage } from '@/app/actions/case-messages';
import { getInteriorDesignRequestById, getInteriorDesignStageHistoryByRequestIds } from '@/lib/supabase/data';
import { getCaseMessagesForInteriorDesignRequests } from '@/lib/supabase/case-messages';
import { interiorDesignStageLabel } from '@/lib/interior-design-stages';

export const metadata: Metadata = {
  title: 'Interior design request',
};

export default async function InteriorDesignRequestDetailPage({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  const request = await getInteriorDesignRequestById(requestId);
  if (!request) notFound();

  const [historyMap, messageMap] = await Promise.all([
    getInteriorDesignStageHistoryByRequestIds([requestId]),
    getCaseMessagesForInteriorDesignRequests([requestId]),
  ]);
  const history = historyMap[requestId] ?? [];
  const messages = messageMap[requestId] ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        href="/interior-design/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#4b2e6f] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to design requests
      </Link>

      <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#4b2e6f]">
              <Paintbrush className="h-3.5 w-3.5" />
              Interior design request
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-foreground">
              {request.property_name}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {request.property_address}
            </p>
          </div>
          <Badge className="bg-[#efe8f7] text-[#4b2e6f] hover:bg-[#efe8f7]">
            {interiorDesignStageLabel(request.current_stage)}
          </Badge>
        </div>
        <p className="mt-4 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
          {request.project_scope}
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-foreground">Property brief</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.07em] text-muted-foreground">Type</dt>
                <dd className="mt-1 text-sm text-foreground">{request.property_type}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-[0.07em] text-muted-foreground">Rooms / spaces</dt>
                <dd className="mt-1 whitespace-pre-wrap text-sm text-foreground">{request.rooms}</dd>
              </div>
              {request.style_preferences ? (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-[0.07em] text-muted-foreground">Style / inspiration</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm text-foreground">{request.style_preferences}</dd>
                </div>
              ) : null}
              {request.budget_range ? (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-[0.07em] text-muted-foreground">Budget range</dt>
                  <dd className="mt-1 text-sm text-foreground">{request.budget_range}</dd>
                </div>
              ) : null}
              {request.timeline ? (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-[0.07em] text-muted-foreground">Target timeline</dt>
                  <dd className="mt-1 text-sm text-foreground">{request.timeline}</dd>
                </div>
              ) : null}
              {request.additional_notes ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium uppercase tracking-[0.07em] text-muted-foreground">Additional notes</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm text-foreground">{request.additional_notes}</dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Paintbrush className="h-4 w-4 text-[#4b2e6f]" />
              <h2 className="text-lg font-semibold text-foreground">Messages with the team</h2>
            </div>
            <div className="mt-4">
              <CaseMessagesFeed messages={messages} emptyLabel="No messages yet. Our team will follow up here." />
            </div>
            <div className="mt-4">
              <ClientCaseMessageForm action={postInteriorDesignClientMessage} requestId={requestId} />
            </div>
          </section>
        </div>

        <aside className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-[#4b2e6f]" />
            <h2 className="text-lg font-semibold text-foreground">Project updates</h2>
          </div>
          <div className="mt-4 space-y-4">
            {history.length ? (
              history.map((entry) => (
                <div key={entry.id} className="border-l-2 border-[#d8c8e7] pl-3">
                  <p className="text-sm font-medium text-foreground">{entry.stage_label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(entry.changed_at).toLocaleString()}
                  </p>
                  {entry.note_to_client ? (
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-5 text-muted-foreground">
                      {entry.note_to_client}
                    </p>
                  ) : null}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Your request is waiting for its first update.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
