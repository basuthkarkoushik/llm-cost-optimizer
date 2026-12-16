# Model Tiers

Tier 3 = frontier, Tier 2 = strong, Tier 1 = efficient.

**STATUS: placements are judgment calls with NO sources yet. This file is incomplete until every row has a link.**
For each model, add a public benchmark, leaderboard page or provider doc, and note where you used judgment.

## Minimum tier required (from `src/lib/constants.ts`)
| Requirement | chat | classification | summarisation | code | rag | agentic |
|---|---|---|---|---|---|---|
| must stay frontier | 3 | 3 | 3 | 3 | 3 | 3 |
| good enough is fine | 2 | 1 | 2 | 2 | 2 | 2 |
| cheapest that works | 1 | 1 | 1 | 2 | 1 | 2 |

## Current placements (default tier, from `src/lib/pricing.ts`)
| Model | Default tier | Task overrides | Source | Judgment note |
|---|---|---|---|---|
| GPT-6.3 Astra | 3 | | TODO | |
| GPT-6.2 Sol | 2 | | TODO | |
| GPT-6 Luna | 1 | | TODO | |
| Claude Opus 5.5 | 3 | | TODO | |
| Claude Sonnet 5.5 | 2 | code: 3, agentic: 3 | TODO | override is a guess until sourced |
| Claude Haiku 5.5 | 1 | | TODO | |
| Gemini 3.1 Pro (preview) | 3 | | TODO | |
| Gemini 3.5 Flash | 2 | | TODO | |
| Gemini 3.1 Flash-Lite | 1 | | TODO | |
| Mistral Large 4 | 2 | | TODO | |
| Mistral Medium 3.5 | 2 | | TODO | |
| Mistral Small 4 | 1 | | TODO | |
| DeepSeek V4 Pro | 2 | | TODO | |
| DeepSeek V4.1 Flash | 1 | | TODO | |
| Llama 3.3 70B (Groq) | 1 | | TODO | |
| gpt-oss-120B (Groq) | 2 | | TODO | |
| gpt-oss-20B (Groq) | 1 | | TODO | |

## Where to look for evidence
Use sources you have opened yourself, for example: the model cards and "choosing a model" pages on each provider's docs, Artificial Analysis (artificialanalysis.ai) model comparisons, LMArena leaderboards, SWE-bench for code, and BFCL / tau-bench style leaderboards for agentic tool use.
For each task type, pick the benchmark that matches it (code to a coding benchmark, agentic to a tool-use benchmark). Write down the score or rank you saw and the date.
