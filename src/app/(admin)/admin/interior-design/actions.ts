'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { getViewerContext } from '@/lib/supabase/dashboard-access';
import { createNotification } from '@/lib/supabase/notifications';
import { INTERIOR_DESIGN_STAGES, interiorDesignStageLabel } from '@/lib/interior-design-stages';

export async function updateInteriorDesignStage(requestId: string, stageKey: string, note?: string) {
  const viewer = await getViewerContext();
  if (!viewer) return { error: 'Not signed in.' };
  if (viewer.role !== 'admin') return { error: 'Not allowed.' };

  const supabase = await createClient();
  if (!supabase) return { error: 'Configuration missing.' };

  if (!INTERIOR_DESIGN_STAGES.some((stage) => stage.value === stageKey)) {
    return { error: 'Invalid stage.' };
  }
  if ((note?.trim().length ?? 0) > 2000) return { error: 'Client note must be 2,000 characters or fewer.' };

  const { data: request, error: requestError } = await supabase
    .from('interior_design_requests')
    .select('id, client_id, property_name')
    .eq('id', requestId)
    .maybeSingle();
  if (requestError || !request) {
    return { error: requestError?.message || 'Design request not found.' };
  }

  const { error: updateError } = await supabase
    .from('interior_design_requests')
    .update({ current_stage: stageKey })
    .eq('id', requestId);
  if (updateError) return { error: updateError.message };

  const { error: historyError } = await supabase.from('interior_design_stage_history').insert({
    request_id: requestId,
    stage_key: stageKey,
    stage_label: interiorDesignStageLabel(stageKey),
    note_to_client: note?.trim() || null,
    changed_by: viewer.userId,
  });
  if (historyError) return { error: historyError.message };

  const notification = await createNotification({
    userId: request.client_id,
    type: 'interior_design',
    title: `Design request updated: ${interiorDesignStageLabel(stageKey)}`,
    body: note?.trim() || `${request.property_name} is now at the ${interiorDesignStageLabel(stageKey).toLowerCase()} stage.`,
    linkUrl: `/interior-design/dashboard/requests/${requestId}`,
    metadata: { request_id: requestId, stage: stageKey },
  });
  if ('error' in notification) {
    console.error('updateInteriorDesignStage client notification', notification.error);
  }

  revalidatePath('/admin/interior-design');
  revalidatePath(`/admin/interior-design/${requestId}`);
  revalidatePath('/interior-design/dashboard');
  revalidatePath(`/interior-design/dashboard/requests/${requestId}`);
  revalidatePath('/admin');
  return { ok: true };
}
