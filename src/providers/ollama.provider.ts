import type { ChatMessage, ModelResult } from "@/types/chat";
import type { ModelProvider } from "./provider.interface";

type OllamaResponse = {
  model?: string;
  message?: { content?: string };
  prompt_eval_count?: number;
  eval_count?: number;
};

export class OllamaProvider implements ModelProvider {
  readonly name = "local";

  constructor(
    private readonly baseUrl: string,
    private readonly model: string,
  ) {}

  async generate(
    messages: readonly ChatMessage[],
    systemInstruction: string,
  ): Promise<ModelResult> {
    const response = await fetch(
      `${this.baseUrl.replace(/\/+$/, "")}/api/chat`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.model,
          stream: false,
          messages: [
            { role: "system", content: systemInstruction },
            ...messages,
          ],
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(120_000),
      },
    );

    if (!response.ok) {
      throw new Error("Model lokal tidak dapat dijangkau atau gagal memproses permintaan.");
    }

    const data = (await response.json()) as OllamaResponse;
    const content = data.message?.content?.trim();

    if (!content) {
      throw new Error("Model lokal mengembalikan jawaban kosong.");
    }

    return {
      content,
      model: data.model ?? this.model,
      usage: {
        inputTokens: data.prompt_eval_count,
        outputTokens: data.eval_count,
      },
    };
  }
}
