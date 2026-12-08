// The app's name and what it means: Grahavani (గ్రహవాణి · கிரகவாணி), "the voice of the planets":
// the planets speak to you through your chart, the readings and the chat.
import type { Locale } from "./api";

export const BRAND = "Grahavani";

const NATIVE: Record<Locale, string> = { en: "Grahavani", te: "గ్రహవాణి", ta: "கிரகவாணி" };
const MEANING: Record<Locale, string> = { en: "Voice of the planets", te: "గ్రహాల వాణి", ta: "கிரகங்களின் குரல்" };

/** The name in the reader's script ("గ్రహవాణి"). */
export const brandNative = (locale: Locale) => NATIVE[locale];
/** What the name means ("Voice of the planets"). */
export const brandMeaning = (locale: Locale) => MEANING[locale];
