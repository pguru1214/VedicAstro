# Vedic Jyotish — Phase 1 foundation

Android-first Vedic astrology app for English, Telugu, and Tamil, with a responsive browser experience. The API has no accounts or user-history storage. The birth-chart feature uses PyJHora with sidereal Lahiri conventions; other Phase 1 features are still pending.

## Requirements

- Node.js LTS and npm
- Python 3.11 (PyJHora 5.0.6 pins `pyswisseph` 2.10.3.2, whose prebuilt Windows wheel targets CPython 3.11)
- Python virtual environment (created below)
- Expo Go on an Android phone, or Android Studio/emulator for a local native build

## Start the API

The project API environment for this Windows workspace is kept on E: to avoid filling C:. From the repository root:

```powershell
E:\Vedic-Astrologer-cache\api-env311\Scripts\python.exe -m uvicorn app.main:app --reload --app-dir apps/api --host 0.0.0.0 --port 8767
```

FastAPI docs are available at `http://localhost:8767/docs`; health is `http://localhost:8767/health`.

## Start the Android app

```powershell
npm install
npm run dev
```

Scan the Expo QR code with Expo Go. For an emulator, run `npm run android` after installing/configuring Android Studio.
Expo's DotSlash, temporary, and Metro caches are placed in `E:\Vedic-Astrologer-cache`; set `VEDIC_CACHE_DIR` before `npm run dev` to use a different cache root.

## Start the browser app

```powershell
npm run web
```

The same Expo React Native client is configured for Android and web to keep the initial UI and localization in one codebase. The responsive layout adapts for desktop widths.

## Connect a physical Android phone to the API

The default API URL is `http://localhost:8767` for web and `http://10.0.2.2:8767` for the standard Android emulator. For a physical phone, set `EXPO_PUBLIC_API_URL` to the computer's reachable LAN address before starting Expo, for example:

```powershell
$env:EXPO_PUBLIC_API_URL = "http://192.168.1.20:8000/api/v1"
npm run start
```

Use your computer's actual LAN IP and ensure the phone and computer can reach each other on the network. Do not expose the development API to the public internet.

## Current API behavior

- `GET /health` and `GET /api/v1/capabilities` are available.
- Birth chart accepts a resolved place, date, and local time; it returns Rasi and Navamsa charts, Lagna, Moon rasi, nakshatra/pada, and planetary positions.
- Place suggestions use PyJHora's bundled local city database. User-entered birth details are handled for the request only.
- Birth chart also returns divisional charts, Vimshottari dasha, Ashtakavarga, Raja Yoga names, current transits, Sade Sati phase plus dated Sade Sati periods, and the Sudarshana Chakra (houses from Lagna, Moon and Sun).
- `POST /api/v1/panchangam` returns the five limbs at local sunrise, Rahu Kalam, Yamaganda, Gulika, Abhijit, Durmuhurtam, Brahma Muhurta, Gauri Choghadiya, and sidereal/tropical planet positions.
- `POST /api/v1/matching/ashtakoota` takes groom and bride birth details and returns the 36-point Ashtakoota, the ten South Indian poruthams, and a Mangal Dosha check for each person.
- Birth chart also returns Gochara transit classification with Vedha, a KP chart (Krishnamurti ayanamsa, Placidus cusps, sign/star/sub lords), and traditional Navaratna gem associations.
- Birth chart also returns `explanations` (per-planet dignity, house type, rulership, aspects, combustion, vargottama, strength) and an overview for every divisional chart from D1 to D60.
- `POST /api/v1/horoscope/period` returns a personal monthly or yearly horoscope: dasha periods, dated transits with Gochara/Vedha and Ashtakavarga, retrograde stations, Sade Sati, Chandrashtama days, and the yearly Varshaphala chart with Muntha.
- On this machine, `uvicorn --reload` can hang after detecting a change (the old worker never exits). If the API still shows old behaviour, stop it and start it again without `--reload`.
- AI readings and chat (`/api/v1/ai/reading`, `/ai/match`, `/ai/chat`; opt-in with `consent: true`) use Claude (`ANTHROPIC_API_KEY`) with Gemini as fallback. They need Google sign-in and allow 3 readings and 3 chat questions per user per day (India time); accounts in `AI_UNLIMITED_EMAILS` are exempt. Only computed positions are sent (no name, birth place or birth time); nothing is logged.
- The Name tab calculates Chaldean numerology on the device (no API call). The server name-reading endpoint is still disabled.
- No submitted birth details or names are persisted. Request bodies are not logged by the application.
- Production runs on Render (free web service + static site) with accounts in Neon Postgres (`DATABASE_URL`); see `render.yaml`.

See [the Phase 1 PRD](docs/phase-1-prd.md) and [API architecture](docs/phase-1-api-architecture.md).
## Licence

This project is licensed under the **GNU AGPL-3.0-or-later** ([LICENSE](LICENSE)), because it builds on PyJHora and
Swiss Ephemeris (both AGPL-3.0). The running app links every user to this source code. Data credits and all
third-party licences are listed in [third-party notices](docs/third-party-notices.md).
