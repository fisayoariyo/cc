'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { hasClientService, getViewerContext } from '@/lib/supabase/dashboard-access';
import { createNotificationsForAdmins } from '@/lib/supabase/notifications';

export type InteriorDesignRequestFormState = { error: string } | null;

export async function createInteriorDesignRequest(
  _previousState: InteriorDesignRequestFormState,
  formData: FormData,
): Promise<InteriorDesignRequestFormState> {
  const viewer = await getViewerContext();
  if (!viewer) return { error: 'You must be signed in.' };
  if (viewer.role !== 'client') return { error: 'Only clients can create design requests.' };
  if (!(await hasClientService(viewer.userId, 'interior_design'))) {
    return { error: 'Add the Interior Design service to your dashboard before starting a request.' };
  }

  const propertyName = String(formData.get('property_name') ?? '').trim();
  const propertyAddress = String(formData.get('property_address') ?? '').trim();
  const propertyType = String(formData.get('property_type') ?? '').trim();
  const rooms = String(formData.get('rooms') ?? '').trim();
  const projectScope = String(formData.get('project_scope') ?? '').trim();
  const stylePreferences = String(formData.get('style_preferences') ?? '').trim();
  const budgetRange = String(formData.get('budget_range') ?? '').trim();
  const timeline = String(formData.get('timeline') ?? '').trim();
  const additionalNotes = String(formData.get('additional_notes') ?? '').trim();

  if (!propertyName || !propertyAddress || !propertyType || !rooms || !projectScope) {
    return { error: 'Complete the required property and project details.' };
  }
  if (
    propertyName.length > 120 ||
    propertyAddress.length > 300 ||
    propertyType.length > 80 ||
    rooms.length > 500 ||
    projectScope.length > 3000 ||
    stylePreferences.length > 1000 ||
    budgetRange.length > 120 ||
    timeline.length > 120 ||
    additionalNotes.length > 2000
  ) {
    return { error: 'Some details are too long. Shorten them and try again.' };
  }

  const supabase = await createClient();
  if (!supabase) return { error: 'Configuration missing.' };

  const { data: request, error } = await supabase
    .from('interior_design_requests')
    .insert({
      client_id: viewer.userId,
      property_name: propertyName,
      property_address: propertyAddress,
      property_type: propertyType,
      rooms,
      project_scope: projectScope,
      style_preferences: stylePreferences || null,
      budget_range: budgetRange || null,
      timeline: timeline || null,
      additional_notes: additionalNotes || null,
    })
    .select('id')
    .maybeSingle();

  if (error) return { error: error.message };
  if (!request?.id) return { error: 'Could not create the design request. Please try again.' };

  const adminClient = createAdminClient();
  if (!adminClient) {
    console.error('createInteriorDesignRequest: SUPABASE_SERVICE_ROLE_KEY is not configured.');
  } else {
    const notification = await createNotificationsForAdmins(
      {
        title: 'New interior design request',
        body: `${viewer.fullName || viewer.email || 'A client'} submitted a request for ${propertyName}.`,
        type: 'interior_design',
        linkUrl: `/admin/interior-design/${request.id}`,
        metadata: { request_id: request.id, client_id: viewer.userId },
      },
      adminClient,
    );
    if ('error' in notification) {
      console.error('createInteriorDesignRequest admin notification', notification.error);
    }
  }

  revalidatePath('/interior-design/dashboard');
  revalidatePath('/admin/interior-design');
  revalidatePath('/admin');
  redirect(`/interior-design/dashboard/requests/${request.id}`);
}
