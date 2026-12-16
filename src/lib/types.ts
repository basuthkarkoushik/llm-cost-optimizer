export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const QUALITY_REQUIREMENTS = ["frontier", "good_enough", "cheapest"] as const;
export type QualityRequirement = (typeof QUALITY_REQUIREMENTS)[number];

/** 3 = frontier, 2 = strong, 1 = efficient */
export type Tier = 1 | 2 | 3;

export interface ModelPricing {
  id: string;
  provider: Provider;
  name: string;
  /** USD per 1M tokens */
  inputPerM: number;
  outputPerM: number;
  /** USD per 1M cached input tokens (cache read). Undefined = no caching offered. */
  cacheReadPerM?: number;
  /** USD per 1M tokens written to cache. Undefined = same as input price. */
  cacheWritePerM?: number;
  /** Fraction off for batch API (0.5 = 50% off). Undefined = no batch API. */
  batchDiscount?: number;
  /** Whether the batch discount stacks on top of the cache discount. */
  batchStacksWithCache: boolean;
  defaultTier: Tier;
  taskTierOverrides?: Partial<Record<TaskType, Tier>>;
  pricingUrl: string;
  /** Prompts longer than this many tokens bill at a higher rate that the engine does NOT model; it warns instead. */
  shortContextMaxTokens?: number;
  /** Anything a reviewer should know about this price (promos, conflicting sources, assumptions). */
  note?: string;
  /** ISO date the price was last checked against the official page. null = NOT yet verified. */
  checkedOn: string | null;
}

export interface WorkloadLine {
  id: string;
  label?: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  /** 0..1 share of input tokens that is a repeated prefix */
  repeatedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h */
  batchableShare: number;
}

export interface ModelOption {
  modelId: string;
  name: string;
  provider: Provider;
  tier: Tier;
  /** Monthly cost at list price, no levers */
  listMonthly: number;
  /** Monthly cost with caching + batch applied */
  optimizedMonthly: number;
  tradeoff: string;
}

export interface LeverSavings {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committed: number;
}

export interface LineResult {
  lineId: string;
  label?: string;
  currentModelId: string;
  recommendedModelId: string;
  routeTargetModelId: string | null;
  routeShare: number;
  currentMonthly: number;
  optimizedBeforeCommit: number;
  optimizedMonthly: number;
  totalSavings: number;
  levers: LeverSavings;
  topOptions: ModelOption[];
  reason: string;
  warnings: string[];
}

export type Verdict = "high_savings" | "moderate" | "low_savings";

export interface Report {
  lines: LineResult[];
  totals: {
    currentMonthly: number;
    optimizedMonthly: number;
    monthlySavings: number;
    annualSavings: number;
    levers: LeverSavings;
  };
  verdict: Verdict;
  /** true when savings from optimisation alone (excluding Meterline discount) are negligible */
  alreadyEfficient: boolean;
}
