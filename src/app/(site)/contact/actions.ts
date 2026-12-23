'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { createNotificationsForAdmins } from '@/lib/supabase/notifications';
import { sendInquiryConfirmation, sendInquiryNotification } from '@/lib/email/resend';

export type InquirySubmitState = { error: string } | { success: true } | null;

export async function submitInquiry(
  prevState: InquirySubmitState,
  formData: FormData,
): Promise<InquirySubmitState> {
  const full_name = String(formData.get('full_name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const phone = String(formData.get('phone') ?? '').trim();
  const inquiry_type = String(formData.get('inquiry_type') ?? '').trim();
  const message = String(formData.get('message') ?? '').trim();

  if (!full_name || !email || !inquiry_type || !message) {
    return { error: 'Please complete all required fields.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }

  const secret = process.env.TURNSTILE_SECRET_KEY;
  const token = String(formData.get('cf-turnstile-response') ?? '');
  if (!secret) {
    console.error('submitInquiry: TURNSTILE_SECRET_KEY is not configured.');
    return { error: 'The contact form is temporarily unavailable. Please try again later.' };
  }
  if (!token || token.length > 2048) {
    return { error: 'Please complete the security check and try again.' };
  }
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    const result = await response.json() as { success?: boolean; action?: string };
    if (!response.ok || !result.success || result.action !== 'contact') {
      return { error: 'Security verification failed. Please try again.' };
    }
  } catch {
    return { error: 'Security verification is temporarily unavailable. Please try again.' };
  }

  // This server action must use the service role; falling back to the visitor's
  // session makes the insert depend on whichever RLS policies are deployed.
  const supabase = createAdminClient();
  if (!supabase) {
    console.error('submitInquiry: SUPABASE_SERVICE_ROLE_KEY is not configured.');
    return { error: 'The contact form is temporarily unavailable. Please try again later.' };
  }
  const { data: inquiryRow, error: insertError } = await supabase
    .from('inquiries')
    .insert({
      full_name,
      email,
      phone: phone || null,
      inquiry_type,
      message,
      channel: 'web_form',
    })
    .select('id')
    .maybeSingle();
  if (insertError) {
    return { error: insertError.message };
  }

  if (!inquiryRow?.id) {
    return { error: 'Could not create inquiry. Please try again.' };
  }

  const { error: messageError } = await supabase.from('case_messages').insert({
    inquiry_id: inquiryRow.id,
    sender_name: full_name,
    sender_email: email,
    body: message,
    visibility: 'client',
  });
  if (messageError) {
    console.error('submitInquiry case_messages', messageError.message);
  }

  try {
    await sendInquiryNotification({
      inquiryId: inquiryRow.id,
      fullName: full_name,
      email,
      phone: phone || null,
      inquiryType: inquiry_type,
      message,
    });
  } catch (error) {
    console.error('submitInquiry Resend notification', error);
  }

  try {
    await sendInquiryConfirmation({
      inquiryId: inquiryRow.id,
      fullName: full_name,
      email,
      inquiryType: inquiry_type,
    });
  } catch (error) {
    console.error('submitInquiry Resend confirmation', error);
  }

  await createNotificationsForAdmins(
    {
      title: 'New inquiry received',
      body: `${full_name} sent a ${inquiry_type} inquiry.`,
      type: 'inquiry_received',
      linkUrl: '/admin/inquiries',
      metadata: {
        inquiry_id: inquiryRow?.id,
        email,
        inquiryType: inquiry_type,
        channel: 'web_form',
      },
    },
    supabase,
  );

  revalidatePath('/admin/inquiries');
  revalidatePath('/admin');
  return { success: true };
}
