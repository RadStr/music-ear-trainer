---
name: usage-pricing-antigravity
description: Parse Google Antigravity transcript.jsonl token usage and compute API price estimates using usage-pricing/google_antigravity.py.
---

# Google Antigravity Usage & Pricing

Use `usage-pricing/google_antigravity.py` whenever computing token counts or API list-price estimates for Google Antigravity turns instead of summing `transcript.jsonl` manually.

## Command

```powershell
python usage-pricing/google_antigravity.py "<appDataDir>\brain\<conversation-id>\.system_generated\logs\transcript.jsonl" --turn <N> --timestamp DD-MM-YY:HH-MM-SS
```

- Omit `--turn` to format the latest turn, or pass `--turn 0` to inspect all turns in the conversation.
- The script sums `input_tokens` (uncached), `cache_read_tokens`, and `output_tokens` across all `PLANNER_RESPONSE` entries for the turn, computes `total = input + cache_read + output`, applies `gemini-4-hydrogen` list rates (`$1.50` / `$0.075` / `$7.50` per 1M tokens), and formats the prompt log header.
