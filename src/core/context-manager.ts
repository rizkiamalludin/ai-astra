import type { ChatMessage } from "@/types/chat";

const MAX_CONTEXT_MESSAGES = 30;

export function prepareConversationContext(
  messages: readonly ChatMessage[],
): ChatMessage[] {
  return messages.slice(-MAX_CONTEXT_MESSAGES);
}
