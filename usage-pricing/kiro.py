"""Parse Kiro messages.jsonl credit telemetry and compute plan-equivalent USD values."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

from common import round_usd

# Official Kiro plan-equivalent credit rates in USD (checked 2026-12-04).
# Every paid tier (Pro, Pro+, Pro Max, Power) works out to $0.02 per included credit;
# add-on credits cost $0.04 per credit.
INCLUDED_CREDIT_USD = 0.02
ADDON_CREDIT_USD = 0.04


def parse_turns(messages_path: Path) -> list[dict[str, Any]]:
    """Extract turn_start and matching usage_summary records from Kiro messages.jsonl."""
    turns_by_id: dict[str, dict[str, Any]] = {}
    ordered_ids: list[str] = []
    for line in messages_path.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        entry = json.loads(line)
        turn_id = str(entry.get("turnId") or entry.get("executionId") or "")
        if "turn_start" in entry or entry.get("type") == "turn_start":
            payload = entry.get("turn_start", entry)
            model = str(payload.get("model") or payload.get("modelSelector") or "Auto")
            if turn_id:
                turns_by_id[turn_id] = {"turnId": turn_id, "model": model, "credits": None}
                ordered_ids.append(turn_id)
        if "usage_summary" in entry or entry.get("type") == "usage_summary":
            payload = entry.get("usage_summary", entry)
            summaries = payload.get("promptTurnSummaries") or []
            credits = (
                float(summaries[0]["usage"])
                if summaries and "usage" in summaries[0]
                else None
            )
            if turn_id and turn_id in turns_by_id:
                turns_by_id[turn_id]["credits"] = credits
            else:
                key = turn_id or f"turn-{len(ordered_ids) + 1}"
                turns_by_id[key] = {
                    "turnId": key,
                    "model": str(payload.get("model") or "Auto"),
                    "credits": credits,
                }
                ordered_ids.append(key)
    return [turns_by_id[tid] for tid in ordered_ids]


def format_header(
    model: str,
    credits: float | None,
    timestamp: str = "DD-MM-YY:HH-MM-SS",
    addon: bool = False,
) -> str:
    """Format a prompt log header line for Kiro."""
    rate = ADDON_CREDIT_USD if addon else INCLUDED_CREDIT_USD
    if credits is None:
        return (
            f"{timestamp} [Kiro; model: {model}] [credits: pending] "
            "[API estimate: unavailable; plan-equivalent pending credits]"
        )
    usd = round_usd(credits * rate)
    return (
        f"{timestamp} [Kiro; model: {model}] [credits: {credits:.2f}] "
        f"[API estimate: unavailable; plan-equivalent ${usd} at ${rate:.2f}/credit]"
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("messages", type=Path, nargs="?", help="Path to Kiro messages.jsonl")
    parser.add_argument("--credits", type=float, default=None, help="Manual credit override")
    parser.add_argument("--model", default="Auto", help="Kiro model selector")
    parser.add_argument("--addon", action="store_true", help="Use $0.04/credit add-on rate")
    parser.add_argument("--timestamp", default="DD-MM-YY:HH-MM-SS")
    args = parser.parse_args()

    if args.credits is not None:
        print(format_header(args.model, args.credits, args.timestamp, args.addon))
        return
    if args.messages is None:
        parser.error("Provide either a messages.jsonl path or --credits.")
    turns = parse_turns(args.messages)
    if not turns:
        print("No Kiro turns found.")
        return
    for turn in turns:
        print(format_header(turn["model"], turn["credits"], args.timestamp, args.addon))


if __name__ == "__main__":
    main()
