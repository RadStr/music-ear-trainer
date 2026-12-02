# Prompt usage and API-equivalent estimates

The prompt log records usage for all model API calls made while answering a user prompt, not just the tokenized length of the user's message. Agent work can make several calls and resend conversation context on each call, so a turn's total can be much larger than the prompt itself.

For GitHub Copilot, the local `assistant_usage_events` telemetry identifies the provider and model, and includes input, cached-read, cache-write, and output counts. `input_tokens` already includes cached reads and cache writes; those two fields are subsets for the breakdown. Therefore, total tokens are `input_tokens + output_tokens`, not the sum of all four fields.

For example, the Copilot turn logged at 18:46 on December 2, 2026 used model `gpt-6-luna` across 9 API calls. The largest call had 40,557 input tokens, within the model's default context tier. It had 349,953 input tokens in total (including 344,291 cached reads and 5,635 cache writes) and 3,795 output tokens: **353,748 total tokens**. The previously logged 698,039 total was incorrect because it added cached reads a second time.

The same turn's standard short-context API-equivalent estimate is **$0.006047485 USD**:

```text
(27 uncached input × $0.10
 + 344,291 cached input × $0.01
 + 5,635 cache-write × $0.125
 + 3,795 output × $0.50) / 1,000,000
= $0.006047485
```

These are per-million-token list rates for GPT-6 Luna's standard context tier. The estimate is not necessarily the actual amount charged to a Copilot account; plan allowances, discounts, and billing rules can affect that. GitHub documents AI Credits as $0.01 USD each, so this base-rate estimate is about 0.605 AI Credits before any applicable discounts.

Pricing sources checked December 2, 2026: [OpenAI API pricing](https://developers.openai.com/api/docs/pricing), [GitHub Copilot model pricing](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing), and [GitHub Copilot usage-based billing](https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing). Exact rates, formulas, and the periodic research procedure are maintained in [AGENTS.md](./AGENTS.md).
