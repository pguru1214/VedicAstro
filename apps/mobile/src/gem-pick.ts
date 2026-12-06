// Picks at most two traditional gemstones for THIS chart instead of listing one per planet.
// Common Jyotish practice: the Lagna (ascendant) lord's stone first, then the stronger of the
// 5th and 9th lords (lucky houses), skipping Rahu/Ketu and lords of difficult houses (6, 8, 12).
import type { Locale } from "./api";
import type { PlanetFact } from "./explanation-copy";
import { judgePlanet } from "./planet-reading";

export type GemPick = { planet: string; role: "lagna" | "fifth" | "ninth"; weak: boolean };

const SHADOW = ["rahu", "ketu"];
const HARD = [6, 8, 12];

export function pickGems(planets: PlanetFact[]): GemPick[] {
  const lordOf = (h: number) => planets.find((p) => p.owns_houses.includes(h) && !SHADOW.includes(p.planet));
  const weak = (p: PlanetFact) => HARD.includes(p.house) || judgePlanet(p).score < 0;
  const picks: GemPick[] = [];
  const lagna = lordOf(1);
  if (lagna) picks.push({ planet: lagna.planet, role: "lagna", weak: weak(lagna) });
  const candidates = ([5, 9] as const)
    .map((h) => ({ h, p: lordOf(h) }))
    .filter((c): c is { h: 5 | 9; p: PlanetFact } => !!c.p && c.p.planet !== lagna?.planet && !c.p.owns_houses.some((x) => HARD.includes(x)))
    .sort((a, b) => judgePlanet(b.p).score - judgePlanet(a.p).score || b.h - a.h);
  const best = candidates[0];
  if (best) picks.push({ planet: best.p.planet, role: best.h === 5 ? "fifth" : "ninth", weak: weak(best.p) });
  return picks;
}

/** Stones to avoid: lords of 6/8/12 that do not also rule the Lagna, 5th or 9th (not Rahu/Ketu). */
export function avoidGems(planets: PlanetFact[], picked: string[]): { planet: string; houses: number[] }[] {
  return planets
    .filter((p) => !SHADOW.includes(p.planet) && !picked.includes(p.planet))
    .filter((p) => p.owns_houses.some((h) => HARD.includes(h)) && !p.owns_houses.some((h) => [1, 5, 9].includes(h)))
    .map((p) => ({ planet: p.planet, houses: p.owns_houses.filter((h) => HARD.includes(h)) }));
}

type GemCopy = {
  intro: string; showAll: string; hideAll: string;
  why: Record<GemPick["role"], (p: string) => string>;
  weak: string; caution: string; title: string; avoidHead: string; avoid: (gem: string, p: string, houses: string) => string; others: string;
};

const COPY: Record<Locale, GemCopy> = {
  en: {
    title: "Gemstones for your chart", avoidHead: "Stones to avoid for your chart",
    avoid: (gem, p, houses) => `${gem} (${p}) — ${p} rules your ${houses} house, a difficult house, so its stone can strengthen problems.`,
    others: "Other planets' stones are not needed for your chart.",
    intro: "Based on your chart, only these stones are suggested. You do not need a stone for every planet.",
    showAll: "Show all nine planet stones ▸", hideAll: "Hide the full list ▴",
    why: {
      lagna: (p) => `${p} rules your Lagna (your self and health). Its stone is the safest choice to support your overall strength.`,
      fifth: (p) => `${p} rules your 5th house (intelligence, children, past merit) and is not tied to any difficult house, so its stone can support studies, creativity and good decisions.`,
      ninth: (p) => `${p} rules your 9th house (luck, father, blessings) and is not tied to any difficult house, so its stone can support fortune and guidance.`,
    },
    weak: "This planet sits in a difficult position in your chart, so try the stone for a short trial first and stop if you feel unwell or restless.",
    caution: "Gemstones are a tradition, not a proven treatment. Consult an experienced astrologer before buying an expensive stone; never spend beyond your means.",
  },
  te: {
    title: "మీ జాతకానికి రత్నాలు", avoidHead: "మీ జాతకానికి ధరించకూడని రత్నాలు",
    avoid: (gem, p, houses) => `${gem} (${p}) — ${p} మీ ${houses} భావానికి (దుస్థానం) అధిపతి, కాబట్టి దీని రత్నం సమస్యలను పెంచవచ్చు.`,
    others: "మిగతా గ్రహాల రత్నాలు మీ జాతకానికి అవసరం లేదు.",
    intro: "మీ జాతకం ప్రకారం ఈ రత్నాలు మాత్రమే సూచించబడ్డాయి. ప్రతి గ్రహానికి రత్నం అవసరం లేదు.",
    showAll: "తొమ్మిది గ్రహాల రత్నాల జాబితా చూపు ▸", hideAll: "పూర్తి జాబితా దాచు ▴",
    why: {
      lagna: (p) => `${p} మీ లగ్నాధిపతి (మీ వ్యక్తిత్వం, ఆరోగ్యం). దీని రత్నం మీ మొత్తం బలానికి అత్యంత సురక్షితమైన ఎంపిక.`,
      fifth: (p) => `${p} మీ 5వ భావానికి (బుద్ధి, సంతానం, పూర్వపుణ్యం) అధిపతి, ఏ దుస్థానానికీ అధిపతి కాదు; కాబట్టి దీని రత్నం చదువు, సృజనాత్మకత, మంచి నిర్ణయాలకు సహాయపడుతుంది.`,
      ninth: (p) => `${p} మీ 9వ భావానికి (అదృష్టం, తండ్రి, ఆశీస్సులు) అధిపతి, ఏ దుస్థానానికీ అధిపతి కాదు; కాబట్టి దీని రత్నం అదృష్టం, మార్గదర్శనానికి సహాయపడుతుంది.`,
    },
    weak: "ఈ గ్రహం మీ జాతకంలో కష్టమైన స్థానంలో ఉంది; ముందుగా కొద్ది రోజులు ప్రయత్నించి, అసౌకర్యం లేదా అశాంతి అనిపిస్తే ఆపేయండి.",
    caution: "రత్నాలు సంప్రదాయం మాత్రమే, నిరూపిత చికిత్స కాదు. ఖరీదైన రత్నం కొనే ముందు అనుభవజ్ఞుడైన జ్యోతిష్కుడిని సంప్రదించండి; స్తోమతకు మించి ఖర్చు చేయకండి.",
  },
  ta: {
    title: "உங்கள் ஜாதகத்திற்கான ரத்தினங்கள்", avoidHead: "உங்கள் ஜாதகத்திற்குத் தவிர்க்க வேண்டிய ரத்தினங்கள்",
    avoid: (gem, p, houses) => `${gem} (${p}) — ${p} உங்கள் ${houses} பாவத்தின் (துஸ்தானம்) அதிபதி; எனவே இதன் ரத்தினம் பிரச்சினைகளை அதிகரிக்கலாம்.`,
    others: "மற்ற கிரகங்களின் ரத்தினங்கள் உங்கள் ஜாதகத்திற்குத் தேவையில்லை.",
    intro: "உங்கள் ஜாதகப்படி இந்த ரத்தினங்கள் மட்டுமே பரிந்துரைக்கப்படுகின்றன. ஒவ்வொரு கிரகத்திற்கும் ரத்தினம் தேவையில்லை.",
    showAll: "ஒன்பது கிரக ரத்தினங்களின் பட்டியல் காட்டு ▸", hideAll: "முழுப் பட்டியலை மறை ▴",
    why: {
      lagna: (p) => `${p} உங்கள் லக்னாதிபதி (உங்கள் சுயம், ஆரோக்கியம்). இதன் ரத்தினம் உங்கள் ஒட்டுமொத்த பலத்திற்கு மிகப் பாதுகாப்பான தேர்வு.`,
      fifth: (p) => `${p} உங்கள் 5-ஆம் பாவத்தின் (அறிவு, குழந்தைகள், பூர்வ புண்ணியம்) அதிபதி, எந்தத் துஸ்தானத்திற்கும் அதிபதி அல்ல; எனவே இதன் ரத்தினம் படிப்பு, படைப்பாற்றல், நல்ல முடிவுகளுக்கு உதவும்.`,
      ninth: (p) => `${p} உங்கள் 9-ஆம் பாவத்தின் (அதிர்ஷ்டம், தந்தை, ஆசீர்வாதம்) அதிபதி, எந்தத் துஸ்தானத்திற்கும் அதிபதி அல்ல; எனவே இதன் ரத்தினம் அதிர்ஷ்டத்திற்கும் வழிகாட்டலுக்கும் உதவும்.`,
    },
    weak: "இந்தக் கிரகம் உங்கள் ஜாதகத்தில் கடினமான நிலையில் உள்ளது; முதலில் சில நாட்கள் சோதித்து, அசௌகரியம் அல்லது அமைதியின்மை இருந்தால் நிறுத்துங்கள்.",
    caution: "ரத்தினங்கள் ஒரு மரபு, நிரூபிக்கப்பட்ட சிகிச்சை அல்ல. விலையுயர்ந்த ரத்தினம் வாங்கும் முன் அனுபவமுள்ள ஜோதிடரை அணுகுங்கள்; வசதிக்கு மீறிச் செலவு செய்யாதீர்கள்.",
  },
};

export const gemCopy = (locale: Locale) => COPY[locale];
