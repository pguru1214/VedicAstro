// The small "Source code" link (required by the AGPL-3.0 licence) and the policy links.
// The full data credits (GeoNames, OpenStreetMap, Swiss Ephemeris, PyJHora) are on the Terms page, section 9.
// The app is AGPL-3.0 (it builds on PyJHora and Swiss Ephemeris), so every user is offered the source code.
import type { Locale } from "./api";

export const SOURCE_URL = "https://github.com/pguru1214/VedicAstro";
/** Policy pages: plain pages in public/ (privacy, terms, refunds, contact), readable without the app. */
const LEGAL: Record<Locale, [string, string][]> = {
  en: [["/privacy.html", "Privacy"], ["/terms.html", "Terms"], ["/refunds.html", "Refunds"], ["/contact.html", "Contact"]],
  te: [["/privacy.html", "గోప్యత"], ["/terms.html", "నిబంధనలు"], ["/refunds.html", "రీఫండ్"], ["/contact.html", "సంప్రదించండి"]],
  ta: [["/privacy.html", "தனியுரிமை"], ["/terms.html", "விதிமுறைகள்"], ["/refunds.html", "பணத்திரும்பல்"], ["/contact.html", "தொடர்பு"]],
};
export const legalLinks = (locale: Locale) => LEGAL[locale].map(([url, label]) => ({ url, label }));

const LABELS: Record<Locale, { source: string; credits: string }> = {
  en: { source: "Source code", credits: "Built with" },
  te: { source: "సోర్స్ కోడ్", credits: "ఉపయోగించినవి" },
  ta: { source: "மூலக் குறியீடு", credits: "பயன்படுத்தியவை" },
};

// Names stay in English: they are product and licence names.
const CREDITS = "PyJHora (AGPL-3.0) · Swiss Ephemeris © Astrodienst AG (AGPL-3.0) · "
  + "Place data © GeoNames (CC BY 4.0) · Time zone data © OpenStreetMap contributors";

export function creditsCopy(locale: Locale) {
  const l = LABELS[locale];
  return { source: l.source, credits: `${l.credits}: ${CREDITS}` };
}
