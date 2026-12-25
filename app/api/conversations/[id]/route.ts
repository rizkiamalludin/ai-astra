import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/database/supabase/server";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const supabase = await createSupabaseServerClient();
    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      return NextResponse.json({ error: "Silakan masuk.", code: "AUTH_REQUIRED" }, { status: 401 });
    }

    const { data: conversation, error: conversationError } = await supabase
      .from("conversations")
      .select("id, title, created_at, updated_at")
      .eq("id", id)
      .eq("user_id", auth.user.id)
      .maybeSingle();

    if (conversationError) throw conversationError;
    if (!conversation) {
      return NextResponse.json({ error: "Percakapan tidak ditemukan." }, { status: 404 });
    }

    const { data: messages, error: messagesError } = await supabase
      .from("messages")
      .select("id, role, content, created_at")
      .eq("conversation_id", id)
      .eq("user_id", auth.user.id)
      .in("role", ["user", "assistant"])
      .order("created_at", { ascending: true })
      .limit(200);

    if (messagesError) throw messagesError;

    return NextResponse.json({ conversation, messages: messages ?? [] });
  } catch {
    return NextResponse.json(
      { error: "Percakapan gagal dimuat." },
      { status: 503 },
    );
  }
}
