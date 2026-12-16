import type { ModelPricing } from "./types";

/**
 * Prices are USD per 1M tokens, standard (non-priority) processing, short context.
 *
 * checkedOn = the date the official page was read in full and the numbers matched.
 * checkedOn = null means NOT verified: re-open pricingUrl, fix the numbers, then set the date.
 * `npm run pricing:doc` regenerates PRICING_SOURCES.md from this file.
 */
const URL = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://docs.mistral.ai/models/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing",
  groq: "https://groq.com/pricing",
};

export const MODELS: ModelPricing[] = [
  // ---- OpenAI (verified: full official page read) ----
  { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 10, batchDiscount: 0.5, batchStacksWithCache: true, defaultTier: 3, shortContextMaxTokens: 272_000, pricingUrl: URL.openai, checkedOn: "2026-12-16", note: "30-minute cache write price used. Long-context rates apply above 272K tokens." },
  { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5, batchStacksWithCache: true, defaultTier: 2, shortContextMaxTokens: 272_000, pricingUrl: URL.openai, checkedOn: "2026-12-16" },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5, batchStacksWithCache: true, defaultTier: 1, shortContextMaxTokens: 272_000, pricingUrl: URL.openai, checkedOn: "2026-12-16" },

  // ---- Anthropic (verified: full official page read) ----
  { id: "claude-opus-5-5", provider: "anthropic", name: "Claude Opus 5.5", inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 5, batchDiscount: 0.5, batchStacksWithCache: true, defaultTier: 3, pricingUrl: URL.anthropic, checkedOn: "2026-12-16", note: "5-minute cache write price used. Claude Fable 5.2 ($8/$40) sits above Opus but is not listed." },
  { id: "claude-sonnet-5-5", provider: "anthropic", name: "Claude Sonnet 5.5", inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, batchDiscount: 0.5, batchStacksWithCache: true, defaultTier: 2, taskTierOverrides: { code: 3, agentic: 3 }, pricingUrl: URL.anthropic, checkedOn: "2026-12-16" },
  { id: "claude-haiku-5-5", provider: "anthropic", name: "Claude Haiku 5.5", inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, batchDiscount: 0.5, batchStacksWithCache: true, defaultTier: 1, shortContextMaxTokens: 100_000, pricingUrl: URL.anthropic, checkedOn: "2026-12-16", note: "Prompts over 100K tokens cost 5x more ($0.50/$2.50)." },

  // ---- Google (NOT verified: page copy was dated 2026-06-02; live page lists newer models with promo pricing) ----
  { id: "gemini-3.1-pro-preview", provider: "google", name: "Gemini 3.1 Pro (preview)", inputPerM: 2, outputPerM: 12, cacheReadPerM: 0.2, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 3, shortContextMaxTokens: 200_000, pricingUrl: URL.google, checkedOn: null, note: "Live page now also lists Gemini 3.7/3.8 Flash and Gemini 4 Argon with promotional price dates. Check and update the model list." },
  { id: "gemini-3.5-flash", provider: "google", name: "Gemini 3.5 Flash", inputPerM: 1.5, outputPerM: 9, cacheReadPerM: 0.15, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.google, checkedOn: null },
  { id: "gemini-3.1-flash-lite", provider: "google", name: "Gemini 3.1 Flash-Lite", inputPerM: 0.25, outputPerM: 1.5, cacheReadPerM: 0.025, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 1, pricingUrl: URL.google, checkedOn: null },

  // ---- Mistral (NOT verified: read from search snippets of the official docs only) ----
  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.mistral, checkedOn: null, note: "CONFLICT: official docs snippet shows $0.7/$2.1, a third-party source says regular price is $1.36/$4.18 after a launch promo. Confirm on the page." },
  { id: "mistral-medium-3-5", provider: "mistral", name: "Mistral Medium 3.5", inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.15, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.mistral, checkedOn: null, note: "Medium costs more than Large here; that is how Mistral priced it." },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: 0.015, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 1, pricingUrl: URL.mistral, checkedOn: null },

  // ---- DeepSeek (NOT verified: official snippets only; two models, peak-hour rates used) ----
  { id: "deepseek-pro", provider: "deepseek", name: "DeepSeek V4 Pro", inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.deepseek, checkedOn: null, note: "Peak-hour rates (off-peak is 50% lower). API model id for Pro not confirmed. DeepSeek has no smaller third model." },
  { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, batchStacksWithCache: false, defaultTier: 1, pricingUrl: URL.deepseek, checkedOn: null, note: "Peak-hour rates (off-peak is 50% lower)." },

  // ---- Open-weight on Groq (NOT verified: prices rotate often; a Dec 2026 third-party report says gpt-oss prices were raised) ----
  { id: "groq-llama-3.3-70b", provider: "groq", name: "Llama 3.3 70B (Groq)", inputPerM: 0.59, outputPerM: 0.79, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 1, pricingUrl: URL.groq, checkedOn: null },
  { id: "groq-gpt-oss-120b", provider: "groq", name: "gpt-oss-120B (Groq)", inputPerM: 0.15, outputPerM: 0.6, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 2, pricingUrl: URL.groq, checkedOn: null, note: "CONFLICT: a third-party tracker reports $0.33/$0.71 from Dec 1 2026. Confirm on the page." },
  { id: "groq-gpt-oss-20b", provider: "groq", name: "gpt-oss-20B (Groq)", inputPerM: 0.075, outputPerM: 0.3, batchDiscount: 0.5, batchStacksWithCache: false, defaultTier: 1, pricingUrl: URL.groq, checkedOn: null, note: "Same Dec 2026 price-change report as the 120B model." },
];

export function findModel(id: string): ModelPricing | undefined {
  return MODELS.find((m) => m.id === id);
}

export function getModel(id: string): ModelPricing {
  const m = findModel(id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
}
