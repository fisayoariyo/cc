import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { TravelApplicationDetailView } from '@/components/dashboard/travel-application-detail-view';
import { travelClientReference } from '@/lib/dashboard/travel-page-title';
import { getViewerContext } from '@/lib/supabase/dashboard-access';
import {
  getDocumentsForClient,
  getStageHistoryForApplications,
  getTravelApplicationById,
} from '@/lib/supabase/data';
import { getCaseMessagesForTravelApplications } from '@/lib/supabase/case-messages';
import {
  getStageLabel,
  getStageOptions,
  getTravelServiceChoice,
  getTravelServiceLabel,
  isTravelApplicationFinished,
  normalizeTravelServiceType,
  type TravelServiceType,
} from '@/lib/travel-stages';

const SHORT_SERVICE_TITLES: Record<TravelServiceType, string> = {
  education: 'Study',
  immigration: 'Work',
  tourism: 'Leisure',
  relocation: 'Relocation',
  visa: 'Visa',
  flights: 'Flights',
};

type DocRow = { application_id: string; status: string | null };

function applicationNeedsAction(
  application: { current_stage: string | null; deletion_request_status: string | null },
  docs: DocRow[],
  applicationId: string,
): boolean {
  if (application.deletion_request_status === 'pending') return true;
  const appDocs = docs.filter((doc) => doc.application_id === applicationId);
  if (appDocs.some((doc) => (doc.status ?? '').toLowerCase() === 'resubmit_required')) return true;
  const stage = (application.current_stage ?? '').toLowerCase();
  if (stage === 'application_started' && appDocs.length === 0) return true;
  if (
    appDocs.some((doc) => {
      const status = (doc.status ?? '').toLowerCase();
      return !status || status === 'not_submitted';
    })
  ) {
    return true;
  }
  return false;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ applicationId: string }>;
}): Promise<Metadata> {
  const { applicationId } = await params;
  const application = await getTravelApplicationById(applicationId);
  if (!application) return { title: 'Application' };
  const short = SHORT_SERVICE_TITLES[normalizeTravelServiceType(application.service_type)];
  return {
    title: application.destination ? `${short} · ${application.destination}` : short,
  };
}

export default async function TravelApplicationDetailPage({
  params,
}: {
  params: Promise<{ applicationId: string }>;
}) {
  const viewer = await getViewerContext();
  if (!viewer) redirect('/login?next=/travel/dashboard/applications');

  const { applicationId } = await params;
  const application = await getTravelApplicationById(applicationId);
  if (!application || application.client_id !== viewer.userId) {
    notFound();
  }

  const [allDocs, historyMap, messageMap] = await Promise.all([
    getDocumentsForClient(viewer.userId),
    getStageHistoryForApplications([application.id]),
    getCaseMessagesForTravelApplications([application.id]),
  ]);

  const documents = allDocs.filter((doc) => doc.application_id === application.id);
  const history = historyMap[application.id] ?? [];
  const messages = messageMap[application.id] ?? [];
  const stages = getStageOptions(application.service_type);
  const currentStageIndex = Math.max(
    0,
    stages.findIndex((stage) => stage.value === application.current_stage),
  );
  const serviceType = normalizeTravelServiceType(application.service_type);
  const serviceChoice = getTravelServiceChoice(application.service_type);
  const latestNote =
    history.find((entry) => entry.note_to_client?.trim())?.note_to_client ??
    history[0]?.note_to_client ??
    null;

  return (
    <TravelApplicationDetailView
      applicationId={application.id}
      title={SHORT_SERVICE_TITLES[serviceType]}
      destination={application.destination}
      serviceType={application.service_type}
      serviceLabel={getTravelServiceLabel(application.service_type)}
      currentStage={application.current_stage}
      clientReference={travelClientReference(viewer.userId)}
      currentStageLabel={getStageLabel(application.service_type, application.current_stage)}
      currentStageIndex={currentStageIndex}
      totalStages={stages.length}
      needsAction={applicationNeedsAction(application, documents, application.id)}
      isFinished={isTravelApplicationFinished(application.service_type, application.current_stage)}
      adminNote={latestNote}
      stages={stages}
      documents={documents}
      history={history}
      messages={messages}
      suggestedDocuments={serviceChoice.documents}
    />
  );
}
