import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  let body: { messages?: ChatMessage[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
    return NextResponse.json({ error: "Riwayat percakapan tidak valid." }, { status: 400 });
  }
  if (messages.some((m) => !m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 12000)) {
    return NextResponse.json({ error: "Pesan tidak valid atau terlalu panjang." }, { status: 400 });
  }

  const endpoint = process.env.ASTRA_CORE_ENGINE_URL;
  if (!endpoint) {
    return NextResponse.json({
      reply: "Mode demo ASTRA aktif. Antarmuka sudah berjalan, tetapi mesin AI belum terhubung. Tambahkan ASTRA_CORE_ENGINE_URL pada environment server untuk mengaktifkan respons dari Core Engine.",
      demo: true,
    });
  }

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    if (!upstream.ok) {
      return NextResponse.json({ error: "Core Engine sedang tidak dapat memproses permintaan." }, { status: 502 });
    }
    const data: unknown = await upstream.json();
    const record = data as Record<string, unknown>;
    const reply = typeof record.reply === "string" ? record.reply : typeof record.response === "string" ? record.response : typeof record.text === "string" ? record.text : null;
    if (!reply) return NextResponse.json({ error: "Format respons Core Engine tidak dikenali." }, { status: 502 });
    return NextResponse.json({ reply, demo: false });
  } catch {
    return NextResponse.json({ error: "Koneksi ke Core Engine gagal atau melewati batas waktu." }, { status: 502 });
  }
}