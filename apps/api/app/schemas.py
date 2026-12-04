from datetime import date
from pytz import UnknownTimeZoneError, timezone
from typing import Literal

from pydantic import BaseModel, Field, field_validator

Locale = Literal["en", "te", "ta"]


class Conventions(BaseModel):
    zodiac: Literal["sidereal"] = "sidereal"
    ayanamsa: Literal["lahiri"] = "lahiri"
    chart_style: Literal["south_indian"] = "south_indian"


class BirthDetails(BaseModel):
    date: date
    local_time: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$")
    place_query: str = Field(min_length=2, max_length=160)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    time_zone: str = Field(min_length=3, max_length=80)

    @field_validator("time_zone")
    @classmethod
    def validate_time_zone(cls, value: str) -> str:
        try:
            timezone(value)
        except UnknownTimeZoneError as exc:
            raise ValueError("Select a valid IANA time zone.") from exc
        return value


class BirthChartRequest(BaseModel):
    birth: BirthDetails
    conventions: Conventions = Conventions()
    locale: Locale = "en"


class PanchangamRequest(BaseModel):
    place_query: str = Field(min_length=2, max_length=160)
    date: date
    locale: Locale = "en"


class NameReadingRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    reading_locale: Locale = "en"


class ErrorDetail(BaseModel):
    code: str
    message: str
    request_id: str
