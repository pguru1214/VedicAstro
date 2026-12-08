from contextlib import asynccontextmanager
import asyncio
import threading
from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.concurrency import run_in_threadpool

from app.chart_engine import (
    calculate_ashtakoota_match,
    calculate_birth_chart,
    calculate_panchangam,
    engine_available,
    search_places,
    sky_positions,
    sky_track,
)
from app.ai_reading import (
    match_facts,
    AiFailed,
    AiNotConfigured,
    AiRateLimited,
    ai_available,
    chart_facts,
    generate_reading,
    period_facts,
)
from app.auth import (
    AuthNotConfigured,
    InvalidGoogleToken,
    auth_enabled,
    bearer_token,
    delete_account,
    sign_in,
    sign_out,
    user_for_token,
)
from app.horoscope import calculate_period_horoscope
from pydantic import BaseModel, Field
from app.schemas import (
    AiChatRequest,
    AiMatchRequest,
    AiReadingRequest,
    BirthChartRequest,
    BirthDetails,
    GoogleSignInRequest,
    HoroscopeRequest,
    MatchingRequest,
    NameReadingRequest,
    PanchangamRequest,
    PlaceSearchRequest,
)
from app.billing import (BillingError, BillingNotConfigured, billing_enabled, create_order, entitlements, warm_up as warm_billing,
                         handle_webhook, public_products, verify_checkout)
from app.quota import Grant, NeedsPremium, is_unlimited, limit_for, refund, reserve, usage
from app.settings import settings

PLACE_SEARCH_EXECUTOR = ThreadPoolExecutor(max_workers=1, thread_name_prefix="place-search")


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Load PyJHora, the ephemeris and the shared Saturn tables in the background, so the first visitor's chart does
    # not pay the 20-30 s cold start. A sample chart only (no user data).
    def warm():
        from datetime import date

        try:
            calculate_birth_chart(birth_date=date(1990, 1, 1), local_time="12:00", place_name="Ujjain",
                                  latitude=23.1765, longitude=75.7885, time_zone="Asia/Kolkata")
            sky_track(-365, 365, 2)
        except Exception as error:  # warming is best-effort
            print(f"warm-up skipped ({type(error).__name__})", flush=True)

    threading.Thread(target=warm, name="engine-warmup", daemon=True).start()
    # The place database is opened on its own worker thread (thread-affine SQLite), so warm it there.
    PLACE_SEARCH_EXECUTOR.submit(lambda: search_places("Hyderabad", 1))
    yield


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    summary="Stateless API foundation for the Vedic Jyotish app.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.web_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, _: RequestValidationError):
    # Do not echo submitted birth details, place strings, or names in validation responses.
    return JSONResponse(
        status_code=422,
        content={
            "detail": {
                "code": "INVALID_INPUT",
                "message": "Check the submitted fields and try again.",
                "request_id": request.state.request_id,
            }
        },
    )


@app.middleware("http")
async def add_request_id(request: Request, call_next):
    request_id = f"req_{uuid4().hex[:16]}"
    request.state.request_id = request_id
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response


@app.get("/health", tags=["Operations"])
async def health():
    return {"status": "ok"}


@app.get("/api/v1/capabilities", tags=["Metadata"])
async def capabilities():
    return {
        "api_version": "1",
        "engine_version": "PyJHora 5.0.6" if engine_available() else None,
        "locales": ["en", "te", "ta"],
        "default_conventions": {
            "zodiac": "sidereal",
            "ayanamsa": "lahiri",
            "nodes": "mean",
            "chart_style": "south_indian",
        },
        "features": {
            "birth_chart": engine_available(),
            "panchangam": engine_available(),
            "matching": engine_available(),
            "period_horoscope": engine_available(),
            "name_reading": False,
            "llm_explanations": ai_available(),
        },
    }


def feature_unavailable(request: Request, code: str, message: str) -> JSONResponse:
    request_id = request.state.request_id
    return JSONResponse(
        status_code=503,
        content={"detail": {"code": code, "message": message, "request_id": request_id}},
        headers={"X-Request-ID": request_id},
    )


@app.post("/api/v1/charts/birth", tags=["Astrology"])
async def birth_chart(payload: BirthChartRequest, request: Request):
    try:
        return await run_in_threadpool(
            calculate_birth_chart,
            birth_date=payload.birth.date,
            local_time=payload.birth.local_time,
            place_name=payload.birth.place_query,
            latitude=payload.birth.latitude,
            longitude=payload.birth.longitude,
            time_zone=payload.birth.time_zone,
        )
    except (ImportError, ModuleNotFoundError):
        return feature_unavailable(
            request,
            "CALCULATION_ENGINE_NOT_CONFIGURED",
            "The birth chart engine dependencies are not installed for this Python version.",
        )
    except Exception:
        # Keep submitted birth details and library internals out of responses and logs.
        return JSONResponse(
            status_code=422,
            content={"detail": {
                "code": "CHART_CALCULATION_FAILED",
                "message": "We could not calculate this chart. Check the birth details and try again.",
                "request_id": request.state.request_id,
            }},
            headers={"X-Request-ID": request.state.request_id},
        )


def _birth_kwargs(birth: BirthDetails) -> dict:
    return {
        "birth_date": birth.date,
        "local_time": birth.local_time,
        "place_name": birth.place_query,
        "latitude": birth.latitude,
        "longitude": birth.longitude,
        "time_zone": birth.time_zone,
    }


@app.post("/api/v1/matching/ashtakoota", tags=["Astrology"])
async def ashtakoota_matching(payload: MatchingRequest, request: Request):
    try:
        return await run_in_threadpool(
            calculate_ashtakoota_match,
            groom=_birth_kwargs(payload.groom),
            bride=_birth_kwargs(payload.bride),
        )
    except (ImportError, ModuleNotFoundError):
        return feature_unavailable(
            request,
            "CALCULATION_ENGINE_NOT_CONFIGURED",
            "Matching is not available until the astrology engine is configured.",
        )
    except Exception:
        # Keep both people's birth details out of responses and logs.
        return JSONResponse(
            status_code=422,
            content={"detail": {
                "code": "MATCHING_CALCULATION_FAILED",
                "message": "We could not calculate matching for these birth details. Check them and try again.",
                "request_id": request.state.request_id,
            }},
            headers={"X-Request-ID": request.state.request_id},
        )


@app.post("/api/v1/horoscope/period", tags=["Astrology"])
async def period_horoscope(payload: HoroscopeRequest, request: Request):
    try:
        return await run_in_threadpool(
            calculate_period_horoscope,
            **_birth_kwargs(payload.birth),
            period=payload.period,
            year=payload.year,
            month=payload.month,
        )
    except (ImportError, ModuleNotFoundError):
        return feature_unavailable(
            request,
            "CALCULATION_ENGINE_NOT_CONFIGURED",
            "Horoscopes are not available until the astrology engine is configured.",
        )
    except Exception:
        return JSONResponse(
            status_code=422,
            content={"detail": {
                "code": "HOROSCOPE_CALCULATION_FAILED",
                "message": "We could not prepare this horoscope. Check the birth details and try again.",
                "request_id": request.state.request_id,
            }},
            headers={"X-Request-ID": request.state.request_id},
        )


def _ai_error(request: Request, status: int, code: str, message: str) -> JSONResponse:
    request_id = request.state.request_id
    return JSONResponse(
        status_code=status,
        content={"detail": {"code": code, "message": message, "request_id": request_id}},
        headers={"X-Request-ID": request_id},
    )


async def _ai_gate(request: Request, kind: str) -> Grant | JSONResponse:
    """Sign-in and the daily AI allowance for the user's plan (exempt accounts are unlimited).
    kind: 'reading', 'chat' or 'match' (the AI couple report)."""
    if not auth_enabled():
        return Grant(None, kind, "", 0, None)  # local development without Google sign-in
    user = await run_in_threadpool(user_for_token, _token(request))
    if user is None:
        return _ai_error(request, 401, "NOT_SIGNED_IN", "Please sign in to use AI readings and chat.")
    if is_unlimited(user["email"]):
        return Grant(user["id"], kind, "", 0, None)
    try:
        grant = await run_in_threadpool(reserve, user["id"], kind)
    except NeedsPremium:
        return _ai_error(request, 402, "PREMIUM_REQUIRED", "The AI couple report is part of Premium, or can be bought on its own.")
    if grant is None:
        what = "AI chat questions" if kind == "chat" else "AI readings"
        more = " Premium gives you more every day." if billing_enabled() else ""
        return _ai_error(request, 429, "AI_DAILY_LIMIT", f"You have used today's {what}. Please come back tomorrow.{more}")
    return grant


@app.get("/api/v1/ai/usage", tags=["AI reading"])
async def ai_usage(request: Request):
    """How many AI readings and chat questions the signed-in user has left today."""
    user = await run_in_threadpool(user_for_token, _token(request))
    if user is None:
        return _ai_error(request, 401, "NOT_SIGNED_IN", "Please sign in again.")
    return await run_in_threadpool(usage, user["id"], user["email"])


def _ai_reading_job(payload: AiReadingRequest) -> dict:
    birth = _birth_kwargs(payload.birth)
    if payload.kind == "chart":
        facts = chart_facts(calculate_birth_chart(**birth))
    else:
        facts = period_facts(calculate_period_horoscope(
            **birth, period=payload.kind, year=payload.year, month=payload.month,
        ))
    return generate_reading(facts=facts, kind=payload.kind, locale=payload.locale)


@app.post("/api/v1/ai/reading", tags=["AI reading"])
async def ai_reading(payload: AiReadingRequest, request: Request):
    """Opt-in AI interpretation. Sends computed positions only (no name, place or birth time) and logs nothing."""
    if not payload.consent:
        return _ai_error(request, 400, "AI_CONSENT_REQUIRED", "Please agree to the AI reading note first.")
    if not ai_available():
        return _ai_error(request, 503, "AI_NOT_CONFIGURED", "AI readings are not set up on this server.")
    gate = await _ai_gate(request, "reading")
    if isinstance(gate, JSONResponse):
        return gate
    done = False
    try:
        result = await run_in_threadpool(_ai_reading_job, payload)
        done = True
        return {**result, "usage": gate.info()}
    except AiRateLimited:
        return _ai_error(request, 429, "AI_RATE_LIMITED", "The AI service has reached its limit for now. Please try again later.")
    except (AiFailed, AiNotConfigured):
        return _ai_error(request, 502, "AI_READING_FAILED", "The AI service is busy right now. Please try again in a minute.")
    except (ImportError, ModuleNotFoundError):
        return feature_unavailable(request, "CALCULATION_ENGINE_NOT_CONFIGURED", "The astrology engine is not configured.")
    except Exception:
        return _ai_error(request, 422, "AI_READING_FAILED", "We could not prepare this reading. Check the birth details and try again.")
    finally:
        if not done:
            await run_in_threadpool(refund, gate)


def _ai_match_job(payload: AiMatchRequest) -> dict:
    groom, bride = _birth_kwargs(payload.groom), _birth_kwargs(payload.bride)
    facts = match_facts(calculate_birth_chart(**groom), calculate_birth_chart(**bride),
                        calculate_ashtakoota_match(groom=groom, bride=bride))
    return generate_reading(facts=facts, kind="match", locale=payload.locale)


@app.post("/api/v1/ai/match", tags=["AI reading"])
async def ai_match(payload: AiMatchRequest, request: Request):
    """Opt-in AI couple reading. Sends computed positions of both people only (no names, places or birth times)."""
    if not payload.consent:
        return _ai_error(request, 400, "AI_CONSENT_REQUIRED", "Please agree to the AI reading note first.")
    if not ai_available():
        return _ai_error(request, 503, "AI_NOT_CONFIGURED", "AI readings are not set up on this server.")
    gate = await _ai_gate(request, "match")
    if isinstance(gate, JSONResponse):
        return gate
    done = False
    try:
        result = await run_in_threadpool(_ai_match_job, payload)
        done = True
        return {**result, "usage": gate.info()}
    except AiRateLimited:
        return _ai_error(request, 429, "AI_RATE_LIMITED", "The AI service has reached its limit for now. Please try again later.")
    except (AiFailed, AiNotConfigured):
        return _ai_error(request, 502, "AI_READING_FAILED", "The AI service is busy right now. Please try again in a minute.")
    except (ImportError, ModuleNotFoundError):
        return feature_unavailable(request, "CALCULATION_ENGINE_NOT_CONFIGURED", "The astrology engine is not configured.")
    except Exception:
        return _ai_error(request, 422, "AI_READING_FAILED", "We could not prepare this reading. Check the birth details and try again.")
    finally:
        if not done:
            await run_in_threadpool(refund, gate)


def _ai_chat_job(payload: AiChatRequest) -> dict:
    from app.chat import answer_question

    history = [turn.model_dump() for turn in payload.history]
    if payload.birth is not None:
        return answer_question(question=payload.question, history=history, locale=payload.locale,
                               chart=calculate_birth_chart(**_birth_kwargs(payload.birth)), areas=payload.areas)
    groom, bride = _birth_kwargs(payload.groom), _birth_kwargs(payload.bride)
    return answer_question(question=payload.question, history=history, locale=payload.locale,
                           groom_chart=calculate_birth_chart(**groom), bride_chart=calculate_birth_chart(**bride),
                           match=calculate_ashtakoota_match(groom=groom, bride=bride))


@app.post("/api/v1/ai/chat", tags=["AI reading"])
async def ai_chat(payload: AiChatRequest, request: Request):
    """Grounded chat: answers only from computed chart facts. Stateless; nothing is logged or stored."""
    if not payload.consent:
        return _ai_error(request, 400, "AI_CONSENT_REQUIRED", "Please agree to the AI note first.")
    if not ai_available():
        return _ai_error(request, 503, "AI_NOT_CONFIGURED", "AI chat is not set up on this server.")
    gate = await _ai_gate(request, "chat")
    if isinstance(gate, JSONResponse):
        return gate
    done = False
    try:
        result = await run_in_threadpool(_ai_chat_job, payload)
        done = True
        return {**result, "usage": gate.info()}
    except AiRateLimited:
        return _ai_error(request, 429, "AI_RATE_LIMITED", "The AI service has reached its limit for now. Please try again later.")
    except (AiFailed, AiNotConfigured):
        return _ai_error(request, 502, "AI_READING_FAILED", "The AI service is busy right now. Please try again in a minute.")
    except (ImportError, ModuleNotFoundError):
        return feature_unavailable(request, "CALCULATION_ENGINE_NOT_CONFIGURED", "The astrology engine is not configured.")
    except Exception:
        return _ai_error(request, 422, "AI_READING_FAILED", "We could not answer this. Please try again.")
    finally:
        if not done:
            await run_in_threadpool(refund, gate)


@app.get("/api/v1/sky", tags=["Astrology"])
async def sky(request: Request, days: float = 0.0):
    """Where the nine grahas are now, or `days` from now (-3650..3650). No personal data involved."""
    if not -3650 <= days <= 3650:
        return JSONResponse(status_code=422, content={"detail": {"code": "DAYS_OUT_OF_RANGE", "message": "days must be between -3650 and 3650."}})
    try:
        return await run_in_threadpool(sky_positions, days)
    except (ImportError, ModuleNotFoundError):
        return feature_unavailable(request, "CALCULATION_ENGINE_NOT_CONFIGURED", "Sky positions need the astrology engine.")


@app.get("/api/v1/sky/track", tags=["Astrology"])
async def sky_track_endpoint(request: Request, start: int = -365, end: int = 365, step: int = 2):
    """Planet longitudes over a range of days, so the app can animate planets (including retrograde loops)."""
    if not (-3650 <= start < end <= 3650 and 1 <= step <= 60 and (end - start) // step <= 800):
        return JSONResponse(status_code=422, content={"detail": {"code": "BAD_RANGE", "message": "Use -3650 <= start < end <= 3650, step 1-60, at most 800 points."}})
    try:
        return await run_in_threadpool(sky_track, start, end, step)
    except (ImportError, ModuleNotFoundError):
        return feature_unavailable(request, "CALCULATION_ENGINE_NOT_CONFIGURED", "Sky positions need the astrology engine.")


@app.post("/api/v1/places/search", tags=["Places"])
async def places_search(payload: PlaceSearchRequest):
    """Resolve a user's place with the local PyJHora city database."""
    try:
        # PyJHora caches a thread-affine SQLite connection, so keep lookups on one worker thread.
        loop = asyncio.get_running_loop()
        results = await loop.run_in_executor(PLACE_SEARCH_EXECUTOR, search_places, payload.query, 8)
        return {"results": results}
    except (ImportError, ModuleNotFoundError):
        return {"results": []}


@app.post("/api/v1/panchangam", tags=["Panchangam"])
async def panchangam(payload: PanchangamRequest, request: Request):
    try:
        return await run_in_threadpool(
            calculate_panchangam,
            target_date=payload.date,
            place_name=payload.place_query,
            latitude=payload.latitude,
            longitude=payload.longitude,
            time_zone=payload.time_zone,
        )
    except (ImportError, ModuleNotFoundError):
        return feature_unavailable(
            request,
            "CALCULATION_ENGINE_NOT_CONFIGURED",
            "Panchangam calculations are not available until the astrology engine is configured.",
        )
    except Exception:
        return JSONResponse(
            status_code=422,
            content={"detail": {
                "code": "PANCHANGAM_CALCULATION_FAILED",
                "message": "We could not calculate Panchangam for those date and place details.",
                "request_id": request.state.request_id,
            }},
            headers={"X-Request-ID": request.state.request_id},
        )


@app.post("/api/v1/readings/name", tags=["Name reading"])
async def name_reading(payload: NameReadingRequest, request: Request):
    # Name data is not persisted. Enable only after reviewed language data/methods are selected.
    del payload
    return feature_unavailable(
        request,
        "NAME_READING_NOT_CONFIGURED",
        "Name readings are not available until reviewed language data and a method are configured.",
    )


# ---------- Google sign-in (web) ----------
def _token(request: Request) -> str | None:
    return bearer_token(request.headers.get("authorization"))


@app.get("/api/v1/auth/config", tags=["Auth"])
async def auth_config():
    """Public settings the web app needs to show the Google button (the client ID is not a secret)."""
    return {"enabled": auth_enabled(), "google_client_id": settings.google_client_id or None}


@app.post("/api/v1/auth/google", tags=["Auth"])
async def auth_google(payload: GoogleSignInRequest, request: Request):
    """Exchange a Google ID token for an app session token."""
    try:
        return await run_in_threadpool(sign_in, payload.credential)
    except AuthNotConfigured:
        return _ai_error(request, 503, "AUTH_NOT_CONFIGURED", "Google sign-in is not set up on this server.")
    except InvalidGoogleToken:
        return _ai_error(request, 401, "INVALID_GOOGLE_TOKEN", "Google sign-in could not be verified. Please try again.")


@app.get("/api/v1/auth/me", tags=["Auth"])
async def auth_me(request: Request):
    user = await run_in_threadpool(user_for_token, _token(request))
    if user is None:
        return _ai_error(request, 401, "NOT_SIGNED_IN", "Please sign in again.")
    return {"user": user}


@app.post("/api/v1/auth/logout", tags=["Auth"])
async def auth_logout(request: Request):
    await run_in_threadpool(sign_out, _token(request))
    return {"ok": True}


@app.delete("/api/v1/auth/account", tags=["Auth"])
async def auth_delete_account(request: Request):
    """Delete the signed-in user's account and sessions."""
    if not await run_in_threadpool(delete_account, _token(request)):
        return _ai_error(request, 401, "NOT_SIGNED_IN", "Please sign in again.")
    return {"ok": True}


# ---------- payments ----------
class OrderRequest(BaseModel):
    product: str = Field(max_length=40)


class VerifyRequest(BaseModel):
    order_id: str = Field(max_length=64)
    payment_id: str = Field(max_length=64)
    signature: str = Field(max_length=200)


@app.get("/api/v1/billing/config", tags=["Payments"])
async def billing_config():
    """Whether payments are on, the public Razorpay key and the prices (in paise). Prices are set on the server.
    The Premium page asks for this first, so the Razorpay connection is opened now, ready for a purchase."""
    if billing_enabled():
        threading.Thread(target=warm_billing, daemon=True).start()
    return {"enabled": billing_enabled(), "key_id": settings.razorpay_key_id or None, "currency": "INR",
            "products": public_products(),
            "limits": {"free": {"reading": limit_for("reading"), "chat": limit_for("chat")},
                       "premium": {"reading": limit_for("reading", True), "chat": limit_for("chat", True)}}}


@app.get("/api/v1/billing/me", tags=["Payments"])
async def billing_me(request: Request):
    user = await run_in_threadpool(user_for_token, _token(request))
    if user is None:
        return _ai_error(request, 401, "NOT_SIGNED_IN", "Please sign in again.")
    return await run_in_threadpool(entitlements, user["id"])


@app.post("/api/v1/billing/order", tags=["Payments"])
async def billing_order(payload: OrderRequest, request: Request):
    user = await run_in_threadpool(user_for_token, _token(request))
    if user is None:
        return _ai_error(request, 401, "NOT_SIGNED_IN", "Please sign in to buy.")
    try:
        order = await run_in_threadpool(create_order, user["id"], payload.product)
    except BillingNotConfigured:
        return _ai_error(request, 503, "BILLING_NOT_CONFIGURED", "Payments are not open yet.")
    except BillingError:
        return _ai_error(request, 502, "BILLING_FAILED", "We could not start the payment. Please try again.")
    return {**order, "name": user.get("name") or "", "email": user.get("email") or ""}


@app.post("/api/v1/billing/verify", tags=["Payments"])
async def billing_verify(payload: VerifyRequest, request: Request):
    """Razorpay Checkout's signed result. The signature and the paid amount are checked before anything unlocks."""
    user = await run_in_threadpool(user_for_token, _token(request))
    if user is None:
        return _ai_error(request, 401, "NOT_SIGNED_IN", "Please sign in again.")
    try:
        return await run_in_threadpool(verify_checkout, user["id"], payload.order_id, payload.payment_id, payload.signature)
    except BillingNotConfigured:
        return _ai_error(request, 503, "BILLING_NOT_CONFIGURED", "Payments are not open yet.")
    except BillingError:
        return _ai_error(request, 400, "PAYMENT_NOT_VERIFIED",
                         "We could not confirm this payment. If money was taken, it will unlock shortly or be refunded.")


@app.post("/api/v1/billing/webhook", tags=["Payments"], include_in_schema=False)
async def billing_webhook(request: Request):
    raw = await request.body()
    ok = await run_in_threadpool(handle_webhook, raw, request.headers.get("x-razorpay-signature", ""))
    return JSONResponse(status_code=200 if ok else 400, content={"ok": ok})
