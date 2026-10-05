'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function ClientReferenceCopy({ reference }: { reference: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className="inline-flex items-center gap-1.5 text-sm text-[#3F4A44] transition hover:text-[#3B1C5A]"
      aria-label="Copy client ID"
    >
      <span>
        your ID: <span className="font-semibold text-[#1F2A24]">{reference}</span>
      </span>
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}
