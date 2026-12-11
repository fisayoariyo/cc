import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock3, MapPin, Paintbrush } from 'lucide-react';
import { AdminCaseMessageForm } from '@/components/communications/AdminCaseMessageForm';
import { CaseMessagesFeed } from '@/components/communications/CaseMessagesFeed';
import { Badge } from '@/components/ui/badge';
import { postInteriorDesignAdminMessage } from '@/app/actions/case-messages';
import { getInteriorDesignRequestById, getInteriorDesignStageHistoryByRequestIds } from '@/lib/supabase/data';
import { getCaseMessagesForInteriorDesignRequests } from '@/lib/supabase/case-messages';
import { interiorDesignStageLabel } from '@/lib/interior-design-stages';
import { createClient } from '@/lib/supabase/server';
import { InteriorDesignStageControls } from '../interior-design-stage-controls';

export default async function AdminInteriorDesignRequestPage({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  const request = await getInteriorDesignRequestById(requestId);
  if (!request) notFound();

  const [historyMap, messageMap, supabase] = await Promise.all([
    getInteriorDesignStageHistoryByRequestIds([requestId]),
    getCaseMessagesForInteriorDesignRequests([requestId]),
    createClient(),
  ]);
  const { data: profile, error: profileError } = supabase
    ? await supabase
        .from('profiles')
        .select('full_name, email, phone_number')
        .eq('id', request.client_id)
        .maybeSingle()
    : { data: null, error: null };
  if (profileError) console.error('AdminInteriorDesignRequestPage profile', profileError.message);

  const history = historyMap[requestId] ?? [];
  const messages = messageMap[requestId] ?? [];
  const clientName = profile?.full_name || profile?.email || request.client_id.slice(0, 8);

  return (
    <div className="space-y-5">
      <Link
        href="/admin/interior-design"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#4b2e6f] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to requests
      </Link>

      <section className="rounded-2xl border border-[#ece8f2] bg-white p-5 shadow-sm sm:p-6">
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
        <div className="mt-5 grid gap-2 border-t border-border/70 pt-4 text-sm sm:grid-cols-3">
          <p>
            <span className="text-muted-foreground">Client: </span>
            <span className="font-medium text-foreground">{clientName}</span>
          </p>
          {profile?.phone_number ? (
            <p>
              <span className="text-muted-foreground">Phone: </span>
              <span className="font-medium text-foreground">{profile.phone_number}</span>
            </p>
          ) : null}
          <p>
            <span className="text-muted-foreground">Received: </span>
            <span className="font-medium text-foreground">
              {new Date(request.created_at).toLocaleString()}
            </span>
          </p>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#ece8f2] bg-white p-5 shadow-sm sm:p-6">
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
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-[0.07em] text-muted-foreground">Project scope</dt>
                <dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-foreground">{request.project_scope}</dd>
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

          <section className="rounded-2xl border border-[#ece8f2] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Paintbrush className="h-4 w-4 text-[#4b2e6f]" />
              <h2 className="text-lg font-semibold text-foreground">Client conversation</h2>
            </div>
            <div className="mt-4">
              <CaseMessagesFeed messages={messages} emptyLabel="No messages yet." showVisibility />
            </div>
            <div className="mt-4">
              <AdminCaseMessageForm
                action={postInteriorDesignAdminMessage}
                hiddenFields={[{ name: 'interior_design_request_id', value: requestId }]}
                defaultVisibility="client"
                submitLabel="Send update"
              />
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-[#ece8f2] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-foreground">Move request forward</h2>
            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              Saving a stage adds it to the client timeline. The note will be visible to them.
            </p>
            <div className="mt-4">
              <InteriorDesignStageControls requestId={requestId} currentStage={request.current_stage} />
            </div>
          </section>

          <section className="rounded-2xl border border-[#ece8f2] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-[#4b2e6f]" />
              <h2 className="text-lg font-semibold text-foreground">Stage history</h2>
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
                <p className="text-sm text-muted-foreground">No stage history yet.</p>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
