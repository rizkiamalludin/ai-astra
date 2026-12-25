import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  const provider = process.env.ORION_MODEL_PROVIDER ?? "external";
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

  const modelConfigured =
    provider === "local"
      ? Boolean(process.env.ORION_LOCAL_MODEL_NAME)
      : Boolean(
          process.env.ORION_MODEL_BASE_URL &&
          process.env.ORION_MODEL_API_KEY &&
          process.env.ORION_MODEL_NAME,
        );

  return NextResponse.json({
    service: "ORION AI",
    status: "ok",
    core: "configured",
    provider,
    modelConfigured,
    supabaseConfigured,
  });
}
