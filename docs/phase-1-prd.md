# Vedic Astrology App — Phase 1 PRD

**Status:** Draft for product review  
**Product:** Android-first Vedic astrology application with a desktop web companion  
**Initial languages:** English, Telugu, Tamil  
**Default astrology settings:** Sidereal zodiac, Lahiri ayanamsa, South Indian chart presentation

## 1. Product summary

Build a free-to-use Vedic astrology app for people in South India. Users can enter birth date, time, and place to receive a calculated birth chart. Any interpretation must be tied to a reviewed source; until then, show only available chart calculations. Users without birth details can access a clearly limited name-based experience. Daily Panchangam provides useful local timing information without requiring a birth chart.

The app will not require an account and will not retain user history on a server. Calculations must be deterministic and auditable; an LLM may explain calculated results but must never calculate or invent planetary positions, chart placements, or auspicious times.

## 2. Problem and opportunity

Many astrology apps assume one language, hide calculation assumptions, require account creation, or present name-only readings as if they were full charts. This product should make South Indian astrology easier to understand in English, Telugu, and Tamil, show what inputs and rules produced a result, and let users use core features without creating an account.

## 3. Goals

- Deliver a useful Android experience first, with a responsive desktop web experience in the Phase 1 product scope.
- Support English, Telugu, and Tamil throughout the primary user journeys.
- Calculate a birth chart from date, time, and place using documented sidereal/Lahiri defaults.
- Provide a useful path for users who do not know their birth details, without implying that a name can generate a birth chart.
- Provide daily Panchangam for a selected location and date.
- Keep core product functionality free to users and avoid a required paid API or LLM.
- Avoid accounts and server-side user history; keep optional saved information on the user's device.

## 4. Non-goals for Phase 1

- Paid plans, subscriptions, advertising, social feeds, astrologer marketplace, or user accounts.
- A claim that astrology is scientifically established or that readings guarantee outcomes.
- Treating LLM output as authoritative astrological calculation.
- Full compatibility matching, wedding/ceremony muhurtham search, exhaustive festival coverage, or advanced remedial recommendations. These may be evaluated for a later phase after rules and regional expectations are validated.
- Native iOS launch. The codebase should not prevent it, but Android is the first platform to optimize.

## 5. Target users and primary needs

1. **South Indian astrology learner:** Wants a chart and explanations in a familiar language and chart style.
2. **Daily Panchangam user:** Wants local day information and timings for a chosen place.
3. **User without exact birth details:** Wants an accessible name-based experience and clear guidance about its limits.
4. **Privacy-conscious user:** Wants to use the app without an account or server history.

## 6. Phase 1 features and requirements

### 6.1 Language and first launch

- Offer English, Telugu, and Tamil at first launch and in Settings.
- Localize navigation, forms, errors, calculation labels, and reviewed explanatory content; do not translate core UI at runtime with an LLM.
- Render Telugu and Tamil scripts correctly, support system text scaling, and provide accessible labels for chart elements.
- Remember language selection on-device. Do not require a profile.

### 6.2 Birth chart

**Inputs:** birth date, birth time, and birth place. Place search must resolve to coordinates and a time zone; allow manual correction or selection when a place is ambiguous. Explain that an unknown or approximate birth time can change time-sensitive chart elements.

**Results:**

- South Indian style Rasi chart and Navamsa chart.
- Ascendant (Lagna), Rasi, nakshatra and pada, planetary positions, and house placements.
- Chart-derived values such as positions, Shadbala ratios, and supported yoga/dosha checks. Do not show planet-in-house life effects, overall predictions, or remedies until each statement has an identified, reviewed source and documented interpretation rules. Do not invent prose from generic planet/house keywords.
- A readable summary and glossary links for technical terms.
- Visible calculation settings: sidereal zodiac and Lahiri ayanamsa by default; show the resolved place, local time/time zone, and any assumptions used.
- Share/export a chart image or report through Android's share sheet, only when the user initiates it.

Calculation outputs must come from the deterministic astrology engine. Explanatory text must come from an approved, cited source with the applicable chart rules documented. An LLM must not create or extend astrology claims from positions alone. The source order and implementation limits are recorded in [Astrology interpretation sources](astrology-sources.md). If no indexed passage directly applies, show an explicit no-sourced-result message.

### 6.3 Daily Panchangam

- Select a location and date; default location may be entered by the user or selected from device location only after an explicit OS permission prompt.
- Show tithi, nakshatra, yoga, karana, sunrise/sunset, and Rahu Kalam with local date/time labels.
- Explain that values depend on location, time zone, and the chosen calculation convention.
- Include a date navigation experience. Do not imply all regional festival dates are covered in Phase 1.

### 6.4 Name-only experience

- Clearly separate this experience from birth chart creation.
- Accept a name and language/script; provide name meaning where curated data exists and an optional numerology result with the method disclosed.
- Optionally show a traditional starting-syllable/nakshatra association as a cultural lookup, with a clear statement that a name alone cannot determine a person's birth chart or reliably establish their nakshatra.
- Do not infer or display planetary placements, dasha, dosha, or birth-chart predictions from a name alone.

### 6.5 Local privacy controls

- No registration, login, or cloud synchronization.
- Do not store user birth details or readings on the product backend.
- User may choose to save a chart locally; saving is off until requested, and charts can be deleted in-app. If not saved, inputs/results are session-only and are cleared when the user exits or resets the flow.
- Store only necessary preferences locally (for example language and selected display settings).
- Do not log request bodies, birth details, names, or generated readings. Crash reports/analytics must be privacy-reviewed and must not include these fields; default to no behavioral analytics in Phase 1.
- If an optional online LLM is introduced, disclose the fields sent before first use, send only the minimum derived chart facts needed, and provide a non-LLM path. Provider processing/retention must be reviewed and documented before enabling it.

## 7. User journeys

### Journey A: Create a birth chart

1. Choose English, Telugu, or Tamil.
2. Choose “Birth chart.”
3. Enter birth date and time; search/select the place and confirm its local time zone.
4. Review the calculation assumptions and submit.
5. View the chart and explanation; optionally save on-device or share.
6. Delete a saved chart from the device when desired.

### Journey B: Use Panchangam

1. Choose “Panchangam.”
2. Select a location and date (or grant location permission if choosing current location).
3. View day elements and local timings, with convention and location shown.

### Journey C: Continue without birth details

1. Choose “Name-based reading.”
2. Enter a name and choose its script/language.
3. View available name meaning, disclosed numerology method, and/or limited traditional syllable lookup.
4. See a clear explanation of what this result can and cannot establish.

## 8. Platforms and proposed architecture

- **Android client:** Expo + React Native + TypeScript. Prefer Expo managed workflows initially; use a development build/native module only when a concrete platform requirement needs it.
- **Desktop web:** React + TypeScript responsive web client. Share domain logic, validation, translations, and API types where practical; design desktop layouts intentionally rather than assuming mobile screens will scale unchanged.
- **API (only where needed):** Python + FastAPI for optional online explanations or shared non-sensitive content. Core chart and Panchangam journeys must not require an LLM or paid API.
- **Astrology engine:** Deterministic module/service with explicit settings and testable outputs. Keep calculation logic separate from UI and LLM prompt logic. Select ephemeris implementation only after confirming distribution and commercial licensing implications.
- **Storage:** Device-local storage for opt-in saved charts/preferences. No user-history database or account system.
- **Location/time:** Resolve place coordinates and IANA time zone; preserve the entered local birth time and display the resolved zone. Avoid a required paid geocoding dependency; define offline/manual fallback behavior.

The user-facing product should cost nothing to use. Operating infrastructure and any optional hosted model may still incur costs; maintain a no-cost core path and set a spending limit before enabling paid services.

## 9. Quality, privacy, and reliability requirements

- Birth chart calculations must be reproducible for the same inputs, engine version, and settings.
- Use verified reference cases for chart calculations, time-zone boundaries, leap days, and locations near time-zone borders.
- Show errors for invalid/incomplete inputs and ambiguous place/time-zone resolution; do not silently guess.
- Core saved content and preferences remain on-device and are deleted when the user clears them or app data.
- Core screens should remain usable when the network is unavailable, except place search or optional online explanation where an offline fallback is provided.
- Respect Android accessibility settings, including text scaling and screen readers.
- Support Telugu and Tamil text shaping on supported Android versions; verify chart labels do not clip at larger text sizes.
- Present interpretations as cultural/spiritual guidance, not medical, legal, financial, or guaranteed advice.

## 10. Success measures

Track through privacy-preserving, aggregate methods only if adopted after review; do not collect birth details or reading content for measurement.

- Users can complete a birth-chart flow without assistance and understand the selected location/time zone.
- Users can complete Panchangam and name-only journeys in all three languages.
- No server-side birth data, names, charts, or history are retained.
- Calculation reference cases match the approved engine/settings within defined tolerances.
- Usability review finds no major localization, accessibility, or privacy comprehension blockers.

## 11. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Regional traditions vary in rules and interpretation | Document the Phase 1 conventions, show settings, and review terminology/content with Telugu- and Tamil-speaking domain reviewers. |
| Time or location errors produce misleading charts | Resolve and display local time zone, coordinates/place, and assumptions; require confirmation for ambiguous place matches. |
| Ephemeris licensing conflicts with distribution plans | Complete license review before selecting and shipping the calculation library. |
| LLM invents calculations or gives overconfident advice | Keep calculations outside the LLM; ground explanations in structured results, label interpretations, and retain a template-based fallback. |
| “Free” APIs change limits or become paid | Do not make cloud AI/geocoding a core dependency; budget and review any hosted service. |
| Name-only output is mistaken for a chart | Give it a separate journey and explicit limitations on every result view. |
| Personal birth details leak through logs or diagnostics | Do not send them to backend by default; redact telemetry and review third-party SDK behavior. |

## 12. Open decisions before implementation

1. Confirm the exact calculation conventions beyond Lahiri sidereal defaults (for example house system and sunrise/tithi boundary conventions).
2. Confirm whether Phase 1 includes a hosted LLM at all; recommended default is no, with localized templates first.
3. Decide whether device location permission is included or whether users choose a place manually in the first release.
4. Confirm whether saved charts are in scope at launch or whether all birth inputs/results remain session-only initially.
5. Validate exact name meaning/numerology scope and data sources for English, Telugu, and Tamil names.
6. Validate Panchangam presentation and terminology with South Indian users and astrology reviewers.

## 13. Release acceptance checklist

- Android build supports English, Telugu, and Tamil selection and correct rendering.
- Birth chart accepts date, time, and resolved place; displays calculation settings and results from the deterministic engine.
- Panchangam displays the required elements for the selected local date and place.
- Name-only mode never claims to generate a birth chart and explains its method/limits.
- No account is required; no birth details or readings are stored on the server or written to logs.
- Local save/delete behavior is clear and verified if chart saving is enabled.
- Core journeys function without a required paid service or LLM.
- Privacy notice, astrology convention notes, and limitations are available in all launch languages.
