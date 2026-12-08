'use client';

import { useMemo, useState } from 'react';
import { useActionState } from 'react';
import { MapPin } from 'lucide-react';
import { createTravelApplication, type TravelFormState } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  getTravelServiceChoice,
  normalizeTravelServiceType,
  type TravelServiceType,
} from '@/lib/travel-stages';
import { cn } from '@/components/ui/utils';

const SUPPORTED_TRAVEL_FLOWS: TravelServiceType[] = [
  'education',
  'immigration',
  'tourism',
  'relocation',
  'visa',
];

const TRIP_STYLES = ['Solo', 'Family / Group', 'Business', 'Honeymoon'] as const;

const BUDGET_OPTIONS = [
  { value: '', label: 'Select a range (optional)' },
  { value: 'under_2k', label: 'Under $2k' },
  { value: '2k_5k', label: '$2k – $5k' },
  { value: '5k_plus', label: '$5k+' },
] as const;

const PRIMARY_CTA =
  'h-12 w-full rounded-full bg-[#2E134D] text-[15px] font-semibold text-white transition hover:bg-[#24103d] disabled:opacity-60';

export function TravelApplicationForm({
  initialServiceType,
  createdApplicationId,
}: {
  initialServiceType?: string;
  createdApplicationId?: string;
}) {
  const defaultService = normalizeTravelServiceType(initialServiceType);
  const selectedService = SUPPORTED_TRAVEL_FLOWS.includes(defaultService) ? defaultService : null;
  const [state, formAction, isPending] = useActionState<TravelFormState, FormData>(
    createTravelApplication,
    null,
  );
  const selectedFlow = selectedService
    ? getTravelServiceChoice(initialServiceType ?? selectedService)
    : null;

  const [tripStyle, setTripStyle] = useState<string>('');
  const isLeisure = selectedFlow?.value === 'tourism';

  const composedNotesHint = useMemo(() => {
    if (!isLeisure) return null;
    return 'Structured leisure details are saved with your application.';
  }, [isLeisure]);

  if (!selectedFlow) {
    return null;
  }

  if (createdApplicationId) {
    return null;
  }

  return (
    <form id="start-application" action={formAction} className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#1F2A24] sm:text-[2rem]">
          {selectedFlow.label}
        </h2>
        <p className="text-[15px] leading-6 text-[#3F4A44] sm:text-[16px]">{selectedFlow.description}</p>
      </div>

      {state && 'error' in state ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-[15px] text-destructive">
          {state.error}
        </div>
      ) : null}

      <input type="hidden" name="service_type" value={selectedFlow.value} />
      {isLeisure ? <input type="hidden" name="trip_style" value={tripStyle} /> : null}

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="destination" className="text-[15px] text-[#1F2A24]">
            {selectedFlow.destinationLabel}
          </Label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <Input
              id="destination"
              name="destination"
              required
              placeholder="Enter country, city, or preferred destination"
              className="h-12 rounded-2xl border-[#ece8f2] bg-white pl-10"
            />
          </div>
        </div>

        {isLeisure ? (
          <>
            <div className="space-y-2">
              <Label className="text-[15px] text-[#1F2A24]">Travel dates</Label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="departure_date" className="text-xs font-medium text-[#3F4A44]">
                    Departure date
                  </Label>
                  <Input
                    id="departure_date"
                    name="departure_date"
                    type="date"
                    className="h-12 rounded-2xl border-[#ece8f2] bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="return_date" className="text-xs font-medium text-[#3F4A44]">
                    Return date
                  </Label>
                  <Input
                    id="return_date"
                    name="return_date"
                    type="date"
                    className="h-12 rounded-2xl border-[#ece8f2] bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[15px] text-[#1F2A24]">Trip type / style</Label>
              <div className="flex flex-wrap gap-2">
                {TRIP_STYLES.map((style) => {
                  const selected = tripStyle === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setTripStyle(selected ? '' : style)}
                      className={cn(
                        'rounded-full border px-3.5 py-2 text-sm font-medium transition',
                        selected
                          ? 'border-[#2E134D] bg-[#2E134D] text-white'
                          : 'border-[#ece8f2] bg-white text-[#3F4A44] hover:border-[#2E134D]/35',
                      )}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget" className="text-[15px] text-[#1F2A24]">
                Estimated budget <span className="font-normal text-[#64748B]">(optional)</span>
              </Label>
              <select
                id="budget"
                name="budget"
                defaultValue=""
                className="flex h-12 w-full rounded-2xl border border-[#ece8f2] bg-white px-3 text-[15px] text-[#1F2A24] outline-none focus-visible:ring-2 focus-visible:ring-[#2E134D]/25"
              >
                {BUDGET_OPTIONS.map((option) => (
                  <option key={option.value || 'empty'} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {composedNotesHint ? (
                <p className="text-xs text-[#64748B]">{composedNotesHint}</p>
              ) : null}
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-[15px] text-[#1F2A24]">
              Additional details <span className="font-normal text-[#64748B]">(optional)</span>
            </Label>
            <Input
              id="notes"
              name="notes"
              placeholder={selectedFlow.notesPlaceholder}
              className="h-12 rounded-2xl border-[#ece8f2] bg-white"
            />
          </div>
        )}
      </div>

      <Button type="submit" className={PRIMARY_CTA} disabled={isPending}>
        {isPending ? 'Creating application...' : `Start ${selectedFlow.shortLabel} application`}
      </Button>
    </form>
  );
}
