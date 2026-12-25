import { ORION_SYSTEM_INSTRUCTIONS } from "./instructions";
import { prepareConversationContext } from "./context-manager";
import { detectIntent, getIntentGuidance } from "./intent-detector";
import { validateChatMessages } from "./safety";
import { buildMemoryContext, type UserMemory } from "@/memory/memory-manager";
import { getModelProvider } from "@/providers/provider-registry";
import type { ChatMessage, ModelResult } from "@/types/chat";

export async function runOrion(
  input: unknown,
  memories: readonly UserMemory[] = [],
): Promise<ModelResult> {
  const validatedMessages: ChatMessage[] = validateChatMessages(input);
  const messages = prepareConversationContext(validatedMessages);
  const latestUserMessage = messages[messages.length - 1]?.content ?? "";
  const intent = detectIntent(latestUserMessage);
  const memoryContext = buildMemoryContext(memories);

  const systemInstruction = [
    ORION_SYSTEM_INSTRUCTIONS,
    `KATEGORI PERMINTAAN: ${intent}. ${getIntentGuidance(intent)}`,
    memoryContext,
  ]
    .filter(Boolean)
    .join("\n\n");

  return getModelProvider().generate(messages, systemInstruction);
}
