# Tests

Run all: `npm test`

| File | Test | Covers |
|---|---|---|
| tests/engine.test.ts | computes current monthly cost | baseline math vs hand calculation |
| tests/engine.test.ts | recommends cheapest model meeting the tier | downgrade logic |
| tests/engine.test.ts | never downgrades below frontier | quality requirement enforcement |
| tests/engine.test.ts | prices caching with real cache rates | caching math vs hand calculation |
| tests/engine.test.ts | batch applies only to batchable share | batch math |
| tests/engine.test.ts | does not double-count | levers sum to total; caching priced on the NEW model |
| tests/engine.test.ts | committed discount applied last | ordering of levers |
| tests/engine.test.ts | routing only when valid | no invented savings |
| tests/engine.test.ts | low savings verdict | honest "already efficient" path |
| tests/engine.test.ts | high savings + multi-line totals | report aggregation |
| tests/engine.test.ts | three options sorted by price | comparison data |
| tests/engine.test.ts | rejects invalid input | input validation |
| tests/engine.test.ts | throws EngineInputError | no wrong numbers on bad input |
| tests/pricing.test.ts | unique ids, positive prices | pricing data integrity |
| tests/pricing.test.ts | six+ providers | provider coverage |

LLM-output validation tests (schema checks for the plain-English intake) are added in Phase 4.
