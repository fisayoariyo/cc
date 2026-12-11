'use server';

import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { humanizeAuthError } from '@/lib/supabase/auth-errors';

export type ForgotState = { error: string } | { success: true } | null;

async function getAppOrigin(): Promise<string | undefined> {
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (!host) return undefined;
  const proto = h.get('x-forwarded-proto') ?? 'http';
  return `${proto}://${host}`;
}

export async function requestPasswordReset(
  prevState: ForgotState,
  formData: FormData,
): Promise<ForgotState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const role = String(formData.get('role') ?? '').trim();
  const service = String(formData.get('service') ?? '').trim();
  if (!email) {
    return { error: 'Please enter your email address.' };
  }
  try {
    return await sendPasswordResetEmail(email, role, service);
  } catch (error) {
    console.error('Password reset request failed unexpectedly', {
      name: error instanceof Error ? error.name : 'UnknownError',
    });
    return { error: 'We couldn’t request a reset link right now. Please try again.' };
  }
}

async function sendPasswordResetEmail(email: string, role: string, service: string): Promise<ForgotState> {
  const supabase = await createClient();
  if (!supabase) return { error: 'Authentication is not configured. Check environment variables.' };
  const origin = await getAppOrigin();
  const redirectUrl = origin ? new URL('/reset-password', origin) : null;
  if (redirectUrl && role === 'agent') {
    redirectUrl.searchParams.set('role', 'agent');
  } else if (redirectUrl && role === 'admin') {
    redirectUrl.searchParams.set('role', 'admin');
  } else if (
    redirectUrl &&
    (service === 'travel' ||
      service === 'real_estate' ||
      service === 'construction' ||
      service === 'interior_design')
  ) {
    redirectUrl.searchParams.set('role', 'client');
    redirectUrl.searchParams.set('service', service);
  }
  const callbackUrl = origin ? new URL('/auth/callback', origin) : null;
  if (callbackUrl && redirectUrl) {
    callbackUrl.searchParams.set('flow', 'password-recovery');
    callbackUrl.searchParams.set('next', `${redirectUrl.pathname}${redirectUrl.search}`);
  }
  const redirectTo = callbackUrl?.toString();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });
  if (error) {
    return { error: humanizeAuthError(error.message) };
  }
  return { success: true };
}
