import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/database/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      return NextResponse.json({ error: "Silakan masuk." }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("user_memories")
      .select("id, content, category, is_enabled, created_at, updated_at")
      .eq("user_id", auth.user.id)
      .order("updated_at", { ascending: false })
      .limit(100);

    if (error) throw error;
    return NextResponse.json({ memories: data ?? [] });
  } catch {
    return NextResponse.json({ error: "Memori gagal dimuat." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("content" in body)) {
    return NextResponse.json({ error: "Isi memori wajib diisi." }, { status: 400 });
  }

  const content = (body as { content: unknown }).content;
  const category = (body as { category?: unknown }).category ?? "general";

  if (
    typeof content !== "string" ||
    content.trim().length === 0 ||
    content.length > 4000 ||
    typeof category !== "string" ||
    category.length > 60
  ) {
    return NextResponse.json({ error: "Isi atau kategori memori tidak valid." }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      return NextResponse.json({ error: "Silakan masuk." }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("user_memories")
      .insert({
        user_id: auth.user.id,
        content: content.trim(),
        category: category.trim() || "general",
        source: "user",
      })
      .select("id, content, category, is_enabled, created_at")
      .single();

    if (error) throw error;
    return NextResponse.json({ memory: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Memori gagal disimpan." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID memori wajib diisi." }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      return NextResponse.json({ error: "Silakan masuk." }, { status: 401 });
    }

    const { error } = await supabase
      .from("user_memories")
      .delete()
      .eq("id", id)
      .eq("user_id", auth.user.id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Memori gagal dihapus." }, { status: 500 });
  }
}
