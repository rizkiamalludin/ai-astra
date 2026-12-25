import { ORION_SYSTEM_INSTRUCTIONS } from "./instructions";
import { validateChatMessages } from "./safety";
import { getModelProvider } from "@/providers/provider-registry";
import type { ChatMessage, ModelResult } from "@/types/chat";

export async function runOrion(
  input: unknown,
): Promise<ModelResult> {
  const messages: ChatMessage[] = validateChatMessages(input);
  const provider = getModelProvider();

  return provider.generate(messages, ORION_SYSTEM_INSTRUCTIONS);
}
