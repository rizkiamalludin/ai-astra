import type { SupabaseClient } from "@supabase/supabase-js";

type ConversationRow = {
  id: string;
  user_id: string;
};

export async function findConversation(
  supabase: SupabaseClient,
  userId: string,
  conversationId: string,
): Promise<ConversationRow | null> {
  const { data, error } = await supabase
    .from("conversations")
    .select("id, user_id")
    .eq("id", conversationId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw new Error("Gagal memuat percakapan.");
  return data;
}

export async function createConversation(
  supabase: SupabaseClient,
  userId: string,
  title: string,
): Promise<ConversationRow> {
  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_id: userId, title: title.slice(0, 120) })
    .select("id, user_id")
    .single();

  if (error || !data) throw new Error("Gagal membuat percakapan.");
  return data;
}

export async function insertMessage(
  supabase: SupabaseClient,
  input: {
    conversationId: string;
    userId: string;
    role: "user" | "assistant";
    content: string;
    model?: string;
  },
): Promise<void> {
  const { error } = await supabase.from("messages").insert({
    conversation_id: input.conversationId,
    user_id: input.userId,
    role: input.role,
    content: input.content,
    model: input.model ?? null,
  });

  if (error) throw new Error("Gagal menyimpan pesan.");
}

export async function touchConversation(
  supabase: SupabaseClient,
  conversationId: string,
  userId: string,
): Promise<void> {
  const { error } = await supabase
    .from("conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", conversationId)
    .eq("user_id", userId);

  if (error) throw new Error("Gagal memperbarui percakapan.");
}

export async function insertUsageLog(
  supabase: SupabaseClient,
  input: {
    userId: string;
    conversationId: string;
    provider: string;
    model: string;
    inputTokens?: number;
    outputTokens?: number;
    durationMs: number;
  },
): Promise<void> {
  const { error } = await supabase.from("usage_logs").insert({
    user_id: input.userId,
    conversation_id: input.conversationId,
    provider: input.provider,
    model: input.model,
    input_tokens: input.inputTokens ?? null,
    output_tokens: input.outputTokens ?? null,
    duration_ms: input.durationMs,
  });

  if (error) throw new Error("Gagal mencatat penggunaan model.");
}
