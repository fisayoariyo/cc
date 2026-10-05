import type { Metadata } from 'next';
import Link from 'next/link';
import {
  BookOpen,
  BriefcaseBusiness,
  Luggage,
  ArrowRight,
  Home,
  HeartPulse,
  MessageCircle,
  FileText,
  Bell,
  Check,
} from 'lucide-react';
import {
  getStageLabel,
  getStageOptions,
  isTravelApplicationFinished,
  normalizeTravelServiceType,
  type TravelServiceType,
} from '@/lib/travel-stages';
import { firstNameFromFullName, travelClientReference } from '@/lib/dashboard/travel-page-title';
import { ClientReferenceCopy } from '@/components/dashboard/client-reference-copy';
import { getViewerContext } from '@/lib/supabase/dashboard-access';
import { createClient } from '@/lib/supabase/server';
import type { TravelApplicationRow } from '@/lib/types/database';

const CHARIS_PLUM = '#3B1C5A';
const CHARIS_AMBER = '#D97706';

const SHORT_SERVICE_TITLES: Record<TravelServiceType, string> = {
  education: 'Study',
  immigration: 'Work',
  tourism: 'Leisure',
  relocation: 'Relocation',
  visa: 'Visa',
  flights: 'Flights',
};

const START_OPTIONS: {
  flowParam: string;
  serviceType: TravelServiceType;
  title: string;
  subtitle: string;
  icon: typeof BookOpen;
}[] = [
  {
    flowParam: 'education',
    serviceType: 'education',
    title: 'Study',
    subtitle: 'Admission & study visa',
    icon: BookOpen,
  },
  {
    flowParam: 'immigration',
    serviceType: 'immigration',
    title: 'Work',
    subtitle: 'Jobs & work abroad',
    icon: BriefcaseBusiness,
  },
  {
    flowParam: 'tourism',
    serviceType: 'tourism',
    title: 'Leisure',
    subtitle: 'Trips & visitor visas',
    icon: Luggage,
  },
  {
    flowParam: 'relocation',
    serviceType: 'relocation',
    title: 'Relocation',
    subtitle: 'Permanent moves',
    icon: Home,
  },
  {
    flowParam: 'health',
    serviceType: 'visa',
    title: 'Health',
    subtitle: 'Medical travel support',
    icon: HeartPulse,
  },
];

export const metadata: Metadata = {
  title: 'Travel dashboard',
};

type DocRow = { application_id: string; status: string | null };

function applicationNeedsAction(application: TravelApplicationRow, docs: DocRow[]): boolean {
  if (application.deletion_request_status === 'pending') return true;

  const appDocs = docs.filter((doc) => doc.application_id === application.id);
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

function pickSpotlightApplication(
  activeApplications: TravelApplicationRow[],
  docs: DocRow[],
): TravelApplicationRow | null {
  if (activeApplications.length === 0) return null;

  const ranked = [...activeApplications].sort((a, b) => {
    const aAction = applicationNeedsAction(a, docs) ? 1 : 0;
    const bAction = applicationNeedsAction(b, docs) ? 1 : 0;
    if (aAction !== bAction) return bAction - aAction;

    const aTime = new Date(a.updated_at || a.created_at).getTime();
    const bTime = new Date(b.updated_at || b.created_at).getTime();
    return bTime - aTime;
  });

  return ranked[0] ?? null;
}

function stageProgress(serviceType: string | null, currentStage: string | null) {
  const stages = getStageOptions(serviceType);
  if (stages.length === 0) return { step: 1, total: 1 };
  const index = Math.max(
    0,
    stages.findIndex((stage) => stage.value === currentStage),
  );
  return { step: index + 1, total: stages.length };
}

export default async function TravelClientDashboardPage() {
  const viewer = await getViewerContext();
  if (!viewer) return null;

  const supabase = await createClient();
  if (!supabase) return null;

  const [docsRes, applicationsRes] = await Promise.all([
    supabase
      .from('application_documents')
      .select('id, application_id, status')
      .eq('client_id', viewer.userId),
    supabase
      .from('travel_applications')
      .select('id, service_type, destination, current_stage, deletion_request_status, created_at, updated_at')
      .eq('client_id', viewer.userId)
      .order('updated_at', { ascending: false }),
  ]);

  const docs = (docsRes.data ?? []) as DocRow[];
  const applications = (applicationsRes.data ?? []) as TravelApplicationRow[];
  const activeApplications = applications.filter(
    (application) =>
      application.deletion_request_status !== 'pending' &&
      !isTravelApplicationFinished(application.service_type, application.current_stage),
  );
  const pendingActionCount = activeApplications.filter((application) =>
    applicationNeedsAction(application, docs),
  ).length;
  const spotlight = pickSpotlightApplication(activeApplications, docs);
  const activeServiceTypes = new Set(
    activeApplications.map((application) => application.service_type).filter(Boolean),
  );

  const firstName = firstNameFromFullName(viewer.fullName);
  const clientRef = travelClientReference(viewer.userId);
  const spotlightNeedsAction = spotlight ? applicationNeedsAction(spotlight, docs) : false;
  const spotlightProgress = spotlight
    ? stageProgress(spotlight.service_type, spotlight.current_stage)
    : null;
  const spotlightTitle = spotlight
    ? SHORT_SERVICE_TITLES[normalizeTravelServiceType(spotlight.service_type)]
    : null;
  const isVerified = viewer.status === 'verified';

  const heroMetrics = [
    { label: 'Active apps', value: String(activeApplications.length) },
    { label: 'Uploaded docs', value: String(docs.length) },
    { label: 'Pending action', value: String(pendingActionCount) },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-7">
      {/* Welcome — farm-style header */}
      <section className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-sans text-[1.45rem] font-bold tracking-[-0.03em] text-[#1F2A24] sm:text-[1.75rem]">
            Welcome {firstName}
          </h2>
          <span
            className={
              isVerified
                ? 'inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white'
                : 'inline-flex items-center gap-1 rounded-full bg-emerald-700/90 px-2.5 py-1 text-[11px] font-semibold text-white'
            }
          >
            <Check className="h-3 w-3" strokeWidth={3} />
            {isVerified ? 'Verified' : 'Client'}
          </span>
        </div>
        <ClientReferenceCopy reference={clientRef} />
      </section>

      {/* Hero banner — plum + amber */}
      <section className="grid gap-4 lg:grid-cols-5">
        <div
          className="overflow-hidden rounded-[1.35rem] p-5 text-white shadow-[0_12px_32px_rgba(59,28,90,0.22)] sm:p-6 lg:col-span-3"
          style={{ background: `linear-gradient(145deg, ${CHARIS_PLUM} 0%, #4b2e6f 55%, #2a1242 100%)` }}
        >
          <p className="text-sm font-medium text-white/80">
            {spotlight ? 'My active application' : 'Your travel workspace'}
          </p>

          {spotlight && spotlightProgress && spotlightTitle ? (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
                  {spotlightTitle}
                  {spotlight.destination ? ` · ${spotlight.destination}` : ''}
                </h3>
                <span
                  className={
                    spotlightNeedsAction
                      ? 'inline-flex rounded-full bg-[#F59E0B] px-2.5 py-0.5 text-[11px] font-bold text-[#1F2A24]'
                      : 'inline-flex rounded-full bg-emerald-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-emerald-300/40'
                  }
                >
                  {spotlightNeedsAction ? 'Action needed' : 'In progress'}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 border-y border-white/15 py-4">
                {heroMetrics.map((metric, index) => (
                  <div
                    key={metric.label}
                    className={
                      index === 0
                        ? 'pr-2'
                        : index === heroMetrics.length - 1
                          ? 'pl-2'
                          : 'border-x border-white/15 px-2'
                    }
                  >
                    <p className="text-[11px] text-white/70 sm:text-xs">{metric.label}</p>
                    <p className="mt-1 text-base font-semibold sm:text-lg">{metric.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-xs text-white/65">Current stage</p>
                <p className="text-sm font-medium text-white">
                  {getStageLabel(spotlight.service_type, spotlight.current_stage)}
                  <span className="text-white/70">
                    {' '}
                    · Step {spotlightProgress.step} of {spotlightProgress.total}
                  </span>
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href={`/travel/dashboard/applications/${spotlight.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/70 bg-transparent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
                >
                  {spotlightNeedsAction ? 'Resume application' : 'See more info'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {activeApplications.length > 1 ? (
                  <Link
                    href="/travel/dashboard/applications"
                    className="text-sm font-medium text-white/80 underline-offset-2 hover:text-white hover:underline"
                  >
                    View all ({activeApplications.length})
                  </Link>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
                Ready to start your journey?
              </h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-white/75">
                Pick a travel path below to open an application, upload documents, and track every stage with our team.
              </p>
              <div className="mt-5 grid grid-cols-3 gap-2 border-y border-white/15 py-4">
                {heroMetrics.map((metric, index) => (
                  <div
                    key={metric.label}
                    className={
                      index === 0
                        ? 'pr-2'
                        : index === heroMetrics.length - 1
                          ? 'pl-2'
                          : 'border-x border-white/15 px-2'
                    }
                  >
                    <p className="text-[11px] text-white/70 sm:text-xs">{metric.label}</p>
                    <p className="mt-1 text-base font-semibold sm:text-lg">{metric.value}</p>
                  </div>
                ))}
              </div>
              <Link
                href="/travel/dashboard/applications?flow=education"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-[#1F2A24] transition hover:brightness-95 sm:w-auto"
                style={{ backgroundColor: CHARIS_AMBER }}
              >
                Start study application
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        {/* Desktop quick actions — right column */}
        <div className="hidden flex-col gap-3 lg:col-span-2 lg:flex">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#3F4A44]">Quick actions</p>
          <Link
            href="/travel/dashboard/applications"
            className="flex flex-1 items-center gap-3 rounded-2xl border border-[#ece8f2] bg-white p-4 shadow-sm transition hover:border-[#3B1C5A]/25"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <FileText className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[#1F2A24]">Applications</span>
              <span className="block text-xs text-[#3F4A44]">Manage cases & documents</span>
            </span>
            <ArrowRight className="ml-auto h-4 w-4 text-[#3B1C5A]" />
          </Link>
          <Link
            href="/travel/dashboard/updates"
            className="flex flex-1 items-center gap-3 rounded-2xl border border-[#ece8f2] bg-white p-4 shadow-sm transition hover:border-[#3B1C5A]/25"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <Bell className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[#1F2A24]">Updates</span>
              <span className="block text-xs text-[#3F4A44]">Stage notes & notices</span>
            </span>
            <ArrowRight className="ml-auto h-4 w-4 text-[#3B1C5A]" />
          </Link>
          <Link
            href="/travel/dashboard/help"
            className="flex flex-1 items-center gap-3 rounded-2xl border border-[#ece8f2] bg-white p-4 shadow-sm transition hover:border-[#3B1C5A]/25"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <MessageCircle className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[#1F2A24]">Get support</span>
              <span className="block text-xs text-[#3F4A44]">Custom requests & help</span>
            </span>
            <ArrowRight className="ml-auto h-4 w-4 text-[#3B1C5A]" />
          </Link>
        </div>
      </section>

      {/* Service grid */}
      <section id="start-new-application" className="scroll-mt-4 space-y-3">
        <h3 className="text-base font-bold tracking-[-0.02em] text-[#1F2A24] sm:text-lg">
          Start new application
        </h3>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
          {START_OPTIONS.map((option) => {
            const matchingApplications = applications.filter(
              (application) => application.service_type === option.serviceType,
            );
            const hasPendingDeletion = matchingApplications.some(
              (application) => application.deletion_request_status === 'pending',
            );
            const hasActiveApplication = activeServiceTypes.has(option.serviceType);
            const activeForType = activeApplications.find(
              (application) => application.service_type === option.serviceType,
            );
            const href = activeForType
              ? `/travel/dashboard/applications/${activeForType.id}`
              : `/travel/dashboard/applications?flow=${option.flowParam}`;

            return (
              <Link
                key={option.flowParam}
                href={href}
                className="group flex min-h-[120px] flex-col rounded-2xl border border-[#ece8f2] bg-white p-4 shadow-[0_1px_3px_rgba(31,42,36,0.04)] transition hover:-translate-y-0.5 hover:border-[#3B1C5A]/20 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                  <option.icon className="h-5 w-5" />
                </div>
                <div className="mt-3 flex flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-semibold text-[#1F2A24]">{option.title}</p>
                    {hasActiveApplication ? (
                      <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Already active
                      </span>
                    ) : null}
                    {hasPendingDeletion ? (
                      <span className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                        Deletion pending
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs leading-5 text-[#3F4A44]">{option.subtitle}</p>
                </div>
              </Link>
            );
          })}

          <Link
            href="/travel/dashboard/help"
            className="group flex min-h-[120px] flex-col rounded-2xl border border-dashed border-[#3B1C5A]/25 bg-white p-4 shadow-[0_1px_3px_rgba(31,42,36,0.04)] transition hover:-translate-y-0.5 hover:border-[#3B1C5A]/45 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="mt-3 flex flex-1 flex-col gap-1">
              <p className="text-sm font-semibold text-[#1F2A24]">Custom request</p>
              <p className="text-xs leading-5 text-[#3F4A44]">Contact support for a tailored path</p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
