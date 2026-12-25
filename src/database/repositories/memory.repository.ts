import type { SupabaseClient } from "@supabase/supabase-js";
import type { UserMemory } from "@/memory/memory-manager";

export async function getActiveMemories(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserMemory[]> {
  const { data, error } = await supabase
    .from("user_memories")
    .select("content, category")
    .eq("user_id", userId)
    .eq("is_enabled", true)
    .order("updated_at", { ascending: false })
    .limit(20);

  if (error) throw new Error("Gagal memuat memori pengguna.");

  return (data ?? []) as UserMemory[];
}
