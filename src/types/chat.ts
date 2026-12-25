export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type ModelUsage = {
  inputTokens?: number;
  outputTokens?: number;
};

export type ModelResult = {
  content: string;
  model: string;
  usage?: ModelUsage;
};

export type ModelProviderName = "external" | "local";
