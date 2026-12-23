"""Parse GitHub Copilot usage telemetry and compute API price estimates."""

from __future__ import annotations

import argparse
from dataclasses import dataclass
import json
from pathlib import Path
from typing import Any

from common import round_usd

# Input token threshold above which GPT-6 Luna switches from default to long-context rates.
LONG_CONTEXT_THRESHOLD = 272_000


@dataclass(frozen=True)
class CopilotModelRates:
    """List-price API rates in USD per 1 million tokens for a GitHub Copilot model."""

    uncached_input_per_million: float
    cached_input_per_million: float
    cache_write_per_million: float
    output_per_million: float


# Official GPT-6 Luna rates (checked 2026-12-02) and MAI Code 2 Flash promotional rates
# through 2027-05-17 (checked 2026-12-09), in USD per 1 million tokens.
GPT_6_LUNA_DEFAULT_30M = CopilotModelRates(
    uncached_input_per_million=0.10,
    cached_input_per_million=0.01,
    cache_write_per_million=0.125,
    output_per_million=0.50,
)
GPT_6_LUNA_DEFAULT_12H = CopilotModelRates(
    uncached_input_per_million=0.10,
    cached_input_per_million=0.01,
    cache_write_per_million=0.25,
    output_per_million=0.50,
)
GPT_6_LUNA_LONG_30M = CopilotModelRates(
    uncached_input_per_million=0.20,
    cached_input_per_million=0.02,
    cache_write_per_million=0.25,
    output_per_million=0.75,
)
GPT_6_LUNA_LONG_12H = CopilotModelRates(
    uncached_input_per_million=0.20,
    cached_input_per_million=0.02,
    cache_write_per_million=0.50,
    output_per_million=0.75,
)
MAI_CODE_2_FLASH_PROMO = CopilotModelRates(
    uncached_input_per_million=0.05,
    cached_input_per_million=0.005,
    cache_write_per_million=0.0,
    output_per_million=0.25,
)


def _gpt_6_luna_rates(
    input_tokens: int, cache_write_minutes: int
) -> CopilotModelRates:
    """Select default or long-context GPT-6 Luna rates for a single API call."""
    if input_tokens > LONG_CONTEXT_THRESHOLD:
        return GPT_6_LUNA_LONG_12H if cache_write_minutes == 720 else GPT_6_LUNA_LONG_30M
    return GPT_6_LUNA_DEFAULT_12H if cache_write_minutes == 720 else GPT_6_LUNA_DEFAULT_30M


def compute_call_cost(event: dict[str, Any], cache_write_minutes: int = 30) -> float | None:
    """Compute list-price USD estimate for a single Copilot assistant_usage_event."""
    model = str(event.get("model") or "")
    input_tokens = int(event.get("input_tokens") or 0)
    cache_read = int(event.get("cache_read_tokens") or 0)
    cache_write = int(event.get("cache_write_tokens") or 0)
    output_tokens = int(event.get("output_tokens") or 0)
    uncached_input = max(0, input_tokens - cache_read - cache_write)

    if model == "gpt-6-luna":
        rates = _gpt_6_luna_rates(input_tokens, cache_write_minutes)
    elif model == "mai-code-2-flash":
        rates = MAI_CODE_2_FLASH_PROMO
    else:
        return None

    return (
        uncached_input * rates.uncached_input_per_million
        + cache_read * rates.cached_input_per_million
        + cache_write * rates.cache_write_per_million
        + output_tokens * rates.output_per_million
    ) / 1_000_000.0


def _extract_events(path: Path) -> list[dict[str, Any]]:
    raw = path.read_text(encoding="utf-8").strip()
    if not raw:
        return []
    if raw.startswith("{") or raw.startswith("["):
        data = json.loads(raw)
        if isinstance(data, list):
            return [e for e in data if isinstance(e, dict)]
        if isinstance(data, dict) and "assistant_usage_events" in data:
            return list(data["assistant_usage_events"])
        return [data]
    events: list[dict[str, Any]] = []
    for line in raw.splitlines():
        if not line.strip():
            continue
        obj = json.loads(line)
        if isinstance(obj, dict):
            if "assistant_usage_events" in obj and isinstance(
                obj["assistant_usage_events"], list
            ):
                events.extend(obj["assistant_usage_events"])
            elif "input_tokens" in obj and "output_tokens" in obj:
                events.append(obj)
    return events


def summarize_events(
    events: list[dict[str, Any]], cache_write_minutes: int = 30
) -> dict[str, Any]:
    """Aggregate Copilot usage events for a prompt turn."""
    model = str(events[-1].get("model") or "unavailable")
    input_tokens = sum(int(e.get("input_tokens") or 0) for e in events)
    cache_read = sum(int(e.get("cache_read_tokens") or 0) for e in events)
    cache_write = sum(int(e.get("cache_write_tokens") or 0) for e in events)
    output_tokens = sum(int(e.get("output_tokens") or 0) for e in events)
    total = input_tokens + output_tokens
    costs = [compute_call_cost(e, cache_write_minutes) for e in events]
    usd = (
        round_usd(sum(c for c in costs if c is not None))
        if all(c is not None for c in costs)
        else "unavailable"
    )
    return {
        "model": model,
        "total": total,
        "input": input_tokens,
        "cache_read": cache_read,
        "cache_write": cache_write,
        "output": output_tokens,
        "usd": usd,
    }


def format_header(summary: dict[str, Any], timestamp: str = "DD-MM-YY:HH-MM-SS") -> str:
    """Format a prompt log header line for GitHub Copilot."""
    estimate = (
        f"${summary['usd']} USD" if summary["usd"] != "unavailable" else "unavailable"
    )
    return (
        f"{timestamp} [GitHub Copilot; model: {summary['model']}] "
        f"[tokens: {summary['total']} (input: {summary['input']}, "
        f"cache_read: {summary['cache_read']}, cache_write: {summary['cache_write']}, "
        f"output: {summary['output']})] [API estimate: {estimate}]"
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("telemetry", type=Path, help="Path to Copilot telemetry JSON/JSONL")
    parser.add_argument("--cache-write-minutes", type=int, default=30, choices=[30, 720])
    parser.add_argument("--timestamp", default="DD-MM-YY:HH-MM-SS")
    args = parser.parse_args()

    events = _extract_events(args.telemetry)
    if not events:
        print("No Copilot usage events found.")
        return
    summary = summarize_events(events, args.cache_write_minutes)
    print(format_header(summary, args.timestamp))


if __name__ == "__main__":
    main()
