"""PyJHora adapter for stateless birth chart calculations and local place search."""

from __future__ import annotations

from datetime import datetime
import pytz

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


def search_places(query: str, limit: int = 8) -> list[dict]:
    """Search PyJHora's bundled geographic database only (no third-party geocoding)."""
    from jhora.place_db import search_places_for_completer, set_auto_download_place_database
    from timezonefinder import TimezoneFinder

    set_auto_download_place_database(False)
    finder = TimezoneFinder()
    results = []
    seen = set()
    for item in search_places_for_completer(query.strip(), limit=limit):
        get = item.get if hasattr(item, "get") else lambda key, default=None: default
        label = get("display_label") or get("name")
        latitude = get("latitude")
        longitude = get("longitude")
        if not label or latitude is None or longitude is None:
            continue
        zone = finder.timezone_at(lat=float(latitude), lng=float(longitude))
        if not zone:
            continue
        identity = (label, zone)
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
    const._DEFAULT_AYANAMSA_MODE = "LAHIRI"
    hour, minute = (int(part) for part in local_time.split(":"))
    wall_time = pytz.timezone(time_zone).localize(
        datetime(birth_date.year, birth_date.month, birth_date.day, hour, minute)
    )
    utc_time = wall_time.astimezone(pytz.UTC)
    jd = utils.julian_day_number(
        (utc_time.year, utc_time.month, utc_time.day),
        (utc_time.hour, utc_time.minute, utc_time.second),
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
    return {
        "engine": {"name": "PyJHora", "version": version("PyJHora")},
        "conventions": {"zodiac": "sidereal", "ayanamsa": "lahiri", "chart_style": "south_indian"},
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
    }
