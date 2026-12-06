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
6. **Localization belongs to the product.** API responses use stable identifiers and numeric values; clients render reviewed English, Telugu, and Tamil labels. Interpretive text requires reviewed source content and is not generated from chart values alone.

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
  G --> P[Local place/time-zone lookup]
  A -->|local only| LA[Optional saved charts and preferences]
  W -->|local only| LW[Optional saved charts and preferences]
```

Phase 1 uses PyJHora for deterministic chart calculations. Place suggestions come from PyJHora's bundled geographic database and are converted to an IANA time zone on the API. Birth chart requests submit selected coordinates and time zone, so calculations do not require third-party geocoding.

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
- Calculation reproducibility: every calculation response includes engine name/version and `conventions` so results can be reproduced after engine upgrades.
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
  "engine_version": "PyJHora 5.0.6",
  "locales": ["en", "te", "ta"],
  "default_conventions": {
    "zodiac": "sidereal",
    "ayanamsa": "lahiri",
    "nodes": "mean",
    "chart_style": "south_indian"
  },
  "features": {
    "birth_chart": true,
    "panchangam": true,
    "matching": true,
    "name_reading": false,
    "llm_explanations": false
  }
}
```

### 5.2 Place resolution (optional adapter)

#### `POST /api/v1/places/search`

Returns a small list of matching places with display name, country/region, coordinates, and IANA time zone from the bundled place database. Do not retain the query. Apply rate limits and a maximum result count.

```json
{
  "query": "Chennai"
}
```

Response:

```json
{
  "results": [{
    "display_name": "Chennai, Tamil Nadu, India",
    "latitude": 13.0827,
    "longitude": 80.2707,
    "time_zone": "Asia/Kolkata"
  }]
}
```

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
    "place_query": "Chennai, Tamil Nadu, India"
  },
  "conventions": {
    "zodiac": "sidereal",
    "ayanamsa": "lahiri",
    "nodes": "mean",
    "chart_style": "south_indian"
  },
  "locale": "en"
}
```

`place_query` is the selected place label for display. The calculation uses the supplied coordinates and IANA zone, not a geocoding lookup. Do not include a person's name in this request. Mean lunar nodes are disclosed because the app uses Swiss Ephemeris' file-free Moshier mode. Additional conventions such as house system must be explicitly chosen and documented before exposing them to clients.

Example response (illustrative structure):

```json
{
  "engine": {"name": "PyJHora", "version": "5.0.6", "ephemeris": "Swiss Ephemeris Moshier"},
  "conventions": {
    "zodiac": "sidereal",
    "ayanamsa": "lahiri",
    "nodes": "mean",
    "chart_style": "south_indian"
  },
  "birth": {"local_date": "1995-08-15", "local_time": "07:35", "place": "Chennai, Tamil Nadu, India", "latitude": 13.08784, "longitude": 80.27847, "time_zone": "Asia/Kolkata", "utc_offset_hours": 5.5},
  "summary": {
    "ascendant_sign": 4,
    "ascendant_longitude": 22.0803,
    "moon_sign": 11,
    "moon_longitude": 24.5048,
    "nakshatra_index": 27,
    "nakshatra_pada": 3
  },
  "charts": {
    "rasi": [{"planet": "ascendant", "sign": 4, "longitude": 22.0803, "house": 1}],
    "navamsa": [{"planet": "ascendant", "sign": 6, "longitude": 18.7224, "house": 1}]
  },
  "analysis": {
    "planet_strength": [{"planet": "sun", "ratio": 1.25, "meets_traditional_minimum": true}],
    "doshas": [],
    "yogas": [],
    "strength_method": "shadbala_ratio",
    "strength_note": "A ratio of 1.0 is the traditional minimum used by this method; it does not mean a planet is good or bad.",
    "dosha_scope": "Eight named combinations checked by PyJHora; traditions and exceptions vary.",
    "yoga_scope": "A limited set of four named combinations checked; this is not a complete yoga scan."
  }
}
```

The example shortens each chart array; actual responses contain the ascendant and nine grahas. Sign indices are zero-based, nakshatra indices are one-based, longitudes are degrees within a sign, and houses use whole-sign counting from the chart's ascendant. The request ID is returned in the `X-Request-ID` response header. Illustrative values are not a reference calculation.

`analysis.planet_strength` currently includes Sun through Saturn only; this Shadbala implementation does not score Rahu/Ketu. The app localizes calculation labels and displays detected dosha/yoga names without presenting PyJHora's raw dosha prose. The yoga scan is deliberately limited to Gaja Kesari, Chandra Mangala, Adhi, and Amala Yoga. Remedies are not returned by the API until a regional content review approves optional, low-cost guidance.

The API supplies a limited set of English, house-based paraphrases from *Bṛhat Jātaka*, chapter XX, with source citations. Its overall section only groups the cited planet notes; it does not infer an overall good/bad prediction. Sign-specific readings, Rahu/Ketu, localized Telugu/Tamil interpretation prose, and the Sarvārtha Cintāmaṇi fallback are not yet implemented. Unsupported placements must return/display an explicit no-sourced-result message. See [Astrology interpretation sources](astrology-sources.md).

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

Implemented additions: `timings` (Rahu Kalam, Yamaganda, Gulika, Abhijit Muhurta, Durmuhurtam, Brahma Muhurta as local clock times), `choghadiya` (8 day + 8 night Gauri Choghadiya periods with their traditional class), and `planet_positions` (sidereal and tropical positions with retrograde flags, calculated now when the date is today, otherwise at local noon).

### 5.4a Kundli matching

#### `POST /api/v1/matching/ashtakoota`

Request: `{ "groom": BirthDetails, "bride": BirthDetails, "locale": "en" }`. The traditional tables assign distinct roles, so the fields are named for those roles. Both people's details are handled in memory only and are never echoed in errors.

Response: each person's Moon sign, nakshatra/pada and Mangal Dosha flag; `ashtakoota.kootas` (Varna, Vashya, Gana, Tara, Yoni, Graha Maitri, Bhakoot, Nadi with score and maximum, total out of 36); `poruthams.results` (ten South Indian poruthams as match/no-match, plus PyJHora's minimum-porutham flag); method notes. No prose verdict is returned.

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
