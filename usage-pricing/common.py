"""Shared rounding and formatting helpers for provider usage and pricing scripts."""

from __future__ import annotations

from decimal import Decimal, ROUND_HALF_UP


def round_usd(amount: float) -> str:
    """Format a USD amount rounded half-up to 2 decimals, or first non-zero digit."""
    if amount <= 0:
        return "0.00"
    dec = Decimal(str(amount))
    rounded = dec.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    if rounded > Decimal("0.00"):
        return f"{rounded:.2f}"
    # Keep extending precision until the first non-zero decimal digit.
    places = 3
    while places <= 12:
        q = Decimal(10) ** -places
        candidate = dec.quantize(q, rounding=ROUND_HALF_UP)
        if candidate > Decimal("0"):
            return f"{candidate:.{places}f}"
        places += 1
    return "0.00"
