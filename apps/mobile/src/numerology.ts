// Chaldean numerology, calculated on the device so the name is never sent to the API.
// Letter values follow Cheiro, "Cheiro's Book of Numbers" (1926). Only numbers are produced;
// meanings are not shown until a reviewed, cited text is chosen.

const CHALDEAN: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

export type NumerologyResult = {
  nameCompound: number | null;
  nameSingle: number | null;
  lettersCounted: number;
  unsupportedLetters: number;
  birthNumber: number | null;
  dateTotal: number | null;
};

export function reduceToDigit(value: number): number {
  let current = value;
  while (current > 9) {
    current = String(current).split("").reduce((sum, digit) => sum + Number(digit), 0);
  }
  return current;
}

function parseIsoDate(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  return { year, month, day };
}

export function calculateNumerology(name: string, birthDate: string): NumerologyResult {
  let total = 0;
  let counted = 0;
  let unsupported = 0;
  // Strip accents so "José" counts as JOSE; spaces, digits and punctuation are ignored.
  for (const char of name.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase()) {
    if (CHALDEAN[char] !== undefined) {
      total += CHALDEAN[char];
      counted += 1;
    } else if (/\p{L}/u.test(char)) {
      unsupported += 1;
    }
  }
  const date = parseIsoDate(birthDate);
  const digitSum = date ? `${date.year}${date.month}${date.day}`.split("").reduce((sum, digit) => sum + Number(digit), 0) : null;
  return {
    nameCompound: counted ? total : null,
    nameSingle: counted ? reduceToDigit(total) : null,
    lettersCounted: counted,
    unsupportedLetters: unsupported,
    birthNumber: date ? reduceToDigit(date.day) : null,
    dateTotal: digitSum === null ? null : reduceToDigit(digitSum),
  };
}
