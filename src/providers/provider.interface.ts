import type { ChatMessage, ModelResult } from "@/types/chat";

export interface ModelProvider {
  readonly name: string;
  generate(
    messages: readonly ChatMessage[],
    systemInstruction: string,
  ): Promise<ModelResult>;
}
