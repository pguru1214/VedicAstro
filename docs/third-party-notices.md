# Licence and third-party notices

## This project

Vedic Jyotish is licensed under the **GNU Affero General Public License, version 3 or later** (see [LICENSE](../LICENSE)).
It must be: the API builds on PyJHora and Swiss Ephemeris, which are AGPL-3.0. Because people use the app over the
network, AGPL section 13 requires offering every user the complete source code. The app does this with the
"Source code" link in the footer of every page and on the sign-in page, pointing to
https://github.com/pguru1214/VedicAstro. Keep that repository public and up to date with what runs in production.

Note for later: AGPL allows charging for the service (AI readings, premium features), but the code stays open.
A closed-source version would need PyJHora replaced (it has no commercial licence) and either a Swiss Ephemeris
Professional licence from Astrodienst or a permissively licensed ephemeris.

## Copyleft components (the reason for AGPL)

| Component | Licence | Use |
|---|---|---|
| [PyJHora](https://github.com/naturalstupid/PyJHora) 5.0.6 | AGPL-3.0-or-later | Chart, dasha, matching and panchangam calculations |
| [pyswisseph](https://github.com/astrorigin/pyswisseph) / Swiss Ephemeris © Astrodienst AG | AGPL-3.0 (or Swiss Ephemeris Professional licence) | Planet positions. Ephemeris data files are not bundled; the built-in Moshier method is used. |
| psycopg 3 | LGPL-3.0 | Postgres driver, used unmodified |
| PyQt6 | GPL-3.0 | Installed as a PyJHora dependency only; never used or shipped to users |

## Data that needs attribution (shown in the app footer)

| Data | Licence | Credit shown |
|---|---|---|
| GeoNames places (bundled in PyJHora; birth place search) | CC BY 4.0 | "Place data © GeoNames (CC BY 4.0)" |
| Time-zone boundaries (via `timezonefinder`, built from OpenStreetMap) | ODbL | "Time zone data © OpenStreetMap contributors" |

## Permissive components (no obligations beyond keeping their notices)

- API: FastAPI, Starlette, Uvicorn, Pydantic, anthropic, google-auth, pytz, numpy, scipy, requests, timezonefinder
  (MIT / BSD / Apache-2.0).
- Web app: Expo, React, React DOM, React Native, React Native Web (MIT).
- [GSAP](https://gsap.com/standard-license) 3.x: Standard "no charge" licence; commercial use allowed. Not allowed:
  using it in a tool that competes with Webflow's visual animation builder.
- Fonts: Cinzel and Cormorant Garamond via Google Fonts (SIL Open Font License). They load from Google's servers.

## Texts and services

- *Bṛhat Jātaka* (Varāhamihira; 1905 English translation by N. Chidambaram Aiyar): the app shows short
  paraphrases with chapter and stanza citations, never copied passages. See [astrology-sources.md](astrology-sources.md).
- Nothing is copied from Prokerala or other astrology sites (see [free-feature-sources.md](free-feature-sources.md)).
- Claude API (Anthropic) and Gemini API (Google) are used under their own terms. On Gemini's free tier, Google may
  use requests to improve its products; the in-app consent text says so.
