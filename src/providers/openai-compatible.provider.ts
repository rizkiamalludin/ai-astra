import type { ChatMessage, ModelResult } from "@/types/chat";
import type { ModelProvider } from "./provider.interface";

type ChatCompletionResponse = {
  model?: string;
  choices?: Array<{ message?: { content?: string | null } }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
};

export class OpenAICompatibleProvider implements ModelProvider {
  readonly name = "external";

  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string,
    private readonly model: string,
  ) {}

  async generate(
    messages: readonly ChatMessage[],
    systemInstruction: string,
  ): Promise<ModelResult> {
    const response = await fetch(
      `${this.baseUrl.replace(/\/+$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: "system", content: systemInstruction },
            ...messages,
          ],
          temperature: 0.4,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(60_000),
      },
    );

    if (!response.ok) {
      throw new Error(
        response.status === 429
          ? "Batas penggunaan model tercapai. Coba lagi nanti."
          : "Penyedia model eksternal gagal memproses permintaan.",
      );
    }

    const data = (await response.json()) as ChatCompletionResponse;
    const content = data.choices?.[0]?.message?.content?.trim();

    if (!content) {
      throw new Error("Penyedia model mengembalikan jawaban kosong.");
    }

    return {
      content,
      model: data.model ?? this.model,
      usage: {
        inputTokens: data.usage?.prompt_tokens,
        outputTokens: data.usage?.completion_tokens,
      },
    };
  }
}
