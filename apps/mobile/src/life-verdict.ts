// "Overall verdict" for each area of life, plus plain readings of dasha periods and transits.
// Everything is built from THIS chart: house lords and where they sit, planets in and looking at a
// house, the natural indicator planet (karaka), Ashtakavarga points and the matching divisional chart.
// Every point keeps the reason (planet + house) so the user can see WHY the verdict is what it is.
// These are traditional rules of thumb, not certainties.
import type { Locale } from "./api";
import type { HouseFact, Names, PlanetFact, VargaOverview } from "./explanation-copy";
import { judgePlanet, type Verdict } from "./planet-reading";
import { vargaReading } from "./varga-personal";
import { lifeCopy, type AreaKey } from "./life-copy";
import { plainCopy } from "./life-plain";
import { concreteCopy, PLANET_KIND, type ConcreteArea, type Kind } from "./life-concrete";

export type { AreaKey } from "./life-copy";
export type DashaRow = { lords: string[]; start_date: string; end_date: string };
export type Reason = { pts: number; text: string; plain: string; via?: string; kind?: Kind };
export type AreaVerdict = {
  key: AreaKey; title: string; what: string; verdict: Verdict; verdictLabel: string; summary: string;
  /** Everyday-language points (what to expect). */
  good: string[]; bad: string[];
  /** The technical reasons behind them (planet + house), shown behind "Why?". */
  whyGood: string[]; whyBad: string[];
  timing: YearSplit | null; tip: string; extra: string[];
  /** What tends to happen in this area, and when: periods that touch this area, each with its reason. */
  events: TimingEvent[];
};
export type YearSplit = { goodPast: string | null; goodFuture: string | null; hardPast: string | null; hardFuture: string | null };
export type TimingEvent = {
  from: string; to: string; years: string; ages: string; good: boolean; now: boolean; past: boolean;
  /** "A new job, promotion or recognition is likely" */
  text: string;
  /** "Saturn–Jupiter period: Jupiter rules your 10th house (career & status)" */
  why: string;
};
type Role = { planet: string; kind: "lord" | "karaka" | "occupant"; house?: number };
/** Ages at which events in an area make sense (no "marriage" at 6 or "studies" at 70). */
const AGES: Partial<Record<AreaKey, [number, number]>> = {
  education: [4, 30], career: [17, 70], profession: [17, 70], marriage: [18, 45], marriedLife: [20, 90], children: [20, 50],
  wealth: [16, 90], property: [20, 90], foreign: [16, 80],
};

const BENEFIC = new Set(["jupiter", "venus", "mercury", "moon"]);
const GOOD_HOUSES = [1, 4, 5, 7, 9, 10, 11];
const HARD = [6, 8, 12];
const UPACHAYA = [3, 6, 10, 11];
const SIGN_LORD = ["mars", "venus", "mercury", "moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn", "saturn", "jupiter"];
const EXALT: Record<string, number> = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 };

type AreaDef = { houses: [number, number][]; karakas: string[]; varga: number | null };
const AREAS: Record<Exclude<AreaKey, "foreign" | "profession">, AreaDef> = {
  self: { houses: [[1, 1]], karakas: ["sun"], varga: null },
  education: { houses: [[4, 1], [5, 1], [9, 0.5]], karakas: ["mercury", "jupiter"], varga: 24 },
  career: { houses: [[10, 1], [6, 0.5], [11, 0.5]], karakas: ["sun", "saturn"], varga: 10 },
  wealth: { houses: [[2, 1], [11, 1]], karakas: ["jupiter"], varga: 2 },
  marriage: { houses: [[7, 1]], karakas: ["venus"], varga: 9 },
  marriedLife: { houses: [[7, 1], [2, 0.5], [8, 0.5], [12, 0.5]], karakas: ["venus", "jupiter"], varga: 9 },
  children: { houses: [[5, 1]], karakas: ["jupiter"], varga: 7 },
  health: { houses: [[1, 1], [6, 0.5], [8, 0.5]], karakas: ["sun", "moon"], varga: null },
  property: { houses: [[4, 1]], karakas: ["mars", "venus"], varga: 4 },
  parents: { houses: [[9, 1], [4, 1]], karakas: ["sun", "moon"], varga: 12 },
  siblings: { houses: [[3, 1], [11, 0.5]], karakas: ["mars"], varga: 3 },
  spirituality: { houses: [[9, 1], [12, 1]], karakas: ["jupiter", "ketu"], varga: 20 },
};
export const AREA_ORDER: AreaKey[] = ["self", "education", "career", "profession", "wealth", "marriage", "marriedLife", "children", "foreign", "health", "property", "parents", "siblings", "spirituality"];

const verdictOf = (score: number): Verdict => score >= 4 ? "excellent" : score >= 2 ? "good" : score >= -1 ? "mixed" : score >= -3 ? "care" : "challenging";

/** Builds a divisional-chart overview for the Navamsa (D9) from its positions. */
export function navamsaOverview(positions: { planet: string; sign: number; house: number }[]): VargaOverview | null {
  const asc = positions.find((p) => p.planet === "ascendant");
  if (!asc) return null;
  const lord = SIGN_LORD[asc.sign];
  const planets = positions.filter((p) => p.planet !== "ascendant" && p.planet in EXALT);
  return {
    factor: 9, purpose: "marriage", lagna_sign: asc.sign, lagna_lord: lord,
    lagna_lord_house: positions.find((p) => p.planet === lord)?.house ?? null,
    exalted: planets.filter((p) => EXALT[p.planet] === p.sign).map((p) => p.planet),
    own_sign: planets.filter((p) => SIGN_LORD[p.sign] === p.planet).map((p) => p.planet),
    debilitated: planets.filter((p) => (EXALT[p.planet] + 6) % 12 === p.sign).map((p) => p.planet),
    in_kendras: [], same_sign_as_d1: [], focus_houses: [],
  };
}

export type LifeInput = {
  planets: PlanetFact[]; houses: HouseFact[]; sarva: number[]; vargas: Record<number, VargaOverview | undefined>;
  dashas: DashaRow[]; today: string; birthDate: string; mangalDosha: boolean | null;
};

export function lifeVerdicts(input: LifeInput, locale: Locale, names: Names, ord: (n: number) => string): AreaVerdict[] {
  const c = lifeCopy(locale);
  const pl = plainCopy(locale);
  const P = (p: string) => names.planet(p);
  const fact = (p: string) => input.planets.find((x) => x.planet === p);
  const house = (h: number) => input.houses.find((x) => x.house === h);
  const hl = (h: number) => `${ord(h)} (${c.houseTopic[h - 1]})`;

  function houseReasons(h: number, weight: number, S: string): Reason[] {
    const out: Reason[] = [];
    const hf = house(h);
    if (!hf) return out;
    const lord = fact(hf.lord);
    const lh = hf.lord_house ?? 0;
    const via = pl.via[lh - 1] ?? "";
    if (lh === h) out.push({ pts: 2, text: c.r.lordOwn(P(hf.lord), hl(h)), plain: pl.lordOwn(S), kind: "stable" });
    else if (GOOD_HOUSES.includes(lh)) out.push({ pts: 2, text: c.r.lordGood(P(hf.lord), hl(h), ord(lh)), plain: pl.lordGood(via, S), via, kind: "rise" });
    else if (HARD.includes(lh)) out.push(HARD.includes(h)
      ? { pts: 1, text: c.r.lordViparita(P(hf.lord), hl(h), ord(lh)), plain: pl.lordViparita(S), kind: "recover" }
      : { pts: -2, text: c.r.lordHard(P(hf.lord), hl(h), ord(lh)), plain: pl.lordHard(via, S), via, kind: "delay" });
    if (lord) {
      if (lord.dignity === "exalted") out.push({ pts: 2, text: c.r.lordExalted(P(lord.planet), hl(h), names.sign(lord.sign)), plain: pl.lordExalted(S), kind: "rise" });
      else if (lord.dignity === "debilitated") out.push({ pts: -2, text: c.r.lordDebil(P(lord.planet), hl(h), names.sign(lord.sign)), plain: pl.lordDebil(S), kind: "delay" });
      if (lord.combust) out.push({ pts: -1, text: c.r.lordCombust(P(lord.planet), hl(h)), plain: pl.lordCombust(S), kind: "strain" });
    }
    for (const occ of hf.occupants) {
      const o = fact(occ);
      if (!o || occ === hf.lord) continue;
      if (BENEFIC.has(occ)) out.push(o.dignity === "debilitated"
        ? { pts: -1, text: c.r.occWeak(P(occ), hl(h)), plain: pl.occWeak(S), kind: PLANET_KIND[occ] ?? "strain" }
        : { pts: 1, text: c.r.occBenefic(P(occ), hl(h)), plain: (pl.gift[occ] ?? pl.occUpachaya)(S), kind: "blessing" });
      else out.push(UPACHAYA.includes(h)
        ? { pts: 1, text: c.r.occUpachaya(P(occ), hl(h)), plain: pl.occUpachaya(S), kind: "effort" }
        : { pts: -1, text: c.r.occMalefic(P(occ), hl(h)), plain: (pl.friction[occ] ?? pl.aspSaturn)(S), kind: PLANET_KIND[occ] ?? "strain" });
    }
    for (const by of hf.aspected_by) {
      if (hf.occupants.includes(by) || by === hf.lord) continue;
      if (by === "jupiter") out.push({ pts: 1, text: c.r.aspJupiter(hl(h)), plain: pl.aspJupiter(S), kind: "blessing" });
      else if (by === "saturn" || by === "mars") out.push({ pts: -1, text: c.r.aspMalefic(P(by), hl(h)), plain: (by === "saturn" ? pl.aspSaturn : pl.aspMars)(S), kind: by === "saturn" ? "delay" : "conflict" });
    }
    const sav = input.sarva[hf.sign];
    if (sav >= 30) out.push({ pts: 1, text: c.r.savGood(hl(h), sav), plain: pl.savGood(S), kind: "stable" });
    else if (sav <= 24) out.push({ pts: -1, text: c.r.savWeak(hl(h), sav), plain: pl.savWeak(S), kind: "delay" });
    return out.map((r) => ({ ...r, pts: r.pts * weight }));
  }

  function karakaReason(p: string, area: string, S: string): Reason | null {
    const f = fact(p);
    if (!f) return null;
    const j = judgePlanet(f);
    if (j.score >= 2) return { pts: 1, text: c.r.karakaGood(P(p), area, ord(f.house)), plain: pl.strong(p, S), kind: "blessing" };
    if (j.score <= -2) return { pts: -1, text: c.r.karakaWeak(P(p), area, ord(f.house)), plain: pl.weak(p, S), kind: PLANET_KIND[p] ?? "strain" };
    return null;
  }

  /** How strongly a planet's own placement helps (+) or hurts (-) the area it is linked to. */
  function roleScore(role: Role): number {
    const f = fact(role.planet);
    if (!f) return 0;
    if (role.kind === "lord" && role.house) {
      const lh = house(role.house)?.lord_house ?? 0;
      let pts = lh === role.house || GOOD_HOUSES.includes(lh) ? 1 : HARD.includes(lh) && !HARD.includes(role.house) ? -1 : 0;
      if (f.dignity === "exalted" || f.dignity === "own" || f.dignity === "moolatrikona") pts += 1; else if (f.dignity === "debilitated") pts -= 1;
      return pts;
    }
    if (role.kind === "occupant") return f.dignity === "debilitated" ? -1 : 1;
    const j = judgePlanet(f).score;
    return j >= 2 ? 1 : j <= -2 ? -1 : 0;
  }

  /**
   * The sub-periods (from birth) whose planet is tied to this area, rated FOR THIS AREA: the period's general
   * strength plus how well the linked planet is placed. Each one says what tends to happen and why.
   */
  function timing(key: AreaKey, rawRoles: Role[]): { timing: YearSplit | null; events: TimingEvent[] } {
    const roles = rawRoles.filter((r) => r.planet);
    if (!roles.length) return { timing: null, events: [] };
    const birthYear = Number(input.birthDate.slice(0, 4));
    const [minAge, maxAge] = AGES[key] ?? [0, 90];
    const ev = pl.events[key];
    const S = pl.subject[key];
    const base = { excellent: 2, good: 1, mixed: 0, care: -1, challenging: -2 } as const;
    const roleText = (r: Role) => r.kind === "lord" ? pl.role.lord(P(r.planet), ord(r.house!), c.houseTopic[r.house! - 1])
      : r.kind === "occupant" ? pl.role.occupant(P(r.planet), ord(r.house!), c.houseTopic[r.house! - 1]) : pl.role.karaka(P(r.planet), S);

    type Row = { from: string; to: string; good: boolean; lords: string[]; reason: string };
    const rows: Row[] = [];
    for (const d of input.dashas) {
      const lord = d.lords[1] ?? d.lords[0];
      const mine = roles.filter((r) => r.planet === lord);
      if (!mine.length || d.end_date < input.birthDate) continue;
      const from = d.start_date < input.birthDate ? input.birthDate : d.start_date;
      const ageFrom = Number(from.slice(0, 4)) - birthYear, ageTo = Number(d.end_date.slice(0, 4)) - birthYear;
      if (ageTo < minAge || ageFrom > maxAge) continue;
      const general = base[periodReading(d.lords, d.start_date, d.end_date, input.planets, locale, names, ord).verdict];
      const link = Math.max(-2, Math.min(2, mine.reduce((sum, r) => sum + roleScore(r), 0)));
      const total = general + link;
      if (total < 2 && total > -1) continue; // an ordinary period for this area: nothing special to report
      rows.push({ from, to: d.end_date, good: total >= 2, lords: d.lords, reason: roleText(mine[0]) });
    }
    // Back-to-back periods with the same outlook read as one stretch.
    const merged: Row[] = [];
    for (const r of rows) {
      const last = merged[merged.length - 1];
      if (last && last.good === r.good && r.from <= last.to) { if (r.to > last.to) last.to = r.to; }
      else merged.push({ ...r });
    }
    const events: TimingEvent[] = merged.map((r) => {
      const a = r.from.slice(0, 4), b = r.to.slice(0, 4);
      const text = r.good ? ev.good : ev.hard;
      return {
        from: r.from, to: r.to, years: a === b ? a : `${a}–${b}`,
        ages: pl.age(Math.max(0, Number(a) - birthYear), Number(b) - birthYear),
        good: r.good, now: r.from <= input.today && input.today <= r.to, past: r.to < input.today,
        text: text.charAt(0).toUpperCase() + text.slice(1),
        why: `${pl.period(r.lords.map(P).join("–"))}: ${r.reason}`,
      };
    });
    if (!events.length) return { timing: null, events };
    const label = (e: TimingEvent) => `${e.years}${e.now ? ` (${pl.heads.now})` : ""}`;
    const list = (xs: TimingEvent[]) => xs.length ? xs.map(label).join(" · ") : null;
    return {
      events,
      timing: {
        goodPast: list(events.filter((e) => e.good && e.past)), goodFuture: list(events.filter((e) => e.good && !e.past)),
        hardPast: list(events.filter((e) => !e.good && e.past)), hardFuture: list(events.filter((e) => !e.good && !e.past)),
      },
    };
  }

  const finish = (key: AreaKey, reasons: Reason[], extraScore: number, roles: Role[], extra: string[] = []): AreaVerdict => {
    const S = pl.subject[key];
    const a = c.areas[key];
    const score = reasons.reduce((sum, r) => sum + r.pts, 0) + extraScore;
    const verdict = verdictOf(score);
    const sorted = (xs: Reason[]) => xs.sort((x, y) => Math.abs(y.pts) - Math.abs(x.pts));
    // Merge "things go well / struggles ... through X" from several houses into one sentence.
    const join = (xs: string[]) => locale === "en" && xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs.join(", ");
    // Each kind of factor (delay, conflict, blessing...) becomes ONE concrete sentence written for this area,
    // so sections no longer repeat the same generic lines. The house a lord sits in is added as the cause/source.
    const cc = concreteCopy(locale);
    const area = key in cc ? (cc as unknown as Record<ConcreteArea, Record<Kind, string>>)[key as ConcreteArea] : null;
    const plain = (xs: Reason[]) => {
      const out: string[] = [];
      const at = new Map<Kind, number>();
      const vias = [...new Set(xs.filter((r) => r.via).map((r) => r.via!))];
      for (const r of sorted(xs)) {
        if (area && r.kind) {
          if (!at.has(r.kind)) { at.set(r.kind, out.length); out.push(area[r.kind]); }
          if (r.via && vias.length) { out[at.get(r.kind)!] += ` ${r.pts > 0 ? cc.source(join(vias)) : cc.cause(join(vias))}`; vias.length = 0; }
        } else if (r.via) { if (vias.length) { out.push(r.pts > 0 ? pl.lordGood(join(vias), S) : pl.lordHard(join(vias), S)); vias.length = 0; } }
        else if (r.plain && !out.includes(r.plain)) out.push(r.plain);
      }
      return out.slice(0, 5);
    };
    const goodR = reasons.filter((r) => r.pts > 0), badR = reasons.filter((r) => r.pts < 0);
    return {
      key, title: a.title, what: a.what, verdict, verdictLabel: c.verdict[verdict],
      summary: verdict === "excellent" || verdict === "good" ? a.good : verdict === "mixed" ? a.mixed : a.hard,
      good: plain(goodR), bad: plain(badR),
      whyGood: sorted(goodR).map((r) => r.text), whyBad: sorted(badR).map((r) => r.text),
      ...timing(key, roles), tip: a.tip, extra,
    };
  };

  const result: AreaVerdict[] = [];
  for (const key of AREA_ORDER) {
    if (key === "foreign") { result.push(foreignVerdict()); continue; }
    if (key === "profession") { result.push(professionVerdict()); continue; }
    const def = AREAS[key];
    const reasons: Reason[] = [];
    const totalWeight = def.houses.reduce((s, [, w]) => s + w, 0);
    const S = pl.subject[key];
    for (const [h, w] of def.houses) reasons.push(...houseReasons(h, w / totalWeight, S));
    for (const k of def.karakas) { const r = karakaReason(k, c.areas[key].title, S); if (r) reasons.push(r); }
    const extra: string[] = [];
    if (def.varga) {
      const ov = input.vargas[def.varga];
      if (ov) {
        const vr = vargaReading(ov, locale, names);
        const pts = { excellent: 2, good: 1, mixed: 0, care: -1, challenging: -2 }[vr.verdict];
        const text = c.r.varga(def.varga, c.areas[key].title, vr.verdictLabel);
        if (pts) reasons.push({ pts, text, plain: pts > 0 ? pl.vargaGood(S) : pl.vargaBad(S), kind: pts > 0 ? "rise" : "strain" }); else reasons.push({ pts: 0, text, plain: "" });
      }
    }
    if ((key === "marriage" || key === "marriedLife") && input.mangalDosha) { reasons.push({ pts: -0.5, text: c.r.mangal, plain: pl.mangal }); }
    const keyHouses = def.houses.filter(([, w]) => w === 1).map(([h]) => h);
    const roles: Role[] = [
      ...keyHouses.map((h) => ({ planet: house(h)?.lord ?? "", kind: "lord" as const, house: h })),
      ...def.karakas.map((k) => ({ planet: k, kind: "karaka" as const })),
      ...keyHouses.flatMap((h) => (house(h)?.occupants ?? []).filter((o) => BENEFIC.has(o)).map((o) => ({ planet: o, kind: "occupant" as const, house: h }))),
    ];
    result.push(finish(key, reasons, 0, roles, extra));
  }
  return result;

  function foreignVerdict(): AreaVerdict {
    const reasons: Reason[] = [];
    const lordOf = (h: number) => house(h)?.lord ?? "";
    const at = (p: string) => fact(p)?.house ?? 0;
    const l12 = lordOf(12), l9 = lordOf(9), l4 = lordOf(4), l7 = lordOf(7), l1 = lordOf(1);
    if ([1, 7, 9, 12].includes(at(l12))) reasons.push({ pts: 1, text: c.r.f12Lord(P(l12), ord(at(l12))), plain: pl.foreign.f12 });
    if (at(l9) === 12) reasons.push({ pts: 1, text: c.r.f9Lord(P(l9)), plain: pl.foreign.f9 });
    if (at(l4) === 12 || at(l4) === 8) reasons.push({ pts: 1, text: c.r.f4Lord(P(l4), ord(at(l4))), plain: pl.foreign.f4 });
    if (at(l7) === 12) reasons.push({ pts: 1, text: c.r.f7Lord(P(l7)), plain: pl.foreign.f7 });
    if (at(l1) === 12 || at(l1) === 9) reasons.push({ pts: 1, text: c.r.f1Lord(P(l1), ord(at(l1))), plain: pl.foreign.f1 });
    if ([1, 7, 9, 10, 12].includes(at("rahu"))) reasons.push({ pts: 1, text: c.r.fRahu(ord(at("rahu"))), plain: pl.foreign.rahu });
    if (at("moon") === 12) reasons.push({ pts: 1, text: c.r.fMoon, plain: pl.foreign.moon });
    const in12 = (house(12)?.occupants ?? []).filter((o) => o !== "rahu" && o !== "moon");
    if (in12.length) reasons.push({ pts: 1, text: c.r.fPlanets12(in12.map(P).join(", ")), plain: pl.foreign.p12 });
    const count = reasons.length;
    const a = c.areas.foreign;
    const verdict: Verdict = count >= 4 ? "excellent" : count >= 3 ? "good" : count >= 2 ? "mixed" : "care";
    const label = count >= 3 ? c.foreignLikely.high : count >= 2 ? c.foreignLikely.some : c.foreignLikely.low;
    return {
      key: "foreign", title: a.title, what: a.what, verdict, verdictLabel: label,
      summary: count >= 3 ? a.good : count >= 2 ? a.mixed : a.hard,
      good: reasons.map((r) => r.plain), bad: count ? [] : [pl.foreign.none],
      whyGood: reasons.map((r) => r.text), whyBad: count ? [] : [c.r.fNone], tip: a.tip, extra: [],
      ...timing("foreign", [{ planet: l12, kind: "lord", house: 12 }, { planet: l9, kind: "lord", house: 9 }, { planet: "rahu", kind: "karaka" }]),
    };
  }

  function professionVerdict(): AreaVerdict {
    const a = c.areas.profession;
    const tenth = house(10);
    const picks: { p: string; why: string }[] = [];
    const add = (p: string, why: string) => { if (p && !picks.some((x) => x.p === p) && picks.length < 3) picks.push({ p, why }); };
    for (const occ of tenth?.occupants ?? []) add(occ, c.r.profIn10(P(occ)));
    if (tenth) add(tenth.lord, c.r.prof10Lord(P(tenth.lord), ord(tenth.lord_house ?? 0)));
    const d10 = input.vargas[10];
    if (d10) add(d10.lagna_lord, c.r.profD10(P(d10.lagna_lord)));
    const strongest = [...input.planets].filter((p) => !["rahu", "ketu"].includes(p.planet)).sort((x, y) => judgePlanet(y).score - judgePlanet(x).score)[0];
    if (strongest) add(strongest.planet, c.r.profStrongest(P(strongest.planet), ord(strongest.house)));
    const good = picks.map((x) => pl.suits(c.fields[x.p] ?? ""));
    const whyGood = picks.map((x) => `${x.why} → ${c.fields[x.p] ?? ""}`);
    return {
      key: "profession", title: a.title, what: a.what, verdict: "good", verdictLabel: c.verdict.good,
      summary: a.good, good, bad: [], whyGood, whyBad: [], tip: a.tip,
      ...timing("profession", picks.map((x) => ({ planet: x.p, kind: "karaka" as const }))),
      extra: [c.r.profNote],
    };
  }
}

// ---------- Dasha periods ----------
export type PeriodReading = { title: string; years: string; verdict: Verdict; verdictLabel: string; lines: string[]; improves: string[]; care: string[] };

export function periodReading(lords: string[], from: string, to: string, planets: PlanetFact[], locale: Locale, names: Names, ord: (n: number) => string, skipMahaText = false): PeriodReading {
  const c = lifeCopy(locale);
  const fact = (p: string) => planets.find((x) => x.planet === p);
  const lines: string[] = [];
  const improves = new Set<string>(); const care = new Set<string>();
  let score = 0;
  lords.forEach((lord, index) => {
    const f = fact(lord);
    if (!f) return;
    const silent = (index === 0 && skipMahaText) || (index === 1 && lord === lords[0]);
    const j = judgePlanet(f);
    score += (index === 0 ? 1 : 0.7) * j.score;
    const owned = f.owns_houses.map((h) => `${ord(h)} (${c.houseTopic[h - 1]})`).join(", ");
    const placed = `${ord(f.house)} (${c.houseTopic[f.house - 1]})`;
    const role = index === 0 ? c.d.mahaRole : c.d.antarRole;
    const bucket = j.score >= 2 ? improves : j.score <= -1 ? care : null;
    [...f.owns_houses, f.house].forEach((h) => bucket?.add(c.houseTopic[h - 1]));
    if (silent && index === 1) return;
    if (silent) return;
    if (!owned) lines.push(c.d.node(names.planet(lord), role, placed, names.planet(f.sign_lord), j.score >= 2 ? "good" : j.score <= -1 ? "bad" : "mixed"));
    else lines.push(c.d.lord(names.planet(lord), role, owned, placed, j.score >= 2 ? "good" : j.score <= -1 ? "bad" : "mixed"));
  });
  if (lords.length > 1 && lords[0] !== lords[1]) {
    const m = fact(lords[0]); const a = fact(lords[1]);
    if (m && a) {
      const d = ((a.house - m.house + 12) % 12) + 1;
      if (HARD.includes(d)) { score -= 1; lines.push(c.d.friction(names.planet(lords[1]), names.planet(lords[0]), ord(d))); }
      else if ([1, 5, 9, 4, 7, 10, 11].includes(d)) { score += 1; lines.push(c.d.harmony(names.planet(lords[1]), names.planet(lords[0]), ord(d))); }
    }
  }
  const verdict = verdictOf(score);
  lines.push(c.d.summary[verdict]);
  return {
    title: lords.map(names.planet).join(" – "), years: `${from.slice(0, 7)} → ${to.slice(0, 7)}`,
    verdict, verdictLabel: c.verdict[verdict], lines,
    improves: [...improves].filter((t) => !care.has(t)), care: [...care],
  };
}

// ---------- Transits (Gochara from the Moon) ----------
export type TransitRow = { planet: string; house_from_moon: number; status: string; obstructed_by: string[] };
export function transitLine(row: TransitRow, locale: Locale, names: Names, ord: (n: number) => string, signName: string): { text: string; good: boolean | null; status: string } {
  const c = lifeCopy(locale).t;
  const topic = lifeCopy(locale).houseTopic[row.house_from_moon - 1];
  const p = names.planet(row.planet);
  const fx = c.effect[row.planet];
  let status = row.status;
  if (status === "not_classified" && (row.planet === "rahu" || row.planet === "ketu")) status = [3, 6, 11].includes(row.house_from_moon) ? "favourable" : "unfavourable";
  const good = status === "favourable" ? true : status === "not_classified" ? null : false;
  const base = c.where(p, signName, ord(row.house_from_moon), topic, c.duration[row.planet] ?? "");
  const verdict = status === "favourable" ? c.good(fx?.good ?? "", topic)
    : row.status === "obstructed" ? c.blocked(fx?.good ?? "", row.obstructed_by.map(names.planet).join(", "))
      : status === "unfavourable" ? c.bad(fx?.bad ?? "", topic) : c.neutral;
  return { text: `${base} ${verdict}`, good, status };
}
