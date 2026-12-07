// Licence notice and data credits shown in the app footer and on the sign-in page.
// The app is AGPL-3.0 (it builds on PyJHora and Swiss Ephemeris), so every user is offered the source code.
import type { Locale } from "./api";

export const SOURCE_URL = "https://github.com/pguru1214/VedicAstro";

const LABELS: Record<Locale, { source: string; credits: string }> = {
  en: { source: "Open source (AGPL-3.0) · Source code", credits: "Built with" },
  te: { source: "ఓపెన్ సోర్స్ (AGPL-3.0) · సోర్స్ కోడ్", credits: "ఉపయోగించినవి" },
  ta: { source: "திறந்த மூலம் (AGPL-3.0) · மூலக் குறியீடு", credits: "பயன்படுத்தியவை" },
};

// Names stay in English: they are product and licence names.
const CREDITS = "PyJHora (AGPL-3.0) · Swiss Ephemeris © Astrodienst AG (AGPL-3.0) · "
  + "Place data © GeoNames (CC BY 4.0) · Time zone data © OpenStreetMap contributors";

export function creditsCopy(locale: Locale) {
  const l = LABELS[locale];
  return { source: l.source, credits: `${l.credits}: ${CREDITS}` };
}
