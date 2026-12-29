// The only AI providers Hive will call. A key is tied to its provider's address,
// so a member cannot point a request anywhere else.

export type ProviderId = "deepseek" | "openrouter";

export type Model = {
  id: string;
  readsPictures: boolean;
  /** Keeps thinking off, or low where it cannot be off. It is billed and eats the reply's room. */
  quiet: Record<string, unknown>;
  /** Extra room for a model that must think. */
  spare?: number;
};

export type Provider = {
  id: ProviderId;
  name: string;
  base: string;
  /** The Hive's own key. */
  env: string;
  /** A call that needs a valid key and costs nothing. */
  checkPath: string;
  models: Model[];
};

// Model names, picture support and thinking settings from the providers' own docs and lists, 2026-12-30.
const off = { thinking: { type: "disabled" } };
const none = { reasoning: { effort: "none" } };
export const providers: Record<ProviderId, Provider> = {
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    base: "https://api.deepseek.com",
    env: "DEEPSEEK_API_KEY",
    checkPath: "/models",
    models: [
      { id: "deepseek-flash", readsPictures: true, quiet: off },
      { id: "deepseek-v4-pro", readsPictures: false, quiet: off },
    ],
  },
  openrouter: {
    id: "openrouter",
    name: "OpenRouter",
    base: "https://openrouter.ai/api/v1",
    env: "OPENROUTER_API_KEY",
    checkPath: "/key",
    models: [
      { id: "deepseek/deepseek-v4.1-flash", readsPictures: true, quiet: none },
      { id: "openai/gpt-6-luna", readsPictures: true, quiet: none },
      { id: "google/gemini-3.8-flash", readsPictures: true, quiet: { reasoning: { effort: "low" } }, spare: 1200 },
    ],
  },
};

export const isProvider = (id: string): id is ProviderId => Object.hasOwn(providers, id);

export const findModel = (provider: ProviderId, id: string): Model | undefined =>
  providers[provider].models.find((model) => model.id === id);
