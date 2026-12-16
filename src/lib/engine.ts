/**
 * Deterministic cost engine. No LLM calls, no I/O.
 *
 * Lever order (each step is measured on the output of the previous one, so
 * savings never overlap and always sum to the total):
 *   1. Downgrade  – pick the model first, because cache/batch prices depend on it
 *   2. Caching    – priced with the *recommended* model's cache rates
 *   3. Batch      – applied to the batchable share, on top of caching where the provider allows
 *   4. Routing    – send an assumed share of easy requests to a small model
 *   5. Committed  – flat discount on whatever spend is left
 */
import {
  CACHE_HIT_RATE,
  COMMITTED_DISCOUNT,
  EASY_ROUTE_MIN_TIER,
  LIMITS,
  MIN_TIER,
  ROUTING_SPLIT,
  VERDICT_THRESHOLDS,
} from "./constants";
import { MODELS, findModel, getModel } from "./pricing";
import {
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
  type LeverSavings,
  type LineResult,
  type ModelOption,
  type ModelPricing,
  type Report,
  type Tier,
  type TaskType,
  type Verdict,
  type WorkloadLine,
} from "./types";

const M = 1_000_000;
const EPS = 1e-12;

export class EngineInputError extends Error {
  constructor(public readonly problems: string[]) {
    super(`Invalid workload: ${problems.join("; ")}`);
    this.name = "EngineInputError";
  }
}

export function modelTier(model: ModelPricing, task: TaskType): Tier {
  return model.taskTierOverrides?.[task] ?? model.defaultTier;
}

export function validateLine(line: WorkloadLine): string[] {
  const p: string[] = [];
  const tag = line.label || line.id;
  if (!findModel(line.modelId)) p.push(`${tag}: unknown model "${line.modelId}"`);
  if (!TASK_TYPES.includes(line.task)) p.push(`${tag}: unknown task type`);
  if (!QUALITY_REQUIREMENTS.includes(line.quality)) p.push(`${tag}: unknown quality requirement`);
  const num = (v: number, name: string, max: number) => {
    if (!Number.isFinite(v) || v < 0 || v > max) p.push(`${tag}: ${name} must be between 0 and ${max}`);
  };
  num(line.requestsPerMonth, "requests per month", LIMITS.maxRequestsPerMonth);
  num(line.avgInputTokens, "input tokens", LIMITS.maxTokensPerRequest);
  num(line.avgOutputTokens, "output tokens", LIMITS.maxTokensPerRequest);
  num(line.repeatedPrefixShare, "repeated prefix share", 1);
  num(line.batchableShare, "batchable share", 1);
  return p;
}

interface Levers {
  caching: boolean;
  batch: boolean;
}

/** Cost of one request at list price. */
function baseRequestCost(m: ModelPricing, inTok: number, outTok: number): number {
  return (inTok * m.inputPerM + outTok * m.outputPerM) / M;
}

/** Cost of one request with the repeated prefix cached (never worse than list price). */
function cachedRequestCost(m: ModelPricing, line: WorkloadLine): number {
  const base = baseRequestCost(m, line.avgInputTokens, line.avgOutputTokens);
  if (m.cacheReadPerM === undefined || line.repeatedPrefixShare <= 0) return base;
  const prefixTok = line.avgInputTokens * line.repeatedPrefixShare;
  const restTok = line.avgInputTokens - prefixTok;
  const writePrice = m.cacheWritePerM ?? m.inputPerM;
  const prefixCost =
    (prefixTok * (CACHE_HIT_RATE * m.cacheReadPerM + (1 - CACHE_HIT_RATE) * writePrice)) / M;
  const cost = (restTok * m.inputPerM) / M + prefixCost + (line.avgOutputTokens * m.outputPerM) / M;
  return Math.min(cost, base);
}

/** Monthly cost of running the whole line on one model with the given levers. */
export function monthlyCost(m: ModelPricing, line: WorkloadLine, levers: Levers): number {
  const base = baseRequestCost(m, line.avgInputTokens, line.avgOutputTokens);
  let perReq = levers.caching ? cachedRequestCost(m, line) : base;
  if (levers.batch && m.batchDiscount && line.batchableShare > 0) {
    const batched = m.batchStacksWithCache
      ? perReq * (1 - m.batchDiscount)
      : Math.min(perReq, base * (1 - m.batchDiscount));
    perReq = (1 - line.batchableShare) * perReq + line.batchableShare * batched;
  }
  return perReq * line.requestsPerMonth;
}

function listMonthly(m: ModelPricing, line: WorkloadLine): number {
  return monthlyCost(m, line, { caching: false, batch: false });
}

function sortByListCost(models: ModelPricing[], line: WorkloadLine): ModelPricing[] {
  return [...models].sort(
    (a, b) => listMonthly(a, line) - listMonthly(b, line) || a.id.localeCompare(b.id),
  );
}

export function eligibleModels(line: WorkloadLine): ModelPricing[] {
  const minTier = MIN_TIER[line.quality][line.task];
  return MODELS.filter((m) => modelTier(m, line.task) >= minTier);
}

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

function tradeoffText(opt: ModelPricing, current: ModelPricing, line: WorkloadLine): string {
  const parts: string[] = [];
  const diff = 1 - listMonthly(opt, line) / (listMonthly(current, line) || 1);
  if (opt.id === current.id) parts.push("your current model");
  else if (diff > 0.005) parts.push(`${Math.round(diff * 100)}% cheaper at list price`);
  else if (diff < -0.005) parts.push(`${Math.round(-diff * 100)}% more expensive at list price`);
  else parts.push("similar list price");
  const t = modelTier(opt, line.task);
  const ct = modelTier(current, line.task);
  if (t < ct) parts.push("lower quality tier than your current model");
  if (opt.cacheReadPerM === undefined) parts.push("no prompt caching");
  if (!opt.batchDiscount) parts.push("no batch discount");
  return parts.join("; ");
}

export function computeLine(line: WorkloadLine): LineResult {
  const problems = validateLine(line);
  if (problems.length) throw new EngineInputError(problems);

  const warnings: string[] = [];
  const current = getModel(line.modelId);
  const minTier = MIN_TIER[line.quality][line.task];
  const eligible = eligibleModels(line);
  const sorted = sortByListCost(eligible, line);

  // 1. Downgrade (by list price among models meeting the quality requirement)
  const currentCost = listMonthly(current, line);
  let target = current;
  const cheapest = sorted[0];
  if (cheapest && listMonthly(cheapest, line) < currentCost - EPS) target = cheapest;
  if (modelTier(current, line.task) < minTier && target.id === current.id) {
    warnings.push(
      "Your current model is below the quality tier required for this task, and no cheaper qualifying model exists.",
    );
  }
  const overShortContext = (m: ModelPricing) =>
    m.shortContextMaxTokens !== undefined && line.avgInputTokens > m.shortContextMaxTokens;
  if (overShortContext(current)) {
    warnings.push(
      `${current.name} bills higher rates for prompts over ${current.shortContextMaxTokens!.toLocaleString("en-US")} tokens. This estimate uses the standard rate, so it may understate your current spend.`,
    );
  }
  if (target.id !== current.id && overShortContext(target)) {
    warnings.push(
      `${target.name} bills higher rates for prompts over ${target.shortContextMaxTokens!.toLocaleString("en-US")} tokens, so its real cost for this line would be higher than shown.`,
    );
  }
  const c0 = currentCost;
  const c1 = listMonthly(target, line);

  // 2. Caching on the recommended model
  const c2 = monthlyCost(target, line, { caching: true, batch: false });

  // 3. Batch
  const c3 = monthlyCost(target, line, { caching: true, batch: true });

  // 4. Routing easy traffic to a small model (never for "must stay frontier")
  let c4 = c3;
  let routeTarget: ModelPricing | null = null;
  let routeShare = 0;
  if (line.quality !== "frontier") {
    const easyMin = EASY_ROUTE_MIN_TIER[line.task];
    const candidates = sortByListCost(
      MODELS.filter((m) => modelTier(m, line.task) >= easyMin),
      line,
    );
    const cand = candidates[0];
    if (cand && cand.id !== target.id) {
      const split = ROUTING_SPLIT[line.task];
      const candCost = monthlyCost(cand, line, { caching: true, batch: true });
      if (candCost < c3 - EPS) {
        c4 = (1 - split) * c3 + split * candCost;
        routeTarget = cand;
        routeShare = split;
      }
    }
  }

  // 5. Committed capacity
  const c5 = c4 * (1 - COMMITTED_DISCOUNT);

  const levers: LeverSavings = {
    downgrade: c0 - c1,
    caching: c1 - c2,
    batch: c2 - c3,
    routing: c3 - c4,
    committed: c4 - c5,
  };

  const topOptions: ModelOption[] = sorted.slice(0, 3).map((m) => ({
    modelId: m.id,
    name: m.name,
    provider: m.provider,
    tier: modelTier(m, line.task),
    listMonthly: listMonthly(m, line),
    optimizedMonthly: monthlyCost(m, line, { caching: true, batch: true }),
    tradeoff: tradeoffText(m, current, line),
  }));

  // One-sentence reason, built only from levers that actually saved money
  const bits: string[] = [];
  if (target.id !== current.id) bits.push(`move from ${current.name} to ${target.name}`);
  if (levers.caching > 0.005) bits.push("cache the repeated prompt prefix");
  if (levers.batch > 0.005) bits.push("send the delay-tolerant share through the batch API");
  if (routeTarget) bits.push(`route about ${Math.round(routeShare * 100)}% of easy requests to ${routeTarget.name}`);
  const total = c0 - c5;
  const reason = bits.length
    ? `${bits[0]!.charAt(0).toUpperCase()}${bits.join(", ").slice(1)} to save about ${usd(levers.downgrade + levers.caching + levers.batch + levers.routing)}/month, then ${usd(levers.committed)} more with committed capacity.`
    : `${current.name} is already a cost-efficient choice for this workload; only committed capacity (${usd(levers.committed)}/month) would reduce the bill.`;

  return {
    lineId: line.id,
    label: line.label,
    currentModelId: current.id,
    recommendedModelId: target.id,
    routeTargetModelId: routeTarget?.id ?? null,
    routeShare,
    currentMonthly: c0,
    optimizedBeforeCommit: c4,
    optimizedMonthly: c5,
    totalSavings: total,
    levers,
    topOptions,
    reason,
    warnings,
  };
}

export function computeReport(lines: WorkloadLine[]): Report {
  if (lines.length === 0) throw new EngineInputError(["add at least one workload line"]);
  if (lines.length > LIMITS.maxLines) throw new EngineInputError([`at most ${LIMITS.maxLines} lines`]);
  const problems = lines.flatMap(validateLine);
  if (problems.length) throw new EngineInputError(problems);

  const results = lines.map(computeLine);
  const levers: LeverSavings = { downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 };
  let current = 0;
  let optimized = 0;
  for (const r of results) {
    current += r.currentMonthly;
    optimized += r.optimizedMonthly;
    for (const k of Object.keys(levers) as (keyof LeverSavings)[]) levers[k] += r.levers[k];
  }
  const monthlySavings = current - optimized;
  const optimisationOnly = monthlySavings - levers.committed;

  let verdict: Verdict = "moderate";
  if (monthlySavings < VERDICT_THRESHOLDS.low) verdict = "low_savings";
  else if (monthlySavings > VERDICT_THRESHOLDS.high) verdict = "high_savings";

  return {
    lines: results,
    totals: {
      currentMonthly: current,
      optimizedMonthly: optimized,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      levers,
    },
    verdict,
    alreadyEfficient: current === 0 || optimisationOnly / current < VERDICT_THRESHOLDS.efficientShare,
  };
}
