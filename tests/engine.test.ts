import { describe, expect, it } from "vitest";
import { computeLine, computeReport, eligibleModels, EngineInputError, modelTier, validateLine } from "@/lib/engine";
import { COMMITTED_DISCOUNT, MIN_TIER } from "@/lib/constants";
import { getModel } from "@/lib/pricing";
import { line } from "./helpers";

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    // (1000*1.25 + 500*10) / 1e6 = 0.00625 per request * 10,000
    expect(computeLine(line()).currentMonthly).toBeCloseTo(62.5, 6);
  });

  it("recommends the cheapest model that meets the quality tier", () => {
    const l = line({ task: "classification", quality: "cheapest" });
    const r = computeLine(l);
    const rec = getModel(r.recommendedModelId);
    const recCost = computeLine({ ...l, modelId: rec.id }).currentMonthly;
    for (const m of eligibleModels(l)) {
      expect(computeLine({ ...l, modelId: m.id }).currentMonthly).toBeGreaterThanOrEqual(recCost - 1e-9);
    }
    expect(modelTier(rec, "classification")).toBeGreaterThanOrEqual(MIN_TIER.cheapest.classification);
  });

  it("never downgrades below frontier when the user must stay frontier", () => {
    const r = computeLine(line({ modelId: "claude-opus-4-5", quality: "frontier", task: "code" }));
    expect(modelTier(getModel(r.recommendedModelId), "code")).toBe(3);
    expect(r.routeTargetModelId).toBeNull();
    expect(r.levers.routing).toBe(0);
  });

  it("prices caching with the provider's real cache rates", () => {
    // Hand calc: base/req 0.0045; cached/req 0.00288; saving 0.00162 * 10,000 = 16.2
    const r = computeLine(line({ avgInputTokens: 2000, avgOutputTokens: 200, repeatedPrefixShare: 0.8 }));
    expect(r.recommendedModelId).toBe("gpt-5");
    expect(r.levers.caching).toBeCloseTo(16.2, 6);
  });

  it("applies batch pricing only to the batchable share", () => {
    // 62.5 * 50% of traffic * 50% discount = 15.625
    const r = computeLine(line({ batchableShare: 0.5 }));
    expect(r.levers.batch).toBeCloseTo(15.625, 6);
  });

  it("does not double-count: levers sum to total savings, and caching is priced on the NEW model", () => {
    // Opus has cache pricing, but the recommended cheap model (Groq 8B) has none.
    const r = computeLine(
      line({
        modelId: "claude-opus-4-5",
        task: "classification",
        quality: "cheapest",
        repeatedPrefixShare: 0.9,
        batchableShare: 0.3,
      }),
    );
    expect(r.recommendedModelId).not.toBe("claude-opus-4-5");
    const l = r.levers;
    expect(l.downgrade + l.caching + l.batch + l.routing + l.committed).toBeCloseTo(r.totalSavings, 9);
    expect(r.currentMonthly - r.totalSavings).toBeCloseTo(r.optimizedMonthly, 9);
    // Caching saving must equal what the recommended model alone can deliver, not Opus's 90% cache discount
    expect(r.levers.caching).toBeLessThan(r.currentMonthly * 0.05);
    expect(r.optimizedMonthly).toBeGreaterThanOrEqual(0);
  });

  it("applies the committed discount last, to the remaining spend only", () => {
    const r = computeLine(line({ quality: "good_enough", repeatedPrefixShare: 0.5, batchableShare: 0.4 }));
    expect(r.levers.committed).toBeCloseTo(r.optimizedBeforeCommit * COMMITTED_DISCOUNT, 9);
    expect(r.optimizedMonthly).toBeCloseTo(r.optimizedBeforeCommit * (1 - COMMITTED_DISCOUNT), 9);
  });

  it("routes easy traffic only when a cheaper small model exists and quality allows", () => {
    const routed = computeLine(line({ task: "chat", quality: "good_enough" }));
    expect(routed.levers.routing).toBeGreaterThan(0);
    expect(routed.routeTargetModelId).not.toBeNull();

    // Already on the cheapest qualifying model => nothing to route, no invented savings
    const cheapestAlready = computeLine(line({ modelId: "groq-llama-3.1-8b", task: "classification", quality: "cheapest" }));
    expect(cheapestAlready.levers.routing).toBe(0);
    expect(cheapestAlready.levers.downgrade).toBe(0);
  });

  it("reports low savings honestly for a tiny workload", () => {
    const rep = computeReport([line({ requestsPerMonth: 100 })]);
    expect(rep.verdict).toBe("low_savings");
  });

  it("flags high savings and totals across several lines", () => {
    const rep = computeReport([
      line({ id: "a", requestsPerMonth: 2_000_000, quality: "good_enough" }),
      line({ id: "b", requestsPerMonth: 5_000_000, task: "classification", quality: "cheapest" }),
    ]);
    expect(rep.verdict).toBe("high_savings");
    expect(rep.totals.annualSavings).toBeCloseTo(rep.totals.monthlySavings * 12, 6);
    const sum = rep.lines.reduce((s, r) => s + r.optimizedMonthly, 0);
    expect(rep.totals.optimizedMonthly).toBeCloseTo(sum, 6);
  });

  it("returns three options per line sorted by list price", () => {
    const r = computeLine(line({ quality: "good_enough" }));
    expect(r.topOptions).toHaveLength(3);
    const costs = r.topOptions.map((o) => o.listMonthly);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
  });
});

describe("input validation", () => {
  it("rejects negative, non-finite and out-of-range values", () => {
    expect(validateLine(line({ requestsPerMonth: -1 })).length).toBeGreaterThan(0);
    expect(validateLine(line({ avgInputTokens: Number.NaN })).length).toBeGreaterThan(0);
    expect(validateLine(line({ batchableShare: 1.5 })).length).toBeGreaterThan(0);
    expect(validateLine(line({ modelId: "gpt-99" })).length).toBeGreaterThan(0);
    expect(validateLine(line())).toEqual([]);
  });

  it("throws EngineInputError instead of returning wrong numbers", () => {
    expect(() => computeReport([line({ requestsPerMonth: -5 })])).toThrow(EngineInputError);
    expect(() => computeReport([])).toThrow(EngineInputError);
  });
});
