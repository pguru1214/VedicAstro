# Vedic Jyotish — Phase 1 foundation

Android-first Vedic astrology app for English, Telugu, and Tamil, with a responsive browser experience. The API has no accounts or user-history storage. Astrology calculations remain disabled until a calculation engine and its license/conventions are selected.

## Requirements

- Node.js LTS and npm
- Python 3.11 or newer
- Python virtual environment (created below)
- Expo Go on an Android phone, or Android Studio/emulator for a local native build

## Start the API

From the repository root:

```powershell
cd apps/api
python -m venv .venv
cd ../..
apps\api\.venv\Scripts\python.exe -m pip install -r apps\api\requirements.txt
apps\api\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --app-dir apps/api --port 8765
```

FastAPI docs are available at `http://localhost:8765/docs`; health is `http://localhost:8765/health`.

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

The default API URL is `http://localhost:8765` for web and `http://10.0.2.2:8765` for the standard Android emulator. For a physical phone, set `EXPO_PUBLIC_API_URL` to the computer's reachable LAN address before starting Expo, for example:

```powershell
$env:EXPO_PUBLIC_API_URL = "http://192.168.1.20:8000/api/v1"
npm run start
```

Use your computer's actual LAN IP and ensure the phone and computer can reach each other on the network. Do not expose the development API to the public internet.

## Current API behavior

- `GET /health` and `GET /api/v1/capabilities` are available.
- Birth chart, Panchangam, and name-reading request schemas/endpoints are wired and return a typed `503` until their reviewed calculation/data providers are added.
- No submitted birth details or names are persisted. Request bodies are not logged by the application.
- No LLM provider or paid API is configured.

See [the Phase 1 PRD](docs/phase-1-prd.md) and [API architecture](docs/phase-1-api-architecture.md).
