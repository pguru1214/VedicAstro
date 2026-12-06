"""Deterministic chart facts that the app turns into plain-language explanations.

Nothing here predicts life events. Each value is a classical classification (dignity,
house type, aspect, rulership, combustion, varga usage) computed from chart positions.
The UI combines these codes with standard planet and house significations in the
selected language. Prose predictions still come only from cited passages
(see interpretations.py).
"""

from __future__ import annotations

SIGN_LORDS = ("mars", "venus", "mercury", "moon", "sun", "mercury", "venus", "mars", "jupiter",
              "saturn", "saturn", "jupiter")
GRAHAS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")

# Exaltation signs (0 = Aries). Debilitation is the opposite sign.
EXALTATION = {"sun": 0, "moon": 1, "mars": 9, "mercury": 5, "jupiter": 3, "venus": 11, "saturn": 6}
OWN_SIGNS = {"sun": (4,), "moon": (3,), "mars": (0, 7), "mercury": (2, 5), "jupiter": (8, 11),
             "venus": (1, 6), "saturn": (9, 10)}
# Moolatrikona sign and degree range (start inclusive, end exclusive).
MOOLATRIKONA = {"sun": (4, 0, 20), "moon": (1, 3, 30), "mars": (0, 0, 12), "mercury": (5, 15, 20),
                "jupiter": (8, 0, 10), "venus": (6, 0, 15), "saturn": (10, 0, 20)}
# Exaltation applies to the whole sign except where the moolatrikona range takes over.
EXALTATION_RANGE = {"moon": (0, 3), "mercury": (0, 15)}

# Natural (naisargika) relationships.
NATURAL_FRIENDS = {
    "sun": {"moon", "mars", "jupiter"}, "moon": {"sun", "mercury"},
    "mars": {"sun", "moon", "jupiter"}, "mercury": {"sun", "venus"},
    "jupiter": {"sun", "moon", "mars"}, "venus": {"mercury", "saturn"},
    "saturn": {"mercury", "venus"},
}
NATURAL_ENEMIES = {
    "sun": {"venus", "saturn"}, "moon": set(), "mars": {"mercury"}, "mercury": {"moon"},
    "jupiter": {"mercury", "venus"}, "venus": {"sun", "moon"}, "saturn": {"sun", "moon", "mars"},
}

# Full (graha drishti) aspects counted from the planet's own house; every graha aspects the 7th.
SPECIAL_ASPECTS = {"mars": (4, 8), "jupiter": (5, 9), "saturn": (3, 10)}
# Combustion orbs in degrees from the Sun (direct, retrograde).
COMBUSTION_ORBS = {"moon": (12, 12), "mars": (17, 17), "mercury": (14, 12), "jupiter": (11, 11),
                   "venus": (10, 8), "saturn": (15, 15)}

HOUSE_CLASSES = {
    "kendra": (1, 4, 7, 10), "trikona": (1, 5, 9), "dusthana": (6, 8, 12),
    "upachaya": (3, 6, 10, 11), "maraka": (2, 7),
}
NATURAL_NATURE = {"sun": "malefic", "moon": "variable", "mars": "malefic", "mercury": "variable",
                  "jupiter": "benefic", "venus": "benefic", "saturn": "malefic", "rahu": "malefic",
                  "ketu": "malefic"}

# Traditional use of each divisional chart (Brhat Parasara Hora Sastra, sodasavarga chapter)
# and, where the tradition is consistent, the house read first in that chart.
VARGA_PURPOSE = {
    1: ("body_and_overall_life", ()), 2: ("wealth", (2,)), 3: ("siblings_and_courage", (3,)),
    4: ("fortune_and_property", (4,)), 7: ("children", (5,)), 9: ("spouse_and_dharma", (7, 9)),
    10: ("career_and_status", (10,)), 12: ("parents", (4, 9)), 16: ("vehicles_and_comforts", (4,)),
    20: ("spiritual_practice", ()), 24: ("learning_and_education", ()), 27: ("strengths_and_weaknesses", ()),
    30: ("misfortunes", ()), 40: ("auspicious_and_inauspicious_effects", ()),
    45: ("general_wellbeing", ()), 60: ("all_matters_past_karma", ()),
}
VARGA_SOURCE = "Use of each divisional chart as listed in the sodasavarga chapter of Brhat Parasara Hora Sastra; edition to be confirmed."
SIGNIFICATION_SOURCE = "Standard planet (karaka) and house (bhava) significations as summarised in Brhat Parasara Hora Sastra; edition to be confirmed."


def sign_dignity(planet: str, sign: int, degrees: float | None = None) -> str:
    """exalted, moolatrikona, own, friend, neutral, enemy, debilitated, or not_classified (nodes)."""
    if planet not in EXALTATION:
        return "not_classified"
    if sign == (EXALTATION[planet] + 6) % 12:
        return "debilitated"
    mt_sign, mt_start, mt_end = MOOLATRIKONA[planet]
    if sign == EXALTATION[planet]:
        exalt_range = EXALTATION_RANGE.get(planet)
        if exalt_range is None or degrees is None or exalt_range[0] <= degrees < exalt_range[1]:
            return "exalted"
    if sign == mt_sign and (degrees is None or mt_start <= degrees < mt_end):
        return "moolatrikona"
    if sign in OWN_SIGNS[planet]:
        return "own"
    lord = SIGN_LORDS[sign]
    if lord in NATURAL_FRIENDS[planet]:
        return "friend"
    if lord in NATURAL_ENEMIES[planet]:
        return "enemy"
    return "neutral"


def house_classes(house: int) -> list[str]:
    return [name for name, houses in HOUSE_CLASSES.items() if house in houses]


def aspected_houses(planet: str, house: int) -> list[int]:
    if planet not in GRAHAS:
        return []
    offsets = (7, *SPECIAL_ASPECTS.get(planet, ()))
    return sorted(((house + offset - 2) % 12) + 1 for offset in offsets)


def _absolute(item: dict) -> float:
    return item["sign"] * 30 + item["longitude"]


def planet_explanations(rasi_positions: list[dict], navamsa_positions: list[dict],
                        retrograde: set[str], strength: dict[str, float],
                        vimsopaka: dict[str, dict]) -> dict:
    """Per-planet and per-house facts for the D1 chart."""
    ascendant = next(item for item in rasi_positions if item["planet"] == "ascendant")
    lagna = ascendant["sign"]
    planets = [item for item in rasi_positions if item["planet"] != "ascendant"]
    house_of = {item["planet"]: item["house"] for item in planets}
    navamsa_sign = {item["planet"]: item["sign"] for item in navamsa_positions}
    sun = next(item for item in planets if item["planet"] == "sun")

    aspects_on: dict[int, list[str]] = {house: [] for house in range(1, 13)}
    for item in planets:
        for target in aspected_houses(item["planet"], item["house"]):
            aspects_on[target].append(item["planet"])

    rows = []
    for item in planets:
        planet = item["planet"]
        sign_lord = SIGN_LORDS[item["sign"]]
        combust = False
        if planet in COMBUSTION_ORBS:
            distance = abs((_absolute(item) - _absolute(sun) + 180) % 360 - 180)
            orb = COMBUSTION_ORBS[planet][1 if planet in retrograde else 0]
            combust = distance <= orb
        rows.append({
            "planet": planet,
            "sign": item["sign"],
            "degrees": item["longitude"],
            "house": item["house"],
            "dignity": sign_dignity(planet, item["sign"], item["longitude"]),
            "nature": NATURAL_NATURE[planet],
            "house_classes": house_classes(item["house"]),
            "sign_lord": sign_lord,
            "sign_lord_house": house_of.get(sign_lord),
            "owns_houses": [((sign - lagna) % 12) + 1 for sign in range(12) if SIGN_LORDS[sign] == planet],
            "aspects_houses": aspected_houses(planet, item["house"]),
            "aspected_by": [other for other in aspects_on[item["house"]] if other != planet],
            "conjunct_with": [other["planet"] for other in planets
                              if other["sign"] == item["sign"] and other["planet"] != planet],
            "retrograde": planet in retrograde and planet not in ("rahu", "ketu"),
            "combust": combust,
            "vargottama": navamsa_sign.get(planet) == item["sign"],
            "shadbala_ratio": strength.get(planet),
            "vimsopaka": vimsopaka.get(planet),
        })

    houses = []
    for house in range(1, 13):
        sign = (lagna + house - 1) % 12
        lord = SIGN_LORDS[sign]
        houses.append({
            "house": house,
            "sign": sign,
            "lord": lord,
            "lord_house": house_of.get(lord),
            "occupants": [item["planet"] for item in planets if item["house"] == house],
            "aspected_by": aspects_on[house],
            "classes": house_classes(house),
        })

    return {
        "lagna_sign": lagna,
        "lagna_lord": SIGN_LORDS[lagna],
        "planets": rows,
        "houses": houses,
        "source": SIGNIFICATION_SOURCE,
        "method_note": "Dignity uses exaltation, moolatrikona, own sign and natural friendship with the sign lord. Aspects are full graha drishti (all planets the 7th; Mars 4th and 8th; Jupiter 5th and 9th; Saturn 3rd and 10th); Rahu and Ketu are not given aspects here. Combustion uses classical orbs from the Sun. These are classifications, not predictions.",
    }


def varga_overview(factor: int, positions: list[dict], d1_positions: list[dict]) -> dict:
    """Facts for one divisional chart: its traditional use, Lagna, and planet dignities in it."""
    purpose, focus_houses = VARGA_PURPOSE.get(factor, ("general", ()))
    ascendant = next(item for item in positions if item["planet"] == "ascendant")
    lagna = ascendant["sign"]
    planets = [item for item in positions if item["planet"] != "ascendant"]
    house_of = {item["planet"]: ((item["sign"] - lagna) % 12) + 1 for item in planets}
    d1_sign = {item["planet"]: item["sign"] for item in d1_positions}
    lagna_lord = SIGN_LORDS[lagna]

    dignity = {item["planet"]: sign_dignity(item["planet"], item["sign"]) for item in planets}
    focus = []
    for house in focus_houses:
        sign = (lagna + house - 1) % 12
        focus.append({
            "house": house,
            "sign": sign,
            "lord": SIGN_LORDS[sign],
            "lord_house": house_of.get(SIGN_LORDS[sign]),
            "occupants": [planet for planet, planet_house in house_of.items() if planet_house == house],
        })
    return {
        "factor": factor,
        "purpose": purpose,
        "lagna_sign": lagna,
        "lagna_lord": lagna_lord,
        "lagna_lord_house": house_of.get(lagna_lord),
        "exalted": [planet for planet, value in dignity.items() if value == "exalted"],
        "own_sign": [planet for planet, value in dignity.items() if value in ("own", "moolatrikona")],
        "debilitated": [planet for planet, value in dignity.items() if value == "debilitated"],
        "in_kendras": [planet for planet, house in house_of.items() if house in (1, 4, 7, 10)],
        "same_sign_as_d1": [] if factor == 1 else
                           [planet for planet in house_of if d1_sign.get(planet) == next(
                               item["sign"] for item in planets if item["planet"] == planet)],
        "focus_houses": focus,
    }
