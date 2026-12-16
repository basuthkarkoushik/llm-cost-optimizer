# Tests

Run all: `npm test` (19 tests). Lint: `npm run lint`. Types: `npm run typecheck`.

## tests/engine.test.ts — cost engine
| Test | Covers |
|---|---|
| computes current monthly cost from per-token prices | baseline math vs hand calculation |
| recommends the cheapest model that meets the quality tier | downgrade logic |
| never downgrades below frontier when the user must stay frontier | quality requirement enforcement |
| prices caching with the provider's real cache rates | caching math vs hand calculation |
| applies batch pricing only to the batchable share | batch math |
| does not double-count (levers sum to total; caching priced on the NEW model) | lever interaction |
| applies the committed discount last, to the remaining spend only | lever ordering |
| routes easy traffic only when a cheaper small model exists and quality allows | no invented savings |
| reports low savings honestly for a tiny workload | "already efficient" path |
| flags high savings and totals across several lines | report aggregation |
| returns three options per line sorted by list price | comparison data |
| warns when a prompt exceeds the short-context price band | long-context honesty |
| does not warn for normal prompt sizes | no false warnings |
| rejects negative, non-finite and out-of-range values | input validation |
| throws EngineInputError instead of returning wrong numbers | fail loudly |

## tests/pricing.test.ts — pricing data
| Test | Covers |
|---|---|
| has unique ids and positive prices | data integrity |
| covers at least six providers | provider coverage |
| only marks a price as verified with a real ISO date | verification discipline |
| includes a flagship, mid-tier and smallest model per provider | model coverage |

LLM-output validation tests (schema checks for the plain-English intake) arrive with the intake feature.
