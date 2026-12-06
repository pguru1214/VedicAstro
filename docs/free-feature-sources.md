# Free feature sources and implementation map

## Approach

Prokerala's transit page is a useful reference for the feature menu and user flow. Its menus cover: Birth Chart / Kundli, Navamsa, Nakshatra, Mangal Dosha, Transit, Raja Yoga, Vimshottari Dasha, Varga, Planet Relationship, Kaal Sarp Dosha, Sade Sati, Ashtakavarga, Sudarshana Chakra, Shadbala, Kundli Matching / Porutham, Panchang, Tithi, Rahu Kalam, Choghadiya, Muhurat, Planet Positions (sidereal and tropical), KP chart, Numerology, Birth Stones, Daily/Monthly Horoscope and Rashifal, Marriage Prediction, Zodiac Compatibility, and Love Calculator.

The app uses its own local PyJHora calculations and does not copy Prokerala reports, predictions, or database output. Prokerala's site/API terms restrict systematic extraction and reuse of its API data/functionality to reproduce a similar service. A free-to-use calculator page is not a free data or text license.

## Feature/source matrix

| Feature | Free calculation source | Current app status |
|---|---|---|
| Birth chart / Rāśi | PyJHora `charts.divisional_chart`, sidereal Lahiri settings | Existing |
| Navāṃśa | PyJHora divisional chart factor 9 | Existing |
| Nakshatra and pāda | PyJHora natal Moon longitude calculation | Existing |
| Panchangam | PyJHora `drik` sunrise, tithi, nakshatra, yoga, karana, weekday | Existing |
| Rahu Kalam, Yamaganda, Gulika | PyJHora `drik.trikalam` (weekday-indexed eighths of local daytime) | Added to Panchangam |
| Abhijit, Durmuhurtam, Brahma Muhurta | PyJHora `drik.abhijit_muhurta`, `drik.durmuhurtam`, `drik.brahma_muhurtha` | Added to Panchangam |
| Choghadiya | PyJHora `drik.gauri_choghadiya` (8 day + 8 night parts) | Added to Panchangam |
| Planet positions (sidereal and tropical) | PyJHora D1 positions, `drik.get_ayanamsa_value`, `drik.planets_in_retrograde` | Added to Panchangam |
| Kundli matching (Ashtakoota, 36 gunas) | PyJHora `match.compatibility.Ashtakoota` (North Indian method) | New `POST /api/v1/matching/ashtakoota` and Matching tab |
| Ten poruthams (South Indian) | PyJHora `Ashtakoota.compatibility_score` (South Indian method) | Same endpoint |
| Mangal Dosha and Kaal Sarpa | PyJHora chart `dosha` calculations | Existing in chart; Mangal Dosha also shown per person in matching |
| Transit / Sade Sati | PyJHora current sidereal positions; Saturn sign relative to natal Moon sign | Current phase existing; dated Sade Sati periods (100 years from birth, retrograde re-entries included) added |
| Raja Yoga | PyJHora chart `raja_yoga` checks | Existing (names only, no prose predictions) |
| Vimshottari Dasha | PyJHora `horoscope.dhasa.graha.vimsottari` | Existing |
| Varga charts | PyJHora `charts.divisional_chart` D2–D60 | Existing |
| Planet relationship | PyJHora natural planet-friendship table | Existing (natural only) |
| Ashtakavarga | PyJHora chart `ashtakavarga` | Existing |
| Sudarshana Chakra | Houses counted from Lagna, Moon and Sun using the D1 positions | Added to birth chart (three house counts; Sudarshana dasha not included) |
| Shadbala | PyJHora `strength.shad_bala` | Existing |
| Gochara with Vedha | House of each transiting planet from the natal Moon; favourable-house and Vedha table in `GOCHARA_VEDHA` (Phaladīpikā ch. 26) | Added to birth chart (classification only, no prose) |
| KP chart | Krishnamurti ayanamsa (constant −0.0968525° from Lahiri in Swiss Ephemeris), Placidus cusps via `swe.houses_ex`, Vimshottari-proportion sub lords (cross-checked against PyJHora's KP lord function) | Added to birth chart (planets and cusps with sign/star/sub lords; significators not included) |
| Birth stones | Navaratna planet–gem correspondence (S. M. Tagore, *Mani-Mālā*, 1879–81) | Added to birth chart as traditional associations for the Ascendant and Moon-sign lords, not recommendations |
| Planet-by-house explanation | Dignity (exaltation, moolatrikona, own, natural friendship), house type, rulership, graha drishti, combustion orbs, vargottama, Shadbala, PyJHora Vimshopaka (16 vargas); standard planet and house significations | Added to birth chart (`explanations`); the UI writes sentences in en/te/ta and keeps the cited Bṛhat Jātaka note per planet |
| Divisional chart overview (D1–D60) | Traditional use of each varga (BPHS sodasavarga chapter), varga Lagna and lord, dignities, kendra planets, key houses | Added under each chart (`overview`, `rasi_overview`) |
| Monthly / yearly horoscope | Personal: running Vimshottari periods, transit sign changes with dates, Gochara/Vedha, transiting planet's Ashtakavarga bindus, retrograde stations, Sade Sati, Chandrashtama (month), Tajaka annual chart and Muntha (year, PyJHora `tajaka.annual_chart`) | New `POST /api/v1/horoscope/period` and Horoscope tab |
| Numerology | Chaldean letter values (Cheiro, *Book of Numbers*, 1926) | Added on-device in the Name tab: name, birth and full-date numbers only, no meanings; the name is never sent to the API |

## Not added, and why

| Prokerala category | Reason |
|---|---|
| Generic sign-based Rashifal text, Marriage Prediction | These are prose predictions. The monthly/yearly horoscope is built from the person's own chart instead. They need a passage-level traditional source and a reviewed rule, as described below. Prokerala's text must not be reused. |
| Muhurat finder | Muhurta selection combines many rules (tithi, nakshatra, lagna, tara bala, chandra bala, event type). PyJHora has building blocks, but the rule set must be chosen and reviewed per event type first. |
| Numerology meanings | The numbers are calculated, but meanings need a reviewed text. Cheiro (1926) is a candidate; confirm its public-domain status first. |
| Gem recommendations | Only traditional associations are shown. Advising someone to wear a gem is remedial advice and stays out. |
| Love calculator, Zodiac compatibility (Western) | Entertainment or tropical-zodiac features, outside the app's sidereal Vedic scope. |

## Citations still to verify

The house significations, planet kārakas and varga uses are summarised from Bṛhat Parāśara Horā Śāstra at chapter level. Confirm the chapters in a chosen edition, the same way as the items below. PyJHora's Tajaka year-lord routine raised an error in testing (KeyError on Ketu), so the yearly view shows the annual chart and Muntha, but not the year lord.

The Gochara/Vedha table (Phaladīpikā ch. 26) and the Navaratna list (*Mani-Mālā*) are cited at chapter or book level. Before public release, confirm the exact passage in a specific public-domain edition. Then record the edition and stanza in the API `source` strings, the same way the Bṛhat Jātaka notes are cited. The Venus Vedha points vary between editions.

## Calculation convention fix

`configure_engine` previously set only `const._DEFAULT_AYANAMSA_MODE = "LAHIRI"`. Swiss Ephemeris kept the TRUE_PUSHYA sidereal mode that PyJHora applies at import, so positions were about 1.1° off Lahiri. The engine now calls `drik.set_ayanamsa_mode("LAHIRI")`. The check: Saturn's sidereal ingresses now fall on 26 Jan 2017, 26 Oct 2017 and 24 Jan 2020, and the ayanamsa for Dec 2026 is about 24.23°.

## Interpretation sources

Calculators can return positions, periods, scores, and detected combinations without making life claims. Personalized prose requires a passage-level source and documented rule. The current limited house-note set uses *Bṛhat Jātaka* (1905 translation) with citations. *Sarvārtha Cintāmaṇi* (Row, 1899) remains a candidate fallback only where its surviving English chapters contain a directly applicable, reviewed passage. No predictions should be sourced from Prokerala's report text. Matching returns scores and match/no-match flags only, with no verdict text.

## Software license note

The PyJHora upstream repository is AGPL-3.0. For a network service using this engine, review the corresponding-source and notice obligations before deploying publicly. The app's privacy promise remains: the API calculates a request in memory and does not persist birth details or user history.
