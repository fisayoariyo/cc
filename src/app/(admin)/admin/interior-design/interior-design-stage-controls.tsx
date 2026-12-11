'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { INTERIOR_DESIGN_STAGES } from '@/lib/interior-design-stages';
import { updateInteriorDesignStage } from './actions';

export function InteriorDesignStageControls({
  requestId,
  currentStage,
}: {
  requestId: string;
  currentStage: string;
}) {
  const [stage, setStage] = useState(currentStage);
  const [note, setNote] = useState('');
  const [pending, startTransition] = useTransition();

  function saveStage() {
    startTransition(async () => {
      const result = await updateInteriorDesignStage(requestId, stage, note);
      if (result && 'error' in result) {
        toast.error(result.error ?? 'Could not update the request.');
        return;
      }
      setNote('');
      toast.success('Design request updated.');
    });
  }

  return (
    <div className="space-y-3">
      <label className="block space-y-1.5 text-sm font-medium text-foreground">
        Current stage
        <select
          value={stage}
          onChange={(event) => setStage(event.target.value)}
          className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
        >
          {INTERIOR_DESIGN_STAGES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1.5 text-sm font-medium text-foreground">
        Note for the client
        <Textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={2000}
          rows={3}
          className="rounded-xl bg-background"
          placeholder="Share the next step or any details the client should know."
        />
      </label>
      <Button type="button" disabled={pending} onClick={saveStage} className="rounded-full">
        {pending ? 'Saving…' : 'Save update'}
      </Button>
    </div>
  );
}
