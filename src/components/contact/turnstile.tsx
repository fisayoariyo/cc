'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (element: HTMLElement, options: { sitekey: string; action: string }) => string;
      remove: (id: string) => void;
    };
  }
}

export function ContactTurnstile({ submission }: { submission: unknown }) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!ready || !siteKey || !container.current || !window.turnstile) return;
    const widget = window.turnstile;
    const id = widget.render(container.current, { sitekey: siteKey, action: 'contact' });
    return () => widget.remove(id);
  }, [ready, siteKey, submission]);

  if (!siteKey) {
    return <p role="alert" className="text-sm text-destructive">Security verification is unavailable.</p>;
  }

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div ref={container} />
    </>
  );
}
