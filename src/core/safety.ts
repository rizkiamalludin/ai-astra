import type { ChatMessage } from "@/types/chat";

export const MAX_MESSAGES = 40;
export const MAX_MESSAGE_LENGTH = 12_000;
export const MAX_TOTAL_CHARACTERS = 60_000;

export function validateChatMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_MESSAGES) {
    throw new Error("Riwayat percakapan tidak valid.");
  }

  let totalCharacters = 0;
  const messages: ChatMessage[] = [];

  for (const item of value) {
    if (
      !item ||
      typeof item !== "object" ||
      !("role" in item) ||
      !("content" in item)
    ) {
      throw new Error("Format pesan tidak valid.");
    }

    const candidate = item as Record<string, unknown>;
    if (
      (candidate.role !== "user" && candidate.role !== "assistant") ||
      typeof candidate.content !== "string"
    ) {
      throw new Error("Format pesan tidak valid.");
    }

    const content = candidate.content.trim();
    if (!content || content.length > MAX_MESSAGE_LENGTH) {
      throw new Error("Pesan kosong atau melebihi batas panjang.");
    }

    totalCharacters += content.length;
    if (totalCharacters > MAX_TOTAL_CHARACTERS) {
      throw new Error("Total percakapan terlalu panjang.");
    }

    messages.push({ role: candidate.role, content });
  }

  if (messages[messages.length - 1]?.role !== "user") {
    throw new Error("Pesan terakhir harus berasal dari pengguna.");
  }

  return messages;
}
