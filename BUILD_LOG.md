# Build Log

Write each entry yourself, honestly. They compare this file with your git history.

## Day 1 — 2026-12-16
**Hours worked:** X
**Shipped today:** Project scaffold (Next.js + TypeScript), CI workflow, pricing data model, deterministic cost engine (downgrade → caching → batch → routing → committed), 15 tests.
**Learned:** ...
**Stuck on:** ...
**Tomorrow:** Verify every price against official pages, write PRICING_SOURCES.md and MODEL_TIERS.md, build the manual form.

### Assumptions (the brief says to record these here)
- Committed capacity = flat 20% off remaining spend, applied last.
- Cache hit rate assumed 90% (cache expires after a few minutes, so 100% is unrealistic).
- Routing split assumed per task (classification 80%, summarisation 60%, chat 50%, RAG 40%, code 25%, agentic 15%) because narrow tasks have more "easy" requests. No routing when the user says "must stay frontier".
- Batch discount stacks with caching only where the provider documents that it does; otherwise the cheaper of the two applies per request.
- Downgrade picks the cheapest qualifying model by list price; caching and batch are then priced on that model.
