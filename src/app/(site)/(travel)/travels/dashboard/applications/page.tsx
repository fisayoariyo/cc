import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { TravelApplicationForm } from '@/app/(site)/dashboard/travel-form';
import { StartApplicationSheet } from '@/components/dashboard/start-application-sheet';
import { getTravelApplicationsForClient } from '@/lib/supabase/data';
import {
  getStageLabel,
  getStageOptions,
  getTravelServiceChoice,
  getTravelServiceLabel,
  isTravelApplicationFinished,
  normalizeTravelServiceType,
  type TravelServiceType,
} from '@/lib/travel-stages';
import { getViewerContext } from '@/lib/supabase/dashboard-access';

const SHORT_SERVICE_TITLES: Record<TravelServiceType, string> = {
  education: 'Study',
  immigration: 'Work',
  tourism: 'Leisure',
  relocation: 'Relocation',
  visa: 'Visa',
  flights: 'Flights',
};

export const metadata: Metadata = {
  title: 'Travel applications',
};

export default async function TravelApplicationsPage({
  searchParams,
}: {
  searchParams?: Promise<{ flow?: string; created?: string }>;
}) {
  const viewer = await getViewerContext();
  if (!viewer) return null;
  const params = (await searchParams) ?? {};
  const applications = await getTravelApplicationsForClient(viewer.userId);
  const visibleApplications = applications.filter((application) => application.deletion_request_status !== 'pending');
  const pendingDeletionRequests = applications.filter((application) => application.deletion_request_status === 'pending');
  const requestedFlow = params.flow ? getTravelServiceChoice(params.flow).value : null;
  const hasOpenApplicationForRequestedFlow = requestedFlow
    ? applications.some(
        (application) =>
          application.service_type === requestedFlow &&
          !isTravelApplicationFinished(application.service_type, application.current_stage),
      )
    : false;
  const isStartMode = Boolean(params.flow) && !params.created && !hasOpenApplicationForRequestedFlow;
  const shouldShowStarter = Boolean(params.flow || params.created) && !hasOpenApplicationForRequestedFlow;

  const openApplicationMessage =
    hasOpenApplicationForRequestedFlow && requestedFlow
      ? applications.some(
          (application) =>
            application.service_type === requestedFlow && application.deletion_request_status === 'pending',
        )
        ? `Your ${getTravelServiceLabel(requestedFlow)} deletion request is pending admin approval. You can start a different travel type while you wait.`
        : `You already have an active ${getTravelServiceLabel(requestedFlow)} application. Open it below, or start a different travel type.`
      : null;

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-24">
      {shouldShowStarter ? (
        <div className="space-y-3">
          <Link
            href="/travel/dashboard/applications"
            className="inline-flex text-sm font-medium text-[#3B1C5A] hover:underline"
          >
            ← Back to applications
          </Link>
          <TravelApplicationForm initialServiceType={params.flow} createdApplicationId={params.created} />
        </div>
      ) : null}

      {openApplicationMessage ? (
        <div className="rounded-2xl border border-[#d7c8eb] bg-[#f7f3fb] px-4 py-3 text-[15px] text-[#4b2e6f]">
          {openApplicationMessage}
        </div>
      ) : null}

      {pendingDeletionRequests.length ? (
        <div className="rounded-2xl border border-[#d7c8eb] bg-[#f7f3fb] px-4 py-3 text-[15px] text-[#4b2e6f]">
          {pendingDeletionRequests.length === 1
            ? 'One application deletion request is pending admin approval.'
            : `${pendingDeletionRequests.length} application deletion requests are pending admin approval.`}
        </div>
      ) : null}

      {!isStartMode ? (
        <section className="space-y-3">
          <h1 className="text-lg font-bold tracking-[-0.02em] text-[#1F2A24] sm:text-xl">
            My travel applications
          </h1>

          {visibleApplications.length === 0 ? (
            <StartApplicationSheet triggerLabel="Apply for a program" emptyState />
          ) : (
            <ul className="space-y-2.5">
              {visibleApplications.map((application) => {
                const shortTitle =
                  SHORT_SERVICE_TITLES[normalizeTravelServiceType(application.service_type)];
                const stages = getStageOptions(application.service_type);
                const stageIndex = Math.max(
                  0,
                  stages.findIndex((stage) => stage.value === application.current_stage),
                );
                const finished = isTravelApplicationFinished(
                  application.service_type,
                  application.current_stage,
                );
                const stageLabel = getStageLabel(application.service_type, application.current_stage);

                return (
                  <li key={application.id}>
                    <Link
                      href={`/travel/dashboard/applications/${application.id}`}
                      className="flex items-center gap-3 rounded-2xl border border-[#ece8f2] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(31,42,36,0.04)] transition hover:border-[#3B1C5A]/25 hover:shadow-sm active:scale-[0.99]"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="min-w-0 text-[15px] font-semibold leading-snug text-[#1F2A24]">
                            {shortTitle}
                            {application.destination ? ` · ${application.destination}` : ''}
                          </span>
                          <span
                            className={
                              finished
                                ? 'shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700'
                                : 'shrink-0 rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700'
                            }
                          >
                            {finished ? 'Completed' : 'In progress'}
                          </span>
                        </span>
                        <span className="mt-1.5 block text-sm text-[#3F4A44]">
                          Step {stageIndex + 1} of {stages.length || 1} · {stageLabel}
                        </span>
                      </span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-[#3B1C5A]/55" aria-hidden />
                    </Link>
                  </li>
                );
              })}

              <li>
                <StartApplicationSheet />
              </li>
            </ul>
          )}
        </section>
      ) : null}
    </div>
  );
}
