// Turns the API's chart facts (codes and numbers) into readable sentences in each language.
// Sentences describe classical classifications and standard significations only; they do not
// predict events. Cited predictive notes (Brhat Jataka) are shown separately.
import type { Locale } from "./api";

export type Names = { planet: (planet: string) => string; sign: (sign: number) => string };

export type PlanetFact = {
  planet: string; sign: number; degrees: number; house: number; dignity: string; nature: string;
  house_classes: string[]; sign_lord: string; sign_lord_house: number | null; owns_houses: number[];
  aspects_houses: number[]; aspected_by: string[]; conjunct_with: string[]; retrograde: boolean;
  combust: boolean; vargottama: boolean; shadbala_ratio: number | null;
  vimsopaka: { good_varga_count: number; good_vargas: string[]; score_out_of_20: number } | null;
};
export type HouseFact = { house: number; sign: number; lord: string; lord_house: number | null; occupants: string[]; aspected_by: string[]; classes: string[] };
export type ChartExplanations = { lagna_sign: number; lagna_lord: string; planets: PlanetFact[]; houses: HouseFact[]; source: string; method_note: string };
export type VargaOverview = {
  factor: number; purpose: string; lagna_sign: number; lagna_lord: string; lagna_lord_house: number | null;
  exalted: string[]; own_sign: string[]; debilitated: string[]; in_kendras: string[]; same_sign_as_d1: string[];
  focus_houses: { house: number; sign: number; lord: string; lord_house: number | null; occupants: string[] }[];
};
export type AvPoints = { bhinna: number | null; bhinna_max: number; sarva: number };
export type HoroscopeEvent = {
  date: string; planet: string; type: "sign_change" | "turns_retrograde" | "turns_direct"; sign: number;
  house_from_natal_moon: number; house_from_lagna: number; gochara_status: string | null; obstructed_by: string[];
  ashtakavarga?: AvPoints; sade_sati_phase?: string;
};
export type PeriodHoroscope = {
  period: "month" | "year"; year: number; month: number | null; start_date: string; end_date: string;
  natal: { lagna_sign: number; moon_sign: number; moon_sign_lord: string; lagna_lord: string; planet_houses: Record<string, number>; owned_houses: Record<string, number[]> };
  dasha_periods: { maha: string; antar: string | null; start_date: string; end_date: string }[];
  opening_positions: { planet: string; sign: number; house_from_natal_moon: number; house_from_lagna: number; ashtakavarga?: AvPoints }[];
  opening_gochara: { planet: string; status: string; obstructed_by: string[] }[];
  events: HoroscopeEvent[];
  sade_sati_at_start: string;
  chandrashtama?: { start: string; end: string; moon_sign: number }[];
  varshaphala?: { starts_on: string; years_completed: number; lagna_sign: number; positions: { planet: string; sign: number; longitude: number; house: number }[]; muntha_sign: number; muntha_house: number; muntha_lord: string; method_note: string };
  method_note: string; gochara_source: string;
};

type Copy = {
  karaka: Record<string, string>;
  house: string[];
  houseShort: string[];
  varga: Record<string, string>;
  dignity: Record<string, string>;
  houseClass: Record<string, string>;
  ord: (n: number) => string;
  list: (items: string[]) => string;
  planetLines: (fact: PlanetFact, n: Names) => string[];
  vargaLines: (overview: VargaOverview, n: Names) => string[];
  eventLine: (event: HoroscopeEvent, n: Names, status: Record<string, string>) => string;
  dashaLine: (maha: string, antar: string | null, house: number | undefined, owned: number[], n: Names) => string;
  avLine: (points: AvPoints) => string;
  labels: Record<string, string>;
};

const en: Copy = {
  karaka: {
    sun: "the soul, vitality, father, authority and government",
    moon: "the mind, emotions, mother, nourishment and the public",
    mars: "energy, courage, siblings, land and conflict",
    mercury: "intellect, speech, learning, trade and friends",
    jupiter: "wisdom, teachers, children, wealth and dharma",
    venus: "relationships, the spouse, comforts, the arts and vehicles",
    saturn: "discipline, work, longevity, delay and service",
    rahu: "ambition, the unconventional, foreign things and obsession",
    ketu: "detachment, spirituality, past patterns and sudden events",
  },
  house: [
    "the self, body, temperament and overall direction in life",
    "family, wealth, speech, food and early education",
    "courage, younger siblings, effort, communication and short journeys",
    "mother, home, property, vehicles and peace of mind",
    "children, intelligence, creativity and past merit (purva punya)",
    "enemies, debts, illness, service and competition",
    "the spouse, partnerships, business and public dealings",
    "longevity, sudden events, inheritance and hidden matters",
    "father, fortune, dharma, teachers and long journeys",
    "career, status, actions and reputation",
    "gains, income, elder siblings and fulfilment of wishes",
    "losses, expenses, foreign lands, sleep and liberation (moksha)",
  ],
  houseShort: ["self", "family & wealth", "courage & siblings", "home & mother", "children & intellect", "health & service", "marriage & partners", "longevity & hidden matters", "fortune & father", "career", "gains", "expenses & foreign lands"],
  varga: {
    body_and_overall_life: "Rasi (D1): the body and the whole life. Every other chart refines this one.",
    wealth: "Hora (D2): wealth and resources.",
    siblings_and_courage: "Drekkana (D3): siblings, courage and initiative.",
    fortune_and_property: "Chaturthamsa (D4): fortune, home and property.",
    children: "Saptamsa (D7): children and progeny.",
    spouse_and_dharma: "Navamsa (D9): spouse, marriage and dharma; it also shows the inner strength of every planet.",
    career_and_status: "Dasamsa (D10): career, status and achievements.",
    parents: "Dwadasamsa (D12): parents and lineage.",
    vehicles_and_comforts: "Shodasamsa (D16): vehicles, comforts and happiness.",
    spiritual_practice: "Vimsamsa (D20): worship and spiritual practice.",
    learning_and_education: "Chaturvimsamsa (D24): learning and education.",
    strengths_and_weaknesses: "Bhamsa (D27): general strengths and weaknesses.",
    misfortunes: "Trimsamsa (D30): difficulties and misfortunes.",
    auspicious_and_inauspicious_effects: "Khavedamsa (D40): auspicious and inauspicious effects.",
    general_wellbeing: "Akshavedamsa (D45): general well-being and all matters.",
    all_matters_past_karma: "Shashtiamsa (D60): all matters; traditionally linked with past karma.",
  },
  dignity: {
    exalted: "exalted, its strongest sign", moolatrikona: "in its moolatrikona sign, which is very strong",
    own: "in its own sign, which is strong", friend: "in a friend's sign", neutral: "in a neutral sign",
    enemy: "in an enemy's sign", debilitated: "debilitated, its weakest sign",
  },
  houseClass: {
    kendra: "an angular house (kendra), which gives a planet prominence",
    trikona: "a trine (trikona), counted among the most auspicious houses",
    dusthana: "a difficult house (dusthana)",
    upachaya: "a house of growth (upachaya), where tradition says results improve with time",
    maraka: "a maraka house",
  },
  ord: (n) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`,
  list: (items) => items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`,
  planetLines(f, n) {
    const P = n.planet(f.planet);
    const lines = [`${P} is in ${n.sign(f.sign)} (${f.degrees.toFixed(2)}°) in your ${this.ord(f.house)} house.`];
    if (this.dignity[f.dignity]) lines.push(`${P} is ${this.dignity[f.dignity]}.`);
    if (f.house_classes.length) lines.push(`The ${this.ord(f.house)} house is ${this.list(f.house_classes.map((c) => this.houseClass[c] ?? c))}.`);
    lines.push(`Tradition links ${P} with ${this.karaka[f.planet] ?? f.planet}. The ${this.ord(f.house)} house governs ${this.house[f.house - 1]}.`);
    if (f.owns_houses.length) lines.push(`${P} rules your ${this.list(f.owns_houses.map((h) => `${this.ord(h)} (${this.houseShort[h - 1]})`))} ${f.owns_houses.length > 1 ? "houses" : "house"}, so it connects those matters with the ${this.ord(f.house)} house.`);
    if (f.aspects_houses.length) lines.push(`It aspects your ${this.list(f.aspects_houses.map((h) => this.ord(h)))} ${f.aspects_houses.length > 1 ? "houses" : "house"}.`);
    if (f.aspected_by.length) lines.push(`It receives the aspect of ${this.list(f.aspected_by.map(n.planet))}.`);
    if (f.conjunct_with.length) lines.push(`It sits together with ${this.list(f.conjunct_with.map(n.planet))}.`);
    if (f.retrograde) lines.push("It was retrograde at birth.");
    if (f.combust) lines.push("It is close to the Sun (combust); tradition says this weakens its independent results.");
    if (f.vargottama) lines.push("It is vargottama (the same sign in D1 and D9), traditionally a sign of steadiness.");
    if (f.shadbala_ratio !== null && f.shadbala_ratio !== undefined) lines.push(`Shadbala ratio ${f.shadbala_ratio.toFixed(2)}: ${f.shadbala_ratio >= 1 ? "meets" : "below"} the traditional minimum of 1.0.`);
    if (f.vimsopaka) lines.push(`Strong (own sign, exalted or with a friend) in ${f.vimsopaka.good_varga_count} of 16 divisional charts; Vimshopaka score ${f.vimsopaka.score_out_of_20.toFixed(1)} of 20.`);
    return lines;
  },
  vargaLines(o, n) {
    const lines = [this.varga[o.purpose] ?? o.purpose];
    lines.push(`Lagna of this chart: ${n.sign(o.lagna_sign)}. Its lord ${n.planet(o.lagna_lord)} is in house ${o.lagna_lord_house ?? "—"}.`);
    if (o.exalted.length) lines.push(`Exalted here: ${this.list(o.exalted.map(n.planet))}.`);
    if (o.own_sign.length) lines.push(`In own sign: ${this.list(o.own_sign.map(n.planet))}.`);
    if (o.debilitated.length) lines.push(`Debilitated here: ${this.list(o.debilitated.map(n.planet))}.`);
    if (o.in_kendras.length) lines.push(`In angular houses (kendras): ${this.list(o.in_kendras.map(n.planet))}.`);
    if (o.same_sign_as_d1.length) lines.push(`Same sign as in D1: ${this.list(o.same_sign_as_d1.map(n.planet))}.`);
    for (const fh of o.focus_houses) lines.push(`Key house ${fh.house} (${n.sign(fh.sign)}): lord ${n.planet(fh.lord)} in house ${fh.lord_house ?? "—"}; ${fh.occupants.length ? `occupied by ${this.list(fh.occupants.map(n.planet))}` : "no planets in it"}.`);
    return lines;
  },
  eventLine(e, n, status) {
    const P = n.planet(e.planet);
    if (e.type !== "sign_change") return `${e.date}: ${P} turns ${e.type === "turns_retrograde" ? "retrograde" : "direct"} in ${n.sign(e.sign)} (${this.ord(e.house_from_natal_moon)} from your Moon).`;
    const parts = [`${e.date}: ${P} enters ${n.sign(e.sign)}, the ${this.ord(e.house_from_natal_moon)} house from your Moon (${this.houseShort[e.house_from_natal_moon - 1]}) and ${this.ord(e.house_from_lagna)} from your Lagna.`];
    if (e.gochara_status && status[e.gochara_status]) parts.push(`${status[e.gochara_status]}${e.obstructed_by.length ? ` (Vedha by ${this.list(e.obstructed_by.map(n.planet))})` : ""}.`);
    if (e.ashtakavarga && e.ashtakavarga.bhinna !== null) parts.push(this.avLine(e.ashtakavarga));
    if (e.sade_sati_phase && e.sade_sati_phase !== "inactive") parts.push(`Sade Sati ${e.sade_sati_phase} phase begins.`);
    return parts.join(" ");
  },
  dashaLine(maha, antar, house, owned, n) {
    const lord = antar ?? maha;
    const where = house ? ` ${n.planet(lord)} sits in your ${this.ord(house)} house` : "";
    const rules = owned.length ? `${where ? " and" : ` ${n.planet(lord)}`} rules your ${this.list(owned.map((h) => `${this.ord(h)} (${this.houseShort[h - 1]})`))}` : "";
    return `${n.planet(maha)} Mahadasha${antar ? ` · ${n.planet(antar)} Antardasha` : ""}.${where}${rules}${where || rules ? "; tradition says these houses' matters come forward in this period." : ""}`;
  },
  avLine: (p) => `Its Ashtakavarga gives this sign ${p.bhinna} of 8 points (${(p.bhinna ?? 0) >= 4 ? "supportive: 4 or more" : "weak: under 4"}); Sarva total ${p.sarva}.`,
  labels: {
    planetExplain: "Planet-by-planet explanation", sourcedNote: "Cited traditional note", vargaOverview: "What this chart shows",
    horoscope: "Horoscope", horoscopeSub: "Monthly and yearly, from your chart", horoscopeKicker: "05 / PERSONAL HOROSCOPE", horoscopeAction: "Prepare horoscope",
    month: "Monthly", year: "Yearly", monthField: "Month (YYYY-MM)", yearField: "Year (YYYY)", monthlyTitle: "Monthly horoscope", yearlyTitle: "Yearly horoscope",
    natalBasis: "Read from your Moon sign", dasha: "Running dasha periods", opening: "Where the planets stand at the start", events: "Changes during this period",
    majorOnly: "Showing the slower planets (Mars, Jupiter, Saturn, Rahu, Ketu).", showAll: "Show all changes", showMajor: "Show only major changes",
    chandrashtama: "Chandrashtama days (Moon in the 8th from your Moon)", chandrashtamaNote: "Traditionally a time to avoid starting important work.",
    varshaphala: "Varshaphala (annual chart)", startsOn: "Year begins", muntha: "Muntha", sadeSatiStart: "Sade Sati at the start", noEvents: "No sign changes or stations in this period.",
    houseFromMoon: "from Moon", invalidPeriod: "Enter the month as YYYY-MM or the year as YYYY.",
  },
};

const te: Copy = {
  ...en,
  karaka: {
    sun: "ఆత్మ, శక్తి, తండ్రి, అధికారం, ప్రభుత్వం", moon: "మనస్సు, భావోద్వేగాలు, తల్లి, పోషణ, ప్రజలు",
    mars: "శక్తి, ధైర్యం, సోదరులు, భూమి, వివాదాలు", mercury: "బుద్ధి, వాక్కు, విద్య, వ్యాపారం, మిత్రులు",
    jupiter: "జ్ఞానం, గురువులు, సంతానం, ధనం, ధర్మం", venus: "సంబంధాలు, జీవిత భాగస్వామి, సుఖాలు, కళలు, వాహనాలు",
    saturn: "క్రమశిక్షణ, శ్రమ, ఆయుష్షు, ఆలస్యం, సేవ", rahu: "ఆకాంక్ష, అసాధారణ విషయాలు, విదేశీ విషయాలు, తీవ్ర ఆసక్తి",
    ketu: "వైరాగ్యం, ఆధ్యాత్మికత, గత కర్మ సరళులు, ఆకస్మిక సంఘటనలు",
  },
  house: [
    "స్వయం, శరీరం, స్వభావం, జీవిత దిశ", "కుటుంబం, ధనం, వాక్కు, ఆహారం, ప్రాథమిక విద్య",
    "ధైర్యం, చిన్న తోబుట్టువులు, ప్రయత్నం, సమాచారం, చిన్న ప్రయాణాలు", "తల్లి, ఇల్లు, ఆస్తి, వాహనాలు, మానసిక శాంతి",
    "సంతానం, బుద్ధి, సృజనాత్మకత, పూర్వ పుణ్యం", "శత్రువులు, అప్పులు, అనారోగ్యం, సేవ, పోటీ",
    "జీవిత భాగస్వామి, భాగస్వామ్యాలు, వ్యాపారం, ప్రజా సంబంధాలు", "ఆయుష్షు, ఆకస్మిక సంఘటనలు, వారసత్వం, గుప్త విషయాలు",
    "తండ్రి, అదృష్టం, ధర్మం, గురువులు, దూర ప్రయాణాలు", "వృత్తి, హోదా, కర్మలు, కీర్తి",
    "లాభాలు, ఆదాయం, పెద్ద తోబుట్టువులు, కోరికల నెరవేర్పు", "నష్టాలు, ఖర్చులు, విదేశాలు, నిద్ర, మోక్షం",
  ],
  houseShort: ["స్వయం", "కుటుంబం, ధనం", "ధైర్యం, తోబుట్టువులు", "ఇల్లు, తల్లి", "సంతానం, బుద్ధి", "ఆరోగ్యం, సేవ", "వివాహం, భాగస్వాములు", "ఆయుష్షు, గుప్త విషయాలు", "అదృష్టం, తండ్రి", "వృత్తి", "లాభాలు", "ఖర్చులు, విదేశాలు"],
  varga: {
    body_and_overall_life: "రాశి (D1): శరీరం, మొత్తం జీవితం. మిగతా చక్రాలన్నీ దీన్ని సూక్ష్మంగా చూపుతాయి.",
    wealth: "హోర (D2): ధనం, వనరులు.", siblings_and_courage: "ద్రేక్కాణం (D3): తోబుట్టువులు, ధైర్యం, చొరవ.",
    fortune_and_property: "చతుర్థాంశ (D4): అదృష్టం, ఇల్లు, ఆస్తి.", children: "సప్తాంశ (D7): సంతానం.",
    spouse_and_dharma: "నవాంశ (D9): జీవిత భాగస్వామి, వివాహం, ధర్మం; ప్రతి గ్రహం అంతర్గత బలం కూడా.",
    career_and_status: "దశాంశ (D10): వృత్తి, హోదా, విజయాలు.", parents: "ద్వాదశాంశ (D12): తల్లిదండ్రులు, వంశం.",
    vehicles_and_comforts: "షోడశాంశ (D16): వాహనాలు, సుఖాలు, ఆనందం.", spiritual_practice: "వింశాంశ (D20): ఉపాసన, ఆధ్యాత్మిక సాధన.",
    learning_and_education: "చతుర్వింశాంశ (D24): విద్య, జ్ఞానార్జన.", strengths_and_weaknesses: "భాంశ (D27): సాధారణ బలాలు, బలహీనతలు.",
    misfortunes: "త్రింశాంశ (D30): కష్టాలు, దురదృష్టాలు.", auspicious_and_inauspicious_effects: "ఖవేదాంశ (D40): శుభ, అశుభ ఫలితాలు.",
    general_wellbeing: "అక్షవేదాంశ (D45): సాధారణ శ్రేయస్సు, అన్ని విషయాలు.", all_matters_past_karma: "షష్ట్యంశ (D60): అన్ని విషయాలు; సంప్రదాయంగా పూర్వ కర్మతో ముడిపడి ఉంది.",
  },
  dignity: {
    exalted: "ఉచ్చ స్థితిలో ఉంది (అత్యంత బలమైన రాశి)", moolatrikona: "మూలత్రికోణ రాశిలో ఉంది (చాలా బలం)",
    own: "స్వక్షేత్రంలో ఉంది (బలం)", friend: "మిత్ర క్షేత్రంలో ఉంది", neutral: "సమ క్షేత్రంలో ఉంది",
    enemy: "శత్రు క్షేత్రంలో ఉంది", debilitated: "నీచ స్థితిలో ఉంది (బలహీనమైన రాశి)",
  },
  houseClass: {
    kendra: "కేంద్ర స్థానం (గ్రహానికి ప్రాధాన్యం ఇస్తుంది)", trikona: "త్రికోణ స్థానం (అత్యంత శుభ స్థానాల్లో ఒకటి)",
    dusthana: "దుస్థానం (కష్ట స్థానం)", upachaya: "ఉపచయ స్థానం (సంప్రదాయం ప్రకారం కాలక్రమంలో ఫలితాలు మెరుగుపడతాయి)", maraka: "మారక స్థానం",
  },
  ord: (n) => `${n}వ`,
  list: (items) => items.join(", "),
  planetLines(f, n) {
    const P = n.planet(f.planet);
    const lines = [`${P} మీ ${this.ord(f.house)} భావంలో ${n.sign(f.sign)} రాశిలో (${f.degrees.toFixed(2)}°) ఉంది.`];
    if (this.dignity[f.dignity]) lines.push(`${P} ${this.dignity[f.dignity]}.`);
    if (f.house_classes.length) lines.push(`${this.ord(f.house)} భావం: ${this.list(f.house_classes.map((c) => this.houseClass[c] ?? c))}.`);
    lines.push(`సంప్రదాయం ప్రకారం ${P} కారకత్వం: ${this.karaka[f.planet] ?? f.planet}. ${this.ord(f.house)} భావం సూచించేవి: ${this.house[f.house - 1]}.`);
    if (f.owns_houses.length) lines.push(`${P} మీ ${this.list(f.owns_houses.map((h) => `${this.ord(h)} (${this.houseShort[h - 1]})`))} భావాలకు అధిపతి, కాబట్టి ఆ విషయాలను ${this.ord(f.house)} భావంతో కలుపుతుంది.`);
    if (f.aspects_houses.length) lines.push(`దృష్టి: ${this.list(f.aspects_houses.map((h) => this.ord(h)))} భావాలపై.`);
    if (f.aspected_by.length) lines.push(`దీనిపై దృష్టి: ${this.list(f.aspected_by.map(n.planet))}.`);
    if (f.conjunct_with.length) lines.push(`కలిసి ఉన్న గ్రహాలు: ${this.list(f.conjunct_with.map(n.planet))}.`);
    if (f.retrograde) lines.push("జనన సమయంలో వక్రంగా ఉంది.");
    if (f.combust) lines.push("సూర్యునికి దగ్గరగా ఉంది (అస్తంగతం); సంప్రదాయం ప్రకారం దీని స్వతంత్ర ఫలితాలు బలహీనపడతాయి.");
    if (f.vargottama) lines.push("వర్గోత్తమం (రాశి, నవాంశలలో ఒకే రాశి); సంప్రదాయంగా స్థిరత్వ సూచన.");
    if (f.shadbala_ratio !== null && f.shadbala_ratio !== undefined) lines.push(`షడ్బల నిష్పత్తి ${f.shadbala_ratio.toFixed(2)}: సంప్రదాయ కనిష్ఠం 1.0 ను ${f.shadbala_ratio >= 1 ? "అందుకుంది" : "అందుకోలేదు"}.`);
    if (f.vimsopaka) lines.push(`16 వర్గ చక్రాలలో ${f.vimsopaka.good_varga_count}లో బలంగా ఉంది (స్వక్షేత్రం, ఉచ్చ లేదా మిత్ర క్షేత్రం); వింశోపక స్కోరు ${f.vimsopaka.score_out_of_20.toFixed(1)} / 20.`);
    return lines;
  },
  vargaLines(o, n) {
    const lines = [this.varga[o.purpose] ?? o.purpose];
    lines.push(`ఈ చక్ర లగ్నం: ${n.sign(o.lagna_sign)}. లగ్నాధిపతి ${n.planet(o.lagna_lord)} ${o.lagna_lord_house ?? "—"}వ భావంలో ఉంది.`);
    if (o.exalted.length) lines.push(`ఇక్కడ ఉచ్చ: ${this.list(o.exalted.map(n.planet))}.`);
    if (o.own_sign.length) lines.push(`స్వక్షేత్రం: ${this.list(o.own_sign.map(n.planet))}.`);
    if (o.debilitated.length) lines.push(`ఇక్కడ నీచ: ${this.list(o.debilitated.map(n.planet))}.`);
    if (o.in_kendras.length) lines.push(`కేంద్రాలలో: ${this.list(o.in_kendras.map(n.planet))}.`);
    if (o.same_sign_as_d1.length) lines.push(`D1 లోని రాశిలోనే: ${this.list(o.same_sign_as_d1.map(n.planet))}.`);
    for (const fh of o.focus_houses) lines.push(`ముఖ్య భావం ${fh.house} (${n.sign(fh.sign)}): అధిపతి ${n.planet(fh.lord)} ${fh.lord_house ?? "—"}వ భావంలో; ${fh.occupants.length ? `ఇందులో ${this.list(fh.occupants.map(n.planet))}` : "ఇందులో గ్రహాలు లేవు"}.`);
    return lines;
  },
  eventLine(e, n, status) {
    const P = n.planet(e.planet);
    if (e.type !== "sign_change") return `${e.date}: ${P} ${n.sign(e.sign)} రాశిలో ${e.type === "turns_retrograde" ? "వక్రం అవుతుంది" : "మార్గి అవుతుంది"} (చంద్రుని నుండి ${this.ord(e.house_from_natal_moon)} భావం).`;
    const parts = [`${e.date}: ${P} ${n.sign(e.sign)} రాశిలోకి ప్రవేశిస్తుంది: మీ చంద్రుని నుండి ${this.ord(e.house_from_natal_moon)} భావం (${this.houseShort[e.house_from_natal_moon - 1]}), లగ్నం నుండి ${this.ord(e.house_from_lagna)} భావం.`];
    if (e.gochara_status && status[e.gochara_status]) parts.push(`${status[e.gochara_status]}${e.obstructed_by.length ? ` (వేధ: ${this.list(e.obstructed_by.map(n.planet))})` : ""}.`);
    if (e.ashtakavarga && e.ashtakavarga.bhinna !== null) parts.push(this.avLine(e.ashtakavarga));
    if (e.sade_sati_phase && e.sade_sati_phase !== "inactive") parts.push(`ఏలినాటి శని ${e.sade_sati_phase === "entry" ? "ప్రవేశ" : e.sade_sati_phase === "middle" ? "మధ్య" : "నిష్క్రమణ"} దశ ప్రారంభం.`);
    return parts.join(" ");
  },
  dashaLine(maha, antar, house, owned, n) {
    const lord = antar ?? maha;
    const facts = [house ? `${n.planet(lord)} మీ ${this.ord(house)} భావంలో ఉంది` : "", owned.length ? `${this.list(owned.map((h) => `${this.ord(h)} (${this.houseShort[h - 1]})`))} భావాలకు అధిపతి` : ""].filter(Boolean);
    return `${n.planet(maha)} మహాదశ${antar ? ` · ${n.planet(antar)} అంతర్దశ` : ""}.${facts.length ? ` ${facts.join(", ")}; సంప్రదాయం ప్రకారం ఈ కాలంలో ఆ భావాల విషయాలు ముందుకు వస్తాయి.` : ""}`;
  },
  avLine: (p) => `అష్టకవర్గలో ఈ రాశికి ${p.bhinna} / 8 బిందువులు (${(p.bhinna ?? 0) >= 4 ? "అనుకూలం: 4 లేదా ఎక్కువ" : "బలహీనం: 4 కంటే తక్కువ"}); సర్వ మొత్తం ${p.sarva}.`,
  labels: {
    planetExplain: "గ్రహాల వారీ వివరణ", sourcedNote: "మూలాధార సంప్రదాయ సూచన", vargaOverview: "ఈ చక్రం ఏమి చూపుతుంది",
    horoscope: "రాశిఫలం", horoscopeSub: "మీ జాతకం ఆధారంగా నెల, సంవత్సర ఫలం", horoscopeKicker: "05 / వ్యక్తిగత రాశిఫలం", horoscopeAction: "రాశిఫలం సిద్ధం చేయండి",
    month: "నెలవారీ", year: "సంవత్సర", monthField: "నెల (YYYY-MM)", yearField: "సంవత్సరం (YYYY)", monthlyTitle: "నెలవారీ రాశిఫలం", yearlyTitle: "వార్షిక రాశిఫలం",
    natalBasis: "మీ చంద్ర రాశి ఆధారంగా", dasha: "నడుస్తున్న దశలు", opening: "ప్రారంభంలో గ్రహ స్థితులు", events: "ఈ కాలంలో మార్పులు",
    majorOnly: "నెమ్మదిగా కదిలే గ్రహాలు (కుజుడు, గురుడు, శని, రాహు, కేతు) మాత్రమే చూపిస్తున్నాం.", showAll: "అన్ని మార్పులు చూపించు", showMajor: "ముఖ్య మార్పులు మాత్రమే",
    chandrashtama: "చంద్రాష్టమ రోజులు (మీ చంద్రుని నుండి 8వ రాశిలో చంద్రుడు)", chandrashtamaNote: "సంప్రదాయంగా ముఖ్యమైన పనులు ప్రారంభించకూడని సమయం.",
    varshaphala: "వర్షఫలం (వార్షిక చక్రం)", startsOn: "సంవత్సరం ప్రారంభం", muntha: "ముంథ", sadeSatiStart: "ప్రారంభంలో ఏలినాటి శని", noEvents: "ఈ కాలంలో రాశి మార్పులు లేదా వక్ర మార్పులు లేవు.",
    houseFromMoon: "చంద్రుని నుండి", invalidPeriod: "నెలను YYYY-MM గా లేదా సంవత్సరాన్ని YYYY గా నమోదు చేయండి.",
  },
};

const ta: Copy = {
  ...en,
  karaka: {
    sun: "ஆன்மா, உயிர்ச்சக்தி, தந்தை, அதிகாரம், அரசு", moon: "மனம், உணர்வுகள், தாய், ஊட்டம், பொதுமக்கள்",
    mars: "ஆற்றல், தைரியம், உடன்பிறந்தோர், நிலம், மோதல்", mercury: "அறிவு, பேச்சு, கல்வி, வணிகம், நண்பர்கள்",
    jupiter: "ஞானம், குருக்கள், குழந்தைகள், செல்வம், தர்மம்", venus: "உறவுகள், வாழ்க்கைத் துணை, சுகங்கள், கலைகள், வாகனங்கள்",
    saturn: "ஒழுக்கம், உழைப்பு, ஆயுள், தாமதம், சேவை", rahu: "லட்சியம், வழக்கத்துக்கு மாறானவை, வெளிநாட்டு விஷயங்கள், தீவிர ஆர்வம்",
    ketu: "பற்றின்மை, ஆன்மிகம், முன்வினைப் போக்குகள், திடீர் நிகழ்வுகள்",
  },
  house: [
    "சுயம், உடல், குணம், வாழ்க்கைத் திசை", "குடும்பம், செல்வம், பேச்சு, உணவு, ஆரம்பக் கல்வி",
    "தைரியம், இளைய உடன்பிறந்தோர், முயற்சி, தொடர்பு, குறும் பயணங்கள்", "தாய், வீடு, சொத்து, வாகனங்கள், மன அமைதி",
    "குழந்தைகள், புத்தி, படைப்பாற்றல், பூர்வ புண்ணியம்", "எதிரிகள், கடன், நோய், சேவை, போட்டி",
    "வாழ்க்கைத் துணை, கூட்டாண்மை, வணிகம், பொது உறவுகள்", "ஆயுள், திடீர் நிகழ்வுகள், பரம்பரைச் சொத்து, மறைவான விஷயங்கள்",
    "தந்தை, பாக்கியம், தர்மம், குருக்கள், நீண்ட பயணங்கள்", "தொழில், அந்தஸ்து, கர்மம், புகழ்",
    "லாபம், வருமானம், மூத்த உடன்பிறந்தோர், விருப்ப நிறைவேற்றம்", "இழப்பு, செலவு, வெளிநாடு, உறக்கம், மோட்சம்",
  ],
  houseShort: ["சுயம்", "குடும்பம், செல்வம்", "தைரியம், உடன்பிறந்தோர்", "வீடு, தாய்", "குழந்தைகள், புத்தி", "ஆரோக்கியம், சேவை", "திருமணம், கூட்டாளிகள்", "ஆயுள், மறைவான விஷயங்கள்", "பாக்கியம், தந்தை", "தொழில்", "லாபம்", "செலவு, வெளிநாடு"],
  varga: {
    body_and_overall_life: "ராசி (D1): உடலும் முழு வாழ்க்கையும். மற்ற சக்கரங்கள் அனைத்தும் இதை நுணுக்கமாகக் காட்டுகின்றன.",
    wealth: "ஹோரை (D2): செல்வம், வளங்கள்.", siblings_and_courage: "திரேக்காணம் (D3): உடன்பிறந்தோர், தைரியம், முன்முயற்சி.",
    fortune_and_property: "சதுர்த்தாம்சம் (D4): பாக்கியம், வீடு, சொத்து.", children: "சப்தாம்சம் (D7): குழந்தைகள், சந்ததி.",
    spouse_and_dharma: "நவாம்சம் (D9): வாழ்க்கைத் துணை, திருமணம், தர்மம்; ஒவ்வொரு கிரகத்தின் உள் வலுவும்.",
    career_and_status: "தசாம்சம் (D10): தொழில், அந்தஸ்து, சாதனைகள்.", parents: "துவாதசாம்சம் (D12): பெற்றோர், வம்சம்.",
    vehicles_and_comforts: "ஷோடசாம்சம் (D16): வாகனங்கள், சுகம், மகிழ்ச்சி.", spiritual_practice: "விம்சாம்சம் (D20): வழிபாடு, ஆன்மிகப் பயிற்சி.",
    learning_and_education: "சதுர்விம்சாம்சம் (D24): கல்வி, கற்றல்.", strengths_and_weaknesses: "பாம்சம் (D27): பொதுவான வலிமைகள், பலவீனங்கள்.",
    misfortunes: "திரிம்சாம்சம் (D30): சிரமங்கள், துரதிர்ஷ்டங்கள்.", auspicious_and_inauspicious_effects: "கவேதாம்சம் (D40): சுப, அசுப பலன்கள்.",
    general_wellbeing: "அக்ஷவேதாம்சம் (D45): பொது நலன், அனைத்து விஷயங்கள்.", all_matters_past_karma: "சஷ்டியாம்சம் (D60): அனைத்து விஷயங்கள்; மரபுப்படி முன்வினையுடன் தொடர்புடையது.",
  },
  dignity: {
    exalted: "உச்சத்தில் உள்ளது (மிக வலுவான ராசி)", moolatrikona: "மூலத்திரிகோணத்தில் உள்ளது (மிகுந்த வலு)",
    own: "ஆட்சியில் உள்ளது (வலு)", friend: "நட்பு வீட்டில் உள்ளது", neutral: "சம வீட்டில் உள்ளது",
    enemy: "பகை வீட்டில் உள்ளது", debilitated: "நீசத்தில் உள்ளது (பலவீனமான ராசி)",
  },
  houseClass: {
    kendra: "கேந்திர ஸ்தானம் (கிரகத்துக்கு முக்கியத்துவம் தரும்)", trikona: "திரிகோண ஸ்தானம் (மிகச் சுபமான இடங்களில் ஒன்று)",
    dusthana: "துஸ்தானம் (கடின இடம்)", upachaya: "உபசய ஸ்தானம் (மரபுப்படி காலப்போக்கில் பலன் வளரும்)", maraka: "மாரக ஸ்தானம்",
  },
  ord: (n) => `${n}-ஆம்`,
  list: (items) => items.join(", "),
  planetLines(f, n) {
    const P = n.planet(f.planet);
    const lines = [`${P} உங்கள் ${this.ord(f.house)} பாவத்தில் ${n.sign(f.sign)} ராசியில் (${f.degrees.toFixed(2)}°) உள்ளது.`];
    if (this.dignity[f.dignity]) lines.push(`${P} ${this.dignity[f.dignity]}.`);
    if (f.house_classes.length) lines.push(`${this.ord(f.house)} பாவம்: ${this.list(f.house_classes.map((c) => this.houseClass[c] ?? c))}.`);
    lines.push(`மரபுப்படி ${P} காரகத்துவம்: ${this.karaka[f.planet] ?? f.planet}. ${this.ord(f.house)} பாவம் குறிப்பவை: ${this.house[f.house - 1]}.`);
    if (f.owns_houses.length) lines.push(`${P} உங்கள் ${this.list(f.owns_houses.map((h) => `${this.ord(h)} (${this.houseShort[h - 1]})`))} பாவங்களுக்கு அதிபதி; எனவே அவற்றின் விஷயங்களை ${this.ord(f.house)} பாவத்துடன் இணைக்கிறது.`);
    if (f.aspects_houses.length) lines.push(`பார்வை: ${this.list(f.aspects_houses.map((h) => this.ord(h)))} பாவங்கள் மீது.`);
    if (f.aspected_by.length) lines.push(`இதைப் பார்க்கும் கிரகங்கள்: ${this.list(f.aspected_by.map(n.planet))}.`);
    if (f.conjunct_with.length) lines.push(`சேர்ந்துள்ள கிரகங்கள்: ${this.list(f.conjunct_with.map(n.planet))}.`);
    if (f.retrograde) lines.push("பிறப்பின்போது வக்ரத்தில் இருந்தது.");
    if (f.combust) lines.push("சூரியனுக்கு அருகில் உள்ளது (அஸ்தங்கம்); மரபுப்படி இதன் தனிப் பலன்கள் குறையும்.");
    if (f.vargottama) lines.push("வர்கோத்தமம் (ராசி, நவாம்சம் இரண்டிலும் ஒரே ராசி); மரபுப்படி நிலைத்தன்மைக்கான அறிகுறி.");
    if (f.shadbala_ratio !== null && f.shadbala_ratio !== undefined) lines.push(`ஷட்பல விகிதம் ${f.shadbala_ratio.toFixed(2)}: மரபு குறைந்தபட்சம் 1.0-ஐ ${f.shadbala_ratio >= 1 ? "எட்டியது" : "எட்டவில்லை"}.`);
    if (f.vimsopaka) lines.push(`16 வர்க்கச் சக்கரங்களில் ${f.vimsopaka.good_varga_count}-இல் வலுவாக உள்ளது (ஆட்சி, உச்சம் அல்லது நட்பு); விம்சோபக மதிப்பு ${f.vimsopaka.score_out_of_20.toFixed(1)} / 20.`);
    return lines;
  },
  vargaLines(o, n) {
    const lines = [this.varga[o.purpose] ?? o.purpose];
    lines.push(`இந்தச் சக்கர லக்னம்: ${n.sign(o.lagna_sign)}. லக்னாதிபதி ${n.planet(o.lagna_lord)} ${o.lagna_lord_house ?? "—"}-ஆம் பாவத்தில் உள்ளது.`);
    if (o.exalted.length) lines.push(`இங்கு உச்சம்: ${this.list(o.exalted.map(n.planet))}.`);
    if (o.own_sign.length) lines.push(`ஆட்சி: ${this.list(o.own_sign.map(n.planet))}.`);
    if (o.debilitated.length) lines.push(`இங்கு நீசம்: ${this.list(o.debilitated.map(n.planet))}.`);
    if (o.in_kendras.length) lines.push(`கேந்திரங்களில்: ${this.list(o.in_kendras.map(n.planet))}.`);
    if (o.same_sign_as_d1.length) lines.push(`D1-இல் உள்ள அதே ராசியில்: ${this.list(o.same_sign_as_d1.map(n.planet))}.`);
    for (const fh of o.focus_houses) lines.push(`முக்கிய பாவம் ${fh.house} (${n.sign(fh.sign)}): அதிபதி ${n.planet(fh.lord)} ${fh.lord_house ?? "—"}-ஆம் பாவத்தில்; ${fh.occupants.length ? `இதில் ${this.list(fh.occupants.map(n.planet))}` : "இதில் கிரகங்கள் இல்லை"}.`);
    return lines;
  },
  eventLine(e, n, status) {
    const P = n.planet(e.planet);
    if (e.type !== "sign_change") return `${e.date}: ${P} ${n.sign(e.sign)} ராசியில் ${e.type === "turns_retrograde" ? "வக்ரம் அடைகிறது" : "வக்ர நிவர்த்தி அடைகிறது"} (சந்திரனிலிருந்து ${this.ord(e.house_from_natal_moon)} பாவம்).`;
    const parts = [`${e.date}: ${P} ${n.sign(e.sign)} ராசிக்குப் பெயர்கிறது: உங்கள் சந்திரனிலிருந்து ${this.ord(e.house_from_natal_moon)} பாவம் (${this.houseShort[e.house_from_natal_moon - 1]}), லக்னத்திலிருந்து ${this.ord(e.house_from_lagna)} பாவம்.`];
    if (e.gochara_status && status[e.gochara_status]) parts.push(`${status[e.gochara_status]}${e.obstructed_by.length ? ` (வேதை: ${this.list(e.obstructed_by.map(n.planet))})` : ""}.`);
    if (e.ashtakavarga && e.ashtakavarga.bhinna !== null) parts.push(this.avLine(e.ashtakavarga));
    if (e.sade_sati_phase && e.sade_sati_phase !== "inactive") parts.push(`ஏழரை சனி ${e.sade_sati_phase === "entry" ? "தொடக்க" : e.sade_sati_phase === "middle" ? "நடு" : "முடிவு"} நிலை தொடங்குகிறது.`);
    return parts.join(" ");
  },
  dashaLine(maha, antar, house, owned, n) {
    const lord = antar ?? maha;
    const facts = [house ? `${n.planet(lord)} உங்கள் ${this.ord(house)} பாவத்தில் உள்ளது` : "", owned.length ? `${this.list(owned.map((h) => `${this.ord(h)} (${this.houseShort[h - 1]})`))} பாவங்களுக்கு அதிபதி` : ""].filter(Boolean);
    return `${n.planet(maha)} மகா தசை${antar ? ` · ${n.planet(antar)} புக்தி` : ""}.${facts.length ? ` ${facts.join(", ")}; மரபுப்படி இந்தக் காலத்தில் அந்தப் பாவங்களின் விஷயங்கள் முன்னிலைக்கு வரும்.` : ""}`;
  },
  avLine: (p) => `அஷ்டகவர்க்கத்தில் இந்த ராசிக்கு ${p.bhinna} / 8 பரல்கள் (${(p.bhinna ?? 0) >= 4 ? "ஆதரவு: 4 அல்லது அதிகம்" : "பலவீனம்: 4-க்குக் குறைவு"}); சர்வ மொத்தம் ${p.sarva}.`,
  labels: {
    planetExplain: "கிரகம் வாரியான விளக்கம்", sourcedNote: "ஆதாரமுள்ள மரபுக் குறிப்பு", vargaOverview: "இந்தச் சக்கரம் காட்டுவது",
    horoscope: "ராசிபலன்", horoscopeSub: "உங்கள் ஜாதகத்திலிருந்து மாத, வருட பலன்", horoscopeKicker: "05 / தனிப்பட்ட ராசிபலன்", horoscopeAction: "ராசிபலன் தயார் செய்",
    month: "மாதம்", year: "வருடம்", monthField: "மாதம் (YYYY-MM)", yearField: "வருடம் (YYYY)", monthlyTitle: "மாத ராசிபலன்", yearlyTitle: "வருட ராசிபலன்",
    natalBasis: "உங்கள் சந்திர ராசியிலிருந்து", dasha: "நடப்பு தசைகள்", opening: "தொடக்கத்தில் கிரக நிலைகள்", events: "இந்தக் காலத்தின் மாற்றங்கள்",
    majorOnly: "மெதுவாக நகரும் கிரகங்கள் (செவ்வாய், குரு, சனி, ராகு, கேது) மட்டும் காட்டப்படுகின்றன.", showAll: "எல்லா மாற்றங்களையும் காட்டு", showMajor: "முக்கிய மாற்றங்கள் மட்டும்",
    chandrashtama: "சந்திராஷ்டம நாட்கள் (உங்கள் சந்திரனிலிருந்து 8-ஆம் ராசியில் சந்திரன்)", chandrashtamaNote: "மரபுப்படி முக்கிய வேலைகளைத் தொடங்கத் தவிர்க்கும் நேரம்.",
    varshaphala: "வருஷபலன் (வருடச் சக்கரம்)", startsOn: "வருடத் தொடக்கம்", muntha: "முந்தா", sadeSatiStart: "தொடக்கத்தில் ஏழரை சனி", noEvents: "இந்தக் காலத்தில் ராசி மாற்றமோ வக்ர மாற்றமோ இல்லை.",
    houseFromMoon: "சந்திரனிலிருந்து", invalidPeriod: "மாதத்தை YYYY-MM ஆக அல்லது வருடத்தை YYYY ஆக உள்ளிடவும்.",
  },
};

export const explanationCopy: Record<Locale, Copy> = { en, te, ta };
