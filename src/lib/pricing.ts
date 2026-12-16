import type { ModelPricing } from "./types";

/**
 * SEED DATA — NOT YET VERIFIED.
 * These values come from the author's memory of public price pages and are likely
 * out of date. Phase 2 task: check every row against its pricingUrl, update the
 * numbers and model names, then set checkedOn to the date you verified it and
 * record it in PRICING_SOURCES.md. Prices are USD per 1M tokens.
 */
const URL = {
  openai: "https://openai.com/api/pricing/",
  anthropic: "https://docs.claude.com/en/docs/about-claude/pricing",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://mistral.ai/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing",
  groq: "https://groq.com/pricing",
};

export const MODELS: ModelPricing[] = [
  // OpenAI
  { id: "gpt-5", provider: "openai", name: "GPT-5", inputPerM: 1.25, outputPerM: 10, cacheReadPerM: 0.125, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 3, pricingUrl: URL.openai, checkedOn: null },
  { id: "gpt-5-mini", provider: "openai", name: "GPT-5 mini", inputPerM: 0.25, outputPerM: 2, cacheReadPerM: 0.025, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.openai, checkedOn: null },
  { id: "gpt-5-nano", provider: "openai", name: "GPT-5 nano", inputPerM: 0.05, outputPerM: 0.4, cacheReadPerM: 0.005, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 1, pricingUrl: URL.openai, checkedOn: null },

  // Anthropic
  { id: "claude-opus-4-5", provider: "anthropic", name: "Claude Opus 4.5", inputPerM: 5, outputPerM: 25, cacheReadPerM: 0.5, cacheWritePerM: 6.25, batchDiscount: 0.5, batchStacksWithCache: true, defaultTier: 3, pricingUrl: URL.anthropic, checkedOn: null },
  { id: "claude-sonnet-4-5", provider: "anthropic", name: "Claude Sonnet 4.5", inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.3, cacheWritePerM: 3.75, batchDiscount: 0.5, batchStacksWithCache: true, defaultTier: 3, pricingUrl: URL.anthropic, checkedOn: null },
  { id: "claude-haiku-4-5", provider: "anthropic", name: "Claude Haiku 4.5", inputPerM: 1, outputPerM: 5, cacheReadPerM: 0.1, cacheWritePerM: 1.25, batchDiscount: 0.5, batchStacksWithCache: true, defaultTier: 2, pricingUrl: URL.anthropic, checkedOn: null },

  // Google
  { id: "gemini-2.5-pro", provider: "google", name: "Gemini 2.5 Pro", inputPerM: 1.25, outputPerM: 10, cacheReadPerM: 0.125, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 3, pricingUrl: URL.google, checkedOn: null },
  { id: "gemini-2.5-flash", provider: "google", name: "Gemini 2.5 Flash", inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.google, checkedOn: null },
  { id: "gemini-2.5-flash-lite", provider: "google", name: "Gemini 2.5 Flash-Lite", inputPerM: 0.1, outputPerM: 0.4, cacheReadPerM: 0.01, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 1, pricingUrl: URL.google, checkedOn: null },

  // Mistral (no prompt caching assumed)
  { id: "mistral-large", provider: "mistral", name: "Mistral Large", inputPerM: 2, outputPerM: 6, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.mistral, checkedOn: null },
  { id: "mistral-medium", provider: "mistral", name: "Mistral Medium", inputPerM: 0.4, outputPerM: 2, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.mistral, checkedOn: null },
  { id: "mistral-small", provider: "mistral", name: "Mistral Small", inputPerM: 0.1, outputPerM: 0.3, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 1, pricingUrl: URL.mistral, checkedOn: null },

  // DeepSeek (only two API models; no separate "smallest" model — note this in PRICING_SOURCES.md)
  { id: "deepseek-reasoner", provider: "deepseek", name: "DeepSeek Reasoner", inputPerM: 0.28, outputPerM: 0.42, cacheReadPerM: 0.028, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.deepseek, checkedOn: null },
  { id: "deepseek-chat", provider: "deepseek", name: "DeepSeek Chat", inputPerM: 0.28, outputPerM: 0.42, cacheReadPerM: 0.028, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.deepseek, checkedOn: null },

  // Open-weight models on Groq
  { id: "groq-llama-3.3-70b", provider: "groq", name: "Llama 3.3 70B (Groq)", inputPerM: 0.59, outputPerM: 0.79, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.groq, checkedOn: null },
  { id: "groq-gpt-oss-120b", provider: "groq", name: "gpt-oss-120B (Groq)", inputPerM: 0.15, outputPerM: 0.75, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.groq, checkedOn: null },
  { id: "groq-llama-3.1-8b", provider: "groq", name: "Llama 3.1 8B (Groq)", inputPerM: 0.05, outputPerM: 0.08, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 1, pricingUrl: URL.groq, checkedOn: null },
];

export function findModel(id: string): ModelPricing | undefined {
  return MODELS.find((m) => m.id === id);
}

export function getModel(id: string): ModelPricing {
  const m = findModel(id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}
