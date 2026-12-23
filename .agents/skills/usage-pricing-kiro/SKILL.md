---
name: usage-pricing-kiro
description: Parse Kiro messages.jsonl credit telemetry and compute plan-equivalent USD values using usage-pricing/kiro.py.
---

# Kiro Usage & Plan-Equivalent Pricing

Use `usage-pricing/kiro.py` whenever extracting Kiro turn credits or computing plan-equivalent USD values instead of parsing `messages.jsonl` manually.

## Command

```powershell
python usage-pricing/kiro.py "C:\Users\<user>\.kiro\sessions\<workspace-id>\<session-id>\messages.jsonl" --timestamp DD-MM-YY:HH-MM-SS
```

- Pass `--credits <X.XX> --model <selector>` if backfilling from the Kiro usage UI when the session file is unavailable.
- Pass `--addon` to use the add-on credit rate instead of the default included-credit rate defined in `usage-pricing/kiro.py`.
