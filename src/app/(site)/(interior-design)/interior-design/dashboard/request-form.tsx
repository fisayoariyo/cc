'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  createInteriorDesignRequest,
  type InteriorDesignRequestFormState,
} from './actions';

const fieldClass =
  'h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function InteriorDesignRequestForm() {
  const [state, formAction, isPending] = useActionState<
    InteriorDesignRequestFormState,
    FormData
  >(createInteriorDesignRequest, null);
  return (
    <form
      action={formAction}
      className="grid gap-4 rounded-2xl border border-border/70 bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6"
    >
      <div className="sm:col-span-2">
        <h2 className="text-xl font-semibold tracking-[-0.03em] text-foreground">
          Tell us about your property
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Share the basics and our team will follow up to discuss the right design approach.
        </p>
      </div>

      <label className="space-y-1.5 text-sm font-medium text-foreground">
        Property name
        <input
          name="property_name"
          required
          maxLength={120}
          className={fieldClass}
          placeholder="e.g. Family home"
        />
      </label>

      <label className="space-y-1.5 text-sm font-medium text-foreground">
        Property type
        <select name="property_type" required defaultValue="" className={fieldClass}>
          <option value="" disabled>
            Choose a property type
          </option>
          <option value="House">House</option>
          <option value="Apartment">Apartment</option>
          <option value="Office">Office</option>
          <option value="Commercial">Commercial</option>
          <option value="Other">Other</option>
        </select>
      </label>

      <label className="space-y-1.5 text-sm font-medium text-foreground sm:col-span-2">
        Property address or location
        <input
          name="property_address"
          required
          maxLength={300}
          className={fieldClass}
          placeholder="Street, area, city"
        />
      </label>

      <label className="space-y-1.5 text-sm font-medium text-foreground sm:col-span-2">
        Rooms or spaces to work on
        <input
          name="rooms"
          required
          maxLength={500}
          className={fieldClass}
          placeholder="e.g. Living room, kitchen, and two bedrooms"
        />
      </label>

      <label className="space-y-1.5 text-sm font-medium text-foreground sm:col-span-2">
        What would you like help with?
        <Textarea
          name="project_scope"
          required
          maxLength={3000}
          rows={4}
          className="min-h-28 rounded-xl bg-background"
          placeholder="Describe the changes or design support you have in mind."
        />
      </label>

      <label className="space-y-1.5 text-sm font-medium text-foreground">
        Style or inspiration
        <input
          name="style_preferences"
          maxLength={1000}
          className={fieldClass}
          placeholder="e.g. Contemporary, warm neutrals"
        />
      </label>

      <label className="space-y-1.5 text-sm font-medium text-foreground">
        Budget range
        <input
          name="budget_range"
          maxLength={120}
          className={fieldClass}
          placeholder="Optional"
        />
      </label>

      <label className="space-y-1.5 text-sm font-medium text-foreground">
        Target timeline
        <input
          name="timeline"
          maxLength={120}
          className={fieldClass}
          placeholder="e.g. Starting in June"
        />
      </label>

      <label className="space-y-1.5 text-sm font-medium text-foreground">
        Anything else?
        <input
          name="additional_notes"
          maxLength={2000}
          className={fieldClass}
          placeholder="Optional"
        />
      </label>

      {state && 'error' in state ? (
        <p role="alert" className="text-sm text-destructive sm:col-span-2">
          {state.error}
        </p>
      ) : null}

      <div className="sm:col-span-2">
        <Button type="submit" className="rounded-full px-5" disabled={isPending}>
          {isPending ? 'Sending request…' : 'Send design request'}
        </Button>
      </div>
    </form>
  );
}
