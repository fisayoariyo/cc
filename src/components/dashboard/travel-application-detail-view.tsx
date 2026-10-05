'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Circle,
  Lock,
  MessageCircle,
  Upload,
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { DocumentUploadForm } from '@/app/(site)/dashboard/document-upload-form';
import { ClientCaseMessageForm } from '@/components/communications/ClientCaseMessageForm';
import { CaseMessagesFeed } from '@/components/communications/CaseMessagesFeed';
import { TravelDetailBackLink } from '@/components/dashboard/travel-detail-back-link';
import { ClientReferenceCopy } from '@/components/dashboard/client-reference-copy';
import { DeleteTravelApplicationButton } from '@/app/(site)/(travel)/travels/dashboard/applications/delete-travel-application-button';
import { postTravelClientMessage } from '@/app/actions/case-messages';
import { getDocumentDisplayName } from '@/lib/format';
import {
  getDocumentStatusLabel,
  getNextStepGuidance,
  isDocumentApproved,
  type TravelStageOption,
} from '@/lib/travel-stages';
import type {
  ApplicationDocumentRow,
  ApplicationStageHistoryRow,
  CaseMessageRow,
} from '@/lib/types/database';

type Props = {
  applicationId: string;
  title: string;
  destination: string | null;
  serviceType: string | null;
  serviceLabel: string;
  currentStage: string | null;
  clientReference: string;
  currentStageLabel: string;
  currentStageIndex: number;
  totalStages: number;
  needsAction: boolean;
  isFinished: boolean;
  adminNote: string | null;
  stages: TravelStageOption[];
  documents: ApplicationDocumentRow[];
  history: ApplicationStageHistoryRow[];
  messages: CaseMessageRow[];
  suggestedDocuments: string[];
};

function docStatusTone(status: string | null | undefined) {
  if (isDocumentApproved(status)) {
    return 'bg-emerald-50 text-emerald-700';
  }
  const normalized = (status ?? '').toLowerCase();
  if (normalized === 'resubmit_required' || normalized === 'rejected') {
    return 'bg-amber-50 text-amber-800';
  }
  return 'bg-purple-50 text-purple-700';
}

function initialOpenSections(needsAction: boolean): string[] {
  if (typeof window === 'undefined') {
    return needsAction ? ['progress', 'documents'] : ['progress'];
  }
  const hash = window.location.hash.replace('#', '');
  if (hash === 'documents') return ['progress', 'documents'];
  if (hash === 'activity' || hash === 'message-form') return ['progress', 'activity'];
  if (hash === 'progress') return ['progress'];
  return needsAction ? ['progress', 'documents'] : ['progress'];
}

export function TravelApplicationDetailView({
  applicationId,
  title,
  destination,
  serviceType,
  serviceLabel,
  currentStage,
  clientReference,
  currentStageLabel,
  currentStageIndex,
  totalStages,
  needsAction,
  isFinished,
  adminNote,
  stages,
  documents,
  history,
  messages,
  suggestedDocuments,
}: Props) {
  const stepNumber = Math.min(currentStageIndex + 1, Math.max(totalStages, 1));
  const stageNote = adminNote?.trim() || getNextStepGuidance(serviceType, currentStage);
  const [openSections, setOpenSections] = useState<string[]>(() => initialOpenSections(needsAction));

  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (!hash) return;
    const section =
      hash === 'message-form'
        ? 'activity'
        : hash === 'progress' || hash === 'documents' || hash === 'activity'
          ? hash
          : null;
    if (!section) return;
    setOpenSections((prev) => (prev.includes(section) ? prev : [...prev, section]));
    window.setTimeout(() => {
      document.getElementById(hash === 'message-form' ? 'message-form' : section)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 100);
  }, []);

  function openAndScroll(section: 'documents' | 'activity', anchorId?: string) {
    setOpenSections((prev) => (prev.includes(section) ? prev : [...prev, section]));
    window.setTimeout(() => {
      document.getElementById(anchorId ?? section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-4">
      <header className="space-y-3">
        <TravelDetailBackLink />

        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-[-0.03em] text-[#1F2A24] sm:text-2xl">
                {title}
                {destination ? ` · ${destination}` : ''}
              </h1>
              <span
                className={
                  isFinished
                    ? 'inline-flex rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white'
                    : needsAction
                      ? 'inline-flex rounded-full bg-[#D97706] px-2.5 py-1 text-[11px] font-semibold text-white'
                      : 'inline-flex rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white'
                }
              >
                {isFinished ? 'Completed' : needsAction ? 'Action needed' : 'In progress'}
              </span>
            </div>
            <p className="text-sm text-[#3F4A44]">{serviceLabel}</p>
            <ClientReferenceCopy reference={clientReference} />
          </div>
          {!isFinished ? (
            <DeleteTravelApplicationButton applicationId={applicationId} serviceLabel={serviceLabel} />
          ) : null}
        </div>
      </header>

      <section
        className="rounded-[1.25rem] p-5 text-white shadow-[0_10px_28px_rgba(59,28,90,0.2)]"
        style={{ background: 'linear-gradient(145deg, #3B1C5A 0%, #4b2e6f 60%, #2a1242 100%)' }}
      >
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-white/70">Current stage</p>
        <h2 className="mt-2 text-lg font-semibold tracking-[-0.02em] sm:text-xl">
          Step {stepNumber} of {totalStages}: {currentStageLabel}
        </h2>
        <p className="mt-3 text-sm leading-6 text-white/80">{stageNote}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openAndScroll('documents')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b45309]"
          >
            <Upload className="h-4 w-4" />
            Upload document
          </button>
          <button
            type="button"
            onClick={() => openAndScroll('activity', 'message-form')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/60 bg-transparent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <MessageCircle className="h-4 w-4" />
            Message advisor
          </button>
        </div>
      </section>

      <Accordion type="multiple" value={openSections} onValueChange={setOpenSections} className="space-y-3">
        <AccordionItem
          value="progress"
          className="scroll-mt-4 overflow-hidden rounded-2xl border border-[#ece8f2] bg-white px-4 shadow-sm"
        >
          <AccordionTrigger className="py-4 text-[15px] font-semibold text-[#1F2A24] hover:no-underline">
            <span id="progress">Progress tracker · {stepNumber}/{totalStages}</span>
          </AccordionTrigger>
          <AccordionContent className="pb-5">
            <ol className="relative space-y-0">
              {stages.map((stage, index) => {
                const isComplete = index < currentStageIndex;
                const isCurrent = index === currentStageIndex;
                const isFuture = index > currentStageIndex;

                return (
                  <li key={stage.value} className="relative flex gap-3 pb-5 last:pb-0">
                    {index < stages.length - 1 ? (
                      <span
                        className={`absolute left-[11px] top-6 h-[calc(100%-8px)] w-px ${
                          isComplete || isCurrent ? 'bg-[#3B1C5A]/35' : 'bg-[#ece8f2]'
                        }`}
                        aria-hidden
                      />
                    ) : null}
                    <span
                      className={`relative z-[1] mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        isComplete
                          ? 'bg-[#3B1C5A] text-white'
                          : isCurrent
                            ? 'bg-[#D97706] text-white'
                            : 'bg-[#f4f2f7] text-[#9ca3af]'
                      }`}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : isFuture ? (
                        <Lock className="h-3 w-3" />
                      ) : (
                        <Circle className="h-3 w-3 fill-current" />
                      )}
                    </span>
                    <div className={`min-w-0 flex-1 ${isFuture ? 'opacity-55' : ''}`}>
                      <p className={`text-sm font-medium ${isCurrent ? 'text-[#3B1C5A]' : 'text-[#1F2A24]'}`}>
                        Step {index + 1}: {stage.label}
                      </p>
                      {isCurrent ? (
                        <p className="mt-1 text-xs leading-5 text-[#3F4A44]">You are here</p>
                      ) : isComplete ? (
                        <p className="mt-0.5 text-xs text-emerald-700">Completed</p>
                      ) : (
                        <p className="mt-0.5 text-xs text-[#9ca3af]">Upcoming</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem
          value="documents"
          className="scroll-mt-4 overflow-hidden rounded-2xl border border-[#ece8f2] bg-white px-4 shadow-sm"
        >
          <AccordionTrigger className="py-4 text-[15px] font-semibold text-[#1F2A24] hover:no-underline">
            <span id="documents">Documents checklist · {documents.length}</span>
          </AccordionTrigger>
          <AccordionContent className="space-y-4 pb-5">
            {suggestedDocuments.length ? (
              <div className="rounded-xl bg-[#f7f3fb] px-3 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#3B1C5A]">Suggested uploads</p>
                <ul className="mt-2 space-y-1">
                  {suggestedDocuments.slice(0, 6).map((doc) => (
                    <li key={doc} className="text-sm text-[#3F4A44]">
                      · {doc}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {documents.length === 0 ? (
              <p className="text-sm text-[#3F4A44]">No documents uploaded yet for this application.</p>
            ) : (
              <ul className="space-y-2">
                {documents.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ece8f2] px-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#1F2A24]">
                        {getDocumentDisplayName(doc.document_type, doc.file_path)}
                      </p>
                      <p className="text-xs text-[#3F4A44]">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${docStatusTone(doc.status)}`}>
                        {isDocumentApproved(doc.status) ? 'Verified' : getDocumentStatusLabel(doc.status)}
                      </span>
                      <Link
                        href={`/api/travel-documents/${doc.id}`}
                        className="text-xs font-medium text-[#3B1C5A] underline-offset-2 hover:underline"
                      >
                        Download
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <DocumentUploadForm applicationId={applicationId} />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem
          value="activity"
          className="scroll-mt-4 overflow-hidden rounded-2xl border border-[#ece8f2] bg-white px-4 shadow-sm"
        >
          <AccordionTrigger className="py-4 text-[15px] font-semibold text-[#1F2A24] hover:no-underline">
            <span id="activity">Case manager & activity</span>
          </AccordionTrigger>
          <AccordionContent className="space-y-4 pb-5">
            <div className="flex items-center gap-3 rounded-xl border border-[#ece8f2] bg-[#FEFAF4] p-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-50 text-sm font-bold text-purple-700">
                CC
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#1F2A24]">Charis Travel Advisor</p>
                <p className="text-xs text-[#3F4A44]">Your case team will reply in messages below.</p>
              </div>
              <button
                type="button"
                onClick={() => openAndScroll('activity', 'message-form')}
                className="inline-flex items-center gap-1 rounded-xl bg-[#3B1C5A] px-3 py-2 text-xs font-semibold text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chat
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#3F4A44]">Stage history</p>
              {history.length === 0 ? (
                <p className="text-sm text-[#3F4A44]">No stage updates yet.</p>
              ) : (
                <ul className="space-y-2">
                  {history.slice(0, 8).map((entry) => (
                    <li key={entry.id} className="rounded-xl border border-[#ece8f2] px-3 py-2.5">
                      <p className="text-sm font-medium text-[#1F2A24]">{entry.stage_label}</p>
                      <p className="text-xs text-[#3F4A44]">
                        {entry.note_to_client || 'Stage updated'} ·{' '}
                        {new Date(entry.changed_at).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div id="message-form" className="scroll-mt-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#3F4A44]">Messages</p>
              <CaseMessagesFeed
                messages={messages}
                emptyLabel="No messages yet. Ask a question or send an update."
              />
              <ClientCaseMessageForm action={postTravelClientMessage} applicationId={applicationId} />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
