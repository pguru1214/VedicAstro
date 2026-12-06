// Words for the life-area verdicts, dasha period readings and transit readings (en / te / ta).
import type { Locale } from "./api";
import type { Verdict } from "./planet-reading";

export type AreaKey = "self" | "education" | "career" | "profession" | "wealth" | "marriage" | "marriedLife" | "children"
  | "foreign" | "health" | "property" | "parents" | "siblings" | "spirituality";
type Area = { title: string; what: string; good: string; mixed: string; hard: string; tip: string };
type S = string;
type Kind = "good" | "bad" | "mixed";

export type LifeCopy = {
  houseTopic: string[]; verdict: Record<Verdict, string>; now: string;
  foreignLikely: { high: string; some: string; low: string };
  areas: Record<AreaKey, Area>;
  fields: Record<string, string>;
  ui: {
    tab: string; intro: string; goodHead: string; badHead: string; timingHead: string; tipHead: string; disclaimer: string;
    dashaIntro: string; nowHead: string; comingHead: string; mahaHead: string; improves: string; care: string;
    transitHead: string; transitIntro: string; slowHead: string; fastHead: string; showMore: string; showLess: string;
    yearTab: string; yearIntro: string; prevYear: string; nextYear: string; thisYear: string; loading: string;
    prevDay: string; nextDay: string; today: string; pickDate: string; yearMeans: (y: number) => string; panchTitle: string;
  };
  r: {
    lordOwn: (p: S, h: S) => S; lordGood: (p: S, h: S, at: S) => S; lordViparita: (p: S, h: S, at: S) => S; lordHard: (p: S, h: S, at: S) => S;
    lordExalted: (p: S, h: S, sign: S) => S; lordDebil: (p: S, h: S, sign: S) => S; lordCombust: (p: S, h: S) => S;
    occBenefic: (p: S, h: S) => S; occWeak: (p: S, h: S) => S; occUpachaya: (p: S, h: S) => S; occMalefic: (p: S, h: S) => S;
    aspJupiter: (h: S) => S; aspMalefic: (p: S, h: S) => S; savGood: (h: S, n: number) => S; savWeak: (h: S, n: number) => S;
    karakaGood: (p: S, area: S, at: S) => S; karakaWeak: (p: S, area: S, at: S) => S;
    lagnaLordStrong: (p: S, at: S) => S; lagnaLordWeak: (p: S, at: S) => S;
    varga: (factor: number, area: S, label: S) => S; mangal: S;
    f12Lord: (p: S, at: S) => S; f9Lord: (p: S) => S; f4Lord: (p: S, at: S) => S; f7Lord: (p: S) => S; f1Lord: (p: S, at: S) => S;
    fRahu: (at: S) => S; fMoon: S; fPlanets12: (list: S) => S; fNone: S;
    profIn10: (p: S) => S; prof10Lord: (p: S, at: S) => S; profD10: (p: S) => S; profStrongest: (p: S, at: S) => S; profNote: S;
  };
  d: {
    mahaRole: S; antarRole: S;
    lord: (p: S, role: S, owned: S, placed: S, kind: Kind) => S;
    node: (p: S, role: S, placed: S, signLord: S, kind: Kind) => S;
    friction: (a: S, m: S, d: S) => S; harmony: (a: S, m: S, d: S) => S;
    summary: Record<Verdict, S>;
  };
  t: {
    where: (p: S, sign: S, d: S, topic: S, duration: S) => S;
    good: (fx: S, topic: S) => S; bad: (fx: S, topic: S) => S; blocked: (fx: S, by: S) => S; neutral: S;
    effect: Record<string, { good: S; bad: S }>; duration: Record<string, S>;
  };
};

const en: LifeCopy = {
  houseTopic: ["self & health", "money & family", "courage & siblings", "home, mother & property", "children & studies", "health, debts & daily work", "marriage & partners", "sudden events & inheritance", "luck, father & higher studies", "career & status", "income & gains", "expenses & foreign lands"],
  verdict: { excellent: "Very strong", good: "Good", mixed: "Mixed", care: "Needs effort", challenging: "Needs patience" },
  now: "running now",
  foreignLikely: { high: "Strong chance", some: "Some chance", low: "Low chance" },
  areas: {
    self: { title: "You as a person", what: "Your nature, confidence, body and the general direction of your life.", good: "You have a strong base: good confidence and the ability to shape your own life.", mixed: "You have real strengths, with a few inner doubts or ups and downs to manage.", hard: "Your confidence and energy may need conscious building; life improves steadily as you take care of yourself.", tip: "Keep a steady daily routine and work on one personal strength at a time." },
    education: { title: "Education", what: "Schooling, learning ability, higher studies and degrees.", good: "Studies are well supported: you learn well and can reach good qualifications.", mixed: "You can study well, but focus or circumstances may break the flow at times.", hard: "Studies may face breaks, distractions or changes of subject; steady effort and a good teacher help a lot.", tip: "Study in a fixed routine, pick subjects that suit your strong planets (see Profession), and ask for guidance early." },
    career: { title: "Job & career", what: "Your work, position, promotions, recognition and stability in a job.", good: "Career is a strong area: you can rise to a good position and be respected for your work.", mixed: "Career grows, but with some changes, competition or slower phases.", hard: "Career needs patience: progress may come after delays, changes or extra effort, and is steady once settled.", tip: "Build one skill deeply, keep good relations with seniors, and avoid quitting in anger." },
    profession: { title: "Profession that suits you", what: "The kind of work your chart points to, based on the planets linked to your 10th house (career).", good: "These fields match the planets that shape your career.", mixed: "", hard: "", tip: "Choose the field you enjoy most from this list; the chart shows tendencies, your interest decides." },
    wealth: { title: "Money & wealth", what: "Earnings, savings, family wealth and gains.", good: "Money is well supported: you can earn well and build savings over time.", mixed: "Income comes, but savings need discipline; there can be ups and downs.", hard: "Money may come with effort and spending can be high; careful saving makes a big difference.", tip: "Save a fixed part of every income first, and avoid risky loans or quick-money schemes." },
    marriage: { title: "Marriage", what: "Getting married, the kind of partner and the timing.", good: "Marriage is well supported: a good partner and a timely marriage are likely.", mixed: "Marriage happens, though there may be some delay or a few hurdles in finding the right match.", hard: "Marriage may come later or after some hurdles; patience and careful matching are important.", tip: "Do proper horoscope matching (Kundli matching tab) and give importance to understanding over hurry." },
    marriedLife: { title: "Married life", what: "Harmony with your spouse, family life after marriage and long-term bond.", good: "Married life tends to be harmonious, with mutual support.", mixed: "Married life has love and some differences; open talk keeps it strong.", hard: "Married life needs care: differences, distance or pressure can come; patience and respect protect the bond.", tip: "Talk openly, share responsibilities, and do not let ego or in-laws decide your disputes." },
    children: { title: "Children", what: "Having children, their wellbeing and your bond with them.", good: "The chart supports children and a good bond with them.", mixed: "Children are indicated, with some delay or worries at times.", hard: "Children may come after delays or need extra care; medical advice and patience help.", tip: "Plan with a doctor's guidance; spend quality time with children and support their studies." },
    foreign: { title: "Foreign travel & settlement", what: "Chances of going abroad for study, work or settling there.", good: "Your chart shows clear signs of foreign travel or living abroad.", mixed: "Foreign travel is possible, mostly short-term or for work.", hard: "Few signs of foreign settlement; your growth is more likely in your own country, though short trips are possible.", tip: "If you want to go abroad, prepare during the periods listed below." },
    health: { title: "Health (general)", what: "Overall vitality and resistance. This is not a medical forecast.", good: "Generally good vitality and recovery.", mixed: "Health is fine overall; watch stress and routine.", hard: "Energy may dip at times; regular check-ups, sleep and exercise matter more for you.", tip: "Sleep on time, exercise lightly every day, and get regular medical check-ups." },
    property: { title: "Home, vehicles & property", what: "Owning a house, land, vehicles and peace at home.", good: "Good chances of owning property and a comfortable home.", mixed: "Property comes, possibly with loans, delays or repairs.", hard: "Property may need extra effort or come later; check papers carefully before buying.", tip: "Buy property only with clear documents, and avoid heavy loans in difficult periods." },
    parents: { title: "Parents", what: "Your father (9th house, Sun) and mother (4th house, Moon) and their support.", good: "Parents are supportive and you benefit from their guidance.", mixed: "Good bond with parents, with occasional differences or worries about their health.", hard: "There may be distance, differences or worries related to parents; patience and care help.", tip: "Spend time with your parents and help them with practical needs." },
    siblings: { title: "Siblings & courage", what: "Brothers, sisters, friends, courage and your own initiative.", good: "Good courage and support from siblings or friends.", mixed: "Some support from siblings, with occasional disagreements.", hard: "You may need to rely more on yourself; relations with siblings need patience.", tip: "Take initiative yourself and keep money matters with siblings clear." },
    spirituality: { title: "Luck, faith & spirituality", what: "Good fortune, faith, inner peace and spiritual growth.", good: "Good fortune and a natural pull towards faith and inner growth.", mixed: "Luck comes with effort; spiritual interest grows with age.", hard: "Luck may feel slow; your own effort and a calm routine bring results.", tip: "Spend a few quiet minutes daily in prayer, meditation or reflection." },
  },
  fields: {
    sun: "government jobs, administration, management, medicine, politics",
    moon: "nursing, hospitality, food, public dealing, psychology, travel",
    mars: "engineering, defence, police, sports, surgery, real estate, technical work",
    mercury: "IT and software, accounts, writing, teaching, trade, media, communication",
    jupiter: "teaching, law, banking and finance, consulting, counselling",
    venus: "arts, design, fashion, media, entertainment, hotels, luxury goods",
    saturn: "technical and engineering work, construction, mining, oil, long-term service jobs, labour management",
    rahu: "technology, foreign companies, aviation, research, new and unusual fields",
    ketu: "research, programming, analysis, alternative medicine, spiritual work",
  },
  ui: {
    tab: "Life verdict", intro: "A verdict for each area of your life, built from all your charts. Each point says what to expect in simple words; tap “Why?” on a card to see the planets behind it.",
    goodHead: "What helps (and why)", badHead: "What needs care (and why)", timingHead: "When this area becomes active", tipHead: "What you can do",
    disclaimer: "These are traditional rules of thumb, not certainties. Your choices and effort matter most. Health points are not medical advice.",
    dashaIntro: "A dasha is a time period ruled by one planet. During it, that planet's good or bad promise in your chart becomes active, mostly in the houses it rules and sits in.",
    nowHead: "Your current period", comingHead: "Coming periods", mahaHead: "All main periods of your life", improves: "Likely to improve", care: "Needs care",
    transitHead: "Transits now (from your Moon sign)", transitIntro: "Planets keep moving in the sky. Where they move today, counted from your Moon sign, colours the present weeks and years. Slow planets (Saturn, Jupiter, Rahu, Ketu) matter most.",
    slowHead: "Slow planets — long-lasting effects", fastHead: "Fast planets — short effects (days or weeks)", showMore: "Show more ▸", showLess: "Show less ▴",
    yearTab: "Year ahead", yearIntro: "Predictions for any year from your chart: the dasha running that year, the big planet movements and important dates. Pick a year below.", prevYear: "◀ Earlier", nextYear: "Later ▶", thisYear: "This year", loading: "Preparing the year…",
    prevDay: "◀ Previous day", nextDay: "Next day ▶", today: "Today", pickDate: "Date", panchTitle: "Panchangam", yearMeans: (y) => `What ${y} means for you`,
  },
  r: {
    lordOwn: (p, h) => `${p} rules your ${h} house and sits in it — it protects and strengthens this area.`,
    lordGood: (p, h, at) => `${p}, ruler of your ${h} house, sits in your ${at} house, a strong house — this supports the area.`,
    lordViparita: (p, h, at) => `${p}, ruler of your ${h} house, sits in your ${at} house — a difficult house in another difficult house, which reduces the problems of this area.`,
    lordHard: (p, h, at) => `${p}, ruler of your ${h} house, sits in your ${at} house, a difficult house — this brings delays or struggle here.`,
    lordExalted: (p, h, sign) => `${p}, ruler of your ${h} house, is very strong (exalted) in ${sign}.`,
    lordDebil: (p, h, sign) => `${p}, ruler of your ${h} house, is weak (debilitated) in ${sign}, so results come with more effort.`,
    lordCombust: (p, h) => `${p}, ruler of your ${h} house, is too close to the Sun (combust), which hides some of its results.`,
    occBenefic: (p, h) => `${p}, a helpful planet, sits in your ${h} house and brings its blessings.`,
    occWeak: (p, h) => `${p} sits in your ${h} house but is weak (debilitated) there, so its help is limited.`,
    occUpachaya: (p, h) => `${p} sits in your ${h} house; tough planets do well here, giving drive and success through effort.`,
    occMalefic: (p, h) => `${p}, a tough planet, sits in your ${h} house and adds pressure, delays or friction.`,
    aspJupiter: (h) => `Jupiter looks at (aspects) your ${h} house — a protective, helpful influence.`,
    aspMalefic: (p, h) => `${p} looks at (aspects) your ${h} house, adding pressure or delay.`,
    savGood: (h, n) => `Your ${h} house has strong support in Ashtakavarga (${n} points; 28 is average).`,
    savWeak: (h, n) => `Your ${h} house has weak support in Ashtakavarga (${n} points; 28 is average).`,
    karakaGood: (p, area, at) => `${p}, the natural indicator of ${area.toLowerCase()}, is well placed in your ${at} house.`,
    karakaWeak: (p, area, at) => `${p}, the natural indicator of ${area.toLowerCase()}, is weak in your chart (in your ${at} house).`,
    lagnaLordStrong: (p, at) => `${p}, the ruler of your whole chart (Lagna lord), is well placed in your ${at} house.`,
    lagnaLordWeak: (p, at) => `${p}, the ruler of your whole chart (Lagna lord), is under pressure in your ${at} house.`,
    varga: (factor, area, label) => `Your detailed chart for ${area.toLowerCase()} (D${factor}) is rated: ${label}.`,
    mangal: "Mangal (Kuja) Dosha is present — traditionally checked during matching; it is balanced if the partner has it too.",
    f12Lord: (p, at) => `${p}, ruler of your 12th house (foreign lands), sits in your ${at} house — a classic sign of going abroad.`,
    f9Lord: (p) => `${p}, ruler of your 9th house (long journeys), sits in your 12th house (foreign lands).`,
    f4Lord: (p, at) => `${p}, ruler of your 4th house (homeland), sits in your ${at} house — a sign of living away from your birthplace.`,
    f7Lord: (p) => `${p}, ruler of your 7th house, sits in your 12th — foreign links through work partners or spouse.`,
    f1Lord: (p, at) => `${p}, ruler of your whole chart, sits in your ${at} house — you are drawn to distant places.`,
    fRahu: (at) => `Rahu, the planet of foreign things, sits in your ${at} house.`,
    fMoon: "Your Moon sits in the 12th house — the mind is drawn to distant lands.",
    fPlanets12: (list) => `${list} sit in your 12th house (foreign lands and expenses).`,
    fNone: "No strong foreign-travel combinations were found in your chart.",
    profIn10: (p) => `${p} sits in your 10th house (career)`,
    prof10Lord: (p, at) => `${p} rules your 10th house (career) and sits in your ${at}`,
    profD10: (p) => `${p} rules your career chart (D10)`,
    profStrongest: (p, at) => `${p} is the strongest planet in your chart (in your ${at} house)`,
    profNote: "These are tendencies from the chart, not the only options.",
  },
  d: {
    mahaRole: "main period", antarRole: "sub-period",
    lord: (p, role, owned, placed, kind) => kind === "good"
      ? `${p} (${role}) is well placed in your chart. It rules your ${owned} and sits in your ${placed}, so these matters tend to grow and go well now.`
      : kind === "bad"
        ? `${p} (${role}) is weak in your chart. It rules your ${owned} and sits in your ${placed}, so these matters can face delays, stress or extra work now.`
        : `${p} (${role}) gives mixed results. It rules your ${owned} and sits in your ${placed}: progress in these matters comes with some effort.`,
    node: (p, role, placed, signLord, kind) => `${p} (${role}) has no house of its own; it works through your ${placed} house and through ${signLord}, the lord of the sign it sits in. ${kind === "good" ? "Its results here are mostly helpful." : kind === "bad" ? "Expect sudden changes or confusion in these matters; go slowly." : "Results are mixed: sudden openings and sudden changes."}`,
    friction: (a, m, d) => `${a} sits ${d} from ${m} in your chart — the two planets do not work well together, so expect some friction in this sub-period.`,
    harmony: (a, m, d) => `${a} sits ${d} from ${m} in your chart — the two planets cooperate, which helps this sub-period.`,
    summary: {
      excellent: "Overall: a very good period. Use it for big steps — studies, job change, marriage, buying property.",
      good: "Overall: a supportive period. Push for growth in the matters above.",
      mixed: "Overall: a mixed period. Good results come with steady effort; avoid big risks.",
      care: "Overall: a period that needs care. Move slowly, save money and avoid quarrels.",
      challenging: "Overall: a testing period. Keep patience, avoid big risks and look after your health; it passes.",
    },
  },
  t: {
    where: (p, sign, d, topic, duration) => `${p} is moving through ${sign}, your ${d} house from the Moon (${topic})${duration ? `, for ${duration}` : ""}.`,
    good: (fx, topic) => `This is favourable: expect ${fx} in matters of ${topic}.`,
    bad: (fx, topic) => `This is unfavourable: watch for ${fx} in matters of ${topic}.`,
    blocked: (fx, by) => `It would bring ${fx}, but ${by} blocks it (vedha), so the good effect is weaker.`,
    neutral: "Its effect here is neutral.",
    effect: {
      sun: { good: "recognition, energy and help from authorities", bad: "ego clashes, low energy or trouble with officials" },
      moon: { good: "a calm, happy mood", bad: "a restless or low mood" },
      mars: { good: "energy, courage and wins over rivals", bad: "anger, quarrels, haste and small accidents" },
      mercury: { good: "clear thinking, good communication and business gains", bad: "misunderstandings and nervous stress" },
      jupiter: { good: "growth, good news, help from elders, chances for marriage, children or money", bad: "slower growth, poor advice or overspending" },
      venus: { good: "comfort, love, pleasures and money", bad: "overspending and relationship friction" },
      saturn: { good: "steady progress, rewards for hard work and the settling of long problems", bad: "pressure, delays, extra responsibility and tiredness" },
      rahu: { good: "sudden opportunities, foreign links and bold gains", bad: "confusion, restlessness and risky choices" },
      ketu: { good: "spiritual insight and letting go of what is not needed", bad: "detachment, losses or lack of clarity" },
    },
    duration: { sun: "about a month", moon: "about 2 days", mars: "about 1½ months", mercury: "about 3–4 weeks", jupiter: "about a year", venus: "about a month", saturn: "about 2½ years", rahu: "about 1½ years", ketu: "about 1½ years" },
  },
};

const te: LifeCopy = {
  houseTopic: ["స్వయం, ఆరోగ్యం", "ధనం, కుటుంబం", "ధైర్యం, తోబుట్టువులు", "ఇల్లు, తల్లి, ఆస్తి", "సంతానం, చదువు", "ఆరోగ్యం, అప్పులు, రోజువారీ పని", "వివాహం, భాగస్వాములు", "ఆకస్మిక సంఘటనలు, వారసత్వం", "అదృష్టం, తండ్రి, ఉన్నత విద్య", "వృత్తి, హోదా", "ఆదాయం, లాభాలు", "ఖర్చులు, విదేశాలు"],
  verdict: { excellent: "చాలా బలం", good: "మంచిది", mixed: "మిశ్రమం", care: "కృషి అవసరం", challenging: "ఓర్పు అవసరం" },
  now: "ఇప్పుడు నడుస్తోంది",
  foreignLikely: { high: "బలమైన అవకాశం", some: "కొంత అవకాశం", low: "తక్కువ అవకాశం" },
  areas: {
    self: { title: "మీ వ్యక్తిత్వం", what: "మీ స్వభావం, ఆత్మవిశ్వాసం, శరీరం, జీవిత దిశ.", good: "మీకు బలమైన పునాది ఉంది: మంచి ఆత్మవిశ్వాసం, మీ జీవితాన్ని మీరే తీర్చిదిద్దుకునే శక్తి.", mixed: "మీకు నిజమైన బలాలు ఉన్నాయి; కొన్ని అంతర్గత సందేహాలు, ఎత్తుపల్లాలు సమతుల్యం చేసుకోవాలి.", hard: "ఆత్మవిశ్వాసం, శక్తిని ఉద్దేశపూర్వకంగా పెంచుకోవాలి; మిమ్మల్ని మీరు జాగ్రత్తగా చూసుకుంటే జీవితం క్రమంగా మెరుగవుతుంది.", tip: "నిలకడైన దినచర్య పాటించండి; ఒక్కో వ్యక్తిగత బలంపై ఒక్కోసారి పని చేయండి." },
    education: { title: "చదువు", what: "పాఠశాల, నేర్చుకునే శక్తి, ఉన్నత విద్య, డిగ్రీలు.", good: "చదువుకు మంచి మద్దతు ఉంది: బాగా నేర్చుకుని మంచి అర్హతలు పొందగలరు.", mixed: "బాగా చదవగలరు, కానీ కొన్నిసార్లు ఏకాగ్రత లేదా పరిస్థితులు అడ్డుపడవచ్చు.", hard: "చదువులో విరామాలు, ఆటంకాలు లేదా సబ్జెక్టు మార్పులు రావచ్చు; నిలకడైన కృషి, మంచి గురువు చాలా సహాయపడతారు.", tip: "నిర్ణీత సమయంలో చదవండి, మీ బలమైన గ్రహాలకు సరిపోయే సబ్జెక్టులు (వృత్తి విభాగం చూడండి) ఎంచుకోండి, ముందుగానే మార్గదర్శనం తీసుకోండి." },
    career: { title: "ఉద్యోగం, వృత్తి", what: "మీ పని, హోదా, పదోన్నతులు, గుర్తింపు, ఉద్యోగ స్థిరత్వం.", good: "వృత్తి బలమైన విషయం: మంచి హోదాకు ఎదిగి, పనికి గౌరవం పొందగలరు.", mixed: "వృత్తి పెరుగుతుంది, కానీ కొన్ని మార్పులు, పోటీ లేదా నెమ్మదైన దశలతో.", hard: "వృత్తిలో ఓర్పు అవసరం: ఆలస్యాలు, మార్పులు లేదా అదనపు శ్రమ తర్వాత పురోగతి వస్తుంది; స్థిరపడ్డాక నిలకడగా ఉంటుంది.", tip: "ఒక నైపుణ్యాన్ని లోతుగా నేర్చుకోండి, పై అధికారులతో మంచి సంబంధాలు ఉంచండి, కోపంలో ఉద్యోగం వదలకండి." },
    profession: { title: "మీకు సరిపోయే వృత్తి", what: "మీ 10వ భావం (వృత్తి)తో ముడిపడిన గ్రహాల ఆధారంగా మీ జాతకం సూచించే పని రకం.", good: "ఈ రంగాలు మీ వృత్తిని తీర్చిదిద్దే గ్రహాలకు సరిపోతాయి.", mixed: "", hard: "", tip: "ఈ జాబితాలో మీకు ఎక్కువ ఇష్టమైన రంగాన్ని ఎంచుకోండి; జాతకం ధోరణి చూపుతుంది, నిర్ణయం మీ ఆసక్తిది." },
    wealth: { title: "ధనం, సంపద", what: "సంపాదన, పొదుపు, కుటుంబ ఆస్తి, లాభాలు.", good: "ధనానికి మంచి మద్దతు: బాగా సంపాదించి కాలక్రమేణా పొదుపు పెంచుకోగలరు.", mixed: "ఆదాయం వస్తుంది, కానీ పొదుపుకు క్రమశిక్షణ అవసరం; ఎత్తుపల్లాలు ఉండవచ్చు.", hard: "ధనం శ్రమతో వస్తుంది, ఖర్చులు ఎక్కువగా ఉండవచ్చు; జాగ్రత్తగా పొదుపు చేస్తే పెద్ద తేడా వస్తుంది.", tip: "ప్రతి ఆదాయంలో ఒక నిర్ణీత భాగం ముందుగా పొదుపు చేయండి; ప్రమాదకర అప్పులు, త్వరిత లాభ పథకాలు నివారించండి." },
    marriage: { title: "వివాహం", what: "వివాహం జరగడం, భాగస్వామి స్వభావం, సమయం.", good: "వివాహానికి మంచి మద్దతు: మంచి భాగస్వామి, సకాలంలో వివాహం జరిగే అవకాశం ఎక్కువ.", mixed: "వివాహం జరుగుతుంది, కానీ సరైన సంబంధం దొరకడంలో కొంత ఆలస్యం లేదా అడ్డంకులు ఉండవచ్చు.", hard: "వివాహం ఆలస్యంగా లేదా కొన్ని అడ్డంకుల తర్వాత జరగవచ్చు; ఓర్పు, జాగ్రత్తగా పొంతన చూడటం ముఖ్యం.", tip: "సరైన జాతక పొంతన (జాతక పొంతన ట్యాబ్) చూడండి; తొందర కంటే అవగాహనకు ప్రాధాన్యం ఇవ్వండి." },
    marriedLife: { title: "వైవాహిక జీవితం", what: "జీవిత భాగస్వామితో సామరస్యం, వివాహం తర్వాత కుటుంబ జీవితం, దీర్ఘకాల బంధం.", good: "వైవాహిక జీవితం సామరస్యంగా, పరస్పర సహకారంతో ఉండే అవకాశం.", mixed: "వైవాహిక జీవితంలో ప్రేమ, కొన్ని భేదాలు రెండూ ఉంటాయి; మనసు విప్పి మాట్లాడితే బంధం బలంగా ఉంటుంది.", hard: "వైవాహిక జీవితానికి జాగ్రత్త అవసరం: భేదాలు, దూరం లేదా ఒత్తిడి రావచ్చు; ఓర్పు, గౌరవం బంధాన్ని కాపాడతాయి.", tip: "మనసు విప్పి మాట్లాడండి, బాధ్యతలు పంచుకోండి; అహంకారం లేదా బంధువులు మీ వివాదాలను నిర్ణయించనివ్వకండి." },
    children: { title: "సంతానం", what: "సంతానం కలగడం, వారి క్షేమం, వారితో మీ బంధం.", good: "జాతకం సంతానానికి, వారితో మంచి బంధానికి మద్దతు ఇస్తుంది.", mixed: "సంతానం సూచించబడింది, కొన్నిసార్లు ఆలస్యం లేదా ఆందోళనలతో.", hard: "సంతానం ఆలస్యంగా రావచ్చు లేదా అదనపు జాగ్రత్త అవసరం కావచ్చు; వైద్య సలహా, ఓర్పు సహాయపడతాయి.", tip: "వైద్యుని సలహాతో ప్రణాళిక చేయండి; పిల్లలతో నాణ్యమైన సమయం గడపండి, వారి చదువుకు తోడ్పడండి." },
    foreign: { title: "విదేశీ ప్రయాణం, స్థిరనివాసం", what: "చదువు, ఉద్యోగం కోసం విదేశాలకు వెళ్లడం లేదా అక్కడ స్థిరపడే అవకాశాలు.", good: "మీ జాతకంలో విదేశీ ప్రయాణం లేదా విదేశాల్లో నివాసానికి స్పష్టమైన సూచనలు ఉన్నాయి.", mixed: "విదేశీ ప్రయాణం సాధ్యమే, ఎక్కువగా స్వల్పకాలం లేదా పని కోసం.", hard: "విదేశీ స్థిరనివాసానికి సూచనలు తక్కువ; మీ ఎదుగుదల స్వదేశంలోనే ఎక్కువ, చిన్న ప్రయాణాలు సాధ్యమే.", tip: "విదేశాలకు వెళ్లాలనుకుంటే, కింద చూపిన కాలాల్లో సిద్ధం అవ్వండి." },
    health: { title: "ఆరోగ్యం (సాధారణం)", what: "మొత్తం శక్తి, రోగనిరోధక శక్తి. ఇది వైద్య అంచనా కాదు.", good: "సాధారణంగా మంచి శక్తి, త్వరగా కోలుకునే శక్తి.", mixed: "మొత్తంగా ఆరోగ్యం బాగుంటుంది; ఒత్తిడి, దినచర్య గమనించండి.", hard: "కొన్నిసార్లు శక్తి తగ్గవచ్చు; క్రమం తప్పని పరీక్షలు, నిద్ర, వ్యాయామం మీకు మరింత ముఖ్యం.", tip: "సమయానికి నిద్రపోండి, ప్రతిరోజూ తేలికపాటి వ్యాయామం చేయండి, క్రమంగా వైద్య పరీక్షలు చేయించుకోండి." },
    property: { title: "ఇల్లు, వాహనాలు, ఆస్తి", what: "ఇల్లు, భూమి, వాహనాలు కొనడం, ఇంట్లో ప్రశాంతత.", good: "ఆస్తి, సౌకర్యవంతమైన ఇల్లు కలిగే మంచి అవకాశాలు.", mixed: "ఆస్తి వస్తుంది, బహుశా అప్పులు, ఆలస్యాలు లేదా మరమ్మతులతో.", hard: "ఆస్తికి అదనపు శ్రమ అవసరం లేదా ఆలస్యంగా రావచ్చు; కొనే ముందు పత్రాలు జాగ్రత్తగా చూడండి.", tip: "స్పష్టమైన పత్రాలతోనే ఆస్తి కొనండి; కష్టకాలంలో పెద్ద అప్పులు చేయకండి." },
    parents: { title: "తల్లిదండ్రులు", what: "మీ తండ్రి (9వ భావం, సూర్యుడు), తల్లి (4వ భావం, చంద్రుడు), వారి మద్దతు.", good: "తల్లిదండ్రులు సహకరిస్తారు, వారి మార్గదర్శనం మీకు లాభిస్తుంది.", mixed: "తల్లిదండ్రులతో మంచి బంధం, అప్పుడప్పుడు భేదాలు లేదా వారి ఆరోగ్యంపై ఆందోళన.", hard: "తల్లిదండ్రులకు సంబంధించి దూరం, భేదాలు లేదా ఆందోళనలు ఉండవచ్చు; ఓర్పు, శ్రద్ధ సహాయపడతాయి.", tip: "తల్లిదండ్రులతో సమయం గడపండి, వారి అవసరాల్లో సహాయం చేయండి." },
    siblings: { title: "తోబుట్టువులు, ధైర్యం", what: "అన్నదమ్ములు, అక్కచెల్లెళ్లు, స్నేహితులు, ధైర్యం, స్వయం ప్రేరణ.", good: "మంచి ధైర్యం, తోబుట్టువులు లేదా స్నేహితుల సహకారం.", mixed: "తోబుట్టువుల నుండి కొంత సహకారం, అప్పుడప్పుడు భేదాభిప్రాయాలు.", hard: "మీపై మీరే ఎక్కువగా ఆధారపడాల్సి రావచ్చు; తోబుట్టువులతో సంబంధాలకు ఓర్పు అవసరం.", tip: "మీరే చొరవ తీసుకోండి; తోబుట్టువులతో డబ్బు విషయాలు స్పష్టంగా ఉంచండి." },
    spirituality: { title: "అదృష్టం, విశ్వాసం, ఆధ్యాత్మికత", what: "అదృష్టం, విశ్వాసం, మనశ్శాంతి, ఆధ్యాత్మిక ఎదుగుదల.", good: "మంచి అదృష్టం, విశ్వాసం మరియు అంతర్గత ఎదుగుదల వైపు సహజమైన మొగ్గు.", mixed: "అదృష్టం కృషితో వస్తుంది; వయసుతో ఆధ్యాత్మిక ఆసక్తి పెరుగుతుంది.", hard: "అదృష్టం నెమ్మదిగా అనిపించవచ్చు; మీ కృషి, ప్రశాంతమైన దినచర్య ఫలితాలు ఇస్తాయి.", tip: "ప్రతిరోజూ కొన్ని నిమిషాలు ప్రార్థన, ధ్యానం లేదా ఆత్మపరిశీలనలో గడపండి." },
  },
  fields: {
    sun: "ప్రభుత్వ ఉద్యోగాలు, పరిపాలన, నిర్వహణ, వైద్యం, రాజకీయాలు",
    moon: "నర్సింగ్, ఆతిథ్యం, ఆహార రంగం, ప్రజాసంబంధాలు, మనస్తత్వశాస్త్రం, ప్రయాణాలు",
    mars: "ఇంజనీరింగ్, రక్షణ దళాలు, పోలీసు, క్రీడలు, శస్త్రచికిత్స, రియల్ ఎస్టేట్, సాంకేతిక పని",
    mercury: "ఐటీ, సాఫ్ట్‌వేర్, అకౌంట్స్, రచన, బోధన, వ్యాపారం, మీడియా, కమ్యూనికేషన్",
    jupiter: "బోధన, న్యాయవాద వృత్తి, బ్యాంకింగ్, ఆర్థిక రంగం, సలహాదారు, కౌన్సెలింగ్",
    venus: "కళలు, డిజైన్, ఫ్యాషన్, మీడియా, వినోదం, హోటళ్లు, విలాస వస్తువులు",
    saturn: "సాంకేతిక, ఇంజనీరింగ్ పని, నిర్మాణం, గనులు, చమురు, దీర్ఘకాల సేవా ఉద్యోగాలు, కార్మిక నిర్వహణ",
    rahu: "సాంకేతికత, విదేశీ కంపెనీలు, విమానయానం, పరిశోధన, కొత్త, అసాధారణ రంగాలు",
    ketu: "పరిశోధన, ప్రోగ్రామింగ్, విశ్లేషణ, ప్రత్యామ్నాయ వైద్యం, ఆధ్యాత్మిక సేవ",
  },
  ui: {
    tab: "జీవిత తీర్పు", intro: "మీ అన్ని చక్రాల ఆధారంగా జీవితంలోని ప్రతి విషయానికి తీర్పు. ప్రతి అంశం మీకు ఏమి జరగవచ్చో సరళంగా చెబుతుంది; దాని వెనుక ఉన్న గ్రహాలు చూడాలంటే కార్డులోని “ఎందుకు?” నొక్కండి.",
    goodHead: "ఏది సహాయపడుతుంది (ఎందుకు)", badHead: "ఏది జాగ్రత్త కోరుతుంది (ఎందుకు)", timingHead: "ఈ విషయం ఎప్పుడు చురుకవుతుంది", tipHead: "మీరు ఏమి చేయవచ్చు",
    disclaimer: "ఇవి సంప్రదాయ నియమాలు మాత్రమే, నిశ్చయాలు కావు. మీ నిర్ణయాలు, కృషి అన్నింటికంటే ముఖ్యం. ఆరోగ్య అంశాలు వైద్య సలహా కావు.",
    dashaIntro: "దశ అంటే ఒక గ్రహం పాలించే కాలం. ఆ కాలంలో మీ జాతకంలో ఆ గ్రహం ఇచ్చే మంచి లేదా చెడు ఫలితాలు చురుకవుతాయి — ముఖ్యంగా అది అధిపతిగా ఉన్న, అది ఉన్న భావాల విషయాల్లో.",
    nowHead: "మీ ప్రస్తుత దశ", comingHead: "రాబోయే దశలు", mahaHead: "మీ జీవితంలోని అన్ని మహాదశలు", improves: "మెరుగయ్యే అవకాశం", care: "జాగ్రత్త అవసరం",
    transitHead: "ప్రస్తుత గోచారం (మీ చంద్ర రాశి నుండి)", transitIntro: "గ్రహాలు ఆకాశంలో కదులుతూ ఉంటాయి. ఈ రోజు అవి మీ చంద్ర రాశి నుండి ఏ భావంలో ఉన్నాయో అది ప్రస్తుత వారాలు, సంవత్సరాలపై ప్రభావం చూపుతుంది. నెమ్మదిగా కదిలే గ్రహాలు (శని, గురు, రాహు, కేతు) అత్యంత ముఖ్యం.",
    slowHead: "నెమ్మది గ్రహాలు — దీర్ఘకాల ప్రభావం", fastHead: "వేగమైన గ్రహాలు — స్వల్ప ప్రభావం (రోజులు, వారాలు)", showMore: "మరిన్ని చూపు ▸", showLess: "తక్కువ చూపు ▴",
    yearTab: "సంవత్సర ఫలం", yearIntro: "మీ జాతకం ఆధారంగా ఏ సంవత్సరానికైనా ఫలితాలు: ఆ సంవత్సరం నడిచే దశ, ముఖ్య గ్రహ సంచారాలు, ముఖ్యమైన తేదీలు. కింద సంవత్సరం ఎంచుకోండి.", prevYear: "◀ ముందువి", nextYear: "తర్వాతవి ▶", thisYear: "ఈ సంవత్సరం", loading: "సంవత్సర ఫలం సిద్ధమవుతోంది…",
    prevDay: "◀ ముందు రోజు", nextDay: "తర్వాతి రోజు ▶", today: "ఈ రోజు", pickDate: "తేదీ", panchTitle: "పంచాంగం", yearMeans: (y) => `${y} మీకు ఎలా ఉంటుంది`,
  },
  r: {
    lordOwn: (p, h) => `${p} మీ ${h} భావానికి అధిపతి, అదే భావంలో ఉన్నాడు — ఈ విషయాన్ని రక్షించి బలపరుస్తాడు.`,
    lordGood: (p, h, at) => `మీ ${h} భావాధిపతి ${p} బలమైన ${at} భావంలో ఉన్నాడు — ఇది ఈ విషయానికి మద్దతు ఇస్తుంది.`,
    lordViparita: (p, h, at) => `మీ ${h} భావాధిపతి ${p} ${at} భావంలో ఉన్నాడు — ఒక దుస్థానాధిపతి మరో దుస్థానంలో ఉండటం వల్ల ఈ విషయంలోని సమస్యలు తగ్గుతాయి.`,
    lordHard: (p, h, at) => `మీ ${h} భావాధిపతి ${p} కష్టమైన ${at} భావంలో ఉన్నాడు — ఇది ఇక్కడ ఆలస్యాలు లేదా శ్రమ తెస్తుంది.`,
    lordExalted: (p, h, sign) => `మీ ${h} భావాధిపతి ${p} ${sign}లో ఉచ్చస్థితిలో (చాలా బలంగా) ఉన్నాడు.`,
    lordDebil: (p, h, sign) => `మీ ${h} భావాధిపతి ${p} ${sign}లో నీచస్థితిలో (బలహీనంగా) ఉన్నాడు, కాబట్టి ఫలితాలు ఎక్కువ శ్రమతో వస్తాయి.`,
    lordCombust: (p, h) => `మీ ${h} భావాధిపతి ${p} సూర్యుడికి చాలా దగ్గరగా (అస్తంగతం) ఉన్నాడు, కొన్ని ఫలితాలు దాగి ఉంటాయి.`,
    occBenefic: (p, h) => `శుభగ్రహం ${p} మీ ${h} భావంలో ఉండి ఆశీస్సులు ఇస్తుంది.`,
    occWeak: (p, h) => `${p} మీ ${h} భావంలో ఉంది కానీ అక్కడ నీచస్థితిలో ఉంది, కాబట్టి దాని సహాయం పరిమితం.`,
    occUpachaya: (p, h) => `${p} మీ ${h} భావంలో ఉంది; ఇక్కడ పాప గ్రహాలు బాగా పనిచేస్తాయి — కృషి ద్వారా పట్టుదల, విజయం ఇస్తాయి.`,
    occMalefic: (p, h) => `పాప గ్రహం ${p} మీ ${h} భావంలో ఉండి ఒత్తిడి, ఆలస్యాలు లేదా ఘర్షణ తెస్తుంది.`,
    aspJupiter: (h) => `గురుడు మీ ${h} భావాన్ని చూస్తున్నాడు (దృష్టి) — రక్షణ, సహాయం ఇచ్చే ప్రభావం.`,
    aspMalefic: (p, h) => `${p} మీ ${h} భావాన్ని చూస్తున్నాడు (దృష్టి), ఒత్తిడి లేదా ఆలస్యం తెస్తాడు.`,
    savGood: (h, n) => `మీ ${h} భావానికి అష్టకవర్గలో బలమైన మద్దతు ఉంది (${n} పాయింట్లు; సగటు 28).`,
    savWeak: (h, n) => `మీ ${h} భావానికి అష్టకవర్గలో బలహీన మద్దతు ఉంది (${n} పాయింట్లు; సగటు 28).`,
    karakaGood: (p, area, at) => `${area}కు సహజ కారకుడు ${p} మీ ${at} భావంలో బాగా ఉన్నాడు.`,
    karakaWeak: (p, area, at) => `${area}కు సహజ కారకుడు ${p} మీ జాతకంలో బలహీనంగా ఉన్నాడు (${at} భావంలో).`,
    lagnaLordStrong: (p, at) => `మీ మొత్తం జాతకానికి అధిపతి (లగ్నాధిపతి) ${p} మీ ${at} భావంలో బాగా ఉన్నాడు.`,
    lagnaLordWeak: (p, at) => `మీ మొత్తం జాతకానికి అధిపతి (లగ్నాధిపతి) ${p} మీ ${at} భావంలో ఒత్తిడిలో ఉన్నాడు.`,
    varga: (factor, area, label) => `${area} కోసం మీ వివరమైన చక్రం (D${factor}) రేటింగ్: ${label}.`,
    mangal: "కుజ దోషం ఉంది — పొంతన సమయంలో సంప్రదాయంగా చూస్తారు; భాగస్వామికీ ఉంటే సమతుల్యమవుతుంది.",
    f12Lord: (p, at) => `మీ 12వ భావాధిపతి (విదేశాలు) ${p} మీ ${at} భావంలో ఉన్నాడు — విదేశీ ప్రయాణానికి స్పష్టమైన సూచన.`,
    f9Lord: (p) => `మీ 9వ భావాధిపతి (దూర ప్రయాణాలు) ${p} మీ 12వ భావంలో (విదేశాలు) ఉన్నాడు.`,
    f4Lord: (p, at) => `మీ 4వ భావాధిపతి (స్వదేశం) ${p} మీ ${at} భావంలో ఉన్నాడు — జన్మస్థలానికి దూరంగా నివసించే సూచన.`,
    f7Lord: (p) => `మీ 7వ భావాధిపతి ${p} మీ 12వ భావంలో ఉన్నాడు — వ్యాపార భాగస్వాములు లేదా జీవిత భాగస్వామి ద్వారా విదేశీ సంబంధాలు.`,
    f1Lord: (p, at) => `మీ లగ్నాధిపతి ${p} మీ ${at} భావంలో ఉన్నాడు — దూర ప్రాంతాలవైపు ఆకర్షణ.`,
    fRahu: (at) => `విదేశీ విషయాల గ్రహం రాహువు మీ ${at} భావంలో ఉన్నాడు.`,
    fMoon: "మీ చంద్రుడు 12వ భావంలో ఉన్నాడు — మనసు దూర దేశాలవైపు ఆకర్షితమవుతుంది.",
    fPlanets12: (list) => `${list} మీ 12వ భావంలో (విదేశాలు, ఖర్చులు) ఉన్నాయి.`,
    fNone: "మీ జాతకంలో బలమైన విదేశీ ప్రయాణ యోగాలు కనిపించలేదు.",
    profIn10: (p) => `${p} మీ 10వ భావంలో (వృత్తి) ఉంది`,
    prof10Lord: (p, at) => `${p} మీ 10వ భావానికి (వృత్తి) అధిపతి, ${at} భావంలో ఉంది`,
    profD10: (p) => `${p} మీ వృత్తి చక్రానికి (D10) అధిపతి`,
    profStrongest: (p, at) => `${p} మీ జాతకంలో అత్యంత బలమైన గ్రహం (${at} భావంలో)`,
    profNote: "ఇవి జాతకం చూపే ధోరణులు మాత్రమే, ఇవే ఏకైక మార్గాలు కావు.",
  },
  d: {
    mahaRole: "మహాదశ", antarRole: "అంతర్దశ",
    lord: (p, role, owned, placed, kind) => kind === "good"
      ? `${p} (${role}) మీ జాతకంలో బాగా ఉన్నాడు. ఇది మీ ${owned} భావాలకు అధిపతి, ${placed} భావంలో ఉన్నాడు; కాబట్టి ఇప్పుడు ఈ విషయాలు పెరిగి బాగా సాగుతాయి.`
      : kind === "bad"
        ? `${p} (${role}) మీ జాతకంలో బలహీనంగా ఉన్నాడు. ఇది మీ ${owned} భావాలకు అధిపతి, ${placed} భావంలో ఉన్నాడు; కాబట్టి ఇప్పుడు ఈ విషయాల్లో ఆలస్యాలు, ఒత్తిడి లేదా అదనపు శ్రమ ఉండవచ్చు.`
        : `${p} (${role}) మిశ్రమ ఫలితాలు ఇస్తాడు. ఇది మీ ${owned} భావాలకు అధిపతి, ${placed} భావంలో ఉన్నాడు: ఈ విషయాల్లో కొంత శ్రమతో పురోగతి.`,
    node: (p, role, placed, signLord, kind) => `${p} (${role})కు సొంత భావం లేదు; ఇది మీ ${placed} భావం ద్వారా, అది ఉన్న రాశి అధిపతి ${signLord} ద్వారా పనిచేస్తుంది. ${kind === "good" ? "ఇక్కడ దీని ఫలితాలు ఎక్కువగా సహాయకరం." : kind === "bad" ? "ఈ విషయాల్లో ఆకస్మిక మార్పులు లేదా గందరగోళం రావచ్చు; నెమ్మదిగా ముందుకు సాగండి." : "మిశ్రమ ఫలితాలు: ఆకస్మిక అవకాశాలు, ఆకస్మిక మార్పులు."}`,
    friction: (a, m, d) => `మీ జాతకంలో ${a} ${m} నుండి ${d} స్థానంలో ఉన్నాడు — ఈ రెండు గ్రహాలు కలిసి బాగా పనిచేయవు, కాబట్టి ఈ అంతర్దశలో కొంత ఘర్షణ ఉండవచ్చు.`,
    harmony: (a, m, d) => `మీ జాతకంలో ${a} ${m} నుండి ${d} స్థానంలో ఉన్నాడు — ఈ రెండు గ్రహాలు సహకరిస్తాయి, ఇది ఈ అంతర్దశకు సహాయపడుతుంది.`,
    summary: {
      excellent: "మొత్తంగా: చాలా మంచి కాలం. చదువు, ఉద్యోగ మార్పు, వివాహం, ఆస్తి కొనుగోలు వంటి పెద్ద అడుగులకు ఉపయోగించుకోండి.",
      good: "మొత్తంగా: సహాయకరమైన కాలం. పై విషయాల్లో ఎదుగుదలకు ప్రయత్నించండి.",
      mixed: "మొత్తంగా: మిశ్రమ కాలం. నిలకడైన కృషితో మంచి ఫలితాలు; పెద్ద రిస్కులు నివారించండి.",
      care: "మొత్తంగా: జాగ్రత్త అవసరమైన కాలం. నెమ్మదిగా సాగండి, డబ్బు పొదుపు చేయండి, గొడవలు నివారించండి.",
      challenging: "మొత్తంగా: పరీక్షా కాలం. ఓర్పు వహించండి, పెద్ద రిస్కులు నివారించండి, ఆరోగ్యం చూసుకోండి; ఇది గడిచిపోతుంది.",
    },
  },
  t: {
    where: (p, sign, d, topic, duration) => `${p} ఇప్పుడు ${sign}లో, మీ చంద్రుని నుండి ${d} భావంలో (${topic}) సంచరిస్తున్నాడు${duration ? `; సుమారు ${duration} ఉంటాడు` : ""}.`,
    good: (fx, topic) => `ఇది అనుకూలం: ${topic} విషయాల్లో ${fx} ఆశించవచ్చు.`,
    bad: (fx, topic) => `ఇది ప్రతికూలం: ${topic} విషయాల్లో ${fx} పట్ల జాగ్రత్త.`,
    blocked: (fx, by) => `ఇది ${fx} ఇవ్వాలి, కానీ ${by} అడ్డుకుంటున్నారు (వేధ), కాబట్టి మంచి ఫలితం తగ్గుతుంది.`,
    neutral: "ఇక్కడ దీని ప్రభావం తటస్థం.",
    effect: {
      sun: { good: "గుర్తింపు, శక్తి, అధికారుల సహాయం", bad: "అహంకార ఘర్షణలు, తక్కువ శక్తి లేదా అధికారులతో ఇబ్బంది" },
      moon: { good: "ప్రశాంతమైన, సంతోషకరమైన మనస్సు", bad: "అశాంతి లేదా నిరుత్సాహం" },
      mars: { good: "శక్తి, ధైర్యం, ప్రత్యర్థులపై విజయం", bad: "కోపం, గొడవలు, తొందర, చిన్న ప్రమాదాలు" },
      mercury: { good: "స్పష్టమైన ఆలోచన, మంచి మాటతీరు, వ్యాపార లాభాలు", bad: "అపార్థాలు, మానసిక ఒత్తిడి" },
      jupiter: { good: "ఎదుగుదల, శుభవార్తలు, పెద్దల సహాయం, వివాహం, సంతానం లేదా ధన అవకాశాలు", bad: "నెమ్మదైన ఎదుగుదల, తప్పుడు సలహా లేదా అధిక ఖర్చు" },
      venus: { good: "సుఖం, ప్రేమ, ఆనందాలు, ధనం", bad: "అధిక ఖర్చు, సంబంధాల్లో ఘర్షణ" },
      saturn: { good: "నిలకడైన పురోగతి, కష్టానికి ప్రతిఫలం, పాత సమస్యల పరిష్కారం", bad: "ఒత్తిడి, ఆలస్యాలు, అదనపు బాధ్యతలు, అలసట" },
      rahu: { good: "ఆకస్మిక అవకాశాలు, విదేశీ సంబంధాలు, ధైర్యమైన లాభాలు", bad: "గందరగోళం, అశాంతి, ప్రమాదకర నిర్ణయాలు" },
      ketu: { good: "ఆధ్యాత్మిక అంతర్దృష్టి, అనవసరమైనవి వదిలేయడం", bad: "నిర్లిప్తత, నష్టాలు లేదా స్పష్టత లోపం" },
    },
    duration: { sun: "ఒక నెల", moon: "2 రోజులు", mars: "1½ నెలలు", mercury: "3–4 వారాలు", jupiter: "ఒక సంవత్సరం", venus: "ఒక నెల", saturn: "2½ సంవత్సరాలు", rahu: "1½ సంవత్సరాలు", ketu: "1½ సంవత్సరాలు" },
  },
};

const ta: LifeCopy = {
  houseTopic: ["சுயம், ஆரோக்கியம்", "பணம், குடும்பம்", "தைரியம், உடன்பிறந்தோர்", "வீடு, தாய், சொத்து", "குழந்தைகள், படிப்பு", "ஆரோக்கியம், கடன், அன்றாட வேலை", "திருமணம், கூட்டாளிகள்", "திடீர் நிகழ்வுகள், பரம்பரை", "அதிர்ஷ்டம், தந்தை, உயர்கல்வி", "தொழில், அந்தஸ்து", "வருமானம், லாபம்", "செலவு, வெளிநாடு"],
  verdict: { excellent: "மிக வலுவானது", good: "நல்லது", mixed: "கலவை", care: "முயற்சி தேவை", challenging: "பொறுமை தேவை" },
  now: "இப்போது நடக்கிறது",
  foreignLikely: { high: "வலுவான வாய்ப்பு", some: "ஓரளவு வாய்ப்பு", low: "குறைந்த வாய்ப்பு" },
  areas: {
    self: { title: "நீங்கள் ஒரு நபராக", what: "உங்கள் இயல்பு, தன்னம்பிக்கை, உடல், வாழ்க்கையின் திசை.", good: "உங்களுக்கு வலுவான அடித்தளம் உள்ளது: நல்ல தன்னம்பிக்கை, உங்கள் வாழ்க்கையை நீங்களே வடிவமைக்கும் திறன்.", mixed: "உங்களிடம் உண்மையான பலங்கள் உண்டு; சில உள் சந்தேகங்களையும் ஏற்ற இறக்கங்களையும் சமாளிக்க வேண்டும்.", hard: "தன்னம்பிக்கையும் சக்தியும் வேண்டுமென்றே வளர்க்கப்பட வேண்டும்; உங்களைக் கவனித்துக்கொண்டால் வாழ்க்கை படிப்படியாக மேம்படும்.", tip: "நிலையான அன்றாட வழக்கத்தைப் பின்பற்றுங்கள்; ஒரு நேரத்தில் ஒரு தனிப்பட்ட பலத்தில் கவனம் செலுத்துங்கள்." },
    education: { title: "கல்வி", what: "பள்ளிக் கல்வி, கற்கும் திறன், உயர்கல்வி, பட்டங்கள்.", good: "கல்விக்கு நல்ல ஆதரவு: நன்கு கற்று நல்ல தகுதிகளை அடையலாம்.", mixed: "நன்றாகப் படிக்கலாம், ஆனால் சில நேரம் கவனமோ சூழலோ தடையாகலாம்.", hard: "படிப்பில் இடைவெளிகள், கவனச்சிதறல் அல்லது பாட மாற்றங்கள் வரலாம்; தொடர் முயற்சியும் நல்ல ஆசிரியரும் பெரிதும் உதவும்.", tip: "நிர்ணயித்த நேரத்தில் படியுங்கள், உங்கள் வலுவான கிரகங்களுக்குப் பொருந்தும் பாடங்களைத் (தொழில் பகுதி பார்க்கவும்) தேர்ந்தெடுங்கள், முன்கூட்டியே வழிகாட்டல் பெறுங்கள்." },
    career: { title: "வேலை, தொழில்", what: "உங்கள் வேலை, பதவி, பதவி உயர்வு, அங்கீகாரம், வேலை நிலைத்தன்மை.", good: "தொழில் வலுவான பகுதி: நல்ல பதவிக்கு உயர்ந்து உங்கள் வேலைக்கு மரியாதை பெறலாம்.", mixed: "தொழில் வளரும், ஆனால் சில மாற்றங்கள், போட்டி அல்லது மெதுவான கட்டங்களுடன்.", hard: "தொழிலில் பொறுமை தேவை: தாமதங்கள், மாற்றங்கள் அல்லது கூடுதல் உழைப்புக்குப் பின் முன்னேற்றம் வரும்; நிலைபெற்ற பின் நிலையாக இருக்கும்.", tip: "ஒரு திறமையை ஆழமாகக் கற்றுக்கொள்ளுங்கள், மேலதிகாரிகளுடன் நல்லுறவு வையுங்கள், கோபத்தில் வேலையை விடாதீர்கள்." },
    profession: { title: "உங்களுக்குப் பொருந்தும் தொழில்", what: "உங்கள் 10-ஆம் பாவத்துடன் (தொழில்) தொடர்புடைய கிரகங்களின் அடிப்படையில் ஜாதகம் காட்டும் வேலை வகை.", good: "இந்தத் துறைகள் உங்கள் தொழிலை வடிவமைக்கும் கிரகங்களுக்குப் பொருந்துகின்றன.", mixed: "", hard: "", tip: "இந்தப் பட்டியலில் உங்களுக்கு மிகவும் பிடித்த துறையைத் தேர்ந்தெடுங்கள்; ஜாதகம் போக்கைக் காட்டும், முடிவு உங்கள் ஆர்வம்." },
    wealth: { title: "பணம், செல்வம்", what: "சம்பாத்தியம், சேமிப்பு, குடும்பச் சொத்து, லாபம்.", good: "பணத்திற்கு நல்ல ஆதரவு: நன்கு சம்பாதித்து காலப்போக்கில் சேமிப்பை வளர்க்கலாம்.", mixed: "வருமானம் வரும், ஆனால் சேமிப்புக்கு ஒழுக்கம் தேவை; ஏற்ற இறக்கங்கள் இருக்கலாம்.", hard: "பணம் உழைப்புடன் வரும், செலவு அதிகமாக இருக்கலாம்; கவனமான சேமிப்பு பெரிய மாற்றம் தரும்.", tip: "ஒவ்வொரு வருமானத்திலும் ஒரு நிலையான பகுதியை முதலில் சேமியுங்கள்; ஆபத்தான கடன்கள், விரைவுப் பண திட்டங்களைத் தவிருங்கள்." },
    marriage: { title: "திருமணம்", what: "திருமணம் நடப்பது, துணையின் இயல்பு, காலம்.", good: "திருமணத்திற்கு நல்ல ஆதரவு: நல்ல துணையும் உரிய காலத்தில் திருமணமும் வாய்ப்புள்ளது.", mixed: "திருமணம் நடக்கும், ஆனால் சரியான வரன் அமைவதில் சிறிது தாமதம் அல்லது தடைகள் இருக்கலாம்.", hard: "திருமணம் தாமதமாக அல்லது சில தடைகளுக்குப் பின் நடக்கலாம்; பொறுமையும் கவனமான பொருத்தமும் முக்கியம்.", tip: "முறையான ஜாதகப் பொருத்தம் (பொருத்தம் தாவல்) பாருங்கள்; அவசரத்தை விடப் புரிதலுக்கு முக்கியத்துவம் கொடுங்கள்." },
    marriedLife: { title: "திருமண வாழ்க்கை", what: "வாழ்க்கைத் துணையுடன் இணக்கம், திருமணத்திற்குப் பின் குடும்ப வாழ்க்கை, நீண்டகாலப் பிணைப்பு.", good: "திருமண வாழ்க்கை இணக்கமாக, பரஸ்பர ஆதரவுடன் இருக்கும் வாய்ப்பு.", mixed: "திருமண வாழ்க்கையில் அன்பும் சில கருத்து வேறுபாடுகளும் இருக்கும்; மனம் திறந்து பேசினால் பிணைப்பு வலுவாக இருக்கும்.", hard: "திருமண வாழ்க்கைக்குக் கவனம் தேவை: கருத்து வேறுபாடு, பிரிவு அல்லது அழுத்தம் வரலாம்; பொறுமையும் மரியாதையும் பிணைப்பைக் காக்கும்.", tip: "மனம் திறந்து பேசுங்கள், பொறுப்புகளைப் பகிருங்கள்; அகங்காரமோ உறவினர்களோ உங்கள் சச்சரவுகளைத் தீர்மானிக்க விடாதீர்கள்." },
    children: { title: "குழந்தைகள்", what: "குழந்தைப் பேறு, அவர்களின் நலன், அவர்களுடனான உங்கள் பிணைப்பு.", good: "ஜாதகம் குழந்தைப் பேற்றுக்கும் அவர்களுடனான நல்ல பிணைப்புக்கும் ஆதரவு தருகிறது.", mixed: "குழந்தைகள் குறிக்கப்படுகின்றனர், சில நேரம் தாமதம் அல்லது கவலைகளுடன்.", hard: "குழந்தைப் பேறு தாமதமாகலாம் அல்லது கூடுதல் கவனம் தேவைப்படலாம்; மருத்துவ ஆலோசனையும் பொறுமையும் உதவும்.", tip: "மருத்துவர் ஆலோசனையுடன் திட்டமிடுங்கள்; குழந்தைகளுடன் தரமான நேரம் செலவிட்டு அவர்களின் படிப்புக்கு உதவுங்கள்." },
    foreign: { title: "வெளிநாட்டுப் பயணம், குடியேற்றம்", what: "படிப்பு, வேலைக்காக வெளிநாடு செல்வது அல்லது அங்கு குடியேறும் வாய்ப்புகள்.", good: "உங்கள் ஜாதகத்தில் வெளிநாட்டுப் பயணம் அல்லது வெளிநாட்டு வாழ்க்கைக்குத் தெளிவான அறிகுறிகள் உள்ளன.", mixed: "வெளிநாட்டுப் பயணம் சாத்தியம், பெரும்பாலும் குறுகிய காலம் அல்லது வேலைக்காக.", hard: "வெளிநாட்டுக் குடியேற்றத்திற்கு அறிகுறிகள் குறைவு; உங்கள் வளர்ச்சி பெரும்பாலும் சொந்த நாட்டில்; குறுகிய பயணங்கள் சாத்தியம்.", tip: "வெளிநாடு செல்ல விரும்பினால், கீழே காட்டிய காலங்களில் தயாராகுங்கள்." },
    health: { title: "ஆரோக்கியம் (பொது)", what: "ஒட்டுமொத்த உயிர்சக்தி, எதிர்ப்புத் திறன். இது மருத்துவக் கணிப்பு அல்ல.", good: "பொதுவாக நல்ல உயிர்சக்தி, விரைவான குணமடைதல்.", mixed: "ஒட்டுமொத்தமாக ஆரோக்கியம் நன்று; மன அழுத்தத்தையும் வழக்கத்தையும் கவனியுங்கள்.", hard: "சில நேரம் சக்தி குறையலாம்; வழக்கமான பரிசோதனை, தூக்கம், உடற்பயிற்சி உங்களுக்கு மிக முக்கியம்.", tip: "நேரத்திற்குத் தூங்குங்கள், தினமும் லேசான உடற்பயிற்சி செய்யுங்கள், வழக்கமான மருத்துவப் பரிசோதனை செய்யுங்கள்." },
    property: { title: "வீடு, வாகனம், சொத்து", what: "வீடு, நிலம், வாகனம் வாங்குதல், வீட்டில் அமைதி.", good: "சொத்தும் வசதியான வீடும் அமையும் நல்ல வாய்ப்பு.", mixed: "சொத்து வரும், ஒருவேளை கடன், தாமதம் அல்லது பழுதுகளுடன்.", hard: "சொத்துக்குக் கூடுதல் முயற்சி தேவை அல்லது தாமதமாக வரலாம்; வாங்கும் முன் ஆவணங்களைக் கவனமாகச் சரிபாருங்கள்.", tip: "தெளிவான ஆவணங்களுடன் மட்டும் சொத்து வாங்குங்கள்; கடினமான காலங்களில் பெரிய கடன்களைத் தவிருங்கள்." },
    parents: { title: "பெற்றோர்", what: "உங்கள் தந்தை (9-ஆம் பாவம், சூரியன்), தாய் (4-ஆம் பாவம், சந்திரன்), அவர்களின் ஆதரவு.", good: "பெற்றோர் ஆதரவாக இருப்பர், அவர்களின் வழிகாட்டல் உங்களுக்குப் பயன் தரும்.", mixed: "பெற்றோருடன் நல்ல பிணைப்பு, அவ்வப்போது கருத்து வேறுபாடு அல்லது அவர்கள் உடல்நலம் பற்றிய கவலை.", hard: "பெற்றோர் தொடர்பாகப் பிரிவு, கருத்து வேறுபாடு அல்லது கவலைகள் இருக்கலாம்; பொறுமையும் அக்கறையும் உதவும்.", tip: "பெற்றோருடன் நேரம் செலவிடுங்கள், அவர்களின் நடைமுறைத் தேவைகளுக்கு உதவுங்கள்." },
    siblings: { title: "உடன்பிறந்தோர், தைரியம்", what: "சகோதர சகோதரிகள், நண்பர்கள், தைரியம், சுய முயற்சி.", good: "நல்ல தைரியமும் உடன்பிறந்தோர் அல்லது நண்பர்களின் ஆதரவும்.", mixed: "உடன்பிறந்தோரிடமிருந்து ஓரளவு ஆதரவு, அவ்வப்போது கருத்து வேறுபாடுகள்.", hard: "நீங்கள் அதிகம் உங்களையே நம்ப வேண்டியிருக்கலாம்; உடன்பிறந்தோருடனான உறவுக்குப் பொறுமை தேவை.", tip: "நீங்களே முன்முயற்சி எடுங்கள்; உடன்பிறந்தோருடன் பண விஷயங்களைத் தெளிவாக வையுங்கள்." },
    spirituality: { title: "அதிர்ஷ்டம், நம்பிக்கை, ஆன்மிகம்", what: "நல்ல அதிர்ஷ்டம், நம்பிக்கை, மன அமைதி, ஆன்மிக வளர்ச்சி.", good: "நல்ல அதிர்ஷ்டமும் நம்பிக்கை, உள் வளர்ச்சியை நோக்கிய இயல்பான ஈர்ப்பும்.", mixed: "அதிர்ஷ்டம் முயற்சியுடன் வரும்; வயதுடன் ஆன்மிக ஆர்வம் வளரும்.", hard: "அதிர்ஷ்டம் மெதுவாகத் தோன்றலாம்; உங்கள் முயற்சியும் அமைதியான வழக்கமும் பலன் தரும்.", tip: "தினமும் சில நிமிடங்கள் பிரார்த்தனை, தியானம் அல்லது சிந்தனையில் செலவிடுங்கள்." },
  },
  fields: {
    sun: "அரசுப் பணி, நிர்வாகம், மேலாண்மை, மருத்துவம், அரசியல்",
    moon: "செவிலியர் பணி, விருந்தோம்பல், உணவுத் துறை, மக்கள் தொடர்பு, உளவியல், பயணம்",
    mars: "பொறியியல், பாதுகாப்புப் படை, காவல்துறை, விளையாட்டு, அறுவை சிகிச்சை, ரியல் எஸ்டேட், தொழில்நுட்ப வேலை",
    mercury: "ஐடி, மென்பொருள், கணக்கியல், எழுத்து, கற்பித்தல், வியாபாரம், ஊடகம், தகவல் தொடர்பு",
    jupiter: "கற்பித்தல், சட்டம், வங்கி, நிதி, ஆலோசனை",
    venus: "கலை, வடிவமைப்பு, ஃபேஷன், ஊடகம், பொழுதுபோக்கு, ஹோட்டல், ஆடம்பரப் பொருட்கள்",
    saturn: "தொழில்நுட்பம், பொறியியல் வேலை, கட்டுமானம், சுரங்கம், எண்ணெய், நீண்டகாலச் சேவைப் பணி, தொழிலாளர் மேலாண்மை",
    rahu: "தொழில்நுட்பம், வெளிநாட்டு நிறுவனங்கள், விமானத் துறை, ஆராய்ச்சி, புதிய, வழக்கத்திற்கு மாறான துறைகள்",
    ketu: "ஆராய்ச்சி, நிரலாக்கம், பகுப்பாய்வு, மாற்று மருத்துவம், ஆன்மிகப் பணி",
  },
  ui: {
    tab: "வாழ்க்கைத் தீர்ப்பு", intro: "உங்கள் அனைத்துச் சக்கரங்களின் அடிப்படையில் வாழ்க்கையின் ஒவ்வொரு பகுதிக்கும் தீர்ப்பு. ஒவ்வொரு கருத்தும் என்ன எதிர்பார்க்கலாம் என்பதை எளிமையாகச் சொல்கிறது; பின்னணிக் கிரகங்களைப் பார்க்க அட்டையில் “ஏன்?” என்பதைத் தொடவும்.",
    goodHead: "எது உதவுகிறது (ஏன்)", badHead: "எதற்குக் கவனம் தேவை (ஏன்)", timingHead: "இப்பகுதி எப்போது செயல்படும்", tipHead: "நீங்கள் என்ன செய்யலாம்",
    disclaimer: "இவை மரபு விதிகள் மட்டுமே, உறுதியானவை அல்ல. உங்கள் முடிவுகளும் முயற்சியும் மிக முக்கியம். ஆரோக்கியக் கருத்துகள் மருத்துவ ஆலோசனை அல்ல.",
    dashaIntro: "தசை என்பது ஒரு கிரகம் ஆளும் காலம். அக்காலத்தில் உங்கள் ஜாதகத்தில் அந்தக் கிரகம் தரும் நல்ல அல்லது கெட்ட பலன்கள் செயல்படும் — முக்கியமாக அது ஆளும், அது இருக்கும் பாவங்களின் விஷயங்களில்.",
    nowHead: "உங்கள் தற்போதைய தசை", comingHead: "வரவிருக்கும் காலங்கள்", mahaHead: "உங்கள் வாழ்க்கையின் அனைத்து மகா தசைகள்", improves: "மேம்பட வாய்ப்பு", care: "கவனம் தேவை",
    transitHead: "தற்போதைய கோசாரம் (உங்கள் சந்திர ராசியிலிருந்து)", transitIntro: "கிரகங்கள் வானில் நகர்ந்துகொண்டே இருக்கின்றன. இன்று அவை உங்கள் சந்திர ராசியிலிருந்து எந்தப் பாவத்தில் உள்ளன என்பது தற்போதைய வாரங்களையும் ஆண்டுகளையும் பாதிக்கும். மெதுவான கிரகங்கள் (சனி, குரு, ராகு, கேது) மிக முக்கியம்.",
    slowHead: "மெதுவான கிரகங்கள் — நீண்டகால விளைவு", fastHead: "வேகமான கிரகங்கள் — குறுகிய விளைவு (நாட்கள், வாரங்கள்)", showMore: "மேலும் காட்டு ▸", showLess: "குறைவாகக் காட்டு ▴",
    yearTab: "ஆண்டுப் பலன்", yearIntro: "உங்கள் ஜாதகத்திலிருந்து எந்த ஆண்டுக்கும் பலன்கள்: அந்த ஆண்டு நடக்கும் தசை, முக்கிய கிரகப் பெயர்ச்சிகள், முக்கியத் தேதிகள். கீழே ஆண்டைத் தேர்ந்தெடுங்கள்.", prevYear: "◀ முந்தையவை", nextYear: "பிந்தையவை ▶", thisYear: "இந்த ஆண்டு", loading: "ஆண்டுப் பலன் தயாராகிறது…",
    prevDay: "◀ முந்தைய நாள்", nextDay: "அடுத்த நாள் ▶", today: "இன்று", pickDate: "தேதி", panchTitle: "பஞ்சாங்கம்", yearMeans: (y) => `${y} உங்களுக்கு எப்படி இருக்கும்`,
  },
  r: {
    lordOwn: (p, h) => `${p} உங்கள் ${h} பாவத்தின் அதிபதி, அதே பாவத்தில் உள்ளது — இப்பகுதியைப் பாதுகாத்து வலுப்படுத்தும்.`,
    lordGood: (p, h, at) => `உங்கள் ${h} பாவ அதிபதி ${p} வலுவான ${at} பாவத்தில் உள்ளது — இது இப்பகுதிக்கு ஆதரவு.`,
    lordViparita: (p, h, at) => `உங்கள் ${h} பாவ அதிபதி ${p} ${at} பாவத்தில் உள்ளது — ஒரு துஸ்தான அதிபதி மற்றொரு துஸ்தானத்தில் இருப்பதால் இப்பகுதியின் பிரச்சினைகள் குறையும்.`,
    lordHard: (p, h, at) => `உங்கள் ${h} பாவ அதிபதி ${p} கடினமான ${at} பாவத்தில் உள்ளது — இது இங்கே தாமதம் அல்லது போராட்டம் தரும்.`,
    lordExalted: (p, h, sign) => `உங்கள் ${h} பாவ அதிபதி ${p} ${sign} ராசியில் உச்சம் (மிக வலுவானது).`,
    lordDebil: (p, h, sign) => `உங்கள் ${h} பாவ அதிபதி ${p} ${sign} ராசியில் நீசம் (பலவீனம்); எனவே பலன்கள் அதிக முயற்சியுடன் வரும்.`,
    lordCombust: (p, h) => `உங்கள் ${h} பாவ அதிபதி ${p} சூரியனுக்கு மிக அருகில் (அஸ்தங்கம்) உள்ளது; சில பலன்கள் மறைந்திருக்கும்.`,
    occBenefic: (p, h) => `சுப கிரகம் ${p} உங்கள் ${h} பாவத்தில் இருந்து ஆசீர்வாதம் தருகிறது.`,
    occWeak: (p, h) => `${p} உங்கள் ${h} பாவத்தில் உள்ளது, ஆனால் அங்கே நீசம்; அதன் உதவி குறைவு.`,
    occUpachaya: (p, h) => `${p} உங்கள் ${h} பாவத்தில் உள்ளது; இங்கே பாப கிரகங்கள் நன்கு செயல்படும் — முயற்சியால் உந்துதலும் வெற்றியும் தரும்.`,
    occMalefic: (p, h) => `பாப கிரகம் ${p} உங்கள் ${h} பாவத்தில் இருந்து அழுத்தம், தாமதம் அல்லது உரசல் தருகிறது.`,
    aspJupiter: (h) => `குரு உங்கள் ${h} பாவத்தைப் பார்க்கிறார் (பார்வை) — பாதுகாப்பான, உதவும் தாக்கம்.`,
    aspMalefic: (p, h) => `${p} உங்கள் ${h} பாவத்தைப் பார்க்கிறது (பார்வை), அழுத்தம் அல்லது தாமதம் தருகிறது.`,
    savGood: (h, n) => `உங்கள் ${h} பாவத்திற்கு அஷ்டகவர்க்கத்தில் வலுவான ஆதரவு (${n} புள்ளிகள்; சராசரி 28).`,
    savWeak: (h, n) => `உங்கள் ${h} பாவத்திற்கு அஷ்டகவர்க்கத்தில் பலவீனமான ஆதரவு (${n} புள்ளிகள்; சராசரி 28).`,
    karakaGood: (p, area, at) => `${area} பகுதியின் இயற்கைக் காரகர் ${p} உங்கள் ${at} பாவத்தில் நன்கு அமைந்துள்ளது.`,
    karakaWeak: (p, area, at) => `${area} பகுதியின் இயற்கைக் காரகர் ${p} உங்கள் ஜாதகத்தில் பலவீனம் (${at} பாவத்தில்).`,
    lagnaLordStrong: (p, at) => `உங்கள் முழு ஜாதகத்தின் அதிபதி (லக்னாதிபதி) ${p} உங்கள் ${at} பாவத்தில் நன்கு அமைந்துள்ளது.`,
    lagnaLordWeak: (p, at) => `உங்கள் முழு ஜாதகத்தின் அதிபதி (லக்னாதிபதி) ${p} உங்கள் ${at} பாவத்தில் அழுத்தத்தில் உள்ளது.`,
    varga: (factor, area, label) => `${area} பகுதிக்கான உங்கள் விரிவான சக்கரம் (D${factor}) மதிப்பீடு: ${label}.`,
    mangal: "செவ்வாய் தோஷம் உள்ளது — பொருத்தம் பார்க்கும்போது மரபாகப் பார்க்கப்படும்; துணைக்கும் இருந்தால் சமன் ஆகும்.",
    f12Lord: (p, at) => `உங்கள் 12-ஆம் பாவ அதிபதி (வெளிநாடு) ${p} உங்கள் ${at} பாவத்தில் உள்ளது — வெளிநாடு செல்லும் தெளிவான அறிகுறி.`,
    f9Lord: (p) => `உங்கள் 9-ஆம் பாவ அதிபதி (நீண்ட பயணம்) ${p} உங்கள் 12-ஆம் பாவத்தில் (வெளிநாடு) உள்ளது.`,
    f4Lord: (p, at) => `உங்கள் 4-ஆம் பாவ அதிபதி (சொந்த ஊர்) ${p} உங்கள் ${at} பாவத்தில் உள்ளது — பிறந்த இடத்தை விட்டு வாழும் அறிகுறி.`,
    f7Lord: (p) => `உங்கள் 7-ஆம் பாவ அதிபதி ${p} உங்கள் 12-ஆம் பாவத்தில் உள்ளது — தொழில் கூட்டாளிகள் அல்லது துணை மூலம் வெளிநாட்டுத் தொடர்பு.`,
    f1Lord: (p, at) => `உங்கள் லக்னாதிபதி ${p} உங்கள் ${at} பாவத்தில் உள்ளது — தொலைதூர இடங்களின் மீது ஈர்ப்பு.`,
    fRahu: (at) => `வெளிநாட்டு விஷயங்களின் கிரகமான ராகு உங்கள் ${at} பாவத்தில் உள்ளது.`,
    fMoon: "உங்கள் சந்திரன் 12-ஆம் பாவத்தில் உள்ளது — மனம் தொலைதூர நாடுகளை நோக்கி ஈர்க்கப்படும்.",
    fPlanets12: (list) => `${list} உங்கள் 12-ஆம் பாவத்தில் (வெளிநாடு, செலவு) உள்ளன.`,
    fNone: "உங்கள் ஜாதகத்தில் வலுவான வெளிநாட்டுப் பயண யோகங்கள் காணப்படவில்லை.",
    profIn10: (p) => `${p} உங்கள் 10-ஆம் பாவத்தில் (தொழில்) உள்ளது`,
    prof10Lord: (p, at) => `${p} உங்கள் 10-ஆம் பாவத்தின் (தொழில்) அதிபதி, ${at} பாவத்தில் உள்ளது`,
    profD10: (p) => `${p} உங்கள் தொழில் சக்கரத்தின் (D10) அதிபதி`,
    profStrongest: (p, at) => `${p} உங்கள் ஜாதகத்தின் மிக வலுவான கிரகம் (${at} பாவத்தில்)`,
    profNote: "இவை ஜாதகம் காட்டும் போக்குகள் மட்டுமே, இவை மட்டுமே வழிகள் அல்ல.",
  },
  d: {
    mahaRole: "மகா தசை", antarRole: "புக்தி",
    lord: (p, role, owned, placed, kind) => kind === "good"
      ? `${p} (${role}) உங்கள் ஜாதகத்தில் நன்கு அமைந்துள்ளது. இது உங்கள் ${owned} பாவங்களின் அதிபதி, ${placed} பாவத்தில் உள்ளது; எனவே இப்போது இவ்விஷயங்கள் வளர்ந்து நன்கு நடக்கும்.`
      : kind === "bad"
        ? `${p} (${role}) உங்கள் ஜாதகத்தில் பலவீனம். இது உங்கள் ${owned} பாவங்களின் அதிபதி, ${placed} பாவத்தில் உள்ளது; எனவே இப்போது இவ்விஷயங்களில் தாமதம், அழுத்தம் அல்லது கூடுதல் உழைப்பு இருக்கலாம்.`
        : `${p} (${role}) கலவையான பலன் தரும். இது உங்கள் ${owned} பாவங்களின் அதிபதி, ${placed} பாவத்தில் உள்ளது: இவ்விஷயங்களில் சிறிது முயற்சியுடன் முன்னேற்றம்.`,
    node: (p, role, placed, signLord, kind) => `${p} (${role}) க்குச் சொந்தப் பாவம் இல்லை; இது உங்கள் ${placed} பாவம் வழியாகவும், அது இருக்கும் ராசியின் அதிபதி ${signLord} வழியாகவும் செயல்படும். ${kind === "good" ? "இங்கே இதன் பலன்கள் பெரும்பாலும் உதவியானவை." : kind === "bad" ? "இவ்விஷயங்களில் திடீர் மாற்றங்கள் அல்லது குழப்பம் வரலாம்; மெதுவாகச் செல்லுங்கள்." : "கலவையான பலன்: திடீர் வாய்ப்புகளும் திடீர் மாற்றங்களும்."}`,
    friction: (a, m, d) => `உங்கள் ஜாதகத்தில் ${a} ${m} இலிருந்து ${d} இடத்தில் உள்ளது — இவ்விரு கிரகங்களும் இணைந்து நன்கு செயல்படாது; இந்தப் புக்தியில் சிறிது உரசல் இருக்கலாம்.`,
    harmony: (a, m, d) => `உங்கள் ஜாதகத்தில் ${a} ${m} இலிருந்து ${d} இடத்தில் உள்ளது — இவ்விரு கிரகங்களும் ஒத்துழைக்கும்; இது இந்தப் புக்திக்கு உதவும்.`,
    summary: {
      excellent: "மொத்தத்தில்: மிக நல்ல காலம். படிப்பு, வேலை மாற்றம், திருமணம், சொத்து வாங்குதல் போன்ற பெரிய முடிவுகளுக்குப் பயன்படுத்துங்கள்.",
      good: "மொத்தத்தில்: ஆதரவான காலம். மேலே உள்ள விஷயங்களில் வளர்ச்சிக்கு முயலுங்கள்.",
      mixed: "மொத்தத்தில்: கலவையான காலம். தொடர் முயற்சியால் நல்ல பலன்; பெரிய ரிஸ்க்குகளைத் தவிருங்கள்.",
      care: "மொத்தத்தில்: கவனம் தேவைப்படும் காலம். மெதுவாகச் செல்லுங்கள், பணம் சேமியுங்கள், சண்டைகளைத் தவிருங்கள்.",
      challenging: "மொத்தத்தில்: சோதனைக் காலம். பொறுமை காத்து, பெரிய ரிஸ்க்குகளைத் தவிர்த்து, ஆரோக்கியத்தைக் கவனியுங்கள்; இது கடந்துபோகும்.",
    },
  },
  t: {
    where: (p, sign, d, topic, duration) => `${p} இப்போது ${sign} ராசியில், உங்கள் சந்திரனிலிருந்து ${d} பாவத்தில் (${topic}) சஞ்சரிக்கிறது${duration ? `; சுமார் ${duration} இருக்கும்` : ""}.`,
    good: (fx, topic) => `இது சாதகம்: ${topic} விஷயங்களில் ${fx} எதிர்பார்க்கலாம்.`,
    bad: (fx, topic) => `இது பாதகம்: ${topic} விஷயங்களில் ${fx} குறித்துக் கவனம்.`,
    blocked: (fx, by) => `இது ${fx} தர வேண்டும், ஆனால் ${by} தடுக்கிறது (வேதை); எனவே நல்ல பலன் குறையும்.`,
    neutral: "இங்கே இதன் தாக்கம் நடுநிலை.",
    effect: {
      sun: { good: "அங்கீகாரம், சக்தி, அதிகாரிகளின் உதவி", bad: "அகங்கார மோதல், குறைந்த சக்தி அல்லது அதிகாரிகளுடன் சிக்கல்" },
      moon: { good: "அமைதியான, மகிழ்ச்சியான மனநிலை", bad: "அமைதியின்மை அல்லது சோர்வான மனநிலை" },
      mars: { good: "சக்தி, தைரியம், எதிரிகள் மீது வெற்றி", bad: "கோபம், சண்டை, அவசரம், சிறு விபத்துகள்" },
      mercury: { good: "தெளிவான சிந்தனை, நல்ல பேச்சு, வியாபார லாபம்", bad: "தவறான புரிதல், மன அழுத்தம்" },
      jupiter: { good: "வளர்ச்சி, நற்செய்தி, பெரியோர் உதவி, திருமணம், குழந்தை அல்லது பண வாய்ப்புகள்", bad: "மெதுவான வளர்ச்சி, தவறான ஆலோசனை அல்லது அதிகச் செலவு" },
      venus: { good: "சுகம், அன்பு, இன்பங்கள், பணம்", bad: "அதிகச் செலவு, உறவில் உரசல்" },
      saturn: { good: "நிலையான முன்னேற்றம், உழைப்புக்குப் பலன், பழைய பிரச்சினைகளுக்குத் தீர்வு", bad: "அழுத்தம், தாமதம், கூடுதல் பொறுப்பு, சோர்வு" },
      rahu: { good: "திடீர் வாய்ப்புகள், வெளிநாட்டுத் தொடர்பு, துணிச்சலான லாபம்", bad: "குழப்பம், அமைதியின்மை, ஆபத்தான முடிவுகள்" },
      ketu: { good: "ஆன்மிக உள்ளுணர்வு, தேவையற்றதை விட்டுவிடுதல்", bad: "பற்றின்மை, இழப்பு அல்லது தெளிவின்மை" },
    },
    duration: { sun: "ஒரு மாதம்", moon: "2 நாட்கள்", mars: "1½ மாதம்", mercury: "3–4 வாரங்கள்", jupiter: "ஒரு வருடம்", venus: "ஒரு மாதம்", saturn: "2½ வருடங்கள்", rahu: "1½ வருடங்கள்", ketu: "1½ வருடங்கள்" },
  },
};

const COPY: Record<Locale, LifeCopy> = { en, te, ta };
export const lifeCopy = (locale: Locale) => COPY[locale];
