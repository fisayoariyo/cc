'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  BriefcaseBusiness,
  ChevronRight,
  HeartPulse,
  Home,
  Luggage,
  Plus,
  type LucideIcon,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

const FLOW_OPTIONS: {
  flowParam: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
}[] = [
  {
    flowParam: 'education',
    title: 'Study',
    subtitle: 'Admission & study visa',
    icon: BookOpen,
  },
  {
    flowParam: 'immigration',
    title: 'Work',
    subtitle: 'Jobs & work abroad',
    icon: BriefcaseBusiness,
  },
  {
    flowParam: 'tourism',
    title: 'Leisure',
    subtitle: 'Trips & visitor visas',
    icon: Luggage,
  },
  {
    flowParam: 'relocation',
    title: 'Relocation',
    subtitle: 'Permanent moves',
    icon: Home,
  },
  {
    flowParam: 'health',
    title: 'Health',
    subtitle: 'Medical travel support',
    icon: HeartPulse,
  },
];

export function StartApplicationSheet({
  triggerLabel = 'Apply for another program',
  triggerClassName,
  emptyState = false,
}: {
  triggerLabel?: string;
  triggerClassName?: string;
  emptyState?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function selectFlow(flowParam: string) {
    setOpen(false);
    router.push(`/travel/dashboard/applications?flow=${flowParam}`);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {emptyState ? (
          <button
            type="button"
            className={
              triggerClassName ??
              'flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#3B1C5A]/35 bg-white/70 px-4 py-10 text-center transition hover:border-[#3B1C5A] hover:bg-[#f7f3fb]'
            }
          >
            <p className="text-[15px] text-[#3F4A44]">No applications yet.</p>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B1C5A]">
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              {triggerLabel}
            </span>
          </button>
        ) : (
          <button
            type="button"
            className={
              triggerClassName ??
              'flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[#3B1C5A]/35 bg-white/70 px-4 py-4 text-sm font-semibold text-[#3B1C5A] transition hover:border-[#3B1C5A] hover:bg-[#f7f3fb]'
            }
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            {triggerLabel}
          </button>
        )}
      </SheetTrigger>

      <SheetContent
        side="bottom"
        className="max-h-[85vh] rounded-t-[1.5rem] border-[#ece8f2] bg-[#FEFAF4] px-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] pt-3"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#d8d1df]" aria-hidden />
        <SheetHeader className="space-y-1 text-left">
          <SheetTitle className="text-lg font-bold text-[#1F2A24]">Start a new application</SheetTitle>
          <SheetDescription className="text-sm text-[#3F4A44]">
            Choose a travel path. You&apos;ll stay on Applications and fill in the details next.
          </SheetDescription>
        </SheetHeader>

        <ul className="mt-4 space-y-2 overflow-y-auto pb-2">
          {FLOW_OPTIONS.map((option) => (
            <li key={option.flowParam}>
              <button
                type="button"
                onClick={() => selectFlow(option.flowParam)}
                className="flex w-full items-center gap-3 rounded-2xl border border-[#ece8f2] bg-white px-3.5 py-3.5 text-left transition hover:border-[#3B1C5A]/30 hover:bg-[#fbf8ff] active:scale-[0.99]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                  <option.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-[#1F2A24]">{option.title}</span>
                  <span className="block text-xs text-[#3F4A44]">{option.subtitle}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#3B1C5A]/55" />
              </button>
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
