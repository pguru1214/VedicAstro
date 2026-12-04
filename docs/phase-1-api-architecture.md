# Vedic Astrology App — Phase 1 API Architecture

**Status:** Draft aligned with the Phase 1 PRD  
**API stack:** Python + FastAPI  
**Clients:** Expo / React Native Android app; React desktop web app  
**User accounts:** None  
**Server-side user history:** None

## 1. Purpose and principles

This document defines the API boundary for Phase 1. The API supports shared, deterministic astrology calculations and non-personal reference data where useful. It must not become a user profile or history service.

Architecture principles:

1. **No account required.** No login, user identifiers, saved-profile endpoints, or cloud sync.
2. **No history storage.** Birth data and readings are processed for the request and not persisted. Request bodies must not be written to logs, traces, analytics, or error reports.
3. **Calculation is deterministic.** A versioned astrology engine produces astronomical/chart values. LLMs do not calculate them.
4. **Core use is free.** A paid model, paid geocoding API, or third-party LLM is not required for core journeys.
5. **Minimize personal data.** Keep optional on-device persistence on the client. Send only fields required for the requested operation.
6. **Localization belongs to the product.** API responses use stable identifiers and numeric values; clients render reviewed English, Telugu, and Tamil labels and explanations.

## 2. System context

```mermaid
flowchart LR
  A[Expo Android app] -->|HTTPS JSON| G[FastAPI]
  W[React desktop web] -->|HTTPS JSON| G
  G --> V[Input validation and conventions]
  V --> C[Deterministic astrology engine]
  C --> R[Response DTOs]
  R --> G
  G -. optional, later .-> L[LLM explanation adapter]
  G -. optional reference lookup .-> P[Place/time-zone resolver]
  A -->|local only| LA[Optional saved charts and preferences]
  W -->|local only| LW[Optional saved charts and preferences]
```

The exact calculation engine and place resolver are implementation choices. The production service should be able to calculate using coordinates supplied by the client, so the core chart endpoint does not require a third-party geocoding call.

## 3. API deployment shape

Use a stateless FastAPI application behind HTTPS. The service may run as one deployable service in Phase 1, with internal modules separated by responsibility:

- `api`: routing, request/response schemas, error mapping, version prefix.
- `domain`: chart, Panchangam, name-reading use cases and validation rules.
- `astro_engine`: ephemeris adapter, chart math, Panchangam math, convention settings.
- `reference_data`: supported locales, calculation settings, optional place lookup adapter, curated name references.
- `explanations`: localized templates; optional LLM adapter only after separate approval/review.
- `observability`: request IDs, latency and health metrics with sensitive fields excluded.

Avoid introducing microservices, a queue, or a database for Phase 1. Add server persistence only if a future, explicit product need changes the no-history requirement.

## 4. API conventions

- Base path: `/api/v1`.
- Transport: HTTPS only in deployed environments; JSON request and response bodies encoded as UTF-8.
- Timestamps: accept local birth date and wall-clock time with an IANA time zone resolved from the selected place. Do not accept an ambiguous timestamp without a zone/offset.
- Coordinates: latitude and longitude in decimal degrees, validated to legal ranges.
- Dates: ISO 8601 date (`YYYY-MM-DD`); local clock time as `HH:mm` (24-hour).
- Units: degrees for celestial longitude, decimal degrees for coordinates; document all units in schemas.
- Localization: accept `locale` as `en`, `te`, or `ta` for explanatory content; stable enum IDs are canonical. Clients own UI translations.
- Calculation reproducibility: every calculation response includes `engine_version` and `conventions` so results can be reproduced after engine upgrades.
- Errors: use a consistent envelope with stable `code`, localized-or-neutral `message`, and `request_id`. Never echo submitted names or birth fields in errors.

## 5. Endpoints

### 5.1 Health and capabilities

#### `GET /api/v1/health`

Operational liveness only. Must not expose secrets, environment variables, or infrastructure internals.

```json
{"status":"ok"}
```

#### `GET /api/v1/capabilities`

Returns supported calculation settings, locales, features, and API/engine versions. This lets clients avoid hardcoding server capabilities.

Example:

```json
{
  "api_version": "1",
  "engine_version": "0.1.0",
  "locales": ["en", "te", "ta"],
  "default_conventions": {
    "zodiac": "sidereal",
    "ayanamsa": "lahiri",
    "chart_style": "south_indian"
  },
  "features": {
    "birth_chart": true,
    "panchangam": true,
    "name_reading": true,
    "llm_explanations": false
  }
}
```

### 5.2 Place resolution (optional adapter)

#### `GET /api/v1/places/search?q={query}&locale={locale}`

Returns a small list of matching places with display name, country/region, coordinates, and IANA time zone. Do not retain the query. Apply rate limits and a maximum result count. If a compliant, free source is unavailable, omit this endpoint and let clients use a provider or user-entered place coordinates/time zone.

```json
{
  "results": [{
    "place_id": "opaque-short-lived-result-id",
    "display_name": "Chennai, Tamil Nadu, India",
    "latitude": 13.0827,
    "longitude": 80.2707,
    "time_zone": "Asia/Kolkata"
  }]
}
```

Place IDs are lookup handles only, not user IDs. They must not be used to track users.

### 5.3 Birth chart

#### `POST /api/v1/charts/birth`

Calculates a chart from submitted birth details. The service does not persist the request or response.

Example request:

```json
{
  "birth": {
    "date": "1995-08-15",
    "local_time": "07:35",
    "time_zone": "Asia/Kolkata",
    "latitude": 13.0827,
    "longitude": 80.2707,
    "place_label": "Chennai, Tamil Nadu, India"
  },
  "conventions": {
    "zodiac": "sidereal",
    "ayanamsa": "lahiri",
    "chart_style": "south_indian"
  },
  "locale": "en"
}
```

`place_label` is for display/debug context and must not affect the calculation. Do not include a person's name in this request. Additional conventions such as house system must be explicitly chosen and documented before exposed to clients.

Example response (illustrative values):

```json
{
  "engine_version": "0.1.0",
  "conventions": {
    "zodiac": "sidereal",
    "ayanamsa": "lahiri",
    "chart_style": "south_indian"
  },
  "resolved_birth": {
    "utc_instant": "1995-08-15T02:05:00Z",
    "time_zone": "Asia/Kolkata",
    "latitude": 13.0827,
    "longitude": 80.2707
  },
  "summary": {
    "ascendant_sign_id": "leo",
    "moon_sign_id": "cancer",
    "nakshatra_id": "pushya",
    "nakshatra_pada": 2
  },
  "charts": {
    "rasi": {"format": "sign_to_planets", "houses": []},
    "navamsa": {"format": "sign_to_planets", "houses": []}
  },
  "planets": [],
  "warnings": [],
  "request_id": "req_example"
}
```

Actual schemas must define planet IDs, retrograde state, longitude units, house/sign IDs, and chart orientation. Illustrative example values are not a reference calculation.

### 5.4 Daily Panchangam

#### `POST /api/v1/panchangam`

Returns daily Panchangam values and local time windows for the supplied place/date. Send location and date in a JSON body rather than query parameters so infrastructure access logs do not capture coordinates. The endpoint must identify the calculation convention and local date used. Define whether the civil date is associated with sunrise at that place; do not leave the boundary rule implicit.

The current UI bootstrap sends a temporary `place_query` string. Before enabling calculations, replace that field with a user-confirmed resolved place containing coordinates and an IANA time zone, or add the place-search flow described above. The engine must never calculate from an unresolved free-text place.

Response should include:

- local date, location coordinates/time zone, sunrise and sunset;
- tithi, nakshatra, yoga, and karana with start/end instants where supported;
- Rahu Kalam start/end local times and the weekday convention used;
- engine version, conventions, and warnings.

Cache only non-identifying computed reference results if the cache key consists exclusively of date, coordinates, time zone, and conventions, and the cache is short-lived. Never cache by user, name, or device identifier.

### 5.5 Name-only reading

#### `POST /api/v1/readings/name`

This endpoint is optional. Prefer doing curated name lookup and simple numerology on-device when feasible. If hosted, the request name is transient and must not be logged or stored.

Example:

```json
{
  "name": "Ananya",
  "script_locale": "en",
  "reading_locale": "en",
  "include_numerology": true,
  "numerology_method": "chaldean"
}
```

Response must describe the method and include a limitation flag/text stating that name-only results do not determine a birth chart, nakshatra, planetary placements, or dasha. A traditional initial-syllable lookup may only return an association, never claim certainty about the user's birth star.

Do not silently normalize or transliterate a name in a way that changes the disclosed numerology result. Return the normalized form used, if any, so the client can explain it.

### 5.6 LLM explanation (deferred / disabled by default)

#### `POST /api/v1/explanations/chart`

Do not ship this endpoint enabled until product, privacy, provider-retention, and cost review is complete. Request should accept only selected structured chart facts and the target locale, not raw DOB/time/place or user name. The API should construct a constrained prompt, instruct the model not to recalculate, validate output shape, and return an interpretation disclaimer. No prompt/response body logging or persistence.

The template-based explanation path must remain available if the model is disabled, unavailable, or over budget. Enforce provider timeouts, per-IP abuse controls, output limits, and a hard spending cap before enabling a hosted model.

## 6. Error model

Example:

```json
{
  "error": {
    "code": "INVALID_TIME_ZONE",
    "message": "Select a valid time zone for this place.",
    "request_id": "req_example"
  }
}
```

Initial stable error codes:

- `INVALID_INPUT`
- `INVALID_DATE_OR_TIME`
- `INVALID_TIME_ZONE`
- `PLACE_RESOLUTION_REQUIRED`
- `UNSUPPORTED_CONVENTION`
- `CALCULATION_UNAVAILABLE`
- `RATE_LIMITED`
- `INTERNAL_ERROR`

Responses must not include stack traces, raw submitted values, provider secrets, or LLM prompts.

## 7. Data flow and retention rules

For a birth chart request:

1. Client obtains birth details and selected place/time zone.
2. Client posts only the values required for calculation over HTTPS.
3. API validates bounds, applies explicit conventions, calculates, and serializes the result.
4. API discards request-scoped personal data after response handling.
5. Client displays the result and optionally stores it locally only after user action.

Retention policy:

- **Database:** none for user inputs/results.
- **Application logs:** request ID, endpoint, status, duration, and coarse service version only. No request/response bodies, query strings with coordinates, names, or birth details.
- **Tracing/error reporting:** disable body capture and scrub query parameters that include location.
- **Caching:** only deterministic, non-user-keyed computation cache as described above; document TTL and cache key.
- **Backups:** no user-data backups because no user data is persisted.
- **Provider calls:** optional model/place provider retention must be reviewed separately and surfaced in the privacy notice.

## 8. Security and abuse controls

- HTTPS/TLS; strict CORS allowlist for production web origins.
- Request body size limits, schema validation, maximum date ranges, bounded place search results, and timeouts on all external providers.
- Rate limits on computation and search endpoints to protect service availability. Avoid account/device fingerprinting; use short-window network-level limits with documented retention.
- Secrets stored in deployment secret manager; never shipped in the mobile or web client.
- No authentication token needed for core anonymous calculations. If abuse requires a public API key, treat it as an application identifier, not a secret or user identity.
- Dependency and ephemeris license review before release.
- Privacy review for any SDK, analytics, crash reporting, geocoding, or LLM provider.

## 9. Performance and availability

Phase 1 targets (to validate in implementation):

- P95 birth-chart calculation under 2 seconds on normal service load, excluding place search and cold start.
- P95 Panchangam response under 1 second when warm.
- Graceful typed errors when optional providers are unavailable.
- Core calculations work without an LLM. Prefer local deterministic calculations in client or a first-party API; document the chosen offline behavior before implementation.
- Set service availability and hosting budgets before public release; “free to users” is not the same as zero operating cost.

## 10. Localization contract

The API returns canonical IDs such as `pushya`, `leo`, `rahu_kalam`, and numeric values. Client translation bundles map those IDs to reviewed English, Telugu, and Tamil labels. If the server returns prose, it must include its locale and content/template version. Never mix localized display strings into calculation identifiers.

Calendar and astrology terminology must be reviewed by fluent domain reviewers. Transliteration should be an additional aid, not the only label.

## 11. Versioning and compatibility

- Maintain `/api/v1` compatibility for additive fields; clients must ignore unknown fields.
- Breaking schema or semantic calculation changes require a new API version or an explicit convention/engine version migration.
- Return `engine_version` for every computed result.
- Maintain documented reference fixtures and compare outputs before changing engine versions or calculation conventions.
- If a convention changes, disclose it in release notes and result metadata; do not silently recalculate user-saved local charts.

## 12. Testing and release gates

Before public release:

- Schema tests for valid and invalid inputs, boundary coordinates, dates, time zones, and missing/ambiguous data.
- Reference chart fixtures approved for the chosen Lahiri settings and supported dates.
- Panchangam checks around sunrise boundaries, weekday changes, leap days, and time-zone boundaries.
- Privacy tests verify that DOB, local time, coordinates, names, and response bodies do not appear in application logs/traces.
- Verify no user data is written to a database and client persistence requires explicit save action.
- Verify API works with LLM feature flag off and optional provider unavailable.
- Load and abuse tests for anonymous endpoints and limits.
- License review of ephemeris and all data sources.

## 13. Implementation decisions still required

1. Whether deterministic chart/Panchangam calculations run on-device, behind FastAPI, or in both. Recommendation: one authoritative engine; client can cache only with versioned conventions.
2. Astrology engine and ephemeris library, including license compatibility with the distribution model.
3. House system, ayanamsa details, tithi/sunrise boundary rules, and definition of each timing window.
4. Whether place search is supplied by a provider or users pick/enter a place manually; provider terms and free limits must be reviewed.
5. Whether name lookup/numerology runs locally or uses the API, and its exact source/method per script.
6. Deployment platform, service budget, retention of minimal operational logs, and rate-limit implementation.
7. Whether an LLM is included in a later Phase 1.x release; default remains disabled.
