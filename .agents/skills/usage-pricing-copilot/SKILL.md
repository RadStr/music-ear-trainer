---
name: usage-pricing-copilot
description: Parse GitHub Copilot assistant_usage_events telemetry and compute API price estimates using usage-pricing/github_copilot.py.
---

# GitHub Copilot Usage & Pricing

Use `usage-pricing/github_copilot.py` whenever computing token counts or API list-price estimates for GitHub Copilot turns instead of calculating them manually.

## Command

```powershell
python usage-pricing/github_copilot.py "<path-to-copilot-telemetry.jsonl>" --timestamp DD-MM-YY:HH-MM-SS
```

- Pass `--cache-write-minutes 720` when telemetry shows a 12-hour cache write instead of the default 30-minute write.
- The script derives `uncached_input = input_tokens - cache_read_tokens - cache_write_tokens` per call, selects the context tier per call (`<= 272K` vs `> 272K` for `gpt-6-luna`, promotional rates for `mai-code-2-flash`), computes `total = input_tokens + output_tokens`, and formats the prompt log header.
