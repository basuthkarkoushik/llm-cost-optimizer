import type { WorkloadLine } from "@/lib/types";

export function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "l1",
    modelId: "gpt-5",
    requestsPerMonth: 10_000,
    avgInputTokens: 1000,
    avgOutputTokens: 500,
    task: "chat",
    quality: "frontier",
    repeatedPrefixShare: 0,
    batchableShare: 0,
    ...overrides,
  };
}
