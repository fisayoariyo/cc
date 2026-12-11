'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { getViewerContext } from '@/lib/supabase/dashboard-access';
import { humanizeAuthError } from '@/lib/supabase/auth-errors';
import { friendlyDbError } from '@/lib/supabase/db-errors';

export type AdminSettingsState = { error: string } | { success: string } | null;

export async function updateAdminProfile(
  _previousState: AdminSettingsState,
  formData: FormData,
): Promise<AdminSettingsState> {
  const viewer = await getViewerContext();
  if (!viewer || viewer.role !== 'admin') {
    return { error: 'You must be signed in as an admin to update this profile.' };
  }

  const fullName = String(formData.get('full_name') ?? '').trim();
  const phoneNumber = String(formData.get('phone_number') ?? '').trim();
  if (!fullName) {
    return { error: 'Enter your name before saving.' };
  }
  if (fullName.length > 120 || phoneNumber.length > 40) {
    return { error: 'Name must be under 120 characters and phone number under 40 characters.' };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: 'Authentication is not configured. Check environment variables.' };
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: fullName,
      phone_number: phoneNumber || null,
    })
    .eq('id', viewer.userId)
    .select('id')
    .maybeSingle();

  if (error) {
    return { error: friendlyDbError(error, 'Could not save your profile. Please try again.') };
  }
  if (!data) {
    return { error: 'Your profile could not be found. Refresh the page and try again.' };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/settings');
  return { success: 'Profile updated.' };
}

export async function requestAdminPasswordReset(
  _previousState: AdminSettingsState,
  _formData: FormData,
): Promise<AdminSettingsState> {
  const viewer = await getViewerContext();
  if (!viewer || viewer.role !== 'admin') {
    return { error: 'You must be signed in as an admin to reset this password.' };
  }
  if (!viewer.email) {
    return { error: 'There is no sign-in email associated with this account.' };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: 'Authentication is not configured. Check environment variables.' };
  }

  const requestHeaders = await headers();
  const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
  if (!host) {
    return { error: 'Could not determine the application address. Please try again.' };
  }
  const protocol = requestHeaders.get('x-forwarded-proto') ?? 'http';
  const origin = `${protocol}://${host}`;
  const redirectUrl = new URL('/auth/callback', origin);
  redirectUrl.searchParams.set('flow', 'password-recovery');
  redirectUrl.searchParams.set('next', '/reset-password?role=admin');
  const { error } = await supabase.auth.resetPasswordForEmail(viewer.email, {
    redirectTo: redirectUrl.toString(),
  });

  if (error) {
    return { error: humanizeAuthError(error.message) };
  }

  return { success: `A password reset link was sent to ${viewer.email}.` };
}
