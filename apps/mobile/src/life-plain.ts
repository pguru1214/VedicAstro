// Everyday-language versions of the life-verdict points: what the user can EXPECT in each area of life,
// without planet or house jargon. Every sentence names the area it belongs to (S = "your career", "మీ చదువు"…),
// so the same reason reads differently in Career, Wealth or Children instead of repeating word for word.
// The technical reason is still kept and shown behind "Why?".
import type { Locale } from "./api";
import type { AreaKey } from "./life-copy";

type S = string;
type F = (subject: S) => S;
type PF = (planet: S, subject: S) => S;
export type PlainCopy = {
  /** What a house brings, phrased to follow "through" / "linked to" (index = house - 1). */
  via: S[];
  /** How each area is named inside a sentence. */
  subject: Record<AreaKey, S>;
  lordGood: (via: S, subject: S) => S; lordOwn: F; lordViparita: F; lordHard: (via: S, subject: S) => S;
  lordExalted: F; lordDebil: F; lordCombust: F;
  gift: Record<S, F>; friction: Record<S, F>; occWeak: F; occUpachaya: F;
  aspJupiter: F; aspSaturn: F; aspMars: F; savGood: F; savWeak: F;
  strong: PF; weak: PF;
  vargaGood: F; vargaBad: F; vargaMixed: F; mangal: S;
  foreign: { f12: S; f9: S; f4: S; f7: S; f1: S; rahu: S; moon: S; p12: S; none: S };
  suits: (fields: S) => S;
  /** What tends to happen in an area during a supportive / a difficult period. */
  events: Record<AreaKey, { good: S; hard: S }>;
  /** Why a period touches this area. */
  role: { lord: (planet: S, ordinal: S, topic: S) => S; karaka: (planet: S, subject: S) => S; occupant: (planet: S, ordinal: S, topic: S) => S };
  period: (lords: S) => S;
  age: (from: number, to: number) => S;
  heads: {
    good: S; bad: S; timing: S; why: S; hideWhy: S; now: S; whyGood: S; whyBad: S; past: S; future: S; goodYears: S; hardYears: S; noneYet: S;
    timeline: S; earlier: S; overallTitle: S; overallIntro: S; goodFor: S; careFor: S; noTimeline: S;
  };
};

const cap = (s: S) => s.charAt(0).toUpperCase() + s.slice(1);

const enStrong: Record<S, S> = { sun: "confidence and leadership", moon: "emotional balance and caring nature", mars: "energy and courage", mercury: "sharp mind and good communication", jupiter: "wisdom, good guidance and luck", venus: "charm, comfort and harmony", saturn: "discipline and staying power", ketu: "deep intuition", rahu: "bold ambition" };
const enWeak: Record<S, [S, S]> = { sun: ["low confidence", "build it consciously"], moon: ["worry and mood swings", "rest and calm routines help"], mars: ["anger or low energy", "regular exercise helps"], mercury: ["poor focus or unclear communication", "plan and write things down"], jupiter: ["a lack of good guidance", "choose advisers carefully"], venus: ["friction in relationships or overspending", "keep things balanced"], saturn: ["delays and heavy responsibilities", "keep going steadily"], ketu: ["loss of interest", "keep clear goals"], rahu: ["confusion or restlessness", "check facts before acting"] };

const en: PlainCopy = {
  via: ["your own effort and personality", "family support and savings", "your courage, initiative and communication skills", "home, mother and a stable base", "your intelligence, creativity and good decisions", "hard work, service and beating competition", "your partner, spouse and dealings with people", "sudden turns, research or hidden matters", "luck, elders, teachers and faith", "your career and public reputation", "friends, networks and steady gains", "travel, foreign places or spending"],
  subject: { self: "your personality and life direction", education: "your education", career: "your career", profession: "your profession", wealth: "your money and savings", marriage: "your marriage", marriedLife: "your married life", children: "your children", foreign: "life abroad", health: "your health", property: "home and property", parents: "your parents", siblings: "your siblings", spirituality: "your spiritual life" },
  lordGood: (via, S) => `For ${S}, things go well — success comes mainly through ${via}.`,
  lordOwn: (S) => `${cap(S)} is well protected in your chart — it tends to stay stable and in your control.`,
  lordViparita: (S) => `Problems around ${S} tend to sort themselves out, sometimes even turning into unexpected gains.`,
  lordHard: (via, S) => `Expect some delays or struggles around ${S}, often connected with ${via}.`,
  lordExalted: (S) => `There is exceptional strength for ${S} — it can become a highlight of your life.`,
  lordDebil: (S) => `Results for ${S} come only with extra effort and patience; don't give up after the first setback.`,
  lordCombust: (S) => `Your efforts for ${S} may go unnoticed at first — speak up and make them visible.`,
  gift: {
    jupiter: (S) => `There is natural protection around ${S}; elders and good advice help you.`,
    venus: (S) => `Things around ${S} tend to go smoothly, with comfort and harmony.`,
    mercury: (S) => `Clear thinking and good communication help a lot with ${S}.`,
    moon: (S) => `People support you warmly around ${S}, and you handle it with feeling.`,
  },
  friction: {
    saturn: (S) => `Things around ${S} may move slowly or feel heavy; patience and steady work are the answer.`,
    mars: (S) => `There can be arguments or haste around ${S}; stay calm and avoid rash decisions.`,
    rahu: (S) => `Confusing or unusual situations can come up around ${S}; check facts before you act.`,
    ketu: (S) => `You may feel detached or face small losses around ${S}; stay involved.`,
    sun: (S) => `Ego clashes can come up around ${S}; stay humble.`,
  },
  occWeak: (S) => `Some help exists for ${S}, but it is weak — don't rely on luck alone.`,
  occUpachaya: (S) => `Hard work pays off well for ${S}, and it grows stronger with time.`,
  aspJupiter: (S) => `There is protection over ${S} — problems tend to get solved with good advice.`,
  aspSaturn: (S) => `Things around ${S} may take longer than you expect; patience pays off.`,
  aspMars: (S) => `Avoid arguments and hasty decisions around ${S}.`,
  savGood: (S) => `The overall planetary support for ${S} is above average.`,
  savWeak: (S) => `The overall planetary support for ${S} is below average, so steady effort matters more.`,
  strong: (p, S) => `Working in your favour for ${S}: your ${enStrong[p] ?? "natural strengths"}.`,
  weak: (p, S) => `${cap((enWeak[p] ?? ["some weakness", "be patient"])[0])} can hold back ${S} — ${(enWeak[p] ?? ["", "be patient"])[1]}.`,
  vargaGood: (S) => `The detailed chart for ${S} confirms it is strong.`,
  vargaBad: (S) => `The detailed chart for ${S} shows it needs extra care.`,
  vargaMixed: (S) => `The detailed chart for ${S} shows mixed results.`,
  mangal: "Careful horoscope matching is recommended before marriage (Kuja Dosha is present).",
  foreign: {
    f12: "There is a strong link with foreign lands — travel or work abroad is likely at some point.",
    f9: "Long-distance travel and opportunities from far away come up in your life.",
    f4: "You may live away from your birthplace for a good part of your life.",
    f7: "A partner, spouse or business connection from abroad is possible.",
    f1: "You feel drawn to new places and may travel a lot.",
    rahu: "You have an interest in foreign cultures, technology or international companies.",
    moon: "Your mind is drawn to distant lands; you may enjoy living away from home.",
    p12: "Spending and connections abroad are highlighted in your life.",
    none: "There are few signs of settling abroad; your growth is more likely in your home country.",
  },
  suits: (fields) => `Suits you: ${fields}.`,
  events: {
    self: { good: "confidence, recognition and fresh starts", hard: "low energy, self-doubt or a need to slow down" },
    education: { good: "exams, admissions and higher studies go well", hard: "distractions, breaks or extra effort needed in studies" },
    career: { good: "a new job, promotion or recognition is likely", hard: "work pressure, job changes or clashes with seniors" },
    profession: { good: "your field grows and new opportunities open up", hard: "slow growth or a rethink of your work direction" },
    wealth: { good: "income rises, savings grow and buying assets is favoured", hard: "higher expenses, loans or money getting stuck" },
    marriage: { good: "marriage, engagement or a serious relationship is likely (if not already married)", hard: "delays or misunderstandings in marriage matters" },
    marriedLife: { good: "harmony, togetherness and happy family events", hard: "arguments or distance with your spouse; patience is needed" },
    children: { good: "childbirth or happy news through children", hard: "worry, delays or health care needed for children" },
    foreign: { good: "travel or a move abroad is likely", hard: "visa delays or a tough time away from home" },
    health: { good: "good energy and quick recovery", hard: "health needs attention; get regular check-ups" },
    property: { good: "buying a house, land or vehicle is favoured", hard: "property disputes, repairs or extra costs at home" },
    parents: { good: "support from parents and good times with them", hard: "parents' health or differences with them need care" },
    siblings: { good: "help from siblings; short trips and bold efforts succeed", hard: "differences with siblings; avoid risky ventures" },
    spirituality: { good: "pilgrimages, inner peace and spiritual growth", hard: "doubts, detachment or a sense of loss" },
  },
  role: {
    lord: (p, o, t) => `${p} rules your ${o} house (${t})`,
    karaka: (p, S) => `${p} is the natural planet for ${S}`,
    occupant: (p, o, t) => `${p} sits in your ${o} house (${t})`,
  },
  period: (lords) => `${lords} period`,
  age: (a, b) => a === b ? `age ${a}` : `age ${a}–${b}`,
  heads: {
    good: "Good things for you", bad: "Be careful about", timing: "Important years for this", why: "Why? See the planet details ▸", hideWhy: "Hide planet details ▴", now: "now", whyGood: "Supporting factors", whyBad: "Challenging factors", past: "Past (since birth)", future: "Coming", goodYears: "Good years for this", hardYears: "Years to be careful", noneYet: "none",
    timeline: "What to expect, and when", earlier: "Earlier",
    overallTitle: "Your key years ahead", overallIntro: "Each coming period, with the areas of life it helps and the ones that need care. Details are in each section below.",
    goodFor: "Good for", careFor: "Be careful with", noTimeline: "No strong periods for this area in the coming years — results follow steady effort.",
  },
};

const teStrong: Record<S, S> = { sun: "మీ ఆత్మవిశ్వాసం, నాయకత్వం", moon: "మీ మానసిక సమతుల్యత, ఆదరణ", mars: "మీ శక్తి, ధైర్యం", mercury: "మీ చురుకైన బుద్ధి, మాటతీరు", jupiter: "జ్ఞానం, మంచి మార్గదర్శనం, అదృష్టం", venus: "ఆకర్షణ, సుఖం, సామరస్యం", saturn: "మీ క్రమశిక్షణ, పట్టుదల", ketu: "మీ లోతైన అంతర్దృష్టి", rahu: "మీ సాహసమైన ఆశయం" };
const teWeak: Record<S, [S, S]> = { sun: ["ఆత్మవిశ్వాసం తగ్గడం", "దాన్ని ఉద్దేశపూర్వకంగా పెంచుకోండి"], moon: ["ఆందోళన, మానసిక ఒడిదుడుకులు", "విశ్రాంతి, ప్రశాంత దినచర్య సహాయపడతాయి"], mars: ["కోపం లేదా తక్కువ శక్తి", "క్రమం తప్పని వ్యాయామం సహాయపడుతుంది"], mercury: ["ఏకాగ్రత లోపం లేదా అస్పష్టమైన మాటతీరు", "ప్రణాళిక వేసుకుని రాసిపెట్టుకోండి"], jupiter: ["మంచి మార్గదర్శనం లేకపోవడం", "సలహాదారులను జాగ్రత్తగా ఎంచుకోండి"], venus: ["సంబంధాల్లో ఘర్షణ లేదా అధిక ఖర్చు", "సమతుల్యత పాటించండి"], saturn: ["ఆలస్యాలు, భారమైన బాధ్యతలు", "నిలకడగా ముందుకు సాగండి"], ketu: ["ఆసక్తి తగ్గడం", "స్పష్టమైన లక్ష్యాలు పెట్టుకోండి"], rahu: ["గందరగోళం లేదా అశాంతి", "చర్యకు ముందు వాస్తవాలు సరిచూసుకోండి"] };

const te: PlainCopy = {
  via: ["మీ స్వంత కృషి, వ్యక్తిత్వం", "కుటుంబ సహకారం, పొదుపు", "మీ ధైర్యం, చొరవ, మాటతీరు", "ఇల్లు, తల్లి, స్థిరమైన పునాది", "మీ తెలివి, సృజనాత్మకత, మంచి నిర్ణయాలు", "కష్టపడి పనిచేయడం, సేవ, పోటీలో గెలుపు", "మీ భాగస్వామి, జీవిత భాగస్వామి, ప్రజలతో వ్యవహారాలు", "ఆకస్మిక మలుపులు, పరిశోధన, దాగిన విషయాలు", "అదృష్టం, పెద్దలు, గురువులు, విశ్వాసం", "మీ వృత్తి, పేరుప్రతిష్ఠలు", "స్నేహితులు, పరిచయాలు, స్థిరమైన లాభాలు", "ప్రయాణాలు, విదేశాలు లేదా ఖర్చులు"],
  subject: { self: "మీ వ్యక్తిత్వం, జీవన దిశ", education: "మీ చదువు", career: "మీ ఉద్యోగం", profession: "మీ వృత్తి", wealth: "మీ ధనం, పొదుపు", marriage: "మీ వివాహం", marriedLife: "మీ వైవాహిక జీవితం", children: "సంతానం", foreign: "విదేశీ జీవితం", health: "మీ ఆరోగ్యం", property: "ఇల్లు, ఆస్తి", parents: "మీ తల్లిదండ్రులు", siblings: "మీ తోబుట్టువులు", spirituality: "మీ ఆధ్యాత్మిక జీవితం" },
  lordGood: (via, S) => `${S} విషయంలో అంతా బాగా జరుగుతుంది; విజయం ముఖ్యంగా ${via} ద్వారా వస్తుంది.`,
  lordOwn: (S) => `${S} విషయం మీ జాతకంలో బాగా రక్షించబడింది — ఇది స్థిరంగా, మీ అదుపులో ఉంటుంది.`,
  lordViparita: (S) => `${S} విషయంలోని సమస్యలు తమంతట తామే సర్దుకుంటాయి, కొన్నిసార్లు అనుకోని లాభాలుగా కూడా మారతాయి.`,
  lordHard: (via, S) => `${S} విషయంలో కొన్ని ఆలస్యాలు లేదా కష్టాలు రావచ్చు, తరచుగా ${via}తో ముడిపడి.`,
  lordExalted: (S) => `${S} విషయానికి అసాధారణ బలం ఉంది — ఇది మీ జీవితంలో ప్రత్యేకంగా నిలవవచ్చు.`,
  lordDebil: (S) => `${S} విషయంలో ఫలితాలు అదనపు కృషి, ఓర్పుతోనే వస్తాయి; మొదటి ఎదురుదెబ్బకే వదిలేయకండి.`,
  lordCombust: (S) => `${S} విషయంలో మీ కృషి మొదట గుర్తించబడకపోవచ్చు — దాన్ని అందరికీ కనిపించేలా చేయండి.`,
  gift: {
    jupiter: (S) => `${S} విషయంలో సహజమైన రక్షణ ఉంది; పెద్దలు, మంచి సలహా సహాయపడతాయి.`,
    venus: (S) => `${S} విషయంలో సుఖం, సామరస్యం ఉంటాయి; పనులు సాఫీగా సాగుతాయి.`,
    mercury: (S) => `${S} విషయంలో మీ తెలివి, మంచి మాటతీరు చాలా సహాయపడతాయి.`,
    moon: (S) => `${S} విషయంలో ప్రజలు మిమ్మల్ని ఆదరిస్తారు; మీరు దీన్ని మనసుపెట్టి నిర్వహిస్తారు.`,
  },
  friction: {
    saturn: (S) => `${S} విషయంలో పనులు నెమ్మదిగా లేదా భారంగా సాగవచ్చు; ఓర్పు, నిలకడైన కృషే పరిష్కారం.`,
    mars: (S) => `${S} విషయంలో గొడవలు, తొందర రావచ్చు; ప్రశాంతంగా ఉండండి, తొందరపాటు నిర్ణయాలు వద్దు.`,
    rahu: (S) => `${S} విషయంలో గందరగోళం లేదా అసాధారణ పరిస్థితులు రావచ్చు; ముందుగా వాస్తవాలు సరిచూసుకోండి.`,
    ketu: (S) => `${S} విషయంలో నిర్లిప్తత లేదా చిన్న నష్టాలు రావచ్చు; శ్రద్ధగా ఉండండి.`,
    sun: (S) => `${S} విషయంలో అహంకార ఘర్షణలు రావచ్చు; వినయంగా ఉండండి.`,
  },
  occWeak: (S) => `${S} విషయంలో కొంత సహాయం ఉంది కానీ అది బలహీనం; కేవలం అదృష్టంపై ఆధారపడకండి.`,
  occUpachaya: (S) => `${S} విషయంలో మీ కష్టానికి మంచి ఫలితం వస్తుంది; కాలంతో పాటు ఇది బలపడుతుంది.`,
  aspJupiter: (S) => `${S} విషయంలో రక్షణ ఉంది — మంచి సలహాతో సమస్యలు పరిష్కారమవుతాయి.`,
  aspSaturn: (S) => `${S} విషయంలో పనులు మీరు అనుకున్నదానికంటే ఎక్కువ సమయం తీసుకోవచ్చు; ఓర్పు ఫలిస్తుంది.`,
  aspMars: (S) => `${S} విషయంలో గొడవలు, తొందరపాటు నిర్ణయాలు నివారించండి.`,
  savGood: (S) => `${S} విషయానికి గ్రహాల మొత్తం మద్దతు సగటు కంటే ఎక్కువగా ఉంది.`,
  savWeak: (S) => `${S} విషయానికి గ్రహాల మొత్తం మద్దతు సగటు కంటే తక్కువ; కాబట్టి నిలకడైన కృషి మరింత ముఖ్యం.`,
  strong: (p, S) => `${S} విషయంలో ${teStrong[p] ?? "మీ బలాలు"} మీకు బలం.`,
  weak: (p, S) => `${S} విషయంలో ${(teWeak[p] ?? ["కొంత బలహీనత", "ఓర్పుగా ఉండండి"])[0]} అడ్డు రావచ్చు — ${(teWeak[p] ?? ["", "ఓర్పుగా ఉండండి"])[1]}.`,
  vargaGood: (S) => `${S} కోసం ప్రత్యేక వర్గ చక్రం చూస్తే ఇది బలంగా ఉందని నిర్ధారణ అవుతుంది.`,
  vargaBad: (S) => `${S} కోసం ప్రత్యేక వర్గ చక్రం చూస్తే దీనికి అదనపు జాగ్రత్త అవసరమని తెలుస్తుంది.`,
  vargaMixed: (S) => `${S} కోసం ప్రత్యేక వర్గ చక్రం చూస్తే మిశ్రమ ఫలితాలు కనిపిస్తాయి.`,
  mangal: "వివాహానికి ముందు జాగ్రత్తగా జాతక పొంతన చూడటం మంచిది (కుజ దోషం ఉంది).",
  foreign: {
    f12: "విదేశాలతో బలమైన సంబంధం ఉంది — ఏదో ఒక సమయంలో విదేశీ ప్రయాణం లేదా ఉద్యోగం అవకాశం ఎక్కువ.",
    f9: "మీ జీవితంలో దూర ప్రయాణాలు, దూర ప్రాంతాల నుండి అవకాశాలు వస్తాయి.",
    f4: "జీవితంలో చాలా భాగం మీరు జన్మస్థలానికి దూరంగా నివసించవచ్చు.",
    f7: "విదేశీ భాగస్వామి, జీవిత భాగస్వామి లేదా వ్యాపార సంబంధం సాధ్యమే.",
    f1: "కొత్త ప్రదేశాలవైపు ఆకర్షితులవుతారు, ఎక్కువగా ప్రయాణించవచ్చు.",
    rahu: "విదేశీ సంస్కృతులు, సాంకేతికత లేదా అంతర్జాతీయ కంపెనీలపై మీకు ఆసక్తి ఉంటుంది.",
    moon: "మీ మనసు దూర దేశాలవైపు ఆకర్షితమవుతుంది; ఇంటికి దూరంగా ఉండటం మీకు నచ్చవచ్చు.",
    p12: "మీ జీవితంలో ఖర్చులు, విదేశీ సంబంధాలు ప్రముఖంగా ఉంటాయి.",
    none: "విదేశాల్లో స్థిరపడే సూచనలు తక్కువ; మీ ఎదుగుదల స్వదేశంలోనే ఎక్కువగా ఉంటుంది.",
  },
  suits: (fields) => `మీకు సరిపోయేవి: ${fields}.`,
  events: {
    self: { good: "ఆత్మవిశ్వాసం, గుర్తింపు, కొత్త ప్రారంభాలు", hard: "శక్తి తగ్గడం, స్వీయ సందేహం లేదా నెమ్మదించాల్సిన అవసరం" },
    education: { good: "పరీక్షలు, ప్రవేశాలు, ఉన్నత చదువులు బాగా సాగుతాయి", hard: "ఏకాగ్రత లోపం, చదువుకు అంతరాయాలు లేదా అదనపు కృషి అవసరం" },
    career: { good: "కొత్త ఉద్యోగం, పదోన్నతి లేదా గుర్తింపు వచ్చే అవకాశం", hard: "పని ఒత్తిడి, ఉద్యోగ మార్పులు లేదా పై అధికారులతో విభేదాలు" },
    profession: { good: "మీ రంగంలో ఎదుగుదల, కొత్త అవకాశాలు", hard: "నెమ్మదైన ఎదుగుదల లేదా వృత్తి దిశను మళ్ళీ ఆలోచించాల్సిన సమయం" },
    wealth: { good: "ఆదాయం, పొదుపు పెరుగుతాయి; ఆస్తుల కొనుగోలుకు అనుకూలం", hard: "ఖర్చులు పెరగడం, అప్పులు లేదా డబ్బు నిలిచిపోవడం" },
    marriage: { good: "వివాహం, నిశ్చితార్థం లేదా స్థిరమైన సంబంధం కలిగే అవకాశం (ఇంకా వివాహం కాకపోతే)", hard: "వివాహ విషయాల్లో ఆలస్యాలు లేదా అపార్థాలు" },
    marriedLife: { good: "సామరస్యం, అనుబంధం, కుటుంబంలో శుభకార్యాలు", hard: "జీవిత భాగస్వామితో గొడవలు లేదా దూరం; ఓర్పు అవసరం" },
    children: { good: "సంతాన ప్రాప్తి లేదా పిల్లల ద్వారా శుభవార్తలు", hard: "పిల్లల విషయంలో ఆందోళన, ఆలస్యం లేదా ఆరోగ్య జాగ్రత్త" },
    foreign: { good: "విదేశీ ప్రయాణం లేదా విదేశాలకు వెళ్ళే అవకాశం", hard: "వీసా ఆలస్యాలు లేదా ఇంటికి దూరంగా కష్ట సమయం" },
    health: { good: "మంచి శక్తి, త్వరగా కోలుకోవడం", hard: "ఆరోగ్యంపై శ్రద్ధ అవసరం; క్రమం తప్పకుండా పరీక్షలు చేయించుకోండి" },
    property: { good: "ఇల్లు, భూమి లేదా వాహనం కొనుగోలుకు అనుకూలం", hard: "ఆస్తి వివాదాలు, మరమ్మతులు లేదా ఇంటి ఖర్చులు" },
    parents: { good: "తల్లిదండ్రుల సహకారం, వారితో మంచి సమయం", hard: "తల్లిదండ్రుల ఆరోగ్యం లేదా వారితో విభేదాల విషయంలో జాగ్రత్త" },
    siblings: { good: "తోబుట్టువుల సహాయం; చిన్న ప్రయాణాలు, ధైర్యమైన ప్రయత్నాలు ఫలిస్తాయి", hard: "తోబుట్టువులతో విభేదాలు; రిస్క్ ఉన్న పనులు వద్దు" },
    spirituality: { good: "తీర్థయాత్రలు, మనశ్శాంతి, ఆధ్యాత్మిక ఎదుగుదల", hard: "సందేహాలు, నిర్లిప్తత లేదా ఏదో కోల్పోయిన భావన" },
  },
  role: {
    lord: (p, o, t) => `${p} మీ ${o} భావానికి (${t}) అధిపతి`,
    karaka: (p, S) => `${p} ${S} విషయానికి సహజ కారకుడు`,
    occupant: (p, o, t) => `${p} మీ ${o} భావంలో (${t}) ఉన్నాడు`,
  },
  period: (lords) => `${lords} దశ`,
  age: (a, b) => a === b ? `వయస్సు ${a}` : `వయస్సు ${a}–${b}`,
  heads: {
    good: "మీకు మంచి విషయాలు", bad: "జాగ్రత్తగా ఉండవలసినవి", timing: "దీనికి ముఖ్యమైన సంవత్సరాలు", why: "ఎందుకు? గ్రహ వివరాలు చూడండి ▸", hideWhy: "గ్రహ వివరాలు దాచు ▴", now: "ఇప్పుడు", whyGood: "సహాయపడే అంశాలు", whyBad: "సవాలు చేసే అంశాలు", past: "గతంలో (పుట్టినప్పటి నుండి)", future: "రాబోయేవి", goodYears: "దీనికి మంచి సంవత్సరాలు", hardYears: "జాగ్రత్తగా ఉండవలసిన సంవత్సరాలు", noneYet: "లేవు",
    timeline: "ఏమి, ఎప్పుడు జరగవచ్చు", earlier: "గతంలో",
    overallTitle: "మీ ముఖ్యమైన రాబోయే సంవత్సరాలు", overallIntro: "రాబోయే ప్రతి దశ, అది సహాయపడే జీవిత విషయాలు, జాగ్రత్త అవసరమైనవి. వివరాలు కింద ప్రతి విభాగంలో ఉన్నాయి.",
    goodFor: "వీటికి మంచిది", careFor: "వీటిలో జాగ్రత్త", noTimeline: "రాబోయే సంవత్సరాల్లో ఈ విషయానికి బలమైన దశలు లేవు — ఫలితాలు నిలకడైన కృషితో వస్తాయి.",
  },
};

const taStrong: Record<S, S> = { sun: "உங்கள் தன்னம்பிக்கையும் தலைமைப் பண்பும்", moon: "உங்கள் மன சமநிலையும் அக்கறையும்", mars: "உங்கள் சக்தியும் தைரியமும்", mercury: "உங்கள் கூர்மையான அறிவும் பேச்சுத்திறனும்", jupiter: "ஞானம், நல்ல வழிகாட்டல், அதிர்ஷ்டம்", venus: "கவர்ச்சி, சுகம், இணக்கம்", saturn: "உங்கள் ஒழுக்கமும் விடாமுயற்சியும்", ketu: "உங்கள் ஆழ்ந்த உள்ளுணர்வு", rahu: "உங்கள் துணிச்சலான லட்சியம்" };
const taWeak: Record<S, [S, S]> = { sun: ["தன்னம்பிக்கைக் குறைவு", "அதை வேண்டுமென்றே வளர்த்துக்கொள்ளுங்கள்"], moon: ["கவலையும் மனநிலை மாற்றங்களும்", "ஓய்வும் அமைதியான வழக்கமும் உதவும்"], mars: ["கோபம் அல்லது குறைந்த சக்தி", "தொடர் உடற்பயிற்சி உதவும்"], mercury: ["கவனக் குறைவு அல்லது தெளிவற்ற பேச்சு", "திட்டமிட்டு எழுதி வையுங்கள்"], jupiter: ["நல்ல வழிகாட்டல் இல்லாமை", "ஆலோசகர்களைக் கவனமாகத் தேர்ந்தெடுங்கள்"], venus: ["உறவுகளில் உரசல் அல்லது அதிகச் செலவு", "சமநிலையைக் கடைப்பிடியுங்கள்"], saturn: ["தாமதங்களும் கனமான பொறுப்புகளும்", "தொடர்ந்து நிதானமாக முன்னேறுங்கள்"], ketu: ["ஆர்வக் குறைவு", "தெளிவான இலக்குகளை வையுங்கள்"], rahu: ["குழப்பம் அல்லது அமைதியின்மை", "செயல்படும் முன் உண்மைகளைச் சரிபாருங்கள்"] };

const ta: PlainCopy = {
  via: ["உங்கள் சொந்த முயற்சி, ஆளுமை", "குடும்ப ஆதரவு, சேமிப்பு", "உங்கள் தைரியம், முன்முயற்சி, பேச்சுத்திறன்", "வீடு, தாய், நிலையான அடித்தளம்", "உங்கள் அறிவு, படைப்பாற்றல், நல்ல முடிவுகள்", "கடின உழைப்பு, சேவை, போட்டியில் வெற்றி", "உங்கள் துணை, வாழ்க்கைத் துணை, மக்களுடனான தொடர்பு", "திடீர் திருப்பங்கள், ஆராய்ச்சி, மறைவான விஷயங்கள்", "அதிர்ஷ்டம், பெரியோர், ஆசிரியர்கள், நம்பிக்கை", "உங்கள் தொழில், புகழ்", "நண்பர்கள், தொடர்புகள், நிலையான லாபம்", "பயணம், வெளிநாடு அல்லது செலவு"],
  subject: { self: "உங்கள் ஆளுமை, வாழ்க்கைப் பாதை", education: "உங்கள் கல்வி", career: "உங்கள் வேலை", profession: "உங்கள் தொழில்", wealth: "உங்கள் பணம், சேமிப்பு", marriage: "உங்கள் திருமணம்", marriedLife: "உங்கள் திருமண வாழ்க்கை", children: "குழந்தைகள்", foreign: "வெளிநாட்டு வாழ்க்கை", health: "உங்கள் ஆரோக்கியம்", property: "வீடு, சொத்து", parents: "உங்கள் பெற்றோர்", siblings: "உங்கள் உடன்பிறந்தோர்", spirituality: "உங்கள் ஆன்மீக வாழ்க்கை" },
  lordGood: (via, S) => `${S} விஷயத்தில் எல்லாம் நன்றாக நடக்கும்; வெற்றி முக்கியமாக ${via} மூலம் வரும்.`,
  lordOwn: (S) => `${S} விஷயம் உங்கள் ஜாதகத்தில் நன்கு பாதுகாக்கப்பட்டுள்ளது — நிலையாகவும் உங்கள் கட்டுப்பாட்டிலும் இருக்கும்.`,
  lordViparita: (S) => `${S} விஷயத்தில் வரும் பிரச்சினைகள் தானாகவே சரியாகும், சில நேரம் எதிர்பாராத லாபமாகவும் மாறும்.`,
  lordHard: (via, S) => `${S} விஷயத்தில் சில தாமதங்கள் அல்லது போராட்டங்கள் வரலாம், பெரும்பாலும் ${via} தொடர்பாக.`,
  lordExalted: (S) => `${S} விஷயத்துக்கு விதிவிலக்கான பலம் உண்டு — இது உங்கள் வாழ்க்கையின் சிறப்பம்சமாகலாம்.`,
  lordDebil: (S) => `${S} விஷயத்தில் பலன்கள் கூடுதல் முயற்சி, பொறுமையுடன் மட்டுமே வரும்; முதல் தோல்வியிலேயே கைவிடாதீர்கள்.`,
  lordCombust: (S) => `${S} விஷயத்தில் உங்கள் முயற்சி முதலில் கவனிக்கப்படாமல் போகலாம் — அதை வெளிப்படையாகக் காட்டுங்கள்.`,
  gift: {
    jupiter: (S) => `${S} விஷயத்தில் இயல்பான பாதுகாப்பு உண்டு; பெரியோரும் நல்ல ஆலோசனையும் உதவும்.`,
    venus: (S) => `${S} விஷயத்தில் சுகமும் இணக்கமும் உண்டு; விஷயங்கள் சுமுகமாக நடக்கும்.`,
    mercury: (S) => `${S} விஷயத்தில் உங்கள் அறிவும் நல்ல பேச்சுத்திறனும் பெரிதும் உதவும்.`,
    moon: (S) => `${S} விஷயத்தில் மக்கள் உங்களை அன்புடன் ஆதரிப்பர்; இதை மனதோடு கையாள்வீர்கள்.`,
  },
  friction: {
    saturn: (S) => `${S} விஷயத்தில் வேலைகள் மெதுவாக அல்லது கனமாக நகரலாம்; பொறுமையும் தொடர் உழைப்பும்தான் தீர்வு.`,
    mars: (S) => `${S} விஷயத்தில் சண்டை, அவசரம் வரலாம்; அமைதியாக இருங்கள், அவசர முடிவுகள் வேண்டாம்.`,
    rahu: (S) => `${S} விஷயத்தில் குழப்பம் அல்லது வழக்கத்திற்கு மாறான சூழல்கள் வரலாம்; முதலில் உண்மைகளைச் சரிபாருங்கள்.`,
    ketu: (S) => `${S} விஷயத்தில் பற்றின்மை அல்லது சிறு இழப்புகள் வரலாம்; ஈடுபாட்டுடன் இருங்கள்.`,
    sun: (S) => `${S} விஷயத்தில் அகங்கார மோதல்கள் வரலாம்; அடக்கமாக இருங்கள்.`,
  },
  occWeak: (S) => `${S} விஷயத்தில் சிறிது உதவி உண்டு ஆனால் பலவீனமானது; அதிர்ஷ்டத்தை மட்டும் நம்பாதீர்கள்.`,
  occUpachaya: (S) => `${S} விஷயத்தில் உங்கள் கடின உழைப்புக்கு நல்ல பலன் கிடைக்கும்; காலப்போக்கில் வலுவடையும்.`,
  aspJupiter: (S) => `${S} விஷயத்தில் பாதுகாப்பு உண்டு — நல்ல ஆலோசனையால் பிரச்சினைகள் தீரும்.`,
  aspSaturn: (S) => `${S} விஷயத்தில் வேலைகள் நீங்கள் எதிர்பார்ப்பதைவிட அதிக நேரம் எடுக்கலாம்; பொறுமை பலன் தரும்.`,
  aspMars: (S) => `${S} விஷயத்தில் சண்டைகளையும் அவசர முடிவுகளையும் தவிருங்கள்.`,
  savGood: (S) => `${S} விஷயத்துக்கான கிரகங்களின் ஒட்டுமொத்த ஆதரவு சராசரியைவிட அதிகம்.`,
  savWeak: (S) => `${S} விஷயத்துக்கான கிரகங்களின் ஒட்டுமொத்த ஆதரவு சராசரியைவிடக் குறைவு; எனவே தொடர் முயற்சி மிக முக்கியம்.`,
  strong: (p, S) => `${S} விஷயத்தில் ${taStrong[p] ?? "உங்கள் பலங்கள்"} உங்கள் பலம்.`,
  weak: (p, S) => `${S} விஷயத்தில் ${(taWeak[p] ?? ["சிறிது பலவீனம்", "பொறுமையாக இருங்கள்"])[0]} தடையாகலாம் — ${(taWeak[p] ?? ["", "பொறுமையாக இருங்கள்"])[1]}.`,
  vargaGood: (S) => `${S} விஷயத்துக்கான சிறப்பு வர்க்கச் சக்கரத்தைப் பார்த்தால் இது வலுவானது என்று உறுதியாகிறது.`,
  vargaBad: (S) => `${S} விஷயத்துக்கான சிறப்பு வர்க்கச் சக்கரத்தைப் பார்த்தால் இதற்குக் கூடுதல் கவனம் தேவை என்று தெரிகிறது.`,
  vargaMixed: (S) => `${S} விஷயத்துக்கான சிறப்பு வர்க்கச் சக்கரத்தைப் பார்த்தால் கலவையான பலன்கள் தெரிகின்றன.`,
  mangal: "திருமணத்திற்கு முன் கவனமான ஜாதகப் பொருத்தம் பார்ப்பது நல்லது (செவ்வாய் தோஷம் உள்ளது).",
  foreign: {
    f12: "வெளிநாட்டுடன் வலுவான தொடர்பு உண்டு — ஏதாவது ஒரு கட்டத்தில் வெளிநாட்டுப் பயணம் அல்லது வேலைக்கு வாய்ப்பு அதிகம்.",
    f9: "உங்கள் வாழ்க்கையில் நீண்ட பயணங்களும் தொலைதூர வாய்ப்புகளும் வரும்.",
    f4: "வாழ்க்கையின் பெரும்பகுதி பிறந்த இடத்தை விட்டு வாழலாம்.",
    f7: "வெளிநாட்டுத் துணை, வாழ்க்கைத் துணை அல்லது வியாபாரத் தொடர்பு சாத்தியம்.",
    f1: "புதிய இடங்களால் ஈர்க்கப்படுவீர்கள், அதிகம் பயணிக்கலாம்.",
    rahu: "வெளிநாட்டுக் கலாச்சாரம், தொழில்நுட்பம் அல்லது சர்வதேச நிறுவனங்களில் ஆர்வம் இருக்கும்.",
    moon: "உங்கள் மனம் தொலைதூர நாடுகளை நோக்கி ஈர்க்கப்படும்; வீட்டை விட்டு வாழ்வது பிடிக்கலாம்.",
    p12: "உங்கள் வாழ்க்கையில் செலவுகளும் வெளிநாட்டுத் தொடர்புகளும் முக்கியமாக இருக்கும்.",
    none: "வெளிநாட்டில் குடியேறும் அறிகுறிகள் குறைவு; உங்கள் வளர்ச்சி பெரும்பாலும் சொந்த நாட்டில்.",
  },
  suits: (fields) => `உங்களுக்குப் பொருந்துபவை: ${fields}.`,
  events: {
    self: { good: "தன்னம்பிக்கை, அங்கீகாரம், புதிய தொடக்கங்கள்", hard: "சக்திக் குறைவு, சுய சந்தேகம் அல்லது நிதானிக்க வேண்டிய தேவை" },
    education: { good: "தேர்வுகள், சேர்க்கை, உயர்கல்வி நன்றாக நடக்கும்", hard: "கவனச் சிதறல், படிப்பில் இடைவெளி அல்லது கூடுதல் முயற்சி தேவை" },
    career: { good: "புதிய வேலை, பதவி உயர்வு அல்லது அங்கீகாரம் கிடைக்க வாய்ப்பு", hard: "வேலைச் சுமை, வேலை மாற்றம் அல்லது மேலதிகாரிகளுடன் மோதல்" },
    profession: { good: "உங்கள் துறையில் வளர்ச்சி, புதிய வாய்ப்புகள்", hard: "மெதுவான வளர்ச்சி அல்லது தொழில் திசையை மறுபரிசீலனை செய்யும் காலம்" },
    wealth: { good: "வருமானமும் சேமிப்பும் உயரும்; சொத்து வாங்க ஏற்றது", hard: "அதிகச் செலவு, கடன் அல்லது பணம் முடங்குதல்" },
    marriage: { good: "திருமணம், நிச்சயதார்த்தம் அல்லது உறுதியான உறவுக்கு வாய்ப்பு (இன்னும் திருமணமாகவில்லை என்றால்)", hard: "திருமண விஷயங்களில் தாமதம் அல்லது தவறான புரிதல்" },
    marriedLife: { good: "இணக்கம், நெருக்கம், குடும்பத்தில் மகிழ்ச்சியான நிகழ்வுகள்", hard: "வாழ்க்கைத் துணையுடன் சண்டை அல்லது இடைவெளி; பொறுமை தேவை" },
    children: { good: "குழந்தைப் பேறு அல்லது குழந்தைகள் மூலம் நல்ல செய்தி", hard: "குழந்தைகள் பற்றிய கவலை, தாமதம் அல்லது ஆரோக்கியக் கவனம்" },
    foreign: { good: "வெளிநாட்டுப் பயணம் அல்லது வெளிநாடு செல்ல வாய்ப்பு", hard: "விசா தாமதம் அல்லது வீட்டை விட்டுக் கடினமான காலம்" },
    health: { good: "நல்ல சக்தி, விரைவான குணமடைதல்", hard: "ஆரோக்கியத்தில் கவனம் தேவை; தொடர்ந்து பரிசோதனை செய்யுங்கள்" },
    property: { good: "வீடு, நிலம் அல்லது வாகனம் வாங்க ஏற்றது", hard: "சொத்துத் தகராறு, பழுது அல்லது வீட்டுச் செலவுகள்" },
    parents: { good: "பெற்றோரின் ஆதரவு, அவர்களுடன் நல்ல நேரம்", hard: "பெற்றோரின் ஆரோக்கியம் அல்லது அவர்களுடனான வேறுபாடுகளில் கவனம்" },
    siblings: { good: "உடன்பிறந்தோரின் உதவி; குறுகிய பயணங்கள், துணிச்சலான முயற்சிகள் வெற்றி", hard: "உடன்பிறந்தோருடன் வேறுபாடு; ஆபத்தான முயற்சிகள் வேண்டாம்" },
    spirituality: { good: "தீர்த்த யாத்திரை, மன அமைதி, ஆன்மீக வளர்ச்சி", hard: "சந்தேகம், பற்றின்மை அல்லது இழப்பு உணர்வு" },
  },
  role: {
    lord: (p, o, t) => `${p} உங்கள் ${o} பாவத்தின் (${t}) அதிபதி`,
    karaka: (p, S) => `${p} ${S} விஷயத்துக்கு இயற்கைக் காரகர்`,
    occupant: (p, o, t) => `${p} உங்கள் ${o} பாவத்தில் (${t}) உள்ளார்`,
  },
  period: (lords) => `${lords} தசை`,
  age: (a, b) => a === b ? `வயது ${a}` : `வயது ${a}–${b}`,
  heads: {
    good: "உங்களுக்கு நல்லவை", bad: "கவனமாக இருக்க வேண்டியவை", timing: "இதற்கு முக்கியமான ஆண்டுகள்", why: "ஏன்? கிரக விவரங்களைப் பார்க்கவும் ▸", hideWhy: "கிரக விவரங்களை மறை ▴", now: "இப்போது", whyGood: "ஆதரவான அம்சங்கள்", whyBad: "சவாலான அம்சங்கள்", past: "கடந்தவை (பிறந்தது முதல்)", future: "வருபவை", goodYears: "இதற்கு நல்ல ஆண்டுகள்", hardYears: "கவனமாக இருக்க வேண்டிய ஆண்டுகள்", noneYet: "இல்லை",
    timeline: "என்ன, எப்போது நடக்கலாம்", earlier: "முன்பு",
    overallTitle: "உங்கள் முக்கியமான வரும் ஆண்டுகள்", overallIntro: "வரும் ஒவ்வொரு தசையும், அது உதவும் வாழ்க்கைப் பகுதிகளும் கவனம் தேவைப்படுபவையும். விவரங்கள் கீழே ஒவ்வொரு பகுதியிலும் உள்ளன.",
    goodFor: "இவற்றுக்கு நல்லது", careFor: "இவற்றில் கவனம்", noTimeline: "வரும் ஆண்டுகளில் இப்பகுதிக்கு வலுவான தசைகள் இல்லை — பலன்கள் தொடர் முயற்சியால் வரும்.",
  },
};

const COPY: Record<Locale, PlainCopy> = { en, te, ta };
export const plainCopy = (locale: Locale) => COPY[locale];
