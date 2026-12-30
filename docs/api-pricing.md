# API Pricing and Usage Procedure

Use the provider-specific parsers in `usage-pricing/` and their corresponding skills (`.agents/skills/usage-pricing-*`) rather than calculating token breakdowns or estimates manually.

- Copilot: `usage-pricing/github_copilot.py`
- Antigravity: `usage-pricing/google_antigravity.py`
- Kiro: `usage-pricing/kiro.py`

Use exact telemetry provider/model IDs; do not infer a public model from an alias. If model/pricing cannot be matched or required categories are unavailable, record the estimate unavailable rather than guessing. No project data should be sent during pricing research.

## Copilot

Use runtime/session metadata and local `assistant_usage_events` for the exact model and usage. Copilot `input_tokens` includes uncached input, cached reads, and cache writes. Cached read/write fields are subsets, not additions. Calculate:

```text
uncached_input = input_tokens - cache_read_tokens - cache_write_tokens
total_tokens = input_tokens + output_tokens
USD = sum uncached_input*input_rate + cache_read*cached_rate
      + cache_write*cache_write_rate + output*output_rate
      divided by 1,000,000
```

Aggregate every API call associated with the prompt response. Select context tier per call; do not aggregate calls across tiers. For GPT-6 Luna, default ≤272K input: $0.10 uncached, $0.01 cached, $0.125 cache-write (30-minute), $0.50 output per million; long context >272K: $0.20, $0.02, $0.25, $0.75. MAI Code 2 Flash promotional rates through 2027-05-17 are $0.05 input, $0.005 cached, $0.25 output (standard afterward: $0.10, $0.01, $0.50). Cache write: use telemetry duration; if unavailable, state 30-minute assumption or range. Official sources: GitHub Copilot models-and-pricing and usage-based billing, plus the provider/API source used to map a model.

## Google Antigravity

Read per-turn `PLANNER_RESPONSE` steps from local Antigravity transcript telemetry. Unlike Copilot, Antigravity `input_tokens` is uncached input and `cache_read_tokens` is separate; sum `input_tokens + cache_read_tokens + output_tokens` across steps for the prompt. Gemini 4 Hydrogen medium/high both map to `gemini-4-hydrogen`: standard API rates are $1.50 uncached input, $0.075 implicit cached input, and $7.50 output per million, including thinking. If telemetry or mapping is unavailable, record unavailable. Official sources: Google Gemini API pricing and caching documentation.

## Kiro

Kiro is credit-billed, not API-token-billed. Read exact turn credits from local session usage summaries, keyed to the turn, rather than rounded UI values. Record the model selector (for example `Auto`); for Auto, exact routed model may be unavailable. Plan-equivalent conversion is $0.02 per included credit; add-on conversion is $0.04 per credit. Kiro has no defensible public per-token API estimate, so record API estimate unavailable. Official sources: kiro.dev/pricing, billing/related-questions, available-models, and Pro Max announcement. Model credit multipliers and plan data belong in the repository's maintained pricing references.

## Rounding and refresh

- Round standard estimates to 2 decimals, with the repository's first-non-zero-digit rule when normal rounding would be `$0.00`.
- Keep estimates labeled as list-price/API-equivalent, not proof of actual billing or plan charge.
- Check `git rev-list --count HEAD` before calculating. Refresh official pricing at 30-commit thresholds (30, 60, 90, ...). At/after a threshold, research even if no prompt cost is immediately needed, then set the next threshold to the next multiple of 30.
- For observed providers/models, verify exact model identity, rates, currency, context threshold/tier, cached-input/cache-write treatment, and cache duration. Use official provider/API and GitHub Copilot official pricing sources.
- Current repository refresh state: commit-count check at 123, no current observed provider/model rate change found for the 120 threshold on 2026-12-30; Google announced a Gemini 4 cache-write pricing change effective 2027-01-12, so recheck its rates for estimates on or after that date; next scheduled threshold is 150.
- Record newly observed models and exact sources/rates/formulas in `api-prices/`; maintain `api-prices/api-pricing-changes.md`.
- `api-prices/<provider>.md` tables add a date column only when a recorded price changes (not for every refresh).
- When a change is found, append `{NAME-OF_MODEL}: {old_price} -> {new_price}` to `prompts/totals.md`, and update the provider table and change log.
- Update `prompt-usage.md` for interpretation/representative calculations and the README reference when the maintained procedure changes.
