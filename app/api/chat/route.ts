import { NextResponse } from "next/server";
import { runOrion } from "@/core/orchestrator";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object" || !("messages" in body)) {
    return NextResponse.json(
      { error: "Properti messages wajib diisi." },
      { status: 400 },
    );
  }

  try {
    const result = await runOrion((body as { messages: unknown }).messages);

    return NextResponse.json({
      reply: result.content,
      model: result.model,
      usage: result.usage ?? null,
      demo: false,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Permintaan ORION gagal diproses.";

    const isValidationError =
      message.includes("Riwayat") ||
      message.includes("Format pesan") ||
      message.includes("Pesan kosong") ||
      message.includes("Total percakapan") ||
      message.includes("Pesan terakhir");

    const isConfigurationError =
      message.includes("belum diatur") ||
      message.includes("Konfigurasi model") ||
      message.includes("ORION_MODEL_PROVIDER");

    return NextResponse.json(
      {
        error: isValidationError
          ? message
          : isConfigurationError
            ? message
            : "Mesin AI tidak dapat memproses permintaan saat ini.",
      },
      {
        status: isValidationError ? 400 : isConfigurationError ? 503 : 502,
      },
    );
  }
}
