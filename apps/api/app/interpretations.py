"""Small, deterministic interpretation set transcribed as plain-language summaries.

Every rule points to a specific chapter/stanza in the selected 1905 Bṛhat Jātaka
translation. No LLM is used to create or combine astrological claims.
"""

from __future__ import annotations

from typing import Any

BJ_SOURCE = {
    "id": "brihat_jataka_1905_chidambaram_iyer",
    "title": "Bṛhat Jātaka",
    "author": "Varāhamihira",
    "translator": "N. Chidambaram Aiyar",
    "edition": "2nd edition, 1905",
    "url": "https://archive.org/details/brihatjataka00varaiala",
}

# These are cautious paraphrases of the English edition's chapter XX. They are
# presented as historical astrological statements, never as established facts.
SUN = [
    "The text associates this placement with a forceful manner, impatience with work, and difficulty showing compassion.",
    "The text associates it with wealth, but also possible loss of wealth and face-related difficulty.",
    "The text associates it with intelligence and personal strength.",
    "The text associates it with grief or mental strain.",
    "The text gives a difficult result concerning children and wealth.",
    "The text gives conflicting readings here: one says subordination to an enemy; another says enemies are defeated or absent.",
    "The text associates it with difficulty in relationships and public standing.",
    "The text gives a difficult result concerning children and eyesight.",
    "The text gives conflicting readings here: the main reading is favorable for family, wealth, and comfort; an alternate reading is unfavorable.",
    "The text associates it with comfort and personal authority.",
    "The text associates it with substantial gains.",
    "The text associates it with departure from conventional religious practice.",
]

MOON = [
    "The text gives severe and conflicting outcomes for this placement, with separate results for Cancer, Aries, and Taurus rising. It should not be reduced to a single prediction.",
    "The text associates it with a large family.",
    "The text gives a harsh traditional result about treatment of animals.",
    "The text associates it with happiness, home, relatives, and learning.",
    "The text associates it with intelligence and children.",
    "The text lists conflict, low energy, and work difficulties among its results.",
    "The text associates it with jealousy and sensuality.",
    "The text associates it with changeability and illness; this is a historical claim, not medical guidance.",
    "The text associates it with social favor, family, friends, and wealth.",
    "The text associates it with success, virtue, wealth, intelligence, and courage.",
    "The text associates it with recognition and gains.",
    "The text gives an unfavorable result, including a historical claim about physical impairment; this is not a medical assessment.",
]

JUPITER = [
    "The text associates it with learning.",
    "The text associates it with good speech.",
    "The text associates it with miserliness.",
    "The text associates it with comfortable living.",
    "The text associates it with intelligence.",
    "The text associates it with freedom from enemies.",
    "The text associates it with virtues exceeding the father's.",
    "The text associates it with conduct unsuitable to one's social rank.",
    "The text associates it with religious devotion.",
    "The text associates it with wealth.",
    "The text associates it with gains.",
    "The text associates it with wrongdoing.",
]

MARS = [
    "The text associates it with bodily wounds.",
    "The text gives an unfavorable result about food.",
    *SUN[2:8],
    "The text gives an unfavorable result about conduct.",
    *SUN[9:12],
]

MERCURY = [
    "The text associates it with learning.",
    "The text associates it with wealth.",
    "The text gives an unfavorable result about conduct.",
    "The text associates it with learning.",
    "The text associates it with an advisory role.",
    "The text associates it with freedom from enemies.",
    "The text associates it with knowledge of law.",
    "The text associates it with a good reputation.",
    *SUN[8:12],
]

VENUS = [
    "The text associates it with comfort and romantic interests.",
    JUPITER[1], JUPITER[2], JUPITER[3],
    "The text associates it with comfort.",
    JUPITER[5], JUPITER[6], JUPITER[7], JUPITER[8], JUPITER[9], JUPITER[10], JUPITER[11],
]

SATURN = [
    "The text gives a difficult general result, but says the result changes for Libra, Sagittarius, Capricorn, Aquarius, or Pisces rising. It does not support one unconditional reading.",
    *SUN[1:],
]

HOUSE_RULES = {
    "sun": (SUN, "1–3"),
    "moon": (MOON, "4–5"),
    "mars": (MARS, "6"),
    "mercury": (MERCURY, "6"),
    "jupiter": (JUPITER, "7"),
    "venus": (VENUS, "8"),
    "saturn": (SATURN, "9"),
}


def chart_interpretations(positions: list[dict[str, Any]]) -> dict[str, Any]:
    """Return available house-based source notes and a non-synthetic chart summary."""
    readings = []
    unsupported = []
    for position in positions:
        planet = position["planet"]
        if planet == "ascendant":
            continue
        rule_set = HOUSE_RULES.get(planet)
        if not rule_set:
            unsupported.append({
                "planet": planet,
                "sign": int(position["sign"]),
                "house": int(position["house"]),
                "text": "No reviewed placement rule for this planet is currently indexed in the app's selected sources.",
            })
            continue  # No Rahu/Ketu claims are present in this source chapter.
        statements, stanza = rule_set
        house = int(position["house"])
        readings.append({
            "planet": planet,
            "sign": int(position["sign"]),
            "house": house,
            "text": statements[house - 1],
            "source": {**BJ_SOURCE, "chapter": 20, "stanzas": stanza},
            "source_note": "Plain-language paraphrase of the cited traditional text; not a factual or certain prediction.",
        })

    if readings:
        overall = {
            "status": "available",
            "title": "Chart-wide notes from cited placements",
            "text": "This summary brings together the individual cited placement notes below. The source does not provide a single combined verdict for this chart, so no overall good/bad rating is inferred.",
            "reading_count": len(readings),
        }
    else:
        overall = {
            "status": "unavailable",
            "title": "No sourced summary available",
            "text": "The selected reference has no applicable note for the calculated placements.",
            "reading_count": 0,
        }

    return {
        "overall": overall,
        "planet_readings": readings,
        "unsupported_positions": unsupported,
        "coverage_note": "This first source pass covers Sun through Saturn by house only. Sign-specific, Rahu/Ketu, and combined-yoga predictions are not included here.",
    }
