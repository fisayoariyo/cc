'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getViewerContext } from '@/lib/supabase/dashboard-access';
import { createNotification, createNotificationsForAdmins } from '@/lib/supabase/notifications';
import type { CaseMessageVisibility } from '@/lib/types/database';

export type CaseMessageFormState = { error: string } | { success: true } | null;

function snippet(text: string, max = 120) {
  const clean = text.trim().replace(/\s+/g, ' ');
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

export async function postInquiryStaffMessage(
  prevState: CaseMessageFormState,
  formData: FormData,
): Promise<CaseMessageFormState> {
  const viewer = await getViewerContext();
  if (!viewer) return { error: 'You must be signed in.' };
  if (viewer.role !== 'admin' && viewer.role !== 'agent') return { error: 'Not allowed.' };

  const inquiryId = String(formData.get('inquiry_id') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const visibility = String(formData.get('visibility') ?? 'internal').trim() as CaseMessageVisibility;

  if (!inquiryId || !body) return { error: 'Message cannot be empty.' };
  if (visibility !== 'internal' && visibility !== 'client') return { error: 'Invalid visibility.' };

  const supabase = await createClient();
  if (!supabase) return { error: 'Configuration missing.' };
  const { error } = await supabase.from('case_messages').insert({
    inquiry_id: inquiryId,
    sender_id: viewer.userId,
    sender_name: viewer.fullName ?? viewer.email,
    sender_email: viewer.email,
    body,
    visibility,
  });
  if (error) return { error: error.message };

  revalidatePath('/admin/inquiries');
  revalidatePath('/admin');
  return { success: true };
}

export async function postTravelAdminMessage(
  prevState: CaseMessageFormState,
  formData: FormData,
): Promise<CaseMessageFormState> {
  const viewer = await getViewerContext();
  if (!viewer) return { error: 'You must be signed in.' };
  if (viewer.role !== 'admin' && viewer.role !== 'agent') return { error: 'Not allowed.' };

  const applicationId = String(formData.get('application_id') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const visibility = String(formData.get('visibility') ?? 'client').trim() as CaseMessageVisibility;

  if (!applicationId || !body) return { error: 'Message cannot be empty.' };
  if (visibility !== 'internal' && visibility !== 'client') return { error: 'Invalid visibility.' };

  const supabase = await createClient();
  if (!supabase) return { error: 'Configuration missing.' };
  const { data: app, error: appError } = await supabase
    .from('travel_applications')
    .select('id, client_id, destination')
    .eq('id', applicationId)
    .maybeSingle();
  if (appError || !app) return { error: appError?.message || 'Application not found.' };

  const { error } = await supabase.from('case_messages').insert({
    travel_application_id: applicationId,
    sender_id: viewer.userId,
    sender_name: viewer.fullName ?? viewer.email,
    sender_email: viewer.email,
    body,
    visibility,
  });
  if (error) return { error: error.message };

  if (visibility === 'client' && app.client_id) {
    await createNotification({
      userId: app.client_id,
      title: 'New message from Charis Consult',
      body: snippet(body),
      type: 'travel_message',
      linkUrl: '/travel/dashboard/applications',
      metadata: { application_id: applicationId },
    });
  } else {
    await createNotificationsForAdmins({
      title: 'New internal travel note',
      body: `${viewer.fullName || viewer.email || 'A staff member'} added an internal note for ${app.destination || 'a travel application'}.`,
      type: 'travel_admin',
      linkUrl: '/admin/travel-applications',
      metadata: { application_id: applicationId },
    });
  }

  revalidatePath('/admin/travel-applications');
  revalidatePath('/travel/dashboard/applications');
  revalidatePath('/admin');
  return { success: true };
}

export async function postTravelClientMessage(
  prevState: CaseMessageFormState,
  formData: FormData,
): Promise<CaseMessageFormState> {
  const viewer = await getViewerContext();
  if (!viewer) return { error: 'You must be signed in.' };
  if (viewer.role !== 'client') return { error: 'Not allowed.' };

  const applicationId = String(formData.get('application_id') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  if (!applicationId || !body) return { error: 'Message cannot be empty.' };

  const supabase = await createClient();
  if (!supabase) return { error: 'Configuration missing.' };
  const { data: app, error: appError } = await supabase
    .from('travel_applications')
    .select('id, client_id, destination')
    .eq('id', applicationId)
    .eq('client_id', viewer.userId)
    .maybeSingle();
  if (appError || !app) return { error: appError?.message || 'Application not found.' };

  const { error } = await supabase.from('case_messages').insert({
    travel_application_id: applicationId,
    sender_id: viewer.userId,
    sender_name: viewer.fullName ?? viewer.email,
    sender_email: viewer.email,
    body,
    visibility: 'client',
  });
  if (error) return { error: error.message };

  await createNotificationsForAdmins({
    title: 'New client travel message',
    body: `${viewer.fullName || viewer.email || 'A client'} sent a message about ${app.destination || 'their application'}.`,
    type: 'travel_admin',
    linkUrl: '/admin/travel-applications',
    metadata: { application_id: applicationId, client_id: viewer.userId },
  });

  revalidatePath('/travel/dashboard/applications');
  revalidatePath('/admin/travel-applications');
  revalidatePath('/admin');
  return { success: true };
}

export async function postInteriorDesignAdminMessage(
  prevState: CaseMessageFormState,
  formData: FormData,
): Promise<CaseMessageFormState> {
  const viewer = await getViewerContext();
  if (!viewer) return { error: 'You must be signed in.' };
  if (viewer.role !== 'admin' && viewer.role !== 'agent') return { error: 'Not allowed.' };

  const requestId = String(formData.get('interior_design_request_id') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const visibility = String(formData.get('visibility') ?? 'client').trim() as CaseMessageVisibility;
  if (!requestId || !body) return { error: 'Message cannot be empty.' };
  if (visibility !== 'internal' && visibility !== 'client') return { error: 'Invalid visibility.' };

  const supabase = await createClient();
  if (!supabase) return { error: 'Configuration missing.' };
  const { data: request, error: requestError } = await supabase
    .from('interior_design_requests')
    .select('id, client_id, property_name')
    .eq('id', requestId)
    .maybeSingle();
  if (requestError || !request) {
    return { error: requestError?.message || 'Design request not found.' };
  }

  const { error } = await supabase.from('case_messages').insert({
    interior_design_request_id: requestId,
    sender_id: viewer.userId,
    sender_name: viewer.fullName ?? viewer.email,
    sender_email: viewer.email,
    body,
    visibility,
  });
  if (error) return { error: error.message };

  if (visibility === 'client') {
    await createNotification({
      userId: request.client_id,
      title: 'New message about your design request',
      body: snippet(body),
      type: 'interior_design',
      linkUrl: `/interior-design/dashboard/requests/${requestId}`,
      metadata: { request_id: requestId },
    });
  }

  revalidatePath(`/admin/interior-design/${requestId}`);
  revalidatePath(`/interior-design/dashboard/requests/${requestId}`);
  revalidatePath('/admin/interior-design');
  revalidatePath('/admin');
  return { success: true };
}

export async function postInteriorDesignClientMessage(
  prevState: CaseMessageFormState,
  formData: FormData,
): Promise<CaseMessageFormState> {
  const viewer = await getViewerContext();
  if (!viewer) return { error: 'You must be signed in.' };
  if (viewer.role !== 'client') return { error: 'Not allowed.' };

  const requestId = String(formData.get('interior_design_request_id') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  if (!requestId || !body) return { error: 'Message cannot be empty.' };

  const supabase = await createClient();
  if (!supabase) return { error: 'Configuration missing.' };
  const { data: request, error: requestError } = await supabase
    .from('interior_design_requests')
    .select('id, client_id, property_name')
    .eq('id', requestId)
    .eq('client_id', viewer.userId)
    .maybeSingle();
  if (requestError || !request) {
    return { error: requestError?.message || 'Design request not found.' };
  }

  const { error } = await supabase.from('case_messages').insert({
    interior_design_request_id: requestId,
    sender_id: viewer.userId,
    sender_name: viewer.fullName ?? viewer.email,
    sender_email: viewer.email,
    body,
    visibility: 'client',
  });
  if (error) return { error: error.message };

  const adminClient = createAdminClient();
  if (!adminClient) {
    console.error('postInteriorDesignClientMessage: SUPABASE_SERVICE_ROLE_KEY is not configured.');
  } else {
    const notification = await createNotificationsForAdmins(
      {
        title: 'New client interior design message',
        body: `${viewer.fullName || viewer.email || 'A client'} sent a message about ${request.property_name}.`,
        type: 'interior_design',
        linkUrl: `/admin/interior-design/${requestId}`,
        metadata: { request_id: requestId, client_id: viewer.userId },
      },
      adminClient,
    );
    if ('error' in notification) {
      console.error('postInteriorDesignClientMessage admin notification', notification.error);
    }
  }

  revalidatePath(`/interior-design/dashboard/requests/${requestId}`);
  revalidatePath(`/admin/interior-design/${requestId}`);
  revalidatePath('/admin/interior-design');
  revalidatePath('/admin');
  return { success: true };
}
