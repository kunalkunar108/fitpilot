import type { SupabaseClient } from "@supabase/supabase-js";

export async function getGymContext(supabase: SupabaseClient) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return { user: null, gymId: null, role: null, error: userError ?? new Error("Not authenticated") };
  }

  const { data: membership, error } = await supabase
    .from("gym_user_roles")
    .select("gym_id, role")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) return { user, gymId: null, role: null, error };
  return { user, gymId: membership?.gym_id ?? null, role: membership?.role ?? null, error: null };
}
