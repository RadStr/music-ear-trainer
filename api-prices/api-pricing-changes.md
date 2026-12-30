# API Pricing Changes

Tracks detected API pricing changes across providers. Per-provider model tables live in:

- [github-copilot.md](./github-copilot.md)
- [google-antigravity.md](./google-antigravity.md)
- [kiro.md](./kiro.md)

A new date column is added to a model's table only when its published price changes. When a change is found, record `{NAME-OF_MODEL}: {old_price} -> {new_price}` in [../prompts/totals.md](../prompts/totals.md).

## Recorded changes

None yet (initial baseline recorded 2026-12-02 through 2026-12-09).

## Refreshes

- 2026-12-26 (commit 99): checked official Copilot, Gemini API, and Kiro pricing sources for observed models/plans; no observed price change found. Next scheduled 30-commit refresh threshold: 120.
- 2026-12-30 (commit 123): checked official [OpenAI](https://developers.openai.com/api/docs/pricing), [GitHub Copilot](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing), [Gemini API](https://ai.google.dev/gemini-api/docs/pricing), and [Kiro pricing](https://kiro.dev/pricing/) sources for observed models/plans; no current rate change found. Google announced Gemini 4 cache-write pricing effective 2027-01-12; recheck before estimating those models on or after that date. Next scheduled 30-commit refresh threshold: 150.
