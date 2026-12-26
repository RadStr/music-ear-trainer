# Prompt usage and API-equivalent estimates

The prompt log records usage for all model API calls made while answering a user prompt, not just the tokenized length of the user's message. Agent work can make several calls and resend conversation context on each call, so a turn's total can be much larger than the prompt itself.

For GitHub Copilot, the local `assistant_usage_events` telemetry identifies the provider and model, and includes input, cached-read, cache-write, and output counts. `input_tokens` already includes cached reads and cache writes; those two fields are subsets for the breakdown. Therefore, total tokens are `input_tokens + output_tokens`, not the sum of all four fields.

For example, the Copilot turn logged at 18:46 on December 2, 2026 used model `gpt-6-luna` across 9 API calls. The largest call had 40,557 input tokens, within the model's default context tier. It had 349,953 input tokens in total (including 344,291 cached reads and 5,635 cache writes) and 3,795 output tokens: **353,748 total tokens**. The previously logged 698,039 total was incorrect because it added cached reads a second time.

The same turn's standard short-context API-equivalent estimate is **$0.006047485 USD**, logged rounded to 2 decimal places as **$0.01 USD**:

```text
(27 uncached input × $0.10
 + 344,291 cached input × $0.01
 + 5,635 cache-write × $0.125
 + 3,795 output × $0.50) / 1,000,000
= $0.006047485
```

These are per-million-token list rates for GPT-6 Luna's standard context tier. The estimate is not necessarily the actual amount charged to a Copilot account; plan allowances, discounts, and billing rules can affect that. GitHub documents AI Credits as $0.01 USD each, so this base-rate estimate is about 0.605 AI Credits before any applicable discounts.

Pricing sources checked December 2, 2026: [OpenAI API pricing](https://developers.openai.com/api/docs/pricing), [GitHub Copilot model pricing](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing), and [GitHub Copilot usage-based billing](https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing). Exact rates, formulas, and the periodic research procedure are maintained in [API pricing procedure](docs/api-pricing.md).

## Kiro turns

Kiro work is billed by request in credits, not tokens, so the log records credits and a plan-equivalent USD value instead of a token estimate. Every paid Kiro plan works out to $0.02 per included credit (for example, Pro at $20 for 1,000 credits), add-on credits cost $0.04 each, and credits are metered to 0.01. A turn's credits are multiplied by the selected model's credit multiplier (Auto 1.0x; see [API pricing procedure](docs/api-pricing.md) and [Kiro's available-models page](https://kiro.dev/docs/models/available-models/)).

A representative conversion: the turn logged at 21:42 on December 4, 2026 (the two new games task) used 19.7391 credits on Auto, for a plan-equivalent cost of `19.7391 × $0.02 = $0.39` (about $0.79 if paid from $0.04 add-on credits). The commit-confirmation turn used 0.4159 credits (≈ $0.01) and the Kiro-pricing research turn 4.6081 credits (≈ $0.09). These are plan-equivalent values, not public API-equivalent ones, because Kiro publishes no per-token base rate. The exact credit figures come from Kiro's local session telemetry: each turn's `usage_summary` payload in `~/.kiro/sessions/<workspace-id>/<session-id>/messages.jsonl` reports `promptTurnSummaries[].usage` in credits, keyed to the turn's `turnId`. Plan and credit rates were checked December 4, 2026 at [kiro.dev/pricing](https://kiro.dev/pricing/), the [billing FAQ](https://kiro.dev/docs/billing/related-questions/), and the [Pro Max announcement](https://kiro.dev/blog/kiro-pro-max/).

## Google Antigravity turns

Google Antigravity writes per-turn step telemetry to `~/.gemini/antigravity/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`. Each `PLANNER_RESPONSE` step records `model`, `input_tokens`, `cache_read_tokens`, and `output_tokens`. Unlike Copilot's `assistant_usage_events`, `input_tokens` in Antigravity's transcript is uncached input and does not include `cache_read_tokens` (and Gemini 4 Hydrogen uses implicit caching only, with no cache-write surcharge). Therefore, total tokens for a turn are `input_tokens + cache_read_tokens + output_tokens` summed across all `PLANNER_RESPONSE` steps for that prompt.

Observed runs used `gemini-4-hydrogen-medium` and `gemini-4-hydrogen-high`. Both are thinking-level configurations of `gemini-4-hydrogen` and share the same Gemini Developer API list rates per million tokens: **$1.50** uncached input, **$0.075** cached input (`cache_read_tokens`), and **$7.50** output (including thinking/reasoning tokens).

For example, the Antigravity turn logged at 00:24 on December 2, 2026 (`gemini-4-hydrogen-medium`) had 119,663 uncached input tokens, 1,541,920 cached input tokens, and 14,569 output tokens (**1,676,152 total tokens**). Its API-equivalent estimate is **$0.404406000 USD**, logged rounded to 2 decimal places as **$0.40 USD**:

```text
(119,663 uncached input × $1.50
 + 1,541,920 cached input × $0.075
 + 14,569 output × $7.50) / 1,000,000
= $0.404406000
```

Pricing sources checked December 9, 2026: [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) and [Gemini API caching](https://ai.google.dev/gemini-api/docs/caching).
