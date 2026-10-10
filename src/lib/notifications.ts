import { createAdminSupabaseClient } from "@/lib/supabase-admin";

export interface CreateNotificationInput {
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export async function createNotification({
  userId,
  type,
  title,
  body,
  data,
}: CreateNotificationInput) {
  const supabase = createAdminSupabaseClient();

  const { error } = await supabase.from("notifications").insert({
    user_id: userId,
    type,
    title,
    body,
    data: data ?? {},
    read: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  return true;
}
