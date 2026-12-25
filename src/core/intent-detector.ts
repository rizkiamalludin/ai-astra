export type OrionIntent =
  | "general"
  | "analysis"
  | "research"
  | "writing"
  | "file"
  | "image"
  | "video"
  | "social";

export function detectIntent(message: string): OrionIntent {
  const text = message.toLocaleLowerCase();

  if (/\b(video|animasi|klip|film pendek)\b/.test(text)) return "video";
  if (/\b(gambar|ilustrasi|poster|logo|image)\b/.test(text)) return "image";
  if (/\b(instagram|tiktok|youtube|media sosial|unggah|posting)\b/.test(text)) return "social";
  if (/\b(file|dokumen|pdf|docx|xlsx|lampiran)\b/.test(text)) return "file";
  if (/\b(riset|penelitian|sumber|referensi|terbaru|berita)\b/.test(text)) return "research";
  if (/\b(analisis|evaluasi|bandingkan|strategi|risiko|logika)\b/.test(text)) return "analysis";
  if (/\b(tulis|buatkan|susun|revisi|parafrase|email|artikel)\b/.test(text)) return "writing";

  return "general";
}

export function getIntentGuidance(intent: OrionIntent): string {
  const guidance: Record<OrionIntent, string> = {
    general: "Tangani sebagai percakapan umum. Jangan mengklaim tool eksternal telah digunakan.",
    analysis: "Susun analisis berdasarkan asumsi, bukti, risiko, dan kesimpulan. Uji argumen pengguna.",
    research: "Bedakan pengetahuan yang tersedia dari riset web langsung. Jangan mengarang sitasi atau informasi terbaru.",
    writing: "Sesuaikan struktur dan nada dengan tujuan tulisan. Jangan mengarang fakta atau komitmen.",
    file: "Jika file belum tersedia dalam konteks, minta pengguna mengunggahnya. Jangan mengaku telah membaca lampiran.",
    image: "Jika generator gambar belum terhubung, jelaskan bahwa pembuatan gambar belum tersedia.",
    video: "Jika generator video belum terhubung, jelaskan bahwa pembuatan video belum tersedia.",
    social: "Jangan mengklaim telah memublikasikan apa pun. Tindakan publikasi memerlukan integrasi resmi dan persetujuan eksplisit.",
  };

  return guidance[intent];
}
