'use server';

import { revalidatePath } from 'next/cache';
import { getViewerContext } from '@/lib/supabase/dashboard-access';
import { createClient } from '@/lib/supabase/server';

export async function markTravelNotificationsRead() {
  const viewer = await getViewerContext();
  if (!viewer) return { success: false };

  const supabase = await createClient();
  if (!supabase) return { success: false };
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', viewer.userId)
    .eq('is_read', false);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/travel/dashboard');
  revalidatePath('/travel/dashboard/updates');
  revalidatePath('/travels/dashboard');
  revalidatePath('/travels/dashboard/updates');
  return { success: true };
}

export async function markTravelNotificationRead(notificationId: string) {
  const viewer = await getViewerContext();
  if (!viewer) return { success: false };
  if (!notificationId.trim()) return { success: false };

  const supabase = await createClient();
  if (!supabase) return { success: false };

  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('user_id', viewer.userId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/travel/dashboard');
  revalidatePath('/travel/dashboard/updates');
  revalidatePath('/travels/dashboard');
  revalidatePath('/travels/dashboard/updates');
  return { success: true };
}
