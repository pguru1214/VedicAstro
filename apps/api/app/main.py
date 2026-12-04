from contextlib import asynccontextmanager
from uuid import uuid4

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.concurrency import run_in_threadpool
from fastapi import Query

from app.chart_engine import calculate_birth_chart, search_places
from app.schemas import BirthChartRequest, NameReadingRequest, PanchangamRequest
from app.settings import settings


@asynccontextmanager
async def lifespan(_: FastAPI):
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
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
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
        "engine_version": "PyJHora 5.0.6",
        "locales": ["en", "te", "ta"],
        "default_conventions": {
            "zodiac": "sidereal",
            "ayanamsa": "lahiri",
            "chart_style": "south_indian",
        },
        "features": {
            "birth_chart": True,
            "panchangam": False,
            "name_reading": False,
            "llm_explanations": False,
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


@app.get("/api/v1/places/search", tags=["Places"])
async def places_search(q: str = Query(min_length=2, max_length=120)):
    """Resolve a user's place with the local PyJHora city database."""
    try:
        return {"results": await run_in_threadpool(search_places, q, 8)}
    except (ImportError, ModuleNotFoundError):
        return {"results": []}


@app.post("/api/v1/panchangam", tags=["Panchangam"])
async def panchangam(payload: PanchangamRequest, request: Request):
    del payload
    return feature_unavailable(
        request,
        "CALCULATION_ENGINE_NOT_CONFIGURED",
        "Panchangam calculations are not available until the astrology engine is configured.",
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
