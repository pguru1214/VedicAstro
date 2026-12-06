// Full Kundli matching report for a groom and a bride, built on device from:
// the Ashtakoota (36 points) and 10-porutham tables computed by the API, traditional dosha
// cancellation rules, and both people's own charts (life-area verdicts and dasha periods).
// The verdict is traditional guidance, not a decision: the family decides.
import type { Locale } from "./api";
import type { HouseFact, Names, PlanetFact } from "./explanation-copy";
import type { AreaVerdict, DashaRow } from "./life-verdict";
import { periodReading } from "./life-verdict";
import type { Verdict } from "./planet-reading";
import { matchCopy } from "./match-copy";

export type MangalDetail = { present: boolean; status: "present" | "reduced" | "cancelled" | "mild" | "none"; mars_house_from_lagna: number; exceptions: { code: number; reason: string; effect: "cancels" | "reduces" }[] };
export type MatchPersonResult = { moon_sign: number; nakshatra_index: number; nakshatra_pada: number; mangal_dosha: boolean; mangal_detail?: MangalDetail };
export type MatchResult = {
  groom: MatchPersonResult; bride: MatchPersonResult;
  ashtakoota: { kootas: { name: string; score: number; max: number }[]; total: number; max: number; method_note: string };
  poruthams: { results: { name: string; matches: boolean }[]; matched_count: number; max: number; minimum_poruthams_present: boolean; method_note: string };
  mangal_dosha_note: string;
};
export type PersonData = { planets: PlanetFact[]; houses: HouseFact[]; dashas: DashaRow[]; areas: AreaVerdict[] };

export type DoshaRow = { key: string; label: string; status: "none" | "cancelled" | "present"; serious: boolean; text: string; details?: string[] };
export type LifeRow = { key: string; title: string; verdict: Verdict; label: string; text: string; groom: string | null; bride: string | null };
export type MatchReport = {
  total: number; scoreLabel: string; scoreText: string;
  kootas: { key: string; label: string; score: number; max: number; status: "full" | "partial" | "zero"; what: string; says: string }[];
  poruthams: { key: string; label: string; matches: boolean; what: string; says: string }[]; porCount: number; porMax: number;
  doshas: DoshaRow[];
  level: "good" | "care" | "no"; levelLabel: string; levelText: string; plus: string[]; minus: string[];
  life: LifeRow[];
  /** From the year both partners turned 18 (past) to 15 years ahead (coming). */
  years: { since: number | null; marry: string | null; good: string | null; careful: string | null; marryPast: string | null; goodPast: string | null; carefulPast: string | null };
};

const SIGN_LORD = ["mars", "venus", "mercury", "moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn", "saturn", "jupiter"];
const FRIENDS: Record<string, string[]> = {
  sun: ["moon", "mars", "jupiter"], moon: ["sun", "mercury"], mars: ["sun", "moon", "jupiter"], mercury: ["sun", "venus"],
  jupiter: ["sun", "moon", "mars"], venus: ["mercury", "saturn"], saturn: ["mercury", "venus"],
};
const NUM: Record<Verdict, number> = { excellent: 2, good: 1, mixed: 0, care: -1, challenging: -2 };
const fromNum = (n: number): Verdict => n >= 1.5 ? "excellent" : n >= 0.5 ? "good" : n > -0.5 ? "mixed" : n > -1.5 ? "care" : "challenging";

function ranges(years: number[]): string | null {
  if (!years.length) return null;
  const out: string[] = [];
  let start = years[0], prev = years[0];
  for (const y of [...years.slice(1), Infinity]) {
    if (y === prev + 1) { prev = y; continue; }
    out.push(start === prev ? `${start}` : `${start}–${prev}`);
    start = y; prev = y;
  }
  return out.join(" · ");
}

export function matchReport(m: MatchResult, groom: PersonData | null, bride: PersonData | null, locale: Locale, names: Names, ord: (n: number) => string, today: string, birthYears: number[] = []): MatchReport {
  const c = matchCopy(locale);
  const koota = (k: string) => m.ashtakoota.kootas.find((x) => x.name === k);
  const por = (k: string) => m.poruthams.results.find((x) => x.name === k);
  const total = m.ashtakoota.total;

  // ---- 36-point table ----
  const kootas = m.ashtakoota.kootas.map((k) => {
    const info = c.koota[k.name] ?? { label: k.name, what: "", full: "", partial: "", zero: "" };
    const status = k.score >= k.max ? "full" as const : k.score <= 0 ? "zero" as const : "partial" as const;
    return { key: k.name, label: info.label, score: k.score, max: k.max, status, what: info.what, says: info[status] };
  });
  const scoreKey = total >= 28 ? "excellent" : total >= 24 ? "good" : total >= 18 ? "ok" : "low";

  // ---- 10 poruthams ----
  const poruthams = m.poruthams.results.map((p) => {
    const info = c.porutham[p.name] ?? { label: p.name, what: "", ok: "", no: "" };
    return { key: p.name, label: info.label, matches: p.matches, what: info.what, says: p.matches ? info.ok : info.no };
  });

  // ---- Doshas with traditional cancellations ----
  const g = m.groom, b = m.bride;
  const gLord = SIGN_LORD[g.moon_sign], bLord = SIGN_LORD[b.moon_sign];
  const lordsFriendly = gLord === bLord || (FRIENDS[gLord]?.includes(bLord) && FRIENDS[bLord]?.includes(gLord));
  const doshas: DoshaRow[] = [];
  const nadi = koota("nadi");
  if (nadi) {
    const cancel = (g.moon_sign === b.moon_sign && g.nakshatra_index !== b.nakshatra_index)
      || (g.nakshatra_index === b.nakshatra_index && (g.moon_sign !== b.moon_sign || g.nakshatra_pada !== b.nakshatra_pada));
    const status = nadi.score > 0 ? "none" : cancel ? "cancelled" : "present";
    doshas.push({ key: "nadi", label: c.dosha.nadi.label, status, serious: status === "present", text: c.dosha.nadi[status] });
  }
  const bhakoot = koota("bhakoot");
  if (bhakoot) {
    const status = bhakoot.score > 0 ? "none" : lordsFriendly ? "cancelled" : "present";
    doshas.push({ key: "bhakoot", label: c.dosha.bhakoot.label, status, serious: status === "present", text: c.dosha.bhakoot[status] });
  }
  const gana = koota("gana");
  if (gana) {
    const cancel = (koota("graha_maitri")?.score ?? 0) >= 4 || (bhakoot?.score ?? 0) >= 7;
    const status = gana.score > 0 ? "none" : cancel ? "cancelled" : "present";
    doshas.push({ key: "gana", label: c.dosha.gana.label, status, serious: false, text: c.dosha.gana[status] });
  }
  const mangalStatus = g.mangal_dosha && b.mangal_dosha ? "cancelled" : g.mangal_dosha || b.mangal_dosha ? "present" : "none";
  doshas.push({
    key: "mangal", label: c.dosha.mangal.label, status: mangalStatus, serious: mangalStatus === "present",
    text: mangalStatus === "cancelled" ? c.dosha.mangal.both : mangalStatus === "none" ? c.dosha.mangal.none : g.mangal_dosha ? c.dosha.mangal.groom : c.dosha.mangal.bride,
    // The exact reason for each person: Mars house from the Ascendant, the status and each exception.
    details: ([[c.ui.groom, g.mangal_detail], [c.ui.bride, b.mangal_detail]] as const).flatMap(([who, d]) => {
      if (!d) return [];
      const w = c.mangalWhy;
      const cancels = d.exceptions.filter((e) => e.effect === "cancels").map((e) => w.ex[e.code] ?? e.reason);
      const reduces = d.exceptions.filter((e) => e.effect === "reduces").map((e) => w.ex[e.code] ?? e.reason);
      const hit = d.status !== "none" || [1, 2, 4, 7, 8, 12].includes(d.mars_house_from_lagna);
      let why = "";
      if (hit && cancels.length && d.status === "cancelled") why = ` ${w.cancels}: ${cancels.join("; ")}.`;
      else if (hit && reduces.length && d.status === "reduced") why = ` ${w.reduces}: ${reduces.join("; ")}.`;
      else if (d.status === "present") why = ` ${w.noEx}.`;
      return [`${w.house(who, ord(d.mars_house_from_lagna))} — ${w.status[d.status]}.${why}`];
    }),
  });
  for (const key of ["rajju", "vedha"] as const) {
    const p = por(key);
    if (p) doshas.push({ key, label: c.dosha[key].label, status: p.matches ? "none" : "present", serious: !p.matches, text: p.matches ? c.dosha[key].none : c.dosha[key].present });
  }

  // ---- Life together, from both charts ----
  const area = (person: PersonData | null, key: string) => person?.areas.find((a) => a.key === key) ?? null;
  const life: LifeRow[] = [];
  const lifeDefs: { key: string; areas: string[]; kootas: string[]; poruthams: string[] }[] = [
    { key: "harmony", areas: ["marriedLife"], kootas: ["gana", "graha_maitri", "vashya"], poruthams: ["gana", "rasi_adhipathi", "vasya"] },
    { key: "love", areas: ["marriage"], kootas: ["yoni", "bhakoot"], poruthams: ["yoni", "rasi"] },
    { key: "children", areas: ["children"], kootas: ["nadi"], poruthams: ["mahendra"] },
    { key: "money", areas: ["wealth"], kootas: ["bhakoot"], poruthams: ["dina"] },
    { key: "health", areas: ["health"], kootas: ["nadi", "tara"], poruthams: ["dina", "sthree_dheerga"] },
    { key: "career", areas: ["career"], kootas: ["varna"], poruthams: [] },
  ];
  for (const d of lifeDefs) {
    const ga = area(groom, d.areas[0]), ba = area(bride, d.areas[0]);
    const kScores = d.kootas.map((k) => { const x = koota(k); return x ? x.score / x.max : null; }).filter((x): x is number => x !== null);
    const pScores = d.poruthams.map((k) => por(k)).filter(Boolean).map((p) => (p!.matches ? 1 : 0));
    const matchPart = [...kScores, ...pScores];
    const matchNum = matchPart.length ? (matchPart.reduce((s, x) => s + x, 0) / matchPart.length) * 2 - 1 : 0; // -1..+1
    const chartNums = [ga, ba].filter(Boolean).map((a) => NUM[a!.verdict]);
    const chartNum = chartNums.length ? chartNums.reduce((s, x) => s + x, 0) / chartNums.length : 0;
    const verdict = fromNum(chartNums.length ? 0.6 * chartNum + 0.8 * matchNum : matchNum * 1.5);
    const t = c.life[d.key];
    life.push({
      key: d.key, title: t.title, verdict, label: c.verdict[verdict],
      text: verdict === "excellent" || verdict === "good" ? t.good : verdict === "mixed" ? t.mixed : t.hard,
      groom: ga ? `${ga.verdictLabel} — ${ga.summary}` : null, bride: ba ? `${ba.verdictLabel} — ${ba.summary}` : null,
    });
  }

  // ---- Years: good to marry, good and careful years together ----
  const thisYear = Number(today.slice(0, 4));
  const yearScore = (person: PersonData | null, y: number) => {
    if (!person) return 0;
    const mid = `${y}-07-01`;
    const row = person.dashas.find((d) => d.start_date <= mid && mid <= d.end_date);
    return row ? NUM[periodReading(row.lords, row.start_date, row.end_date, person.planets, locale, names, ord).verdict] : 0;
  };
  const marriageKeys = (person: PersonData | null) => {
    if (!person) return new Set<string>();
    const h7 = person.houses.find((h) => h.house === 7);
    return new Set([h7?.lord ?? "", "venus", ...(h7?.occupants ?? [])].filter(Boolean));
  };
  const runsKey = (person: PersonData | null, keys: Set<string>, y: number) => {
    const mid = `${y}-07-01`;
    const row = person?.dashas.find((d) => d.start_date <= mid && mid <= d.end_date);
    return !!row && row.lords.some((l) => keys.has(l));
  };
  const gKeys = marriageKeys(groom), bKeys = marriageKeys(bride);
  const good: number[] = [], careful: number[] = [], marry: number[] = [];
  const goodPast: number[] = [], carefulPast: number[] = [], marryPast: number[] = [];
  const since = birthYears.length === 2 && birthYears.every((y) => y > 1900) ? Math.max(...birthYears) + 18 : null;
  if (groom && bride) {
    for (let y = Math.min(since ?? thisYear, thisYear); y <= thisYear + 15; y++) {
      const gs = yearScore(groom, y), bs = yearScore(bride, y);
      const past = y < thisYear;
      if (gs >= 0 && bs >= 0 && gs + bs >= 1) (past ? goodPast : good).push(y);
      else if (gs + bs <= -2 || Math.min(gs, bs) <= -2) (past ? carefulPast : careful).push(y);
      const marryOk = gs + bs >= 0 && Math.min(gs, bs) > -2 && (runsKey(groom, gKeys, y) || runsKey(bride, bKeys, y));
      if (marryOk && past) marryPast.push(y);
      else if (marryOk && y <= thisYear + 8 && (y > thisYear || Number(today.slice(5, 7)) < 10)) marry.push(y);
    }
  }

  // ---- Final 3-level guidance ----
  const serious = doshas.filter((d) => d.serious);
  const nadiPresent = doshas.some((d) => d.key === "nadi" && d.status === "present");
  const rajjuFail = doshas.some((d) => d.key === "rajju" && d.status === "present");
  const married = [area(groom, "marriedLife"), area(bride, "marriedLife")].filter(Boolean).map((a) => NUM[a!.verdict]);
  const lifeAvg = life.reduce((s, r) => s + NUM[r.verdict], 0) / Math.max(1, life.length);
  let level: "good" | "care" | "no";
  if (total < 18 || (rajjuFail && nadiPresent) || serious.length >= 3 || (total < 21 && serious.length >= 2 && m.poruthams.matched_count < 6)) level = "no";
  else if (total >= 24 && serious.length === 0 && !married.some((v) => v <= -2) && lifeAvg >= 0) level = "good";
  else level = "care";
  const plus: string[] = [], minus: string[] = [];
  if (total >= 18) plus.push(c.reason.score(total)); else minus.push(c.reason.lowScore(total));
  if (m.poruthams.matched_count >= 6) plus.push(c.reason.poruthams(m.poruthams.matched_count)); else minus.push(c.reason.fewPoruthams(m.poruthams.matched_count));
  for (const d of doshas) {
    if (d.status === "cancelled") plus.push(c.reason.cancelled(d.label));
    else if (d.status === "present") minus.push(c.reason.present(d.label));
  }
  for (const r of life) {
    if (NUM[r.verdict] >= 1) plus.push(c.reason.lifeGood(r.title));
    else if (NUM[r.verdict] <= -1) minus.push(c.reason.lifeCare(r.title));
  }
  return {
    total, scoreLabel: c.score[scoreKey].label, scoreText: c.score[scoreKey].text,
    kootas, poruthams, porCount: m.poruthams.matched_count, porMax: m.poruthams.max, doshas,
    level, levelLabel: c.level[level].label, levelText: c.level[level].text, plus, minus, life,
    years: { since, marry: ranges(marry), good: ranges(good), careful: ranges(careful), marryPast: ranges(marryPast), goodPast: ranges(goodPast), carefulPast: ranges(carefulPast) },
  };
}
