"""Personal monthly and yearly horoscope: what is astrologically active for a natal chart.

Everything is calculated from the person's own chart: running Vimshottari periods, planet
sign changes with the house entered (from the natal Moon and Lagna), Gochara/Vedha status,
Ashtakavarga points for each transit, retrograde stations, Sade Sati, Chandrashtama days
(month) and the Tajaka annual chart with Muntha (year). No generic prediction text is used.
"""

from __future__ import annotations

from calendar import monthrange
from datetime import date, datetime

import pytz

from app.chart_engine import (
    PLANETS,
    SADE_SATI_PHASES,
    _chart_positions,
    _date_from_jd,
    _gochara_vedha,
    configure_engine,
)
from app.explanations import SIGN_LORDS

TRANSIT_PLANETS = ("sun", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu")
STATION_PLANETS = ("mercury", "venus", "mars", "jupiter", "saturn")
AV_PLANETS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")


def _place_for(birth_date, local_time, place_name, latitude, longitude, time_zone):
    from jhora import utils
    from jhora.panchanga import drik

    hour, minute = (int(part) for part in local_time.split(":"))
    wall = pytz.timezone(time_zone).localize(
        datetime(birth_date.year, birth_date.month, birth_date.day, hour, minute))
    offset = wall.utcoffset()
    place = drik.Place(place_name, latitude, longitude, offset.total_seconds() / 3600 if offset else 0.0)
    jd = utils.julian_day_number((birth_date.year, birth_date.month, birth_date.day), (hour, minute, 0))
    return place, jd, (hour, minute)


def _local_noon_jd(day: date) -> float:
    from jhora import utils

    return utils.julian_day_number((day.year, day.month, day.day), (12, 0, 0))


class _Ephemeris:
    """Sidereal longitudes (Lahiri) at local-time Julian days for one place."""

    def __init__(self, place):
        from jhora import const

        self.shift = place.timezone / 24.0
        self.index = {"sun": const._SUN, "moon": const._MOON, "mars": const._MARS,
                      "mercury": const._MERCURY, "jupiter": const._JUPITER, "venus": const._VENUS,
                      "saturn": const._SATURN, "rahu": const._RAHU, "ketu": const._KETU}

    def longitude(self, planet: str, jd: float) -> float:
        from jhora.panchanga import drik

        if planet == "ketu":
            return (self.longitude("rahu", jd) + 180.0) % 360.0
        return float(drik.sidereal_longitude(jd - self.shift, self.index[planet])) % 360.0

    def sign(self, planet: str, jd: float) -> int:
        return int(self.longitude(planet, jd) // 30) % 12

    def change_time(self, planet: str, low: float, high: float, precision: float = 0.01) -> float:
        start_sign = self.sign(planet, low)
        while high - low > precision:
            mid = (low + high) / 2
            if self.sign(planet, mid) == start_sign:
                low = mid
            else:
                high = mid
        return high


def _snapshot(ephemeris: _Ephemeris, jd: float, moon_sign: int, lagna_sign: int) -> list[dict]:
    # The transiting Moon is left out: it changes sign every ~2.25 days, so a Vedha it causes
    # would mislabel a weeks-long transit. The Moon is covered by Chandrashtama instead.
    rows = []
    for planet in TRANSIT_PLANETS:
        sign = ephemeris.sign(planet, jd)
        rows.append({
            "planet": planet,
            "sign": sign,
            "house_from_natal_moon": ((sign - moon_sign) % 12) + 1,
            "house_from_lagna": ((sign - lagna_sign) % 12) + 1,
        })
    return rows


def _av_points(bhinna: dict[str, list[int]], sarva: list[int], planet: str, sign: int) -> dict:
    return {
        "bhinna": bhinna[planet][sign] if planet in bhinna else None,
        "bhinna_max": 8,
        "sarva": sarva[sign],
    }


def calculate_period_horoscope(*, birth_date, local_time, place_name, latitude, longitude,
                               time_zone, period: str, year: int, month: int | None) -> dict:
    from jhora import utils
    from jhora.horoscope.chart import ashtakavarga, charts
    from jhora.horoscope.dhasa.graha import vimsottari
    from jhora.horoscope.transit import tajaka

    configure_engine()
    place, birth_jd, (hour, minute) = _place_for(birth_date, local_time, place_name, latitude,
                                                 longitude, time_zone)
    rasi_raw = charts.divisional_chart(birth_jd, place, divisional_chart_factor=1)
    natal = _chart_positions(rasi_raw, int(rasi_raw[0][1][0]))
    lagna_sign = natal[0]["sign"]
    moon_sign = next(item["sign"] for item in natal if item["planet"] == "moon")

    binna, samudhaya, _ = ashtakavarga.get_ashtaka_varga(
        utils.get_house_planet_list_from_planet_positions(rasi_raw))
    bhinna = {AV_PLANETS[index]: [int(value) for value in scores]
              for index, scores in enumerate(binna[:7])}
    sarva = [int(value) for value in samudhaya]

    if period == "month":
        start = date(year, month, 1)
        end = date(year, month, monthrange(year, month)[1])
    else:
        start, end = date(year, 1, 1), date(year, 12, 31)
    start_jd = utils.julian_day_number((start.year, start.month, start.day), (0, 0, 0))
    end_jd = utils.julian_day_number((end.year, end.month, end.day), (23, 59, 59))

    ephemeris = _Ephemeris(place)
    opening = _snapshot(ephemeris, start_jd, moon_sign, lagna_sign)
    opening_gochara = _gochara_vedha(opening)["rows"]
    for item in opening:
        if item["planet"] in AV_PLANETS:
            item["ashtakavarga"] = _av_points(bhinna, sarva, item["planet"], item["sign"])

    # Sign changes (daily scan, refined) and retrograde/direct stations (daily motion sign flip).
    events = []
    days = int(end_jd - start_jd) + 1
    for planet in TRANSIT_PLANETS:
        previous_jd = start_jd
        previous_sign = ephemeris.sign(planet, previous_jd)
        previous_lon = ephemeris.longitude(planet, previous_jd)
        previous_motion = None
        for step in range(1, days + 1):
            jd = min(start_jd + step, end_jd)
            sign = ephemeris.sign(planet, jd)
            lon = ephemeris.longitude(planet, jd)
            if sign != previous_sign:
                when = ephemeris.change_time(planet, previous_jd, jd)
                events.append({"jd": when, "planet": planet, "type": "sign_change",
                               "sign": ephemeris.sign(planet, when + 0.02)})
            motion = (lon - previous_lon + 540) % 360 - 180
            if planet in STATION_PLANETS and previous_motion is not None and motion * previous_motion < 0:
                events.append({"jd": jd, "planet": planet,
                               "type": "turns_retrograde" if motion < 0 else "turns_direct",
                               "sign": sign})
            previous_jd, previous_sign, previous_lon = jd, sign, lon
            previous_motion = motion if motion != 0 else previous_motion
            if jd >= end_jd:
                break
    events.sort(key=lambda event: event["jd"])

    rendered_events = []
    for event in events:
        snapshot = _snapshot(ephemeris, event["jd"] + 0.02, moon_sign, lagna_sign)
        gochara = {row["planet"]: row for row in _gochara_vedha(snapshot)["rows"]}
        row = gochara.get(event["planet"], {})
        rendered = {
            "date": _date_from_jd(event["jd"]),
            "planet": event["planet"],
            "type": event["type"],
            "sign": event["sign"],
            "house_from_natal_moon": ((event["sign"] - moon_sign) % 12) + 1,
            "house_from_lagna": ((event["sign"] - lagna_sign) % 12) + 1,
            "gochara_status": row.get("status"),
            "obstructed_by": row.get("obstructed_by", []),
        }
        if event["planet"] in AV_PLANETS:
            rendered["ashtakavarga"] = _av_points(bhinna, sarva, event["planet"], event["sign"])
        if event["planet"] == "saturn" and event["type"] == "sign_change":
            rendered["sade_sati_phase"] = SADE_SATI_PHASES.get((event["sign"] - moon_sign) % 12, "inactive")
        rendered_events.append(rendered)

    _, dasha_rows = vimsottari.get_dhasa_antardhasa(
        (birth_date.year, birth_date.month, birth_date.day), (hour, minute, 0), place,
        return_exact_bounds=True)
    dashas = [{
        "maha": PLANETS.get(int(lords[0]), str(lords[0])),
        "antar": PLANETS.get(int(lords[1]), str(lords[1])) if len(lords) > 1 else None,
        "start_date": _date_from_jd(row_start),
        "end_date": _date_from_jd(row_end),
    } for lords, row_start, row_end, _ in dasha_rows if row_end > start_jd and row_start < end_jd]

    saturn_sign = ephemeris.sign("saturn", start_jd)
    result = {
        "period": period,
        "year": year,
        "month": month,
        "start_date": start.isoformat(),
        "end_date": end.isoformat(),
        "natal": {
            "lagna_sign": lagna_sign,
            "moon_sign": moon_sign,
            "moon_sign_lord": SIGN_LORDS[moon_sign],
            "lagna_lord": SIGN_LORDS[lagna_sign],
            "planet_houses": {item["planet"]: item["house"] for item in natal if item["planet"] != "ascendant"},
            "owned_houses": {planet: [((sign - lagna_sign) % 12) + 1 for sign in range(12) if SIGN_LORDS[sign] == planet]
                             for planet in AV_PLANETS},
        },
        "dasha_periods": dashas,
        "opening_positions": opening,
        "opening_gochara": opening_gochara,
        "events": rendered_events,
        "sade_sati_at_start": SADE_SATI_PHASES.get((saturn_sign - moon_sign) % 12, "inactive"),
        "method_note": "Houses are counted from your natal Moon sign (the usual basis for monthly and yearly readings in South India) and also from your Lagna. Gochara status uses the favourable-house and Vedha table, with the fast-moving transiting Moon left out of Vedha checks; Ashtakavarga points are the transiting planet's own bindus (out of 8) in the sign it occupies, plus the Sarva total. These are traditional indicators, not certain predictions.",
        "gochara_source": "Gochara favourable houses and Vedha points, Phaladipika (Mantreswara) ch. 26; edition to be confirmed.",
    }

    if period == "month":
        result["chandrashtama"] = _chandrashtama(ephemeris, start_jd, end_jd, moon_sign)
    else:
        years_number = year - birth_date.year + 1
        if years_number >= 1:
            annual, (annual_date, annual_time) = tajaka.annual_chart(birth_jd, place, years=years_number)
            annual_positions = _chart_positions(annual, int(annual[0][1][0]))
            annual_lagna = annual_positions[0]["sign"]
            muntha_sign = (lagna_sign + years_number - 1) % 12
            result["varshaphala"] = {
                "starts_on": f"{annual_date[0]:04d}-{annual_date[1]:02d}-{annual_date[2]:02d} {annual_time}",
                "years_completed": years_number - 1,
                "lagna_sign": annual_lagna,
                "positions": annual_positions,
                "muntha_sign": muntha_sign,
                "muntha_house": ((muntha_sign - annual_lagna) % 12) + 1,
                "muntha_lord": SIGN_LORDS[muntha_sign],
                "method_note": "Tajaka annual chart (Varshaphala) cast for the Sun's return to its natal sidereal position. Muntha advances one sign from the natal Lagna for each completed year. The year lord is not shown: the calculation library's year-lord routine is not reliable yet.",
            }
    return result


def _chandrashtama(ephemeris: _Ephemeris, start_jd: float, end_jd: float, moon_sign: int) -> list[dict]:
    """Spans when the transiting Moon is in the 8th sign from the natal Moon."""
    target = (moon_sign + 7) % 12
    spans = []
    jd = start_jd
    inside = ephemeris.sign("moon", jd) == target
    span_start = jd if inside else None
    step = 0.25
    while jd < end_jd:
        next_jd = min(jd + step, end_jd)
        now_inside = ephemeris.sign("moon", next_jd) == target
        if now_inside != inside:
            change = ephemeris.change_time("moon", jd, next_jd, precision=0.003)
            if now_inside:
                span_start = change
            else:
                spans.append((span_start, change))
                span_start = None
            inside = now_inside
        jd = next_jd
    if inside and span_start is not None:
        spans.append((span_start, end_jd))

    def stamp(value: float) -> str:
        from jhora import utils

        year, month, day, hours = utils.jd_to_gregorian(value)
        total = int(round(hours * 60)) % 1440
        return f"{int(year):04d}-{int(month):02d}-{int(day):02d} {total // 60:02d}:{total % 60:02d}"

    return [{"start": stamp(start), "end": stamp(end), "moon_sign": target} for start, end in spans]
