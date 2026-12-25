import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/database/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      return NextResponse.json({ error: "Silakan masuk.", code: "AUTH_REQUIRED" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("conversations")
      .select("id, title, created_at, updated_at")
      .eq("user_id", auth.user.id)
      .order("updated_at", { ascending: false })
      .limit(50);

    if (error) throw error;
    return NextResponse.json({ conversations: data ?? [] });
  } catch {
    return NextResponse.json(
      { error: "Riwayat percakapan belum dapat dimuat." },
      { status: 503 },
    );
  }
}
