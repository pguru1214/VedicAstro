"""Locked astrology terms for AI text.

The model writes English with markers such as ⟦planet:mars⟧ or ⟦house:7⟧. The translation step keeps the
markers untouched, and fill_terms() swaps each one for the app's own word in the reader's language, so planet,
sign, star, house, dasha and dosha names are always the same words the app shows elsewhere.
Planet, sign and star names come from terms_data.json, generated from the mobile app's dictionaries.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

_DATA = json.loads((Path(__file__).with_name("terms_data.json")).read_text(encoding="utf-8"))
PLANETS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu")
SIGN_KEYS = [s.lower() for s in _DATA["signs"]["en"]]
STAR_KEYS = [s.lower().replace(" ", "_") for s in _DATA["stars"]["en"]]

# Short planet forms used in dasha names ("శుక్ర–చంద్ర దశ").
DASHA_STEM = {
    "en": {p: p.capitalize() for p in PLANETS},
    "te": {"sun": "సూర్య", "moon": "చంద్ర", "mars": "కుజ", "mercury": "బుధ", "jupiter": "గురు", "venus": "శుక్ర", "saturn": "శని", "rahu": "రాహు", "ketu": "కేతు"},
    "ta": {"sun": "சூரிய", "moon": "சந்திர", "mars": "செவ்வாய்", "mercury": "புதன்", "jupiter": "குரு", "venus": "சுக்கிர", "saturn": "சனி", "rahu": "ராகு", "ketu": "கேது"},
}
DOSHAS = {
    "mangal": ("Mangal (Kuja) Dosha", "కుజ దోషం", "செவ்வாய் தோஷம்"),
    "kaal_sarp": ("Kaal Sarp Dosha", "కాలసర్ప దోషం", "கால சர்ப்ப தோஷம்"),
    "pitru": ("Pitru Dosha", "పితృ దోషం", "பித்ரு தோஷம்"),
    "guru_chandala": ("Guru Chandala Dosha", "గురు చండాల దోషం", "குரு சண்டாள தோஷம்"),
    "ganda_moola": ("Ganda Moola Dosha", "గండమూల దోషం", "கண்ட மூல தோஷம்"),
    "kalathra": ("Kalathra Dosha", "కళత్ర దోషం", "களத்திர தோஷம்"),
    "shrapit": ("Shrapit Dosha", "శాపిత దోషం", "சாபித தோஷம்"),
    "ghata": ("Ghata Dosha", "ఘాత దోషం", "காத தோஷம்"),
    "sade_sati": ("Sade Sati", "ఏలినాటి శని", "ஏழரைச் சனி"),
    "nadi": ("Nadi Dosha", "నాడి దోషం", "நாடி தோஷம்"),
    "bhakoot": ("Bhakoot Dosha", "భకూట దోషం", "பகூட் தோஷம்"),
    "gana": ("Gana Dosha", "గణ దోషం", "கண தோஷம்"),
    "rajju": ("Rajju Dosha", "రజ్జు దోషం", "ரஜ்ஜு தோஷம்"),
    "vedha": ("Vedha Dosha", "వేధ దోషం", "வேதை தோஷம்"),
}
_LOC = {"en": 0, "te": 1, "ta": 2}

MARKER_RULES = """Terms (required): write every astrology name inside a marker so the app can show it in the reader's language:
- planets: ⟦planet:sun⟧ ⟦planet:moon⟧ ⟦planet:mars⟧ ⟦planet:mercury⟧ ⟦planet:jupiter⟧ ⟦planet:venus⟧ ⟦planet:saturn⟧ ⟦planet:rahu⟧ ⟦planet:ketu⟧
- houses: ⟦house:7⟧ means "7th house" (e.g. "your ⟦house:7⟧ of marriage"); the Ascendant/Lagna is ⟦lagna⟧
- signs: ⟦sign:aries⟧ … ⟦sign:pisces⟧ (lowercase English name)
- birth stars: ⟦star:rohini⟧, ⟦star:purva_ashadha⟧ (lowercase, underscores)
- dasha periods: ⟦dasha:venus⟧ for a main period, ⟦dasha:venus-moon⟧ for a main-sub period
- doshas: ⟦dosha:mangal⟧ ⟦dosha:kaal_sarp⟧ ⟦dosha:pitru⟧ ⟦dosha:guru_chandala⟧ ⟦dosha:ganda_moola⟧ ⟦dosha:kalathra⟧ ⟦dosha:shrapit⟧ ⟦dosha:ghata⟧ ⟦dosha:sade_sati⟧ ⟦dosha:nadi⟧ ⟦dosha:bhakoot⟧ ⟦dosha:gana⟧ ⟦dosha:rajju⟧ ⟦dosha:vedha⟧
Each marker already contains its kind word: ⟦house:7⟧ reads "7th house", ⟦dasha:venus⟧ reads "Venus main period",
⟦dosha:mangal⟧ reads "Mangal Dosha". So never add "house", "period", "dasha" or "dosha" right after a marker.
A dosha marker always names the dosha itself, so when a check passes write "there is no ⟦dosha:rajju⟧" or
"⟦dosha:rajju⟧ is not present"; never "⟦dosha:rajju⟧ is clear / passes / is fine", which reads as if the dosha were there.
Never write these names without a marker, and put nothing else inside a marker. Years and numbers stay as plain digits."""

# Words a writer or translator may still add right after a marker that already says them ("⟦dasha:venus⟧ period").
_REPEATS = [
    (re.compile(r"(⟦\s*dasha[^⟧]*⟧)\s*(?:main\s+)?(?:periods?|dasha|mahadasha|మహాదశ|దశ|மகா\s*தசை|தசை)(?=\s|[.,;:!?)]|$)", re.I), r"\1"),
    (re.compile(r"(⟦\s*house[^⟧]*⟧)\s*(?:house|భావం|பாவம்)(?=\s|[.,;:!?)]|$)", re.I), r"\1"),
    (re.compile(r"(⟦\s*dosha[^⟧]*⟧)\s*(?:dosha|dosham|దోషం|தோஷம்)(?=\s|[.,;:!?)]|$)", re.I), r"\1"),
]
_MARKER = re.compile(r"⟦\s*([a-z_]+)\s*(?::\s*([^⟧]*?))?\s*⟧"
                     r"(?:\s*(இலிருந்து|இல்|ஐ|உக்கு|க்கு|లో|ను|కి|కు)(?=\s|[.,;:!?)]|$))?")


def _join(word: str, suffix: str | None, loc: str) -> str:
    """Attach a Tamil/Telugu case ending the translator left after a marker ("பாவம் இல்" -> "பாவத்தில்")."""
    if not suffix:
        return word
    if loc == "ta":
        if word.endswith("ம்"):  # பாவம், லக்னம்: -ம் becomes -த்த- before an ending
            stem = word[:-2] + "த்த"
            return stem + {"இலிருந்து": "ிலிருந்து", "இல்": "ில்", "ஐ": "ை", "உக்கு": "ிற்கு", "க்கு": "ிற்கு"}[suffix]
        if word.endswith("ை"):  # தசை -> தசையில்
            return word + {"இலிருந்து": "யிலிருந்து", "இல்": "யில்", "ஐ": "யை", "உக்கு": "க்கு", "க்கு": "க்கு"}[suffix]
        return f"{word} {suffix}"  # planet names etc.: leave the ending as the translator wrote it
    if loc == "te":
        if word.endswith("ం") and suffix in ("ను", "కి", "కు"):  # భావం -> భావాన్ని / భావానికి
            return word[:-1] + ("ాన్ని" if suffix == "ను" else "ానికి")
        if word.endswith("ు") and suffix in ("ను", "కి", "కు"):  # సూర్యుడు -> సూర్యుడిని / సూర్యుడికి
            return word[:-1] + ("ిని" if suffix == "ను" else "ికి")
        if suffix in ("లో", "ను", "కి", "కు"):
            return word + suffix
    return f"{word} {suffix}"


def _ordinal(n: int, loc: str) -> str:
    if loc == "te":
        return f"{n}వ భావం"
    if loc == "ta":
        return f"{n}-ஆம் பாவம்"
    suffix = "th" if 10 <= n % 100 <= 20 else {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")
    return f"{n}{suffix} house"


def _one(kind: str, value: str, loc: str) -> str | None:
    v = (value or "").strip().lower().replace(" ", "_")
    if kind == "planet" and v in PLANETS:
        return _DATA["planets"][loc][v]
    if kind == "lagna":
        return _DATA["planets"][loc]["ascendant"]
    if kind == "house" and v.isdigit() and 1 <= int(v) <= 12:
        return _ordinal(int(v), loc)
    if kind == "sign" and v in SIGN_KEYS:
        return _DATA["signs"][loc][SIGN_KEYS.index(v)]
    if kind == "star" and v in STAR_KEYS:
        return _DATA["stars"][loc][STAR_KEYS.index(v)]
    if kind == "dosha" and v in DOSHAS:
        return DOSHAS[v][_LOC[loc]]
    if kind == "dasha":
        lords = [p for p in re.split(r"[-–_/]", v) if p]
        if lords and all(p in PLANETS for p in lords):
            stems = "–".join(DASHA_STEM[loc][p] for p in lords)
            if len(lords) == 1:
                return {"en": f"{stems} main period", "te": f"{stems} మహాదశ", "ta": f"{stems} மகா தசை"}[loc]
            return {"en": f"{stems} period", "te": f"{stems} దశ", "ta": f"{stems} தசை"}[loc]
    return None


def fill_terms(text: str, locale: str) -> str:
    """Replace every ⟦kind:value⟧ marker with the app's word; unknown markers fall back to their plain value."""
    loc = locale if locale in _LOC else "en"

    def sub(m: re.Match) -> str:
        word = _one(m.group(1), m.group(2) or "", loc)
        if word is None:
            word = (m.group(2) or m.group(1)).replace("_", " ").strip()
        return _join(word, m.group(3), loc)

    text = text or ""
    for pattern, keep in _REPEATS:
        text = pattern.sub(keep, text)
    return _MARKER.sub(sub, text)
