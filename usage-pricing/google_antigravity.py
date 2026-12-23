"""Parse Google Antigravity transcript.jsonl usage and compute API price estimates."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

from common import round_usd

# Official Gemini Developer API list rates per 1M tokens (checked 2026-12-09).
RATES_PER_MILLION: dict[str, tuple[float, float, float]] = {
    "gemini-4-hydrogen-medium": (1.50, 0.075, 7.50),
    "gemini-4-hydrogen-high": (1.50, 0.075, 7.50),
    "gemini-4-hydrogen": (1.50, 0.075, 7.50),
}


def compute_turn_cost(
    model: str, input_tokens: int, cache_read_tokens: int, output_tokens: int
) -> float | None:
    """Compute list-price USD estimate for a single Antigravity turn."""
    rates = RATES_PER_MILLION.get(model)
    if rates is None:
        return None
    in_rate, cache_rate, out_rate = rates
    return (
        input_tokens * in_rate
        + cache_read_tokens * cache_rate
        + output_tokens * out_rate
    ) / 1_000_000.0


def parse_turns(transcript_path: Path) -> list[dict[str, Any]]:
    """Group PLANNER_RESPONSE telemetry entries by USER_INPUT turn."""
    lines = [
        json.loads(line)
        for line in transcript_path.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    user_indices = [
        idx for idx, entry in enumerate(lines) if entry.get("type") == "USER_INPUT"
    ]
    turns: list[dict[str, Any]] = []
    for turn_num, start_idx in enumerate(user_indices, start=1):
        end_idx = (
            user_indices[turn_num] if turn_num < len(user_indices) else len(lines)
        )
        responses = [
            entry
            for entry in lines[start_idx:end_idx]
            if entry.get("type") == "PLANNER_RESPONSE"
        ]
        if not responses:
            continue
        model = str(responses[-1].get("model") or "unavailable")
        input_tokens = sum(int(r.get("input_tokens") or 0) for r in responses)
        cache_read = sum(int(r.get("cache_read_tokens") or 0) for r in responses)
        output_tokens = sum(int(r.get("output_tokens") or 0) for r in responses)
        total = input_tokens + cache_read + output_tokens
        cost = compute_turn_cost(model, input_tokens, cache_read, output_tokens)
        turns.append(
            {
                "turn": turn_num,
                "steps": len(responses),
                "model": model,
                "total": total,
                "input": input_tokens,
                "cache_read": cache_read,
                "output": output_tokens,
                "usd": round_usd(cost) if cost is not None else "unavailable",
            }
        )
    return turns


def format_header(turn: dict[str, Any], timestamp: str = "DD-MM-YY:HH-MM-SS") -> str:
    """Format a prompt log header line for Google Antigravity."""
    estimate = (
        f"${turn['usd']} USD" if turn["usd"] != "unavailable" else "unavailable"
    )
    return (
        f"{timestamp} [Google Antigravity; model: {turn['model']}] "
        f"[tokens: {turn['total']} (input: {turn['input']}, "
        f"cache_read: {turn['cache_read']}, output: {turn['output']})] "
        f"[API estimate: {estimate}]"
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("transcript", type=Path, help="Path to transcript.jsonl")
    parser.add_argument(
        "--turn",
        type=int,
        default=None,
        help="1-based turn index (defaults to latest turn; use 0 for all turns)",
    )
    parser.add_argument(
        "--timestamp",
        default="DD-MM-YY:HH-MM-SS",
        help="Timestamp prefix for the formatted header",
    )
    args = parser.parse_args()

    turns = parse_turns(args.transcript)
    if not turns:
        print("No completed PLANNER_RESPONSE turns found.")
        return

    selected = (
        turns
        if args.turn == 0
        else [turns[-1]]
        if args.turn is None
        else [t for t in turns if t["turn"] == args.turn]
    )
    for turn in selected:
        print(f"Turn {turn['turn']} ({turn['steps']} steps):")
        print(format_header(turn, args.timestamp))


if __name__ == "__main__":
    main()
