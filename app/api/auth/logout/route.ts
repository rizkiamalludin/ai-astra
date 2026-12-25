import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/database/supabase/server";

export async function POST() {
  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return NextResponse.json(
        { error: "Gagal mengakhiri sesi." },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Konfigurasi autentikasi belum tersedia." },
      { status: 503 },
    );
  }
}
