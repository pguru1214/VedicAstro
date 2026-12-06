import json
from datetime import date
from pytz import UnknownTimeZoneError, timezone
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

Locale = Literal["en", "te", "ta"]


class Conventions(BaseModel):
    zodiac: Literal["sidereal"] = "sidereal"
    ayanamsa: Literal["lahiri"] = "lahiri"
    nodes: Literal["mean"] = "mean"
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


class MatchingRequest(BaseModel):
    """Traditional Ashtakoota/porutham tables assign distinct roles to the groom and the bride."""

    groom: BirthDetails
    bride: BirthDetails
    locale: Locale = "en"


class HoroscopeRequest(BaseModel):
    birth: BirthDetails
    period: Literal["month", "year"]
    year: int = Field(ge=1900, le=2100)
    month: int | None = Field(default=None, ge=1, le=12)
    locale: Locale = "en"

    @model_validator(mode="after")
    def require_month_for_monthly(self):
        if self.period == "month" and self.month is None:
            raise ValueError("A month is required for a monthly horoscope.")
        if self.year < self.birth.date.year:
            raise ValueError("The horoscope year cannot be before the birth year.")
        return self



class AiReadingRequest(BaseModel):
    """Opt-in AI reading. Only computed chart facts are sent to the model provider."""
    birth: BirthDetails
    kind: Literal["chart", "month", "year"] = "chart"
    year: int | None = Field(default=None, ge=1900, le=2100)
    month: int | None = Field(default=None, ge=1, le=12)
    locale: Locale = "en"
    consent: bool = False

    @model_validator(mode="after")
    def check_period(self):
        if self.kind != "chart" and self.year is None:
            raise ValueError("A year is required for a period reading.")
        if self.kind == "month" and self.month is None:
            raise ValueError("A month is required for a monthly reading.")
        if self.year is not None and self.year < self.birth.date.year:
            raise ValueError("The year cannot be before the birth year.")
        return self

class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(max_length=3000)


class AiChatRequest(BaseModel):
    """Grounded chat about a birth chart (birth) or a couple (groom + bride). Only computed facts reach the model."""
    question: str = Field(min_length=1, max_length=600)
    history: list[ChatTurn] = Field(default_factory=list, max_length=12)
    birth: BirthDetails | None = None
    groom: BirthDetails | None = None
    bride: BirthDetails | None = None
    # Life-area verdicts already computed on the device (derived facts only, no personal details).
    areas: list[dict] = Field(default_factory=list, max_length=20)
    locale: Locale = "en"
    consent: bool = False

    @model_validator(mode="after")
    def check_people(self):
        if self.birth is None and (self.groom is None or self.bride is None):
            raise ValueError("Send either birth, or both groom and bride.")
        if len(json.dumps(self.areas, ensure_ascii=False)) > 60000:
            raise ValueError("Too much area data.")
        return self


class AiMatchRequest(BaseModel):
    """Opt-in AI couple reading. Only computed chart facts of both people are sent to the model provider."""
    groom: BirthDetails
    bride: BirthDetails
    locale: Locale = "en"
    consent: bool = False


class PlaceSearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=120)


class PanchangamRequest(BaseModel):
    place_query: str = Field(min_length=2, max_length=160)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    time_zone: str = Field(min_length=3, max_length=80)
    date: date
    locale: Locale = "en"

    @field_validator("time_zone")
    @classmethod
    def validate_panchangam_time_zone(cls, value: str) -> str:
        try:
            timezone(value)
        except UnknownTimeZoneError as exc:
            raise ValueError("Select a valid IANA time zone.") from exc
        return value


class NameReadingRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    reading_locale: Locale = "en"


class ErrorDetail(BaseModel):
    code: str
    message: str
    request_id: str


class GoogleSignInRequest(BaseModel):
    # The ID token (a signed JWT) that Google Identity Services gives the browser.
    credential: str = Field(min_length=20, max_length=4096)
