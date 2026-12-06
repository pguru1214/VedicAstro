"""PyJHora adapter for stateless birth chart calculations and local place search."""

from __future__ import annotations

from datetime import datetime
from functools import lru_cache
import pytz
from app.explanations import planet_explanations, varga_overview
from app.interpretations import chart_interpretations

PLANETS = {
    0: "sun",
    1: "moon",
    2: "mars",
    3: "mercury",
    4: "jupiter",
    5: "venus",
    6: "saturn",
    7: "rahu",
    8: "ketu",
}


def engine_available() -> bool:
    try:
        import swisseph  # noqa: F401
        import numpy  # noqa: F401
        from jhora.horoscope.chart import charts  # noqa: F401
        return True
    except ImportError:
        return False


def configure_engine() -> None:
    """Set fixed, documented calculation defaults once for this API process."""
    from jhora import const
    from jhora.panchanga import drik

    # Setting the constant alone is not enough: Swiss Ephemeris keeps the sidereal mode
    # PyJHora applied at import time (TRUE_PUSHYA) until set_ayanamsa_mode is called.
    drik.set_ayanamsa_mode("LAHIRI")
    const._DEFAULT_AYANAMSA_MODE = "LAHIRI"
    # Moshier supports mean lunar nodes; true nodes require Swiss ephemeris files.
    const.set_node_mode(False)
    drik.set_planet_list(set_rahu_ketu_as_true_nodes=False)


@lru_cache(maxsize=1)
def _timezone_finder():
    from timezonefinder import TimezoneFinder

    return TimezoneFinder()


def search_places(query: str, limit: int = 8) -> list[dict]:
    """Search PyJHora's bundled geographic database only (no third-party geocoding)."""
    from jhora import place_db
    place_db.set_auto_download_place_database(False)
    finder = _timezone_finder()
    results = []
    seen = set()
    for label in place_db.search_places_contains(query.strip(), limit=limit):
        # Search returns display labels. Resolve only those database-backed labels.
        record_lookup = (
            place_db._sqlite_get_location_record
            if place_db._sqlite_enabled()
            else place_db._memory_get_location_record
        )
        record = record_lookup(label)
        if not record:
            continue
        latitude = record.get("latitude")
        longitude = record.get("longitude")
        if not label or latitude is None or longitude is None:
            continue
        zone = finder.timezone_at(lat=float(latitude), lng=float(longitude))
        if not zone:
            continue
        identity = (round(float(latitude), 3), round(float(longitude), 3), zone)
        if identity in seen:
            continue
        seen.add(identity)
        results.append({
            "display_name": label,
            "latitude": float(latitude),
            "longitude": float(longitude),
            "time_zone": zone,
        })
    return results


def calculate_panchangam(*, target_date, place_name: str, latitude: float,
                         longitude: float, time_zone: str) -> dict:
    """Calculate the five panchanga limbs for a local date at the selected place."""
    from jhora import utils
    from jhora.panchanga import drik

    configure_engine()
    zone = pytz.timezone(time_zone)
    midday = zone.localize(datetime(target_date.year, target_date.month, target_date.day, 12, 0))
    offset = midday.utcoffset()
    timezone_hours = offset.total_seconds() / 3600 if offset else 0.0
    place = drik.Place(place_name, latitude, longitude, timezone_hours)
    jd = utils.julian_day_number((target_date.year, target_date.month, target_date.day), (12, 0, 0))
    sunrise = drik.sunrise(jd, place)
    sunset = drik.sunset(jd, place)
    sunrise_jd = float(sunrise[2])
    tithi = drik.tithi(sunrise_jd, place)
    nakshatra = drik.nakshatra(sunrise_jd, place)
    yoga = drik.yogam(sunrise_jd, place)
    karana = drik.karana(sunrise_jd, place)
    # The day is named from the calendar date (0 = Sunday). drik.vaara(sunrise_jd) counts days
    # sunrise-to-sunrise, so at the exact sunrise instant it often returned the previous day.
    weekday = (target_date.weekday() + 1) % 7
    return {
        "date": target_date.isoformat(),
        "place": place_name,
        "time_zone": time_zone,
        "sunrise_local": sunrise[1],
        "sunset_local": sunset[1],
        "panchanga_at": "local sunrise",
        "tithi_index": int(tithi[0]),
        "tithi_name": utils.TITHI_LIST[int(tithi[0]) - 1],
        "nakshatra_index": int(nakshatra[0]),
        "nakshatra_name": utils.NAKSHATRA_LIST[int(nakshatra[0]) - 1],
        "nakshatra_pada": int(nakshatra[1]),
        "yoga_index": int(yoga[0]),
        "yoga_name": utils.YOGAM_LIST[int(yoga[0]) - 1],
        "karana_index": int(karana[0]),
        "karana_name": utils.KARANA_LIST[int(karana[0]) - 1],
        # Each limb is the one running at local sunrise (traditional rule), with when it ends and what follows.
        # Times are local hours from midnight of this date; 24+ means after midnight (next day).
        "tithi": {"index": int(tithi[0]), "paksha": "shukla" if int(tithi[0]) <= 15 else "krishna",
                  "ends": _limb_end(tithi[2]), "next_index": int(tithi[0]) % 30 + 1},
        "nakshatra": {"index": int(nakshatra[0]), "ends": _limb_end(nakshatra[3]), "next_index": int(nakshatra[0]) % 27 + 1},
        "yoga": {"index": int(yoga[0]), "ends": _limb_end(yoga[2]), "next_index": int(yoga[0]) % 27 + 1},
        "karana": {"index": int(karana[0]), "ends": _limb_end(karana[2]), "next_index": int(karana[0]) % 60 + 1},
        "weekday_index": int(weekday),
        "weekday_name": ("Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")[int(weekday)],
        "timings": _panchangam_timings(jd, place),
        "choghadiya": _gauri_choghadiya(jd, place),
        "planet_positions": _current_planet_positions(target_date, zone, place),
        "source": {"engine": "PyJHora", "version": "5.0.6", "method": "Lahiri sidereal; limbs evaluated at local sunrise"},
    }


def _limb_end(hours) -> dict | None:
    """End of a panchanga limb as local HH:MM, flagged when it falls after midnight."""
    try:
        h = float(hours)
    except (TypeError, ValueError):
        return None
    return {"time": _hours_to_clock(h)[:5], "next_day": h >= 24}


def _hours_to_clock(hours: float) -> str:
    """Format local decimal hours as HH:MM:SS (values past midnight wrap)."""
    total = int(round(float(hours) * 3600)) % 86400
    return f"{total // 3600:02d}:{total % 3600 // 60:02d}:{total % 60:02d}"


def _panchangam_timings(jd, place) -> dict:
    """Day periods defined by fixed fractions of local daytime/nighttime (PyJHora drik)."""
    from jhora.panchanga import drik

    def window(pair) -> dict:
        return {"start": str(pair[0]), "end": str(pair[1])}

    dur = drik.durmuhurtam(jd, place)
    brahma = drik.brahma_muhurtha(jd, place)
    return {
        "rahu_kalam": window(drik.raahu_kaalam(jd, place)),
        "yamaganda": window(drik.yamaganda_kaalam(jd, place)),
        "gulika": window(drik.gulikai_kaalam(jd, place)),
        "abhijit_muhurta": window(drik.abhijit_muhurta(jd, place)),
        "durmuhurtam": [window(dur[index:index + 2]) for index in range(0, len(dur) - 1, 2)
                        if dur[index] is not None],
        "brahma_muhurta": {"start": _hours_to_clock(brahma[0]), "end": _hours_to_clock(brahma[1])},
        "method_note": "Rahu Kalam, Yamaganda and Gulika are one-eighth parts of local daytime chosen by weekday; muhurtas are one-fifteenth parts of daytime or nighttime. Times are local clock times.",
    }


CHOGHADIYA_TYPES = (
    ("udveg", "inauspicious"), ("char", "auspicious"), ("labh", "auspicious"), ("amrit", "auspicious"),
    ("kaal", "inauspicious"), ("shubh", "auspicious"), ("rog", "inauspicious"),
)


def _gauri_choghadiya(jd, place) -> list[dict]:
    """Eight day and eight night choghadiya periods from sunrise to the next sunrise."""
    from jhora.panchanga import drik

    rows = []
    for index, (kind, start, end) in enumerate(drik.gauri_choghadiya(jd, place)):
        name, nature = CHOGHADIYA_TYPES[int(kind)]
        rows.append({
            "part": "day" if index < 8 else "night",
            "name": name,
            "traditional_class": nature,
            "start": str(start),
            "end": str(end),
        })
    return rows


def _current_planet_positions(target_date, zone, place) -> dict:
    """Sidereal (and tropical) planet positions: now if the date is today, otherwise local noon."""
    from jhora import utils
    from jhora.horoscope.chart import charts
    from jhora.panchanga import drik

    now = datetime.now(zone)
    moment = now if now.date() == target_date else zone.localize(
        datetime(target_date.year, target_date.month, target_date.day, 12, 0)
    )
    jd = utils.julian_day_number(
        (moment.year, moment.month, moment.day), (moment.hour, moment.minute, moment.second)
    )
    raw = charts.divisional_chart(jd, place, divisional_chart_factor=1)
    positions = _chart_positions(raw, int(raw[0][1][0]))
    ayanamsa = float(drik.get_ayanamsa_value(jd))
    retrograde = {PLANETS.get(int(planet)) for planet in drik.planets_in_retrograde(jd, place)}
    for item in positions:
        sidereal = item["sign"] * 30 + item["longitude"]
        tropical = (sidereal + ayanamsa) % 360
        item["sidereal_longitude"] = round(sidereal, 4)
        item["tropical_sign"] = int(tropical // 30)
        item["tropical_longitude"] = round(tropical % 30, 4)
        item["retrograde"] = item["planet"] in retrograde
    return {
        "calculated_for_local_time": moment.isoformat(),
        "ayanamsa_lahiri_degrees": round(ayanamsa, 4),
        "positions": positions,
    }


@lru_cache(maxsize=512)
def _sky_cached(minute_key: int) -> dict:
    from datetime import timedelta, timezone as dt_timezone
    from jhora import utils
    from jhora.horoscope.chart import charts
    from jhora.panchanga import drik

    configure_engine()
    moment = datetime(1970, 1, 1, tzinfo=dt_timezone.utc) + timedelta(minutes=minute_key)
    # Geocentric sidereal positions barely depend on the place; Ujjain is the traditional Jyotish meridian.
    place = drik.Place("Ujjain", 23.1765, 75.7885, 0.0)
    jd = utils.julian_day_number((moment.year, moment.month, moment.day), (moment.hour, moment.minute, 0))
    raw = charts.divisional_chart(jd, place, divisional_chart_factor=1)
    retrograde = {PLANETS.get(int(planet)) for planet in drik.planets_in_retrograde(jd, place)}
    positions = []
    for item in _chart_positions(raw, int(raw[0][1][0])):
        if item["planet"] == "ascendant":
            continue
        longitude = item["sign"] * 30 + item["longitude"]
        positions.append({
            "planet": item["planet"], "sign": item["sign"], "degree": round(item["longitude"], 2),
            "longitude": round(longitude, 3), "nakshatra_index": int(longitude // (360 / 27)) + 1,
            "retrograde": item["planet"] in retrograde or item["planet"] in ("rahu", "ketu"),
        })
    return {"moment_utc": moment.isoformat(), "positions": positions,
            "method": "Lahiri sidereal, geocentric, computed for Ujjain"}


def sky_positions(days: float = 0.0) -> dict:
    """Sidereal positions of the nine grahas now (or `days` from now), for the animated Live Sky."""
    from datetime import timezone as dt_timezone
    now = datetime.now(dt_timezone.utc)
    minute_key = int(now.timestamp() // 60 + round(days * 1440))
    minute_key -= minute_key % (60 if days else 5)  # cache: 5-minute steps today, hourly when travelling in time
    return _sky_cached(minute_key)


def sky_track(start: int, end: int, step: int) -> dict:
    """Longitudes of the nine grahas every `step` days from `start` to `end` (days from today), for smooth playback."""
    days = list(range(start, end + 1, step))
    frames = [sky_positions(float(d))["positions"] for d in days]
    planets = [p["planet"] for p in frames[0]]
    return {
        "days": days, "planets": planets,
        "longitudes": {planet: [next(p["longitude"] for p in frame if p["planet"] == planet) for frame in frames] for planet in planets},
        "method": "Lahiri sidereal, geocentric, computed for Ujjain",
    }


def _chart_positions(raw_positions: list, ascendant_sign: int) -> list[dict]:
    positions = []
    for planet, (sign, degrees) in raw_positions:
        key = "ascendant" if str(planet) == "L" else PLANETS.get(int(planet))
        if key is None:
            continue
        positions.append({
            "planet": key,
            "sign": int(sign),
            "longitude": round(float(degrees), 4),
            "house": ((int(sign) - ascendant_sign) % 12) + 1,
        })
    return positions


def calculate_birth_chart(*, birth_date, local_time: str, place_name: str,
                          latitude: float, longitude: float, time_zone: str) -> dict:
    """Calculate Lahiri sidereal D1 and D9 charts using PyJHora."""
    from jhora import const, utils
    from jhora.horoscope.chart import charts
    from jhora.panchanga import drik
    from importlib.metadata import version

    # PyJHora's current default is TRUE_PUSHYA; this product explicitly uses Lahiri.
    configure_engine()
    hour, minute = (int(part) for part in local_time.split(":"))
    wall_time = pytz.timezone(time_zone).localize(
        datetime(birth_date.year, birth_date.month, birth_date.day, hour, minute)
    )
    jd = utils.julian_day_number(
        (birth_date.year, birth_date.month, birth_date.day),
        (hour, minute, 0),
    )
    offset = wall_time.utcoffset()
    timezone_hours = offset.total_seconds() / 3600 if offset else 0.0
    place = drik.Place(place_name, latitude, longitude, timezone_hours)

    rasi = charts.divisional_chart(jd, place, divisional_chart_factor=1)
    navamsa = charts.divisional_chart(jd, place, divisional_chart_factor=9)
    rasi_positions = _chart_positions(rasi, int(rasi[0][1][0]))
    navamsa_positions = _chart_positions(navamsa, int(navamsa[0][1][0]))

    moon = next(position for position in rasi_positions if position["planet"] == "moon")
    moon_longitude = moon["sign"] * 30 + moon["longitude"]
    star, pada, _ = drik.nakshatra_pada(moon_longitude)
    analysis = _calculate_chart_analysis(jd, place)
    feature_results = _calculate_extra_chart_features(
        jd=jd,
        place=place,
        birth_date=birth_date,
        local_time=local_time,
        time_zone=time_zone,
        rasi_raw=rasi,
        rasi_positions=rasi_positions,
        ascendant_sign=int(rasi_positions[0]["sign"]),
    )
    return {
        "engine": {
            "name": "PyJHora",
            "version": version("PyJHora"),
            "ephemeris": "Swiss Ephemeris Moshier",
        },
        "conventions": {
            "zodiac": "sidereal",
            "ayanamsa": "lahiri",
            "nodes": "mean",
            "chart_style": "south_indian",
        },
        "birth": {
            "local_date": birth_date.isoformat(),
            "local_time": local_time,
            "place": place_name,
            "latitude": latitude,
            "longitude": longitude,
            "time_zone": time_zone,
            "utc_offset_hours": timezone_hours,
        },
        "summary": {
            "ascendant_sign": rasi_positions[0]["sign"],
            "ascendant_longitude": rasi_positions[0]["longitude"],
            "moon_sign": moon["sign"],
            "moon_longitude": moon["longitude"],
            "nakshatra_index": int(star),
            "nakshatra_pada": int(pada),
        },
        "charts": {"rasi": rasi_positions, "navamsa": navamsa_positions},
        "analysis": analysis,
        "interpretations": chart_interpretations(rasi_positions),
        "explanations": _chart_explanations(jd, place, rasi_positions, navamsa_positions, analysis),
        "features": feature_results,
    }


def _date_from_jd(jd: float) -> str:
    from jhora import utils

    year, month, day, _ = utils.jd_to_gregorian(jd)
    return f"{int(year):04d}-{int(month):02d}-{int(day):02d}"


def _calculate_extra_chart_features(*, jd, place, birth_date, local_time,
                                    time_zone, rasi_raw, rasi_positions,
                                    ascendant_sign) -> dict:
    """Expose deterministic chart tools already implemented by the calculation engine."""
    from jhora import utils
    from jhora.horoscope.chart import ashtakavarga, charts, house, raja_yoga
    from jhora.horoscope.dhasa.graha import vimsottari

    varga_charts = []
    for factor in (2, 3, 4, 7, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60):
        raw = charts.divisional_chart(jd, place, divisional_chart_factor=factor)
        positions = _chart_positions(raw, int(raw[0][1][0]))
        varga_charts.append({
            "factor": factor,
            "positions": positions,
            "overview": varga_overview(factor, positions, rasi_positions),
        })

    binna, samudhaya, _ = ashtakavarga.get_ashtaka_varga(
        utils.get_house_planet_list_from_planet_positions(rasi_raw)
    )
    planet_names = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "ascendant")
    ashtakavarga = {
        "bhinna": [{"planet": planet_names[index], "scores": [int(value) for value in scores]}
                   for index, scores in enumerate(binna)],
        "sarva": [int(value) for value in samudhaya],
        "sign_order": list(range(12)),
        "note": "Scores are traditional Ashtakavarga calculation outputs; they are not probabilities or guarantees.",
    }

    hour, minute = (int(part) for part in local_time.split(":"))
    dasha_balance, dasha_rows = vimsottari.get_dhasa_antardhasa(
        (birth_date.year, birth_date.month, birth_date.day),
        (hour, minute, 0),
        place,
        return_exact_bounds=True,
    )
    dasha_periods = []
    for lords, start_jd, end_jd, years in dasha_rows:
        dasha_periods.append({
            "lords": [PLANETS.get(int(lord), str(lord)) for lord in lords],
            "start_date": _date_from_jd(start_jd),
            "end_date": _date_from_jd(end_jd),
            "duration_years": round(float(years), 4),
        })

    yoga_result = raja_yoga.get_raja_yoga_details(jd, place, language="en")
    yoga_details = yoga_result[0] if isinstance(yoga_result, tuple) and yoga_result else yoga_result
    raja_yogas = sorted(str(key) for key in yoga_details) if isinstance(yoga_details, dict) else []
    natural_friends = house.natural_friends_of_planets()
    relationship_rows = [
        {"planet": planet_names[index], "natural_friends": [planet_names[int(friend)] for friend in friends]}
        for index, friends in enumerate(natural_friends[:len(planet_names)])
    ]

    local_now = datetime.now(pytz.timezone(time_zone))
    transit_jd = utils.julian_day_number(
        (local_now.year, local_now.month, local_now.day),
        (local_now.hour, local_now.minute, local_now.second),
    )
    transit_raw = charts.divisional_chart(transit_jd, place, divisional_chart_factor=1)
    transit_positions = _chart_positions(transit_raw, int(transit_raw[0][1][0]))
    transit_saturn = next(item for item in transit_positions if item["planet"] == "saturn")
    natal_moon_sign = next(item["sign"] for item in rasi_positions if item["planet"] == "moon")
    for item in transit_positions:
        item["house_from_natal_moon"] = ((int(item["sign"]) - natal_moon_sign) % 12) + 1
    from_moon = (transit_saturn["sign"] - natal_moon_sign) % 12
    sade_sati_phase = SADE_SATI_PHASES.get(from_moon, "inactive")
    sade_sati_periods = _sade_sati_periods(jd, place, natal_moon_sign)

    return {
        "varga_charts": varga_charts,
        "rasi_overview": varga_overview(1, rasi_positions, rasi_positions),
        "vimshottari_dasha": {
            "balance_at_birth": [int(part) for part in dasha_balance],
            "periods": dasha_periods,
            "method": "PyJHora Vimshottari, natal Moon nakshatra, Lahiri sidereal chart",
        },
        "ashtakavarga": ashtakavarga,
        "planet_relationships": {
            "natural_friendships": relationship_rows,
            "note": "Natural friendship classifications from the calculation library; temporary relationships are not included.",
        },
        "raja_yogas": {"detected_names": raja_yogas, "count": len(raja_yogas)},
        "transits": {
            "calculated_for_local_time": local_now.isoformat(),
            "positions": transit_positions,
        },
        "sade_sati": {
            "status": sade_sati_phase,
            "natal_moon_sign": natal_moon_sign,
            "transiting_saturn_sign": transit_saturn["sign"],
            "periods": sade_sati_periods,
            "method_note": "Phase is based only on Saturn's sidereal sign relative to the natal Moon sign (12th, same, or 2nd). Period dates include retrograde re-entries. It does not forecast life events.",
        },
        "gochara": _gochara_vedha(transit_positions),
        "sudarshana_chakra": _sudarshana_chakra(rasi_positions),
        "kp_chart": _kp_chart(jd, place, rasi_positions),
        "gemstones": _gemstone_associations(rasi_positions),
    }


# Gochara (transit from the natal Moon): for each planet, the traditionally favourable houses
# mapped to their Vedha (obstruction) house. Standard table as given in Phaladipika ch. 26;
# variants exist (notably for Venus), so the source edition must be confirmed before release.
GOCHARA_VEDHA = {
    "sun": {3: 9, 6: 12, 10: 4, 11: 5},
    "moon": {1: 5, 3: 9, 6: 12, 7: 2, 10: 4, 11: 8},
    "mars": {3: 12, 6: 9, 11: 5},
    "mercury": {2: 5, 4: 3, 6: 9, 8: 1, 10: 8, 11: 12},
    "jupiter": {2: 12, 5: 4, 7: 3, 9: 10, 11: 8},
    "venus": {1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 6, 12: 3},
    "saturn": {3: 12, 6: 9, 11: 5},
}
# Pairs that traditionally do not obstruct each other (father/son: Sun-Saturn, Moon-Mercury).
VEDHA_EXEMPT = {frozenset(("sun", "saturn")), frozenset(("moon", "mercury"))}


def _gochara_vedha(transit_positions: list[dict]) -> dict:
    """Classify each transiting planet's house from the natal Moon and check Vedha obstruction."""
    house_of = {item["planet"]: item["house_from_natal_moon"] for item in transit_positions
                if item["planet"] != "ascendant"}
    rows = []
    for planet, house in house_of.items():
        table = GOCHARA_VEDHA.get(planet)
        if table is None:
            rows.append({"planet": planet, "house_from_moon": house, "status": "not_classified",
                         "vedha_house": None, "obstructed_by": []})
            continue
        if house not in table:
            rows.append({"planet": planet, "house_from_moon": house, "status": "unfavourable",
                         "vedha_house": None, "obstructed_by": []})
            continue
        vedha_house = table[house]
        blockers = [other for other, other_house in house_of.items()
                    if other != planet and other in GOCHARA_VEDHA and other_house == vedha_house
                    and frozenset((planet, other)) not in VEDHA_EXEMPT]
        rows.append({
            "planet": planet,
            "house_from_moon": house,
            "status": "obstructed" if blockers else "favourable",
            "vedha_house": vedha_house,
            "obstructed_by": blockers,
        })
    return {
        "rows": rows,
        "source": "Gochara favourable houses and Vedha points, Phaladipika (Mantreswara) ch. 26; edition to be confirmed.",
        "method_note": "Houses are counted from the natal Moon sign. 'Favourable' means a traditionally favourable house with no Vedha obstruction. Rahu and Ketu are not classified. Sun-Saturn and Moon-Mercury do not obstruct each other. This is a classification, not a prediction.",
    }


VIMSHOTTARI_ORDER = ("ketu", "venus", "sun", "moon", "mars", "rahu", "jupiter", "saturn", "mercury")
VIMSHOTTARI_YEARS = {"ketu": 7, "venus": 20, "sun": 6, "moon": 10, "mars": 7, "rahu": 18,
                     "jupiter": 16, "saturn": 19, "mercury": 17}
SIGN_LORDS = ("mars", "venus", "mercury", "moon", "sun", "mercury", "venus", "mars", "jupiter",
              "saturn", "saturn", "jupiter")
# Swiss Ephemeris defines SIDM_KRISHNAMURTI and SIDM_LAHIRI from fixed epochs with the same
# precession model, so their difference is constant (measured 1900-2050: -0.0968525 degrees).
KP_MINUS_LAHIRI = -0.0968525
NAKSHATRA_SPAN = 40.0 / 3.0


def _kp_lords(longitude: float) -> dict:
    """Sign lord, star (nakshatra) lord and sub lord for a sidereal longitude."""
    longitude %= 360.0
    star = int(longitude // NAKSHATRA_SPAN)
    star_lord_index = star % 9
    offset = longitude - star * NAKSHATRA_SPAN
    sub_lord = VIMSHOTTARI_ORDER[star_lord_index]
    for step in range(9):
        lord = VIMSHOTTARI_ORDER[(star_lord_index + step) % 9]
        span = NAKSHATRA_SPAN * VIMSHOTTARI_YEARS[lord] / 120.0
        if offset < span:
            sub_lord = lord
            break
        offset -= span
    return {
        "sign": int(longitude // 30),
        "longitude": round(longitude % 30, 4),
        "sign_lord": SIGN_LORDS[int(longitude // 30)],
        "star_lord": VIMSHOTTARI_ORDER[star_lord_index],
        "sub_lord": sub_lord,
    }


def _kp_chart(jd, place, rasi_positions: list[dict]) -> dict:
    """KP (Krishnamurti) planets and Placidus cusps with sign, star and sub lords."""
    import swisseph as swe
    from jhora.panchanga import drik

    planets = []
    for item in rasi_positions:
        if item["planet"] == "ascendant":
            continue
        kp_longitude = item["sign"] * 30 + item["longitude"] + KP_MINUS_LAHIRI
        planets.append({"planet": item["planet"], **_kp_lords(kp_longitude)})

    cusps = None
    try:
        tropical_cusps = swe.houses_ex(jd - place.timezone / 24.0, place.latitude, place.longitude, b"P")[0]
        kp_ayanamsa = float(drik.get_ayanamsa_value(jd)) + KP_MINUS_LAHIRI
        cusps = [{"cusp": index + 1, **_kp_lords(float(value) - kp_ayanamsa)}
                 for index, value in enumerate(tropical_cusps[:12])]
    except Exception:
        # Placidus cusps are undefined at polar latitudes; return planets only.
        cusps = None
    return {
        "ayanamsa": "krishnamurti",
        "house_system": "placidus",
        "planets": planets,
        "cusps": cusps,
        "method_note": "KP uses the Krishnamurti ayanamsa (about 6 arc-minutes less than Lahiri) and Placidus cusps, so its degrees differ slightly from the Lahiri charts above. Sub lords divide each nakshatra in Vimshottari proportions. Significator tables are not included.",
    }


# Navaratna: the traditional association of the nine grahas with nine gems.
NAVARATNA = {
    "sun": ("ruby", "Manikya"), "moon": ("pearl", "Mukta"), "mars": ("red_coral", "Pravala"),
    "mercury": ("emerald", "Marakata"), "jupiter": ("yellow_sapphire", "Pushparaga"),
    "venus": ("diamond", "Vajra"), "saturn": ("blue_sapphire", "Nilam"),
    "rahu": ("hessonite", "Gomedaka"), "ketu": ("cats_eye", "Vaidurya"),
}


def _gemstone_associations(rasi_positions: list[dict]) -> dict:
    ascendant_sign = next(item["sign"] for item in rasi_positions if item["planet"] == "ascendant")
    moon_sign = next(item["sign"] for item in rasi_positions if item["planet"] == "moon")
    return {
        "associations": [{"planet": planet, "gem": gem, "sanskrit": name}
                         for planet, (gem, name) in NAVARATNA.items()],
        "ascendant_lord": SIGN_LORDS[ascendant_sign],
        "moon_sign_lord": SIGN_LORDS[moon_sign],
        "source": "Navaratna planet-gem correspondence as described in S. M. Tagore, Mani-Mala, or a Treatise on Gems (Calcutta, 1879-1881); passage to be confirmed.",
        "note": "These are traditional associations for the lords of your Ascendant and Moon sign. They are not a recommendation to buy or wear any gem, and they make no health or financial claim.",
    }


SADE_SATI_PHASES = {11: "entry", 0: "middle", 1: "exit"}


_SATURN_EPOCH = 2415020.5  # 1900-01-01 UT
_SATURN_BLOCK = 25 * 365.25


@lru_cache(maxsize=64)
def _saturn_block(block: int) -> tuple:
    """Saturn's sidereal sign spans (UT Julian days) inside one 25-year block.

    Sampled every 4 days; each sign change is refined by bisection, so retrograde re-entries appear as separate rows.
    """
    from jhora import const
    from jhora.panchanga import drik

    configure_engine()

    def saturn_sign(jd: float) -> int:
        return int(drik.sidereal_longitude(jd, const._SATURN) // 30) % 12

    def refine(low: float, high: float, low_sign: int) -> float:
        while high - low > 0.02:
            mid = (low + high) / 2
            if saturn_sign(mid) == low_sign:
                low = mid
            else:
                high = mid
        return high

    begin = _SATURN_EPOCH + block * _SATURN_BLOCK
    stop = begin + _SATURN_BLOCK
    current_jd, span_start = begin, begin
    current_sign = saturn_sign(begin)
    spans = []
    while current_jd < stop:
        next_jd = min(current_jd + 4.0, stop)
        if saturn_sign(next_jd) != current_sign:
            change = refine(current_jd, next_jd, current_sign)
            spans.append((current_sign, span_start, change))
            span_start, current_sign = change, saturn_sign(change)
        current_jd = next_jd
    spans.append((current_sign, span_start, stop))
    return tuple(spans)


def _sade_sati_periods(birth_jd, place, natal_moon_sign: int, years: int = 100) -> list[dict]:
    """Dated Saturn sign spans in the 12th, 1st and 2nd signs from the natal Moon.

    Saturn's sidereal sign is sampled every 4 days and each sign change is refined by
    bisection, so retrograde re-entries appear as separate rows.
    """
    # Saturn's sign depends only on time, so its sign changes are computed once per 25-year block (UT) and shared
    # by every chart; each chart only shifts them to its local time and clips them to its own 100 years.
    utc_shift = place.timezone / 24.0
    end_jd = birth_jd + years * 365.25
    first = int((birth_jd - utc_shift - _SATURN_EPOCH) // _SATURN_BLOCK)
    last = int((end_jd - utc_shift - _SATURN_EPOCH) // _SATURN_BLOCK)
    merged: list[list] = []
    for block in range(first, last + 1):
        for sign, start, end in _saturn_block(block):
            if merged and merged[-1][0] == sign:
                merged[-1][2] = end
            else:
                merged.append([sign, start, end])
    spans = []
    for sign, start, end in merged:
        start, end = start + utc_shift, end + utc_shift
        if end <= birth_jd or start >= end_jd:
            continue
        spans.append((sign, max(start, birth_jd), min(end, end_jd)))

    periods = []
    cycle = 0
    previous_end = None
    for sign, start, end in spans:
        phase = SADE_SATI_PHASES.get((sign - natal_moon_sign) % 12)
        if phase is None:
            continue
        # A gap of over a year (rather than a short retrograde exit) starts a new 7.5-year cycle.
        if previous_end is None or start - previous_end > 365:
            cycle += 1
        previous_end = end
        periods.append({
            "cycle": cycle,
            "phase": phase,
            "saturn_sign": sign,
            "start_date": _date_from_jd(start),
            "end_date": _date_from_jd(end),
            "starts_before_birth": start == birth_jd,
            "continues_past_range": end == end_jd,
        })
    return periods


def _sudarshana_chakra(rasi_positions: list[dict]) -> dict:
    """Houses counted from the Ascendant, the Moon and the Sun (three concentric charts)."""
    def ring(reference: str) -> list[dict]:
        start = next(item["sign"] for item in rasi_positions if item["planet"] == reference)
        rows = []
        for house in range(1, 13):
            sign = (start + house - 1) % 12
            rows.append({
                "house": house,
                "sign": sign,
                "planets": [item["planet"] for item in rasi_positions
                            if item["sign"] == sign and item["planet"] != "ascendant"],
            })
        return rows

    return {
        "lagna": ring("ascendant"),
        "chandra": ring("moon"),
        "surya": ring("sun"),
        "method_note": "Sudarshana Chakra reads each house from the Ascendant, the Moon and the Sun together. This shows the three house counts only; Sudarshana dasha periods are not included.",
    }


ASHTAKOOTA_NAMES = ("varna", "vashya", "gana", "tara", "yoni", "graha_maitri", "bhakoot", "nadi")
PORUTHAM_NAMES = ("dina", "gana", "mahendra", "sthree_dheerga", "yoni", "rasi", "rasi_adhipathi",
                  "vasya", "rajju", "vedha")


# Mangal (Kuja) Dosha, one rule used everywhere (birth chart, matching, AI chat).
# Houses 1, 2, 4, 7, 8, 12 from the Ascendant (the common South Indian rule); the Moon and Venus are also checked
# and reported. BV Raman's exceptions (as implemented in PyJHora) are listed with their reason; only the classical
# sign-specific ones, Mars ruling the Ascendant and the Cancer/Leo Ascendant rule CANCEL the dosha. The others only
# reduce it, because they are so broad (e.g. "Mars in a movable sign") that they would clear almost every chart.
MANGAL_HOUSES = (1, 2, 4, 7, 8, 12)
MANGAL_EXCEPTIONS = {
    1: ("Mars is in Leo or Aquarius", "cancels"),
    2: ("Mars is in the 2nd house in Gemini or Virgo", "cancels"),
    3: ("Mars is in the 4th house in Aries or Scorpio (its own signs)", "cancels"),
    4: ("Mars is in the 7th house in Cancer or Capricorn", "cancels"),
    5: ("Mars is in the 8th house in Sagittarius or Pisces", "cancels"),
    6: ("Mars is in the 12th house in Taurus or Libra", "cancels"),
    7: ("Mars is joined with or aspected by other planets", "reduces"),
    8: ("Mars is retrograde", "reduces"),
    9: ("Mars is weak (too close to the Sun, or at the very edge of a sign)", "reduces"),
    10: ("Mars itself rules the Ascendant", "cancels"),
    12: ("Mars is in its own, exalted or a friend's sign", "reduces"),
    13: ("Mars is in a movable sign (Aries, Cancer, Libra, Capricorn)", "reduces"),
    15: ("The Ascendant is Cancer or Leo, where Mars is a yoga-giving planet", "cancels"),
    16: ("Mars sits with Jupiter or Venus", "reduces"),
    17: ("Jupiter or Venus is in the Ascendant", "reduces"),
}


def mangal_dosha_detail(rasi) -> dict:
    """Mangal Dosha from PyJHora rasi positions: status, the houses involved and the exact exceptions."""
    from jhora import utils
    from jhora.horoscope.chart import dosha, house

    p_to_h = utils.get_planet_to_house_dict_from_chart(utils.get_house_planet_list_from_planet_positions(rasi))
    mars = p_to_h[2]
    rel = lambda ref: house.get_relative_house_of_planet(p_to_h[ref], mars)
    from_lagna, from_moon, from_venus = rel("L"), rel(1), rel(5)
    hit = {"lagna": from_lagna in MANGAL_HOUSES, "moon": from_moon in MANGAL_HOUSES, "venus": from_venus in MANGAL_HOUSES}
    exceptions = []
    if any(hit.values()):
        _, codes = dosha._manglik_exceptions(rasi)
        exceptions = [{"code": c, "reason": MANGAL_EXCEPTIONS[c][0], "effect": MANGAL_EXCEPTIONS[c][1]}
                      for c in codes if c in MANGAL_EXCEPTIONS]
    cancels = [e for e in exceptions if e["effect"] == "cancels"]
    if not hit["lagna"]:
        status = "mild" if (hit["moon"] or hit["venus"]) and not cancels else "none"
    elif cancels:
        status = "cancelled"
    elif exceptions:
        status = "reduced"
    else:
        status = "present"
    return {
        "present": status in ("present", "reduced"), "status": status,
        "mars_house_from_lagna": from_lagna, "mars_house_from_moon": from_moon, "mars_house_from_venus": from_venus,
        "dosha_from": [k for k, v in hit.items() if v], "houses_checked": list(MANGAL_HOUSES), "exceptions": exceptions,
        "rule": "Mars in house 1, 2, 4, 7, 8 or 12 from the Ascendant (also checked from Moon and Venus). "
                "Cancelled only by a classical exception; other exceptions reduce it.",
    }



def _moon_star_and_manglik(*, birth_date, local_time, place_name, latitude, longitude,
                           time_zone) -> dict:
    from jhora import utils
    from jhora.horoscope.chart import charts, dosha
    from jhora.panchanga import drik

    hour, minute = (int(part) for part in local_time.split(":"))
    wall_time = pytz.timezone(time_zone).localize(
        datetime(birth_date.year, birth_date.month, birth_date.day, hour, minute)
    )
    offset = wall_time.utcoffset()
    place = drik.Place(place_name, latitude, longitude,
                       offset.total_seconds() / 3600 if offset else 0.0)
    jd = utils.julian_day_number((birth_date.year, birth_date.month, birth_date.day), (hour, minute, 0))
    rasi = charts.divisional_chart(jd, place, divisional_chart_factor=1)
    moon_sign, moon_degrees = next(position for planet, position in rasi if str(planet) == "1")
    star, pada, _ = drik.nakshatra_pada(moon_sign * 30 + moon_degrees)
    return {
        "moon_sign": int(moon_sign),
        "nakshatra_index": int(star),
        "nakshatra_pada": int(pada),
        "mangal_dosha": (mangal := mangal_dosha_detail(rasi))["present"],
        "mangal_detail": mangal,
    }


def calculate_ashtakoota_match(*, groom: dict, bride: dict) -> dict:
    """Moon-star matching: North Indian Ashtakoota (36 points) and South Indian poruthams (10)."""
    from jhora import const
    from jhora.horoscope.match import compatibility

    configure_engine()
    groom_star = _moon_star_and_manglik(**groom)
    bride_star = _moon_star_and_manglik(**bride)
    args = (groom_star["nakshatra_index"], groom_star["nakshatra_pada"],
            bride_star["nakshatra_index"], bride_star["nakshatra_pada"])

    north = compatibility.Ashtakoota(*args, method=const.CHART_STYLE.NORTH_INDIAN)
    koota_values = (north.varna_porutham(), north.vasiya_porutham(), north.gana_porutham(),
                    north.dina_porutham(), north.yoni_porutham(), north.raasi_adhipathi_porutham(),
                    north.raasi_porutham(), north.naadi_porutham())
    kootas = [{"name": name, "score": float(value[0]), "max": float(value[1])}
              for name, value in zip(ASHTAKOOTA_NAMES, koota_values)]

    # Result order: varna, vasiya, gana, dina, yoni, rasi_adhipathi, rasi, naadi, score,
    # mahendra, vedha, rajju, sthree_dheerga, minimum_porutham.
    south = compatibility.Ashtakoota(*args, method=const.CHART_STYLE.SOUTH_INDIAN_REGULAR)
    result = south.compatibility_score()
    porutham_values = (result[3], result[2], result[9], result[12], result[4], result[6],
                       result[5], result[1], result[11], result[10])
    poruthams = [{"name": name, "matches": bool(value)}
                 for name, value in zip(PORUTHAM_NAMES, porutham_values)]

    return {
        "groom": groom_star,
        "bride": bride_star,
        "ashtakoota": {
            "kootas": kootas,
            "total": sum(item["score"] for item in kootas),
            "max": 36.0,
            "method_note": "Guna Milan from each person's Moon nakshatra and pada, as computed by PyJHora. Traditions differ on thresholds and cancellations; a score is not a prediction about a marriage.",
        },
        "poruthams": {
            "results": poruthams,
            "matched_count": sum(item["matches"] for item in poruthams),
            "max": len(poruthams),
            "minimum_poruthams_present": bool(result[13]),
            "method_note": "South Indian ten-porutham check from birth stars. The minimum flag follows PyJHora's rule: Rajju plus one porutham chosen by the bride's rasi must match.",
        },
        "mangal_dosha_note": "Mangal Dosha: Mars in house 1, 2, 4, 7, 8 or 12 from the Ascendant (also checked from Moon and Venus). Only classical exceptions cancel it; others reduce it.",
        "engine": {"name": "PyJHora", "version": "5.0.6", "zodiac": "sidereal", "ayanamsa": "lahiri"},
    }


def _calculate_chart_analysis(jd, place) -> dict:
    """Return deterministic strengths and a small, explicitly limited yoga/dosha scan."""
    from jhora import utils
    from jhora.horoscope.chart import charts, dosha, strength, yoga

    shadbala = strength.shad_bala(jd, place)
    ratios = shadbala[-1]
    graha_strength = []
    for index, planet in enumerate(("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")):
        ratio = float(ratios[index])
        graha_strength.append({
            "planet": planet,
            "ratio": ratio,
            "meets_traditional_minimum": ratio >= 1.0,
        })

    # PyJHora's bundled dosha prose can contain alarming, deterministic life claims.
    # Use it only to identify whether each tested combination is present; our UI supplies
    # short, qualified explanations in the selected app language.
    raw_doshas = dosha.get_dosha_details(jd, place, "en")
    detected_doshas = [
        key for key, description in raw_doshas.items()
        if "there is no" not in str(description).lower()
    ]
    yoga_checks = (
        ("gaja_kesari", yoga.gaja_kesari_yoga_from_jd_place),
        ("chandra_mangala", yoga.chandra_mangala_yoga_from_jd_place),
        ("adhi", yoga.adhi_yoga_from_jd_place),
        ("amala", yoga.amala_yoga_from_jd_place),
    )
    detected_yogas = [key for key, check in yoga_checks if bool(check(jd, place))]
    raw_chart = charts.divisional_chart(jd, place, divisional_chart_factor=1)
    house_planets = utils.get_house_planet_list_from_planet_positions(raw_chart)
    mangal = mangal_dosha_detail(raw_chart)
    # PyJHora's prose scan uses its own Manglik rule; keep one rule everywhere.
    detected_doshas = [d for d in detected_doshas if "manglik" not in d.lower()] + (["Manglik Dosha"] if mangal["present"] else [])
    return {
        "planet_strength": graha_strength,
        "doshas": detected_doshas,
        "dosha_checks": {
            "mangal_dosha": mangal["present"],
            "mangal_detail": mangal,
            "kaal_sarp_dosha": bool(dosha.kala_sarpa(house_planets)),
            "method_note": "These are engine detections under the selected rules; traditions and exceptions vary. A detection is not a life prediction.",
        },
        "yogas": detected_yogas,
        "strength_method": "shadbala_ratio",
        "strength_note": "A ratio of 1.0 is the traditional minimum used by this method; it does not mean a planet is good or bad.",
        "dosha_scope": "Eight named combinations checked by PyJHora; traditions and exceptions vary.",
        "yoga_scope": "A limited set of four named combinations checked; this is not a complete yoga scan.",
    }


def _chart_explanations(jd, place, rasi_positions, navamsa_positions, analysis) -> dict:
    from jhora.horoscope.chart import charts
    from jhora.panchanga import drik

    retrograde = {PLANETS.get(int(planet)) for planet in drik.planets_in_retrograde(jd, place)}
    strength = {row["planet"]: round(row["ratio"], 3) for row in analysis.get("planet_strength", [])}
    vimsopaka = {}
    for index, (count, chart_list, score) in charts.vimsopaka_shodhasavarga_of_planets(jd, place).items():
        vimsopaka[PLANETS[int(index)]] = {
            "good_varga_count": int(count),
            "good_vargas": [part for part in str(chart_list).split("/") if part],
            "score_out_of_20": round(float(score), 2),
        }
    return planet_explanations(rasi_positions, navamsa_positions, retrograde, strength, vimsopaka)
