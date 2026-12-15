import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function getAuthenticatedContext() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase, user: null };
  }

  return { supabase, user };
}

export async function requireAdmin() {
  const { supabase, user } = await getAuthenticatedContext();

  if (!user) {
    throw new Error("You must be signed in.");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (error || profile?.is_admin !== true) {
    throw new Error("You are not authorised to perform this action.");
  }

  return { supabase, user };
}
