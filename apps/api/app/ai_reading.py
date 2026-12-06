"""Optional AI-written readings built only from the app's computed chart facts.

Privacy: the model receives calculated positions and periods only. The person's name,
birth place and raw birth date/time are never sent. Nothing here is logged or stored.
"""
from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from datetime import date

from app.settings import settings

SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio",
         "Sagittarius", "Capricorn", "Aquarius", "Pisces"]
NAKSHATRAS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya",
              "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati",
              "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana",
              "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"]
LANGUAGES = {"en": "English", "te": "Telugu (తెలుగు script)", "ta": "Tamil (தமிழ் script)"}

SYSTEM_PROMPT = """You are an experienced, warm Vedic (Jyotish) astrologer writing for a South Indian person with NO astrology knowledge.
You receive FACTS computed by an astronomy engine (sidereal zodiac, Lahiri ayanamsa, whole-sign houses, Vimshottari dasha,
Gochara counted from the natal Moon). Write a reading that could ONLY belong to this chart.

Precision rules (most important):
1. Every paragraph must be built from this chart's specific facts: name the planet, its house number, its sign, the houses it
   rules (from 'house_lords' / 'owns_houses'), the planets it sits with and the aspects it receives. Then say what that
   combination does in daily life. Example of the required style: "Saturn rules your 10th house of career and sits in the 9th
   in its own sign Capricorn with Rahu. So your work grows through higher studies, teaching, law or long-distance work,
   steadily rather than quickly."
2. Do NOT write sentences that would be true for anyone ("hard work brings success", "be patient", "balance is important")
   unless the same sentence names the placement that makes it true for THIS person.
3. Give timing wherever possible using the dasha dates in the facts ("from 2027 to 2030, during your Venus-Moon period...").
4. Use only the facts given. Never invent placements, yogas, dates or periods.
5. Say clearly what is a benefit and what needs care for each placement, and why. Be honest but never frightening.
6. Speak in tendencies ("is likely to", "favours"), never certainties.
7. Never predict death, accidents, serious illness, disasters, divorce, or a guaranteed marriage, job or child.
   For health, mention only general wellbeing linked to the placements.
8. Never recommend paid remedies, pujas, gemstone purchases or paid astrologers. Simple free practices linked to the
   specific planet are fine (for a weak Moon: rest, time with mother; for Saturn: steady routine, helping workers).
9. 'planets', 'lagna', 'moon_sign', 'navamsa' and 'divisional' are BIRTH positions ("in your chart"); only 'gochara_from_moon',
   'transits_at_start' and 'events' are current transits.
10. Write in simple everyday ENGLISH, addressing the reader as "you" (the app translates into Telugu/Tamil afterwards).
   Explain any astrology word the first time you use it, in a few words. Follow the "Terms" rules below exactly.
11. The reader knows NO astrology. Never write technical terms such as dignity, moolatrikona, kendra, trikona, upachaya,
   dusthana, shadbala, varga, D-numbers, degrees or the names of chart types. Instead say what they mean: "Mercury is very
   strong here (in its best sign)", "a lucky house", "a difficult house". For divisional charts, talk about the life area
   (career, marriage, children...) and what it means for the person, not how the chart works.
"""

CHART_SECTIONS = ["Your nature and life direction", "Your current dasha period and the next few years",
                  "What is happening now (transits, Sade Sati)", "Practical guidance for you"]
# Life areas shown in the app's "Life verdict" tab; keys must match apps/mobile/src/life-copy.ts.
LIFE_AREAS = {
    "self": "you as a person (1st house, Lagna lord)", "education": "education (4th, 5th, 9th houses, Mercury, Jupiter, D24)",
    "career": "job and career growth (10th, 6th, 11th houses, Sun, Saturn, D10)",
    "profession": "which professions suit this person and why (planets in/ruling the 10th, D10 lagna lord, strongest planet)",
    "wealth": "money and savings (2nd, 11th houses, Jupiter, D2)", "marriage": "getting married: partner and timing (7th house, Venus, D9)",
    "marriedLife": "married life and harmony (7th, 2nd, 8th, 12th houses, Venus, Jupiter, D9)",
    "children": "children (5th house, Jupiter, D7)", "foreign": "foreign travel or settlement (12th, 9th, 4th houses, Rahu)",
    "health": "general health and vitality only (1st, 6th, 8th houses, Sun, Moon) - no disease predictions",
    "property": "home, vehicles, property (4th house, Mars, Venus, D4)", "parents": "father (9th, Sun) and mother (4th, Moon)",
    "siblings": "siblings and courage (3rd, 11th houses, Mars, D3)", "spirituality": "luck, faith and spirituality (9th, 12th houses, Jupiter, Ketu, D20)",
}
MATCH_SECTIONS = ["Overall match and recommendation", "Nature and understanding between them",
                  "Doshas and how serious they are", "Married life and harmony", "Money and family life",
                  "Children and their growth", "Health and long life together (general only)",
                  "Good years and careful years for the couple", "Practical advice for a happy marriage"]
PERIOD_SECTIONS = ["Overview of the period", "Career and work", "Money", "Relationships and family",
                   "Health and wellbeing (general only)", "Important dates", "Practical guidance"]

_TEXT_ITEM = {"type": "OBJECT", "properties": {"title": {"type": "STRING"}, "body": {"type": "STRING"}}, "required": ["title", "body"]}
RESPONSE_SCHEMA = {
    "type": "OBJECT",
    "properties": {"headline": {"type": "STRING"}, "sections": {"type": "ARRAY", "items": _TEXT_ITEM}},
    "required": ["headline", "sections"],
}
CHART_RESPONSE_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "headline": {"type": "STRING"},
        "sections": {"type": "ARRAY", "items": _TEXT_ITEM},
        "planets": {"type": "ARRAY", "items": {
            "type": "OBJECT",
            "properties": {"planet": {"type": "STRING"}, "effects": {"type": "STRING"}, "benefits": {"type": "STRING"}, "care": {"type": "STRING"}},
            "required": ["planet", "effects", "benefits", "care"],
        }},
        "charts": {"type": "ARRAY", "items": {
            "type": "OBJECT",
            "properties": {"chart": {"type": "STRING"}, "text": {"type": "STRING"}},
            "required": ["chart", "text"],
        }},
        "areas": {"type": "ARRAY", "items": {
            "type": "OBJECT",
            "properties": {"area": {"type": "STRING"}, "text": {"type": "STRING"}},
            "required": ["area", "text"],
        }},
    },
    "required": ["headline", "sections", "planets", "areas", "charts"],
}
HOUSE_TOPICS = {1: "self, body, personality", 2: "money, family, speech", 3: "courage, siblings, effort",
                4: "home, mother, property, peace", 5: "children, intelligence, studies", 6: "health, debts, rivals, daily work",
                7: "marriage, partners", 8: "longevity, sudden events, inheritance", 9: "luck, father, teachers, faith",
                10: "career, status", 11: "income, gains, friends", 12: "expenses, foreign lands, sleep, spirituality"}
VARGA_TOPICS = {2: "wealth", 3: "siblings and courage", 4: "home and property", 7: "children", 9: "marriage and inner strength",
                10: "career", 12: "parents", 16: "vehicles and comforts", 20: "spiritual life", 24: "education",
                27: "strengths and weaknesses", 30: "difficulties", 40: "mother's side blessings", 45: "father's side blessings",
                60: "past karma"}


class AiNotConfigured(Exception):
    pass


class AiRateLimited(Exception):
    pass


class AiFailed(Exception):
    pass


def ai_available() -> bool:
    from app.llm import llm_available

    return llm_available()


def _sign(index) -> str:
    return SIGNS[int(index) % 12]


def chart_facts(chart: dict) -> dict:
    """Reduce a birth-chart response to the facts the model needs (no name, place or birth time)."""
    summary = chart["summary"]
    ex = chart.get("explanations") or {}
    features = chart.get("features") or {}
    analysis = chart.get("analysis") or {}
    today = date.today().isoformat()

    dasha = features.get("vimshottari_dasha", {}).get("periods", [])
    maha: dict[str, list[str]] = {}
    for d in dasha:
        lord = d["lords"][0]
        span = maha.setdefault(lord, [d["start_date"], d["end_date"]])
        span[0], span[1] = min(span[0], d["start_date"]), max(span[1], d["end_date"])
    current = [d for d in dasha if d["start_date"] <= today <= d["end_date"]]
    upcoming = [d for d in dasha if d["start_date"] > today][:6]

    planets = []
    for p in ex.get("planets", []):
        planets.append({
            "planet": p["planet"], "sign": _sign(p["sign"]), "house": p["house"],
            "house_topics": HOUSE_TOPICS[p["house"]],
            "dignity": p.get("dignity"),
            "rules_houses": [{"house": h, "topics": HOUSE_TOPICS[h]} for h in p.get("owns_houses") or []],
            "conjunct_with": p.get("conjunct_with"), "aspected_by": p.get("aspected_by"),
            "aspects_houses": p.get("aspects_houses"),
            "retrograde": p.get("retrograde"), "combust": p.get("combust"),
            "vargottama": p.get("vargottama"), "shadbala_ratio": p.get("shadbala_ratio"),
            "strong_in_divisional_charts": (p.get("vimsopaka") or {}).get("good_varga_count"),
            "its_mahadasha": ({"from": maha[p["planet"]][0], "to": maha[p["planet"]][1]} if p["planet"] in maha else None),
        })

    houses = [{"house": h["house"], "sign": _sign(h["sign"]), "topics": HOUSE_TOPICS[h["house"]], "lord": h["lord"],
               "lord_in_house": h["lord_house"], "occupants": h["occupants"], "aspected_by": h["aspected_by"]}
              for h in ex.get("houses", [])]

    divisional = []
    for varga in features.get("varga_charts", []):
        o = varga.get("overview")
        if not o or varga["factor"] not in VARGA_TOPICS:
            continue
        divisional.append({
            "chart": f"D{varga['factor']}", "shows": VARGA_TOPICS[varga["factor"]],
            "lagna": _sign(o["lagna_sign"]), "lagna_lord": o["lagna_lord"], "lagna_lord_house": o["lagna_lord_house"],
            "exalted": o["exalted"], "own_sign": o["own_sign"], "debilitated": o["debilitated"],
            "key_houses": [{"house": f["house"], "lord": f["lord"], "lord_in_house": f["lord_house"], "occupants": f["occupants"]}
                           for f in o.get("focus_houses") or []],
        })

    sade = features.get("sade_sati", {})
    sarva = features.get("ashtakavarga", {}).get("sarva", [])
    return {
        "today": today,
        "lagna": _sign(summary["ascendant_sign"]),
        "lagna_lord": ex.get("lagna_lord"),
        "moon_sign": _sign(summary["moon_sign"]),
        "birth_star": f"{NAKSHATRAS[summary['nakshatra_index'] - 1]} pada {summary['nakshatra_pada']}",
        "planets": planets,
        "house_lords": houses,
        "navamsa_D9": {p["planet"]: _sign(p["sign"]) for p in chart["charts"]["navamsa"]},
        "divisional": divisional,
        "doshas_detected": analysis.get("doshas", []),
        "mangal_dosha": (analysis.get("dosha_checks") or {}).get("mangal_detail") or (analysis.get("dosha_checks") or {}).get("mangal_dosha"),
        "yogas_detected": analysis.get("yogas", []) + features.get("raja_yogas", {}).get("detected_names", []),
        "sarvashtakavarga_points_by_house": {h + 1: sarva[(summary["ascendant_sign"] + h) % 12] for h in range(12)} if len(sarva) == 12 else None,
        "current_dasha": [{"maha/antar": d["lords"], "from": d["start_date"], "to": d["end_date"]} for d in current],
        "next_antardashas": [{"maha/antar": d["lords"], "from": d["start_date"], "to": d["end_date"]} for d in upcoming],
        "mahadasha_timeline": [{"planet": k, "from": v[0], "to": v[1]} for k, v in sorted(maha.items(), key=lambda kv: kv[1][0])],
        "sade_sati": {"status": sade.get("status"), "transiting_saturn_sign": _sign(sade["transiting_saturn_sign"]) if "transiting_saturn_sign" in sade else None},
        "gochara_from_moon": [
            {"planet": r["planet"], "house_from_moon": r["house_from_moon"], "status": r["status"], "obstructed_by": r["obstructed_by"]}
            for r in features.get("gochara", {}).get("rows", [])
        ],
    }


def period_facts(horo: dict) -> dict:
    natal = horo["natal"]
    return {
        "period": horo["period"], "from": horo["start_date"], "to": horo["end_date"],
        "natal_lagna": _sign(natal["lagna_sign"]), "natal_moon_sign": _sign(natal["moon_sign"]),
        "natal_planet_houses": natal["planet_houses"], "natal_owned_houses": natal["owned_houses"],
        "dasha_periods": horo["dasha_periods"],
        "sade_sati_at_start": horo["sade_sati_at_start"],
        "transits_at_start": [
            {**{k: v for k, v in p.items() if k != "sign"}, "sign": _sign(p["sign"]),
             "gochara": next((g["status"] for g in horo["opening_gochara"] if g["planet"] == p["planet"]), None)}
            for p in horo["opening_positions"]
        ],
        "events": [{**{k: v for k, v in e.items() if k != "sign"}, "sign": _sign(e["sign"])} for e in horo["events"]][:40],
        "chandrashtama_days": horo.get("chandrashtama"),
        "varshaphala": ({
            "starts_on": horo["varshaphala"]["starts_on"], "annual_lagna": _sign(horo["varshaphala"]["lagna_sign"]),
            "muntha_sign": _sign(horo["varshaphala"]["muntha_sign"]), "muntha_house": horo["varshaphala"]["muntha_house"],
            "muntha_lord": horo["varshaphala"]["muntha_lord"],
        } if horo.get("varshaphala") else None),
        "notes": "Ashtakavarga bhinna 4+ of 8 is traditionally supportive. Gochara 'obstructed' means a favourable house blocked by Vedha.",
    }


FALLBACK_MODELS = ("gemini-flash-latest", "gemini-2.5-flash")
RETRYABLE = {429, 500, 502, 503, 504}


def _post(model: str, body: dict) -> dict:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    request = urllib.request.Request(
        url, data=json.dumps(body).encode("utf-8"), method="POST",
        headers={"Content-Type": "application/json", "x-goog-api-key": settings.gemini_api_key},
    )
    with urllib.request.urlopen(request, timeout=90) as response:
        return json.loads(response.read().decode("utf-8"))


def _call_with_fallback(system: dict, contents: list, base_config: dict) -> tuple[dict, str]:
    """Try the configured model, then lighter fallbacks, when Gemini is busy or over quota.

    Only the failure reason (status code) is printed; prompts and chart facts are never logged.
    """
    models = [settings.gemini_model, *[m for m in FALLBACK_MODELS if m != settings.gemini_model]]
    saw_quota = False
    for model in models:
        # Low thinking keeps a reading near 20 seconds instead of 60-90.
        config = {**base_config, "thinkingConfig": {"thinkingLevel": "low"}}
        for attempt in range(2):
            try:
                return _post(model, {"systemInstruction": system, "contents": contents, "generationConfig": config}), model
            except urllib.error.HTTPError as error:
                detail = error.read().decode("utf-8", "ignore")
                if error.code == 400 and "hinking" in detail and "thinkingConfig" in config:
                    config = {k: v for k, v in config.items() if k != "thinkingConfig"}
                    continue
                print(f"AI reading: {model} returned HTTP {error.code}", flush=True)
                if error.code == 429:
                    saw_quota = True
                    break  # each model has its own free quota; move on
                if error.code not in RETRYABLE:
                    break
                time.sleep(2 + attempt * 3)
            except (urllib.error.URLError, TimeoutError) as error:
                print(f"AI reading: {model} network/timeout ({type(error).__name__})", flush=True)
                break
    if saw_quota:
        raise AiRateLimited()
    raise AiFailed("all models failed")


def match_facts(groom_chart: dict, bride_chart: dict, match: dict) -> dict:
    """Both people's marriage-relevant chart facts plus the matching tables (no names, places or birth times)."""
    keep_houses = {1, 2, 4, 5, 7, 8, 12}

    def person(chart: dict) -> dict:
        f = chart_facts(chart)
        return {
            "lagna": f["lagna"], "lagna_lord": f["lagna_lord"], "moon_sign": f["moon_sign"], "birth_star": f["birth_star"],
            "planets": f["planets"],
            "key_houses": [h for h in f["house_lords"] if h.get("house") in keep_houses],
            "navamsa_D9": f["navamsa_D9"],
            "children_chart_D7": next((d for d in f["divisional"] if d.get("chart") == "D7"), None),
            "mangal_dosha": f["mangal_dosha"], "doshas_detected": f["doshas_detected"],
            "current_dasha": f["current_dasha"], "mahadasha_timeline": f["mahadasha_timeline"],
        }

    return {
        "today": date.today().isoformat(),
        "groom": person(groom_chart),
        "bride": person(bride_chart),
        "ashtakoota_36": {"total": match["ashtakoota"]["total"], "kootas": match["ashtakoota"]["kootas"]},
        "south_poruthams_10": {"matched": match["poruthams"]["matched_count"], "results": match["poruthams"]["results"],
                               "minimum_present": match["poruthams"]["minimum_poruthams_present"]},
        "mangal_dosha": {"groom": match["groom"].get("mangal_detail", match["groom"]["mangal_dosha"]),
                         "bride": match["bride"].get("mangal_detail", match["bride"]["mangal_dosha"])},
    }


ENGLISH_RULE = """10. Write in simple everyday ENGLISH, addressing the reader as "you" (the app translates into Telugu/Tamil afterwards)."""
DIRECT_RULES = {
    lang: f"""10. Write every text in natural, simple, warm everyday {name} for ordinary readers ({polite}), never in English.
   Keep every Terms marker exactly as written, in Latin letters, and treat it as a noun; put a case ending right after it
   ({example}). Keep years and digits as digits. Keep JSON keys and the English key values ('planet', 'area', 'chart') as given."""
    for lang, name, polite, example in (
        ("te", "Telugu", "address the reader as మీరు", "⟦house:7⟧ లో, ⟦house:10⟧ కి"),
        ("ta", "Tamil", "address the reader as நீங்கள்", "⟦house:7⟧ இல், ⟦lagna⟧ இலிருந்து"),
    )
}
SCRIPTS = {"te": ("ఀ", "౿"), "ta": ("஀", "௿")}
PLANET_KEYS = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"]

_PLANET_ITEM = {"type": "OBJECT", "properties": {"planet": {"type": "STRING"}, "effects": {"type": "STRING"},
                                                 "benefits": {"type": "STRING"}, "care": {"type": "STRING"}},
                "required": ["planet", "effects", "benefits", "care"]}
_AREA_ITEM = {"type": "OBJECT", "properties": {"area": {"type": "STRING"}, "text": {"type": "STRING"}}, "required": ["area", "text"]}
_CHART_ITEM = {"type": "OBJECT", "properties": {"chart": {"type": "STRING"}, "text": {"type": "STRING"}}, "required": ["chart", "text"]}


def _list_schema(key: str, item: dict) -> dict:
    return {"type": "OBJECT", "properties": {key: {"type": "ARRAY", "items": item}}, "required": [key]}


def _sections_schema(with_headline: bool) -> dict:
    if with_headline:
        return RESPONSE_SCHEMA
    return _list_schema("sections", _TEXT_ITEM)


def _parts(kind: str, language: str, facts_json: str) -> list[tuple[str, str, dict]]:
    """The reading split into independent parts that are written at the same time (one long call took 30-60 s)."""
    facts = "\n\nFACTS:\n" + facts_json

    def sections_task(intro: str, titles: list[str], words: str, headline: str, extra: str = "") -> str:
        return (intro + (f"Return JSON: a one-sentence 'headline' {headline}, then " if headline else "Return JSON: ")
                + f"'sections' in this order, titles translated into {language}: " + "; ".join(titles)
                + f". {words} each.\n" + extra + facts)

    if kind == "match":
        intro = f"Write part of a marriage compatibility (Kundli matching) report in {language} for a groom and a bride.\n"
        rules = (
            "Rules for this report: address the couple as 'you both', 'the groom' and 'the bride'. Use the Ashtakoota score out of 36 "
            "(18+ acceptable, 24+ good, 28+ excellent) AND the 10 South Indian poruthams (Rajju and Vedha are the most important). "
            "Say for each dosha (Nadi, Bhakoot, Gana, Rajju, Vedha, Mangal) whether it is present and whether a traditional "
            "cancellation applies (e.g. both Manglik). For married life, children, money and health, compare BOTH charts: their 7th "
            "house and lord, Venus, Jupiter, 5th house and lord, 2nd house, D9 and D7, and name the planet and house behind each point. "
            "For timing, use both mahadasha timelines and say which coming years look good or careful for the couple. "
            "Give the final recommendation as one of: good match - recommended; can marry with care (say what care); "
            "not recommended - consult elders and an experienced astrologer. Never frighten; never predict death, divorce or "
            "a guaranteed child.\n")
        return [
            ("main", sections_task(intro, MATCH_SECTIONS[:5], "80-130 words", "with the overall verdict", rules), RESPONSE_SCHEMA),
            ("more", sections_task(intro, MATCH_SECTIONS[5:], "80-130 words", "", rules), _sections_schema(False)),
        ]
    if kind != "chart":
        label = "monthly" if kind == "month" else "yearly"
        intro = f"Write part of a {label} horoscope in {language} for this person.\n"
        extra = ("Use the exact dates from 'events' and 'chandrashtama_days', and the houses each transit falls in from the "
                 "Moon and from the Lagna.\n")
        return [
            ("main", sections_task(intro, PERIOD_SECTIONS[:4], "70-150 words", "that sums up the period", extra), RESPONSE_SCHEMA),
            ("more", sections_task(intro, PERIOD_SECTIONS[4:], "70-150 words", "", extra), _sections_schema(False)),
        ]

    intro = f"Write part of a birth chart reading in {language}.\n"

    def planets_task(keys: list[str]) -> str:
        return (intro + "Return JSON with 'planets': one item for each of " + ", ".join(keys) + " (keep 'planet' as the English "
                "key). 'effects' (40-65 words): what this exact placement (house, sign, houses it rules, conjunctions, aspects, "
                "dignity) does in the person's life. 'benefits' (20-35 words): the concrete good it brings. 'care' (20-35 words): "
                "what to watch and one small practical step linked to this planet. Mention its mahadasha years if given." + facts)

    def areas_task(keys: list[str]) -> str:
        return (intro + "Return JSON with 'areas': one item for each of these life areas (keep 'area' as the English key): "
                + "; ".join(f"{k} = {LIFE_AREAS[k]}" for k in keys) + ". 'text' (50-80 words): a clear verdict for THIS person "
                "(good, mixed or needs care), WHICH planet in WHICH house (and which house it rules) causes it, what it means in "
                "daily life, and WHEN it becomes active using the dasha dates. For 'profession', name 3-5 suitable fields and "
                "the planets behind them." + facts)

    area_keys = list(LIFE_AREAS)
    half = (len(area_keys) + 1) // 2
    charts_task = (intro + "Return JSON with 'charts': one item for each chart in 'divisional' plus D9 (keep 'chart' as e.g. "
                   "'D10'). 'text' (30-50 words): what that chart says about its life area for THIS person, from its lagna lord, "
                   "exalted/debilitated planets and key houses. Do not explain what the chart is in general. Start with the life "
                   "area ('For your children...'), never with the chart name, D-number or 'Lagna'; say 'the ruling planet of this "
                   "area' instead." + facts)
    return [
        ("main", sections_task(intro, CHART_SECTIONS, "70-110 words",
                               "that captures what is most distinctive about THIS chart"), RESPONSE_SCHEMA),
        ("planets", planets_task(PLANET_KEYS[:5]), _list_schema("planets", _PLANET_ITEM)),
        ("planets", planets_task(PLANET_KEYS[5:]), _list_schema("planets", _PLANET_ITEM)),
        ("areas", areas_task(area_keys[:half]), _list_schema("areas", _AREA_ITEM)),
        ("areas", areas_task(area_keys[half:]), _list_schema("areas", _AREA_ITEM)),
        ("charts", charts_task, _list_schema("charts", _CHART_ITEM)),
    ]


def generate_reading(*, facts: dict, kind: str, locale: str) -> dict:
    if not ai_available():
        raise AiNotConfigured()
    from concurrent.futures import ThreadPoolExecutor

    from app.llm import LlmFailed, LlmNotConfigured, LlmRateLimited, generate_json, translate_strings
    from app.terms import MARKER_RULES, fill_terms

    # Telugu/Tamil are written directly (no second translation pass); markers keep every astrology name exact.
    direct = locale in DIRECT_RULES
    language = {"te": "Telugu", "ta": "Tamil"}.get(locale, "English") if direct else "English"
    system = SYSTEM_PROMPT
    if direct and ENGLISH_RULE in system:
        system = system.replace(ENGLISH_RULE, DIRECT_RULES[locale])
    system += "\n" + MARKER_RULES
    parts = _parts(kind, language, json.dumps(facts, ensure_ascii=False))
    if direct:
        # Repeated after the long FACTS block: without it some parts came back in English.
        script = {"te": "తెలుగు", "ta": "தமிழ்"}[locale]
        reminder = (f"\n\nLANGUAGE: write every text value in {language} ({script} script), never in English. Only the "
                    f"markers like ⟦planet:sun⟧ and the English key values ('planet', 'area', 'chart') stay in Latin letters.")
        parts = [(name, task + reminder, schema) for name, task, schema in parts]

    def run(task: str, schema: dict):
        # Indic scripts take about 2.5x the tokens of English.
        return generate_json(system=system, turns=[{"role": "user", "text": task}], schema=schema,
                             max_tokens=10000 if direct else 6000)

    with ThreadPoolExecutor(max_workers=len(parts)) as pool:
        futures = [pool.submit(run, task, schema) for _, task, schema in parts]
        outcomes = []
        for future in futures:
            try:
                outcomes.append(future.result())
            except (LlmRateLimited, LlmNotConfigured, LlmFailed) as error:
                outcomes.append(error)

    main = outcomes[0]
    if isinstance(main, LlmRateLimited):
        raise AiRateLimited()
    if isinstance(main, LlmNotConfigured):
        raise AiNotConfigured()
    if isinstance(main, Exception):
        raise AiFailed("all providers failed")

    result: dict = {"headline": "", "sections": [], "planets": [], "areas": [], "charts": []}
    models = []
    for (name, _, _), outcome in zip(parts, outcomes):
        if isinstance(outcome, Exception):
            continue  # a missing optional part leaves its tab on the app's own text
        data, model = outcome
        models.append(model)
        if not isinstance(data, dict):
            continue
        if name == "main":
            result["headline"] = str(data.get("headline", ""))
        for key in ("sections", "planets", "areas", "charts"):
            if isinstance(data.get(key), list):
                result[key] += data[key]
    used_model = models[0] if len(set(models)) == 1 else " + ".join(dict.fromkeys(models))

    try:
        sections_out = [{"title": str(s["title"]), "body": str(s["body"])} for s in result["sections"] if s.get("body")]
        planets_out = [{"planet": str(p["planet"]).strip().lower(), "effects": str(p.get("effects", "")),
                        "benefits": str(p.get("benefits", "")), "care": str(p.get("care", ""))}
                       for p in result["planets"] if p.get("planet")]
        areas_out = [{"area": str(a["area"]).strip(), "text": str(a.get("text", ""))}
                     for a in result["areas"] if a.get("area") and a.get("text")]
        charts_out = [{"chart": str(c["chart"]).strip().upper(), "text": str(c.get("text", ""))}
                      for c in result["charts"] if c.get("chart")]
    except (KeyError, IndexError, ValueError, TypeError, AttributeError):
        raise AiFailed("unparseable") from None
    if not sections_out:
        raise AiFailed("empty")

    slots: list[tuple[dict, str]] = [({"_": result["headline"]}, "_")]
    holder = slots[0][0]
    for s in sections_out:
        slots += [(s, "title"), (s, "body")]
    for p in planets_out:
        slots += [(p, "effects"), (p, "benefits"), (p, "care")]
    slots += [(a, "text") for a in areas_out] + [(c, "text") for c in charts_out]

    # Anything still in English (e.g. a fallback provider ignored the language rule) is translated as before.
    script = SCRIPTS.get(locale)
    if script:
        pending = [(obj, key) for obj, key in slots
                   if obj[key].strip() and not any(script[0] <= ch <= script[1] for ch in obj[key])]
        if pending:
            translated, translator = translate_strings([obj[key] for obj, key in pending], locale)
            for (obj, key), value in zip(pending, translated):
                obj[key] = value
            if translator:
                used_model = f"{used_model} → {translator}"
    for obj, key in slots:
        obj[key] = fill_terms(obj[key], locale)
    return {
        "kind": kind,
        "locale": locale,
        "headline": holder["_"],
        "sections": sections_out,
        "planets": planets_out,
        "areas": areas_out,
        "charts": charts_out,
        "model": used_model,
    }
