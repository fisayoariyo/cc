import type { NotificationRow, TravelApplicationRow } from '@/lib/types/database';
import {
  getStageLabel,
  getStageOptions,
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

export type TravelUpdateTone = 'success' | 'warning' | 'progress' | 'neutral';

export type TravelUpdateDisplay = {
  id: string;
  title: string;
  context: string | null;
  body: string;
  href: string;
  tone: TravelUpdateTone;
  isRead: boolean;
  createdAt: string;
  relativeTime: string;
};

function titleCaseWords(value: string): string {
  return value
    .trim()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function formatRelativeTime(iso: string, now = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function applicationContext(
  applicationId: string | null | undefined,
  appsById: Map<string, TravelApplicationRow>,
  metadata: Record<string, unknown>,
): string | null {
  const app = applicationId ? appsById.get(applicationId) : undefined;
  const serviceType = (app?.service_type ?? metadata.service_type) as string | null | undefined;
  const destination = (app?.destination ?? metadata.destination) as string | null | undefined;
  if (!serviceType && !destination) return null;
  const short = serviceType
    ? SHORT_SERVICE_TITLES[normalizeTravelServiceType(serviceType)]
    : null;
  if (short && destination) return `${short} · ${destination}`;
  if (short) return short;
  return destination ?? null;
}

function documentDisplayTitle(rawTitle: string, metadata: Record<string, unknown>): {
  title: string;
  tone: TravelUpdateTone;
} {
  const docType =
    typeof metadata.document_type === 'string' && metadata.document_type.trim()
      ? titleCaseWords(metadata.document_type)
      : null;
  const status = typeof metadata.status === 'string' ? metadata.status.toLowerCase() : '';
  const lower = rawTitle.toLowerCase();

  const inferredType =
    docType ??
    (() => {
      const match = lower.match(/^(.+?)\s+(approved|accepted|rejected|resubmit|under review|not approved)/i);
      if (!match) return null;
      const candidate = match[1].trim();
      if (!candidate || candidate === 'document') return 'Document';
      return titleCaseWords(candidate === 'general' ? 'Document' : candidate);
    })();

  if (status === 'accepted' || status === 'approved' || lower.includes('approved') || lower.includes('accepted')) {
    return { title: `${inferredType ?? 'Document'} Approved`, tone: 'success' };
  }
  if (status === 'resubmit_required' || lower.includes('resubmit') || lower.includes('new copy')) {
    return { title: `${inferredType ?? 'Document'} Needs Resubmit`, tone: 'warning' };
  }
  if (status === 'rejected' || lower.includes('rejected') || lower.includes('not approved')) {
    return { title: `${inferredType ?? 'Document'} Not Approved`, tone: 'warning' };
  }
  if (lower.includes('under review')) {
    return { title: `${inferredType ?? 'Document'} Under Review`, tone: 'progress' };
  }
  return { title: inferredType ? `${inferredType} Updated` : titleCaseWords(rawTitle), tone: 'neutral' };
}

function stageDisplayTitle(
  body: string,
  metadata: Record<string, unknown>,
  appsById: Map<string, TravelApplicationRow>,
): { title: string; tone: TravelUpdateTone } {
  const applicationId =
    typeof metadata.application_id === 'string' ? metadata.application_id : null;
  const app = applicationId ? appsById.get(applicationId) : undefined;
  const serviceType = (app?.service_type ?? metadata.service_type) as string | null | undefined;
  const stageKey =
    (typeof metadata.stage === 'string' && metadata.stage) ||
    (typeof metadata.stage_key === 'string' && metadata.stage_key) ||
    null;

  const stageLabelFromBody = body.split(' - ')[0]?.trim() || body.trim();
  const stages = getStageOptions(serviceType);
  const stageIndex = stageKey
    ? stages.findIndex((stage) => stage.value === stageKey)
    : stages.findIndex((stage) => stage.label.toLowerCase() === stageLabelFromBody.toLowerCase());

  const label =
    (stageKey ? getStageLabel(serviceType, stageKey) : null) ||
    stageLabelFromBody ||
    'Next stage';
  const step = stageIndex >= 0 ? stageIndex + 1 : typeof metadata.step === 'number' ? metadata.step : null;

  if (step) {
    return { title: `Stage Advanced to Step ${step}: ${label}`, tone: 'progress' };
  }
  return { title: `Stage Updated: ${label}`, tone: 'progress' };
}

export function formatTravelUpdateDisplay(
  notice: NotificationRow,
  appsById: Map<string, TravelApplicationRow>,
  now = new Date(),
): TravelUpdateDisplay {
  const metadata = (notice.metadata ?? {}) as Record<string, unknown>;
  const applicationId =
    typeof metadata.application_id === 'string' ? metadata.application_id : null;
  const context = applicationContext(applicationId, appsById, metadata);
  const type = (notice.type ?? '').toLowerCase();
  const titleLower = notice.title.toLowerCase();

  let title = titleCaseWords(notice.title);
  let tone: TravelUpdateTone = 'neutral';
  let section: 'documents' | 'progress' | 'activity' | null = null;

  if (type === 'travel_document' || titleLower.includes('approved') || titleLower.includes('document')) {
    const doc = documentDisplayTitle(notice.title, metadata);
    title = doc.title;
    tone = doc.tone;
    section = 'documents';
  } else if (
    type === 'travel' &&
    (titleLower.includes('stage') || titleLower.includes('travel stage'))
  ) {
    const stage = stageDisplayTitle(notice.body, metadata, appsById);
    title = stage.title;
    tone = stage.tone;
    section = 'progress';
  } else if (titleLower.includes('deletion')) {
    tone = 'warning';
    section = null;
  } else if (type === 'travel') {
    tone = 'progress';
    section = applicationId ? 'progress' : null;
  }

  const href = applicationId
    ? `/travel/dashboard/applications/${applicationId}${section ? `#${section}` : ''}`
    : notice.link_url || '/travel/dashboard/applications';

  return {
    id: notice.id,
    title,
    context,
    body: notice.body,
    href,
    tone,
    isRead: notice.is_read,
    createdAt: notice.created_at,
    relativeTime: formatRelativeTime(notice.created_at, now),
  };
}
