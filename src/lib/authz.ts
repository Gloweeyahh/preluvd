import { createAdminSupabaseClient } from "@/lib/supabase-admin";
import { createServerSupabaseClient } from "@/lib/supabase-server";

export async function getAuthenticatedContext() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return { supabase, user: null };
  return { supabase, user };
}

export async function getAdminStatus(userId: string): Promise<boolean | null> {
  try {
    const admin = createAdminSupabaseClient();
    const { data: profile, error } = await admin
      .from("profiles")
      .select("is_admin")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("[authz] Could not verify admin status.", {
        code: error.code,
        message: error.message,
      });
      return null;
    }

    return profile?.is_admin === true;
  } catch (error) {
    console.error("[authz] Admin status request failed.", error);
    return null;
  }
}

export async function requireAdmin() {
  const { supabase, user } = await getAuthenticatedContext();
  if (!user) throw new Error("You must be signed in.");

  const isAdmin = await getAdminStatus(user.id);
  if (isAdmin === null) throw new Error("Unable to verify administrator access.");
  if (!isAdmin) {
    throw new Error("You are not authorised to perform this action.");
  }

  return { supabase, user };
}
