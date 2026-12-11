export const INTERIOR_DESIGN_STAGES = [
  { value: 'request_received', label: 'Request received' },
  { value: 'consultation_scheduled', label: 'Consultation scheduled' },
  { value: 'brief_confirmed', label: 'Design brief confirmed' },
  { value: 'proposal_sent', label: 'Proposal sent' },
  { value: 'awaiting_approval', label: 'Awaiting approval' },
  { value: 'design_in_progress', label: 'Design in progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'on_hold', label: 'On hold' },
] as const;

export function interiorDesignStageLabel(stage: string | null | undefined): string {
  if (!stage) return 'Unknown';
  return INTERIOR_DESIGN_STAGES.find((item) => item.value === stage)?.label ?? stage.replace(/_/g, ' ');
}
