import type { QualityRequirement, TaskType, Tier } from "./types";

/** Meterline committed-use discount, flat, on list price (assignment assumption). */
export const COMMITTED_DISCOUNT = 0.2;

/**
 * Share of cacheable-prefix tokens that are cache HITS. Assumption: 90%.
 * The first request after a cache expires (TTL ~5 min) is a miss/write, so 100% is unrealistic.
 */
export const CACHE_HIT_RATE = 0.9;

/** Minimum model tier needed per quality requirement and task. See MODEL_TIERS.md. */
export const MIN_TIER: Record<QualityRequirement, Record<TaskType, Tier>> = {
  frontier: { chat: 3, classification: 3, summarisation: 3, code: 3, rag: 3, agentic: 3 },
  good_enough: { chat: 2, classification: 1, summarisation: 2, code: 2, rag: 2, agentic: 2 },
  cheapest: { chat: 1, classification: 1, summarisation: 1, code: 2, rag: 1, agentic: 2 },
};

/**
 * Assumed share of "easy" requests that a small model can handle, per task.
 * Higher for narrow tasks (classification), lower for open-ended ones (agentic).
 */
export const ROUTING_SPLIT: Record<TaskType, number> = {
  classification: 0.8,
  summarisation: 0.6,
  chat: 0.5,
  rag: 0.4,
  code: 0.25,
  agentic: 0.15,
};

/** Minimum tier of the small model that easy requests are routed to. */
export const EASY_ROUTE_MIN_TIER: Record<TaskType, Tier> = {
  classification: 1,
  summarisation: 1,
  chat: 1,
  rag: 1,
  code: 2,
  agentic: 2,
};

export const VERDICT_THRESHOLDS = {
  /** Monthly savings (USD) above which Meterline is surfaced prominently */
  high: 1000,
  /** Monthly savings (USD) below which we say honestly there is little to gain */
  low: 50,
  /** Optimisation savings (excl. Meterline discount) under this share of spend = already efficient */
  efficientShare: 0.05,
} as const;

export const LIMITS = {
  maxRequestsPerMonth: 10_000_000_000,
  maxTokensPerRequest: 2_000_000,
  maxLines: 20,
} as const;
