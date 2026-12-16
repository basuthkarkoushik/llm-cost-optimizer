import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/pricing";

describe("pricing data integrity", () => {
  it("has unique ids and positive prices", () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
    for (const m of MODELS) {
      expect(m.inputPerM).toBeGreaterThan(0);
      expect(m.outputPerM).toBeGreaterThan(0);
      if (m.cacheReadPerM !== undefined) expect(m.cacheReadPerM).toBeLessThanOrEqual(m.inputPerM);
      if (m.batchDiscount !== undefined) {
        expect(m.batchDiscount).toBeGreaterThan(0);
        expect(m.batchDiscount).toBeLessThan(1);
      }
      expect(m.pricingUrl).toMatch(/^https:\/\//);
    }
  });

  it("covers at least six providers", () => {
    const providers = new Set(MODELS.map((m) => m.provider));
    expect(providers.size).toBeGreaterThanOrEqual(6);
  });
});
