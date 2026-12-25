import { NextResponse } from "next/server";
import { runOrion } from "@/core/orchestrator";
import { validateChatMessages } from "@/core/safety";
import {
  createConversation,
  findConversation,
  insertMessage,
  insertUsageLog,
  touchConversation,
} from "@/database/repositories/chat.repository";
import { createSupabaseServerClient } from "@/database/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("messages" in body)) {
    return NextResponse.json({ error: "Properti messages wajib diisi." }, { status: 400 });
  }

  let messages;
  try {
    messages = validateChatMessages((body as { messages: unknown }).messages);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Pesan tidak valid." },
      { status: 400 },
    );
  }

  const requestedConversationId = (body as { conversationId?: unknown }).conversationId;
  if (
    requestedConversationId !== undefined &&
    requestedConversationId !== null &&
    typeof requestedConversationId !== "string"
  ) {
    return NextResponse.json({ error: "ID percakapan tidak valid." }, { status: 400 });
  }

  let supabase;
  let user;

  try {
    supabase = await createSupabaseServerClient();
    const auth = await supabase.auth.getUser();
    user = auth.data.user;

    if (auth.error || !user) {
      return NextResponse.json(
        { error: "Silakan masuk untuk menggunakan ORION AI.", code: "AUTH_REQUIRED" },
        { status: 401 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Autentikasi belum dikonfigurasi. Hubungkan project Supabase ORION." },
      { status: 503 },
    );
  }

  let conversationId: string;

  try {
    if (typeof requestedConversationId === "string") {
      const existing = await findConversation(
        supabase,
        user.id,
        requestedConversationId,
      );

      if (!existing) {
        return NextResponse.json({ error: "Percakapan tidak ditemukan." }, { status: 404 });
      }

      conversationId = existing.id;
    } else {
      const firstUserMessage = messages.find((message) => message.role === "user");
      conversationId = (
        await createConversation(
          supabase,
          user.id,
          firstUserMessage?.content ?? "Percakapan baru",
        )
      ).id;
    }

    const lastMessage = messages[messages.length - 1];
    await insertMessage(supabase, {
      conversationId,
      userId: user.id,
      role: "user",
      content: lastMessage.content,
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyiapkan atau menyimpan percakapan." },
      { status: 500 },
    );
  }

  const startedAt = Date.now();
  let result;

  try {
    result = await runOrion(messages);
  } catch {
    return NextResponse.json(
      { error: "Mesin AI gagal memproses pesan. Periksa konfigurasi provider dan coba lagi." },
      { status: 502 },
    );
  }

  try {
    await insertMessage(supabase, {
      conversationId,
      userId: user.id,
      role: "assistant",
      content: result.content,
      model: result.model,
    });

    await touchConversation(supabase, conversationId, user.id);

    await insertUsageLog(supabase, {
      userId: user.id,
      conversationId,
      provider: process.env.ORION_MODEL_PROVIDER ?? "external",
      model: result.model,
      inputTokens: result.usage?.inputTokens,
      outputTokens: result.usage?.outputTokens,
      durationMs: Date.now() - startedAt,
    }).catch(() => undefined);
  } catch {
    return NextResponse.json(
      { error: "Jawaban dibuat, tetapi gagal disimpan ke riwayat percakapan." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    reply: result.content,
    model: result.model,
    usage: result.usage ?? null,
    conversationId,
  });
}
