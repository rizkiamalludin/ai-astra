import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

function rejectUnverifiableDownloadLinks(reply: string): string {
  if (/sandbox:\/\/mnt\/data|sandbox:\/|\/mnt\/data\//i.test(reply)) {
    return "ORION belum dapat menyediakan tautan unduhan yang valid. Sistem belum memverifikasi bahwa file benar-benar dibuat dan tersimpan pada penyimpanan yang dapat diakses pengguna. Silakan coba lagi setelah fitur pembuatan dan penyimpanan file tersedia.";
  }
  return reply;
}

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

  const endpoint = process.env.ORION_CORE_ENGINE_URL || process.env.ASTRA_CORE_ENGINE_URL;
  if (!endpoint) {
    return NextResponse.json({
      reply: "Mode demo ORION AI aktif. Mesin AI belum terhubung. Atur endpoint Core Engine pada environment server untuk mengaktifkan jawaban AI.",
      demo: true,
    });
  }

  const conversation = messages
    .map(({ role, content }) => `${role === "user" ? "Pengguna" : "ORION AI"}: ${content}`)
    .join("\n\n");

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "text/plain, application/json" },
      body: JSON.stringify({ message: conversation }),
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
    if (!upstream.ok) {
      return NextResponse.json({ error: "Core Engine sedang tidak dapat memproses permintaan." }, { status: 502 });
    }

    const responseText = await upstream.text();
    let reply = responseText.trim();
    try {
      const parsed: unknown = JSON.parse(responseText);
      if (parsed && typeof parsed === "object") {
        const record = parsed as Record<string, unknown>;
        const candidate = [record.reply, record.response, record.text].find((value) => typeof value === "string");
        if (typeof candidate === "string") reply = candidate.trim();
      }
    } catch {
      // Make WebhookRespond currently returns plain text.
    }

    if (!reply) return NextResponse.json({ error: "Core Engine mengembalikan jawaban kosong." }, { status: 502 });
    return NextResponse.json({ reply: rejectUnverifiableDownloadLinks(reply), demo: false });
  } catch {
    return NextResponse.json({ error: "Koneksi ke Core Engine gagal atau melewati batas waktu." }, { status: 502 });
  }
}
