// Words for the Kundli matching report (en / te / ta).
import type { Locale } from "./api";
import type { Verdict } from "./planet-reading";

type S = string;
export type MangalStatus = "present" | "reduced" | "cancelled" | "mild" | "none";
type MangalWhy = { status: Record<MangalStatus, S>; house: (who: S, n: S) => S; cancels: S; reduces: S; noEx: S; ex: Record<number, S> };
const EXEN: Record<number, string> = {"1": "Mars is in Leo or Aquarius", "2": "Mars is in the 2nd house in Gemini or Virgo", "3": "Mars is in the 4th house in its own sign Aries or Scorpio", "4": "Mars is in the 7th house in Cancer or Capricorn", "5": "Mars is in the 8th house in Sagittarius or Pisces", "6": "Mars is in the 12th house in Taurus or Libra", "7": "Mars is joined with or aspected by other planets", "8": "Mars is retrograde", "9": "Mars is weak (near the Sun or at a sign's edge)", "10": "Mars itself rules the Ascendant", "12": "Mars is in its own, exalted or a friend's sign", "13": "Mars is in a movable sign", "15": "the Ascendant is Cancer or Leo (Mars gives good results there)", "16": "Mars sits with Jupiter or Venus", "17": "Jupiter or Venus is in the Ascendant"};
const EXTE: Record<number, string> = {"1": "కుజుడు సింహం లేదా కుంభ రాశిలో ఉన్నాడు", "2": "కుజుడు 2వ భావంలో మిథునం లేదా కన్యలో ఉన్నాడు", "3": "కుజుడు 4వ భావంలో స్వక్షేత్రం మేషం లేదా వృశ్చికంలో ఉన్నాడు", "4": "కుజుడు 7వ భావంలో కర్కాటకం లేదా మకరంలో ఉన్నాడు", "5": "కుజుడు 8వ భావంలో ధనుస్సు లేదా మీనంలో ఉన్నాడు", "6": "కుజుడు 12వ భావంలో వృషభం లేదా తులలో ఉన్నాడు", "7": "కుజుడితో ఇతర గ్రహాల కలయిక లేదా దృష్టి ఉంది", "8": "కుజుడు వక్రంలో ఉన్నాడు", "9": "కుజుడు బలహీనుడు (సూర్యుడికి దగ్గర లేదా రాశి అంచున)", "10": "కుజుడే లగ్నాధిపతి", "12": "కుజుడు స్వ, ఉచ్చ లేదా మిత్ర రాశిలో ఉన్నాడు", "13": "కుజుడు చర రాశిలో ఉన్నాడు", "15": "లగ్నం కర్కాటకం లేదా సింహం (అక్కడ కుజుడు యోగకారకుడు)", "16": "కుజుడు గురువు లేదా శుక్రుడితో కలిసి ఉన్నాడు", "17": "గురువు లేదా శుక్రుడు లగ్నంలో ఉన్నారు"};
const EXTA: Record<number, string> = {"1": "செவ்வாய் சிம்மம் அல்லது கும்பத்தில் உள்ளது", "2": "செவ்வாய் 2-ஆம் பாவத்தில் மிதுனம் அல்லது கன்னியில் உள்ளது", "3": "செவ்வாய் 4-ஆம் பாவத்தில் சொந்த ராசி மேஷம் அல்லது விருச்சிகத்தில் உள்ளது", "4": "செவ்வாய் 7-ஆம் பாவத்தில் கடகம் அல்லது மகரத்தில் உள்ளது", "5": "செவ்வாய் 8-ஆம் பாவத்தில் தனுசு அல்லது மீனத்தில் உள்ளது", "6": "செவ்வாய் 12-ஆம் பாவத்தில் ரிஷபம் அல்லது துலாத்தில் உள்ளது", "7": "செவ்வாயுடன் பிற கிரகங்களின் சேர்க்கை அல்லது பார்வை உள்ளது", "8": "செவ்வாய் வக்கிரத்தில் உள்ளது", "9": "செவ்வாய் பலவீனம் (சூரியனுக்கு அருகில் அல்லது ராசி விளிம்பில்)", "10": "செவ்வாயே லக்னாதிபதி", "12": "செவ்வாய் சொந்த, உச்ச அல்லது நட்பு ராசியில் உள்ளது", "13": "செவ்வாய் சர ராசியில் உள்ளது", "15": "லக்னம் கடகம் அல்லது சிம்மம் (அங்கு செவ்வாய் யோககாரகன்)", "16": "செவ்வாய் குரு அல்லது சுக்கிரனுடன் உள்ளது", "17": "குரு அல்லது சுக்கிரன் லக்னத்தில் உள்ளனர்"};
type Koota = { label: S; what: S; full: S; partial: S; zero: S };
type Por = { label: S; what: S; ok: S; no: S };
type Tri = { label: S; none: S; cancelled: S; present: S };
type Life = { title: S; good: S; mixed: S; hard: S };
export type MatchCopy = {
  verdict: Record<Verdict, S>;
  koota: Record<S, Koota>; porutham: Record<S, Por>;
  mangalWhy: MangalWhy;
  dosha: { nadi: Tri; bhakoot: Tri; gana: Tri; mangal: { label: S; none: S; both: S; groom: S; bride: S }; rajju: { label: S; none: S; present: S }; vedha: { label: S; none: S; present: S } };
  score: Record<"excellent" | "good" | "ok" | "low", { label: S; text: S }>;
  level: Record<"good" | "care" | "no", { label: S; text: S }>;
  reason: { score: (n: number) => S; lowScore: (n: number) => S; poruthams: (n: number) => S; fewPoruthams: (n: number) => S; cancelled: (l: S) => S; present: (l: S) => S; lifeGood: (t: S) => S; lifeCare: (t: S) => S };
  life: Record<S, Life>;
  ui: {
    tabs: { verdict: S; points: S; poruthams: S; doshas: S; life: S; people: S; ai: S };
    groom: S; bride: S; plus: S; minus: S; outOf36: S; poruthamsOf: (n: number, max: number) => S; scoreHead: S;
    yearsHead: S; past: S; coming: S; sinceNote: (y: number) => string; marry: S; goodYears: S; carefulYears: S; none: S; forGroom: S; forBride: S; checks: S;
    status: { none: S; cancelled: S; present: S }; loadingCharts: S; peopleIntro: S; star: S; moonSign: S; lagna: S; mangal: S; yes: S; no: S;
    currentDasha: S; aiTitle: S; aiIntro: S; aiConsent: S; disclaimer: S; seriousTag: S; intro: S; minimumOk: S; minimumNo: S; openChart: S;
  };
};

const en: MatchCopy = {
  mangalWhy: { status: { present: "present", reduced: "present, but reduced", cancelled: "cancelled", mild: "mild (only from Moon or Venus)", none: "not present" },
      house: (who, n) => `${who}: Mars is in the ${n} house from the Ascendant`, cancels: "cancelled because", reduces: "reduced because", noEx: "no exception applies",
      ex: EXEN },
  verdict: { excellent: "Very good", good: "Good", mixed: "Mixed", care: "Needs care", challenging: "Difficult" },
  koota: {
    varna: { label: "Varna (work nature)", what: "Whether your outlook on work, duty and ego fit together.", full: "Your values and way of working fit well.", partial: "Some difference in values; respect each other's way.", zero: "Different outlooks on duty and ego; avoid competing with each other." },
    vashya: { label: "Vashya (attraction)", what: "Natural attraction and how much you influence each other.", full: "Strong natural attraction and give-and-take.", partial: "Moderate attraction; affection grows with time.", zero: "Little natural pull; build the bond through care and time together." },
    tara: { label: "Tara (luck & wellbeing)", what: "Whether you bring good luck and wellbeing to each other.", full: "You support each other's health and luck.", partial: "Luck and health support is partial.", zero: "Each may feel the other brings obstacles; care for each other's wellbeing." },
    yoni: { label: "Yoni (physical bond)", what: "Physical and intimate compatibility.", full: "Excellent physical and intimate compatibility.", partial: "Reasonable physical compatibility; patience helps.", zero: "Intimate needs differ; open, gentle talk is important." },
    graha_maitri: { label: "Graha Maitri (friendship)", what: "Mental friendship: do your minds and opinions get along?", full: "You think alike and become good friends.", partial: "Some differences of opinion, manageable with talk.", zero: "Your thinking differs a lot; misunderstandings need patience." },
    gana: { label: "Gana (temperament)", what: "Basic temperament: gentle, human or fiery nature.", full: "Your temperaments match; daily life feels easy.", partial: "Some difference in temperament; adjust to each other.", zero: "Very different temperaments; quarrels can come without patience." },
    bhakoot: { label: "Bhakoot (love & family welfare)", what: "Love, family growth and money after marriage.", full: "Good for love, family growth and money together.", partial: "Family and money matters need some care.", zero: "Family welfare and money can be affected; this is traditionally a serious point." },
    nadi: { label: "Nadi (health & children)", what: "Health of the couple and of future children — the most important koota (8 points).", full: "Good for health and healthy children.", partial: "Health matters are partly supported.", zero: "Same Nadi: traditionally said to affect health and children; it is the most serious point." },
  },
  porutham: {
    dina: { label: "Dina", what: "Health and daily prosperity together.", ok: "Good for health and smooth daily life.", no: "Daily life may see small health or money worries." },
    gana: { label: "Gana", what: "Temperament match.", ok: "Temperaments match well.", no: "Temperaments differ; patience needed." },
    mahendra: { label: "Mahendra", what: "Growth of family, children and wealth.", ok: "Good for children and family growth.", no: "Family growth may need more effort." },
    sthree_dheerga: { label: "Sthree Dheerga", what: "The bride's wellbeing and a long, happy married life.", ok: "Good for the bride's happiness and long married life.", no: "The bride's comfort needs extra care from the family." },
    yoni: { label: "Yoni", what: "Physical and intimate compatibility.", ok: "Physical compatibility is good.", no: "Intimate needs may differ." },
    rasi: { label: "Rasi", what: "Family growth and harmony from the Moon signs.", ok: "Moon signs support family growth.", no: "Moon signs are not well placed to each other." },
    rasi_adhipathi: { label: "Rasi Adhipathi", what: "Friendship between the lords of your Moon signs (minds and families).", ok: "Minds and families get along.", no: "Minds or families may not easily agree." },
    vasya: { label: "Vasya", what: "Mutual attraction and affection.", ok: "Good mutual attraction.", no: "Attraction is weaker; affection grows with care." },
    rajju: { label: "Rajju", what: "Long life of the marriage — the most important porutham in South India.", ok: "Rajju matches — very important and good.", no: "Rajju does not match — traditionally a serious point; elders usually ask for a careful check." },
    vedha: { label: "Vedha", what: "Whether the stars obstruct each other.", ok: "No obstruction between your stars.", no: "Vedha present: the stars obstruct each other; traditionally avoided." },
  },
  dosha: {
    nadi: { label: "Nadi Dosha", none: "Not present — good for health and children.", cancelled: "Present by score, but cancelled by a traditional exception (same sign or same star with different pada/sign).", present: "Present (Nadi 0/8) with no cancellation — traditionally linked with health and children; consult carefully." },
    bhakoot: { label: "Bhakoot Dosha", none: "Not present — good for family welfare.", cancelled: "Present by score, but cancelled because the lords of your Moon signs are the same or friends.", present: "Present (Bhakoot 0/7) with no cancellation — family and money matters need care." },
    gana: { label: "Gana Dosha", none: "Not present — temperaments are compatible.", cancelled: "Present by score, but balanced by good mental friendship or Bhakoot.", present: "Present — very different temperaments; patience and respect are needed." },
    mangal: { label: "Mangal (Kuja) Dosha", none: "Neither has Mangal Dosha — no concern.", both: "Both have Mangal Dosha — traditionally it cancels out, so it is not a concern.", groom: "Only the groom has Mangal Dosha — traditionally a careful point; many families check further or do remedies.", bride: "Only the bride has Mangal Dosha — traditionally a careful point; many families check further or do remedies." },
    rajju: { label: "Rajju Dosha", none: "Not present — good for a long married life.", present: "Present — the most serious South Indian dosha; elders usually advise a detailed check." },
    vedha: { label: "Vedha Dosha", none: "Not present.", present: "Present — the birth stars obstruct each other; traditionally avoided." },
  },
  score: {
    excellent: { label: "Excellent match", text: "28 or more out of 36 — a very good score." },
    good: { label: "Good match", text: "24–27 out of 36 — a good score." },
    ok: { label: "Acceptable match", text: "18–23 out of 36 — acceptable; check doshas and the two charts." },
    low: { label: "Low match", text: "Below 18 out of 36 — traditionally not advised." },
  },
  level: {
    good: { label: "Good match — recommended", text: "The scores, doshas and both charts support this marriage. Traditionally this is a good match." },
    care: { label: "Can marry with care", text: "The match is workable, but some points below need attention. Many families go ahead after a careful check and simple remedies." },
    no: { label: "Not recommended — consult elders and an astrologer", text: "Several important points do not match. Traditionally this match is not advised without a detailed check by an experienced astrologer." },
  },
  reason: {
    score: (n) => `Guna score ${n}/36 is acceptable or better.`,
    lowScore: (n) => `Guna score ${n}/36 is below the traditional minimum of 18.`,
    poruthams: (n) => `${n} of 10 poruthams match.`,
    fewPoruthams: (n) => `Only ${n} of 10 poruthams match.`,
    cancelled: (l) => `${l} is cancelled by a traditional exception.`,
    present: (l) => `${l} is present.`,
    lifeGood: (t) => `${t} looks good for the couple.`,
    lifeCare: (t) => `${t} needs care.`,
  },
  life: {
    harmony: { title: "Understanding & harmony", good: "You are likely to understand each other well and settle into married life comfortably.", mixed: "Love is there, with some differences of opinion; talking openly keeps peace.", hard: "Differences in nature can cause friction; patience, respect and space for each other are important." },
    love: { title: "Love & attraction", good: "Good attraction and affection between you.", mixed: "Affection is moderate and grows with time spent together.", hard: "Attraction may feel weak at first; care and time together build the bond." },
    children: { title: "Children & their growth", good: "The charts support children, and their studies and growth look positive.", mixed: "Children are indicated, perhaps with some delay or worries; good care helps them grow well.", hard: "Children may come after delays or need extra care; follow medical advice and be patient." },
    money: { title: "Money & family life", good: "Money and family life are likely to grow steadily after marriage.", mixed: "Income is fine, but savings and family expenses need planning.", hard: "Money matters need discipline; plan expenses together and avoid big loans." },
    health: { title: "Health & long life together", good: "Good support for health and a long life together.", mixed: "Health is generally fine; look after each other's routine and stress.", hard: "Health needs regular care; check-ups and a healthy routine are important for both." },
    career: { title: "Career support", good: "You are likely to support each other's careers.", mixed: "Careers grow, with some adjustment needed between work and home.", hard: "Work pressure can affect home life; share responsibilities fairly." },
  },
  ui: {
    tabs: { verdict: "Verdict", points: "36 points", poruthams: "10 poruthams", doshas: "Doshas", life: "Life together", people: "Both charts", ai: "AI reading ✦" },
    groom: "Groom", bride: "Bride", plus: "What supports this match", minus: "What needs attention", outOf36: "out of 36", poruthamsOf: (n, max) => `${n} of ${max} poruthams`, scoreHead: "Guna Milan score",
    yearsHead: "Important years for the couple", past: "Past", coming: "Coming", sinceNote: (y) => `From ${y}, when both of you were 18 or older, to 15 years ahead.`, marry: "Favourable years to marry", goodYears: "Good years together", carefulYears: "Years to be careful", none: "none", forGroom: "Groom's chart", forBride: "Bride's chart", checks: "What it checks",
    status: { none: "Not present", cancelled: "Cancelled", present: "Present" }, loadingCharts: "Reading both charts…",
    peopleIntro: "Key facts from each person's own birth chart.", star: "Birth star", moonSign: "Moon sign", lagna: "Ascendant", mangal: "Mangal Dosha", yes: "Yes", no: "No",
    currentDasha: "Running dasha", aiTitle: "AI couple reading", aiIntro: "A detailed married-life, children and timing story written by Claude AI from both charts.",
    aiConsent: "I agree to send the calculated chart positions of both people (not names, birth places or birth times) to Anthropic's Claude AI. If Claude is unavailable, Google Gemini is used instead; on Google's free tier, Google may use that data to improve its products.",
    disclaimer: "Matching is a traditional guide, not a guarantee. Understanding, respect and effort make a marriage; the final decision belongs to the families.",
    seriousTag: "important", intro: "Complete matching: the 36-point Guna Milan, the 10 South Indian poruthams, doshas and both birth charts.",
    minimumOk: "Minimum poruthams (Rajju + one more) are present.", minimumNo: "The traditional minimum (Rajju plus one porutham chosen by the bride's Moon sign) is not fully met — a careful point, not a rejection on its own.", openChart: "Open full chart",
  },
};

const te: MatchCopy = {
  mangalWhy: { status: { present: "ఉంది", reduced: "ఉంది, కానీ తగ్గింది", cancelled: "రద్దు", mild: "స్వల్పం (చంద్రుడు లేదా శుక్రుడి నుండి మాత్రమే)", none: "లేదు" },
      house: (who, n) => `${who}: కుజుడు లగ్నం నుండి ${n} భావంలో ఉన్నాడు`, cancels: "రద్దుకు కారణం", reduces: "తగ్గడానికి కారణం", noEx: "ఏ మినహాయింపూ వర్తించదు",
      ex: EXTE },
  verdict: { excellent: "చాలా మంచిది", good: "మంచిది", mixed: "మిశ్రమం", care: "జాగ్రత్త అవసరం", challenging: "కష్టం" },
  koota: {
    varna: { label: "వర్ణ (పని స్వభావం)", what: "పని, బాధ్యత, అహంకారం విషయంలో మీ దృక్పథాలు కలుస్తాయా.", full: "మీ విలువలు, పని తీరు బాగా కలుస్తాయి.", partial: "విలువల్లో కొంత తేడా; ఒకరి పద్ధతిని మరొకరు గౌరవించండి.", zero: "బాధ్యత, అహంకారంపై వేర్వేరు దృక్పథాలు; ఒకరితో ఒకరు పోటీ పడకండి." },
    vashya: { label: "వశ్య (ఆకర్షణ)", what: "సహజ ఆకర్షణ, ఒకరిపై ఒకరి ప్రభావం.", full: "బలమైన సహజ ఆకర్షణ, ఇచ్చిపుచ్చుకోవడం.", partial: "మధ్యస్థ ఆకర్షణ; కాలంతో ప్రేమ పెరుగుతుంది.", zero: "సహజ ఆకర్షణ తక్కువ; శ్రద్ధ, కలిసి గడిపే సమయంతో బంధం పెంచుకోండి." },
    tara: { label: "తార (అదృష్టం, క్షేమం)", what: "ఒకరికొకరు అదృష్టం, క్షేమం తెస్తారా.", full: "ఒకరి ఆరోగ్యానికి, అదృష్టానికి మరొకరు తోడ్పడతారు.", partial: "అదృష్టం, ఆరోగ్య మద్దతు పాక్షికం.", zero: "ఒకరు మరొకరికి అడ్డంకులు తెస్తున్నట్టు అనిపించవచ్చు; ఒకరి క్షేమం మరొకరు చూసుకోండి." },
    yoni: { label: "యోని (శారీరక బంధం)", what: "శారీరక, దాంపత్య అనుకూలత.", full: "అద్భుతమైన శారీరక, దాంపత్య అనుకూలత.", partial: "సరిపడా శారీరక అనుకూలత; ఓర్పు సహాయపడుతుంది.", zero: "దాంపత్య అవసరాలు వేరు; మృదువుగా, మనసు విప్పి మాట్లాడటం ముఖ్యం." },
    graha_maitri: { label: "గ్రహ మైత్రి (స్నేహం)", what: "మానసిక స్నేహం: మీ ఆలోచనలు, అభిప్రాయాలు కలుస్తాయా.", full: "మీరు ఒకేలా ఆలోచిస్తారు, మంచి స్నేహితులవుతారు.", partial: "కొన్ని అభిప్రాయ భేదాలు, మాట్లాడుకుంటే సర్దుకుంటాయి.", zero: "ఆలోచనలు చాలా వేరు; అపార్థాలకు ఓర్పు అవసరం." },
    gana: { label: "గణ (స్వభావం)", what: "ప్రాథమిక స్వభావం: దేవ, మనుష్య, రాక్షస గణం.", full: "మీ స్వభావాలు కలుస్తాయి; రోజువారీ జీవితం సులువుగా ఉంటుంది.", partial: "స్వభావంలో కొంత తేడా; ఒకరికొకరు సర్దుకోండి.", zero: "స్వభావాలు చాలా వేరు; ఓర్పు లేకపోతే గొడవలు రావచ్చు." },
    bhakoot: { label: "భకూట (ప్రేమ, కుటుంబ క్షేమం)", what: "వివాహం తర్వాత ప్రేమ, కుటుంబ వృద్ధి, ధనం.", full: "ప్రేమ, కుటుంబ వృద్ధి, ధనానికి మంచిది.", partial: "కుటుంబ, ధన విషయాలకు కొంత జాగ్రత్త అవసరం.", zero: "కుటుంబ క్షేమం, ధనం ప్రభావితం కావచ్చు; సంప్రదాయంగా ఇది తీవ్రమైన అంశం." },
    nadi: { label: "నాడి (ఆరోగ్యం, సంతానం)", what: "దంపతుల, భవిష్యత్ సంతానం ఆరోగ్యం — అత్యంత ముఖ్యమైన కూటం (8 పాయింట్లు).", full: "ఆరోగ్యానికి, ఆరోగ్యవంతమైన సంతానానికి మంచిది.", partial: "ఆరోగ్య విషయాలకు పాక్షిక మద్దతు.", zero: "ఒకే నాడి: సంప్రదాయంగా ఆరోగ్యం, సంతానంపై ప్రభావం అంటారు; ఇది అత్యంత తీవ్రమైన అంశం." },
  },
  porutham: {
    dina: { label: "దిన", what: "కలిసి ఆరోగ్యం, రోజువారీ సంపద.", ok: "ఆరోగ్యానికి, సాఫీ జీవితానికి మంచిది.", no: "రోజువారీ జీవితంలో చిన్న ఆరోగ్య, ధన చింతలు రావచ్చు." },
    gana: { label: "గణ", what: "స్వభావ పొంతన.", ok: "స్వభావాలు బాగా కలుస్తాయి.", no: "స్వభావాలు వేరు; ఓర్పు అవసరం." },
    mahendra: { label: "మహేంద్ర", what: "కుటుంబం, సంతానం, సంపద వృద్ధి.", ok: "సంతానానికి, కుటుంబ వృద్ధికి మంచిది.", no: "కుటుంబ వృద్ధికి ఎక్కువ కృషి అవసరం కావచ్చు." },
    sthree_dheerga: { label: "స్త్రీ దీర్ఘ", what: "వధువు క్షేమం, దీర్ఘకాల సంతోషకర వైవాహిక జీవితం.", ok: "వధువు సంతోషానికి, దీర్ఘ వైవాహిక జీవితానికి మంచిది.", no: "వధువు సౌఖ్యం విషయంలో కుటుంబం అదనపు శ్రద్ధ చూపాలి." },
    yoni: { label: "యోని", what: "శారీరక, దాంపత్య అనుకూలత.", ok: "శారీరక అనుకూలత బాగుంది.", no: "దాంపత్య అవసరాలు వేరుగా ఉండవచ్చు." },
    rasi: { label: "రాశి", what: "చంద్ర రాశుల ద్వారా కుటుంబ వృద్ధి, సామరస్యం.", ok: "చంద్ర రాశులు కుటుంబ వృద్ధికి తోడ్పడతాయి.", no: "చంద్ర రాశులు ఒకదానికొకటి అనుకూలంగా లేవు." },
    rasi_adhipathi: { label: "రాశ్యధిపతి", what: "మీ చంద్ర రాశి అధిపతుల మధ్య స్నేహం (మనసులు, కుటుంబాలు).", ok: "మనసులు, కుటుంబాలు కలిసిపోతాయి.", no: "మనసులు లేదా కుటుంబాలు సులువుగా ఏకాభిప్రాయానికి రాకపోవచ్చు." },
    vasya: { label: "వశ్య", what: "పరస్పర ఆకర్షణ, ప్రేమ.", ok: "మంచి పరస్పర ఆకర్షణ.", no: "ఆకర్షణ తక్కువ; శ్రద్ధతో ప్రేమ పెరుగుతుంది." },
    rajju: { label: "రజ్జు", what: "వివాహ బంధం దీర్ఘాయుష్షు — దక్షిణ భారతంలో అత్యంత ముఖ్యమైన పొంతన.", ok: "రజ్జు కలిసింది — చాలా ముఖ్యమైనది, మంచిది.", no: "రజ్జు కలవలేదు — సంప్రదాయంగా తీవ్రమైన అంశం; పెద్దలు సాధారణంగా జాగ్రత్తగా పరిశీలించమంటారు." },
    vedha: { label: "వేధ", what: "నక్షత్రాలు ఒకదానికొకటి అడ్డుపడతాయా.", ok: "మీ నక్షత్రాల మధ్య అడ్డంకి లేదు.", no: "వేధ ఉంది: నక్షత్రాలు ఒకదానికొకటి అడ్డుపడతాయి; సంప్రదాయంగా నివారిస్తారు." },
  },
  dosha: {
    nadi: { label: "నాడి దోషం", none: "లేదు — ఆరోగ్యానికి, సంతానానికి మంచిది.", cancelled: "స్కోరు ప్రకారం ఉంది, కానీ సంప్రదాయ మినహాయింపుతో రద్దు (ఒకే రాశి లేదా వేర్వేరు పాదం/రాశితో ఒకే నక్షత్రం).", present: "ఉంది (నాడి 0/8), రద్దు లేదు — సంప్రదాయంగా ఆరోగ్యం, సంతానంతో ముడిపడింది; జాగ్రత్తగా సంప్రదించండి." },
    bhakoot: { label: "భకూట దోషం", none: "లేదు — కుటుంబ క్షేమానికి మంచిది.", cancelled: "స్కోరు ప్రకారం ఉంది, కానీ మీ చంద్ర రాశి అధిపతులు ఒకరే లేదా మిత్రులు కాబట్టి రద్దు.", present: "ఉంది (భకూట 0/7), రద్దు లేదు — కుటుంబ, ధన విషయాలకు జాగ్రత్త అవసరం." },
    gana: { label: "గణ దోషం", none: "లేదు — స్వభావాలు అనుకూలం.", cancelled: "స్కోరు ప్రకారం ఉంది, కానీ మంచి గ్రహ మైత్రి లేదా భకూటతో సమతుల్యమైంది.", present: "ఉంది — స్వభావాలు చాలా వేరు; ఓర్పు, గౌరవం అవసరం." },
    mangal: { label: "కుజ దోషం", none: "ఇద్దరికీ కుజ దోషం లేదు — చింత లేదు.", both: "ఇద్దరికీ కుజ దోషం ఉంది — సంప్రదాయంగా ఇది రద్దవుతుంది, చింత లేదు.", groom: "వరుడికి మాత్రమే కుజ దోషం ఉంది — సంప్రదాయంగా జాగ్రత్త అంశం; చాలా కుటుంబాలు మరింత పరిశీలిస్తాయి లేదా పరిహారాలు చేస్తాయి.", bride: "వధువుకు మాత్రమే కుజ దోషం ఉంది — సంప్రదాయంగా జాగ్రత్త అంశం; చాలా కుటుంబాలు మరింత పరిశీలిస్తాయి లేదా పరిహారాలు చేస్తాయి." },
    rajju: { label: "రజ్జు దోషం", none: "లేదు — దీర్ఘ వైవాహిక జీవితానికి మంచిది.", present: "ఉంది — దక్షిణ భారతంలో అత్యంత తీవ్రమైన దోషం; పెద్దలు సాధారణంగా వివరమైన పరిశీలన సూచిస్తారు." },
    vedha: { label: "వేధ దోషం", none: "లేదు.", present: "ఉంది — జన్మ నక్షత్రాలు ఒకదానికొకటి అడ్డుపడతాయి; సంప్రదాయంగా నివారిస్తారు." },
  },
  score: {
    excellent: { label: "అద్భుతమైన పొంతన", text: "36కి 28 లేదా అంతకంటే ఎక్కువ — చాలా మంచి స్కోరు." },
    good: { label: "మంచి పొంతన", text: "36కి 24–27 — మంచి స్కోరు." },
    ok: { label: "అంగీకారయోగ్యమైన పొంతన", text: "36కి 18–23 — అంగీకారయోగ్యం; దోషాలు, రెండు జాతకాలు చూడండి." },
    low: { label: "తక్కువ పొంతన", text: "36కి 18 కంటే తక్కువ — సంప్రదాయంగా సూచించబడదు." },
  },
  level: {
    good: { label: "మంచి పొంతన — సిఫార్సు చేయబడింది", text: "స్కోర్లు, దోషాలు, రెండు జాతకాలు ఈ వివాహానికి మద్దతు ఇస్తున్నాయి. సంప్రదాయంగా ఇది మంచి సంబంధం." },
    care: { label: "జాగ్రత్తతో వివాహం చేసుకోవచ్చు", text: "సంబంధం కుదురుతుంది, కానీ కింది కొన్ని అంశాలపై శ్రద్ధ అవసరం. చాలా కుటుంబాలు జాగ్రత్తగా పరిశీలించి, సాధారణ పరిహారాలతో ముందుకు వెళ్తాయి." },
    no: { label: "సిఫార్సు చేయబడదు — పెద్దలను, జ్యోతిష్కుడిని సంప్రదించండి", text: "చాలా ముఖ్యమైన అంశాలు కలవలేదు. అనుభవజ్ఞుడైన జ్యోతిష్కుడి వివరమైన పరిశీలన లేకుండా ఈ సంబంధం సంప్రదాయంగా సూచించబడదు." },
  },
  reason: {
    score: (n) => `గుణ స్కోరు ${n}/36 అంగీకారయోగ్యం లేదా అంతకంటే మంచిది.`,
    lowScore: (n) => `గుణ స్కోరు ${n}/36 సంప్రదాయ కనీసం 18 కంటే తక్కువ.`,
    poruthams: (n) => `10లో ${n} పొంతనలు కలిశాయి.`,
    fewPoruthams: (n) => `10లో ${n} పొంతనలు మాత్రమే కలిశాయి.`,
    cancelled: (l) => `${l} సంప్రదాయ మినహాయింపుతో రద్దయింది.`,
    present: (l) => `${l} ఉంది.`,
    lifeGood: (t) => `${t} దంపతులకు బాగుంది.`,
    lifeCare: (t) => `${t} విషయంలో జాగ్రత్త అవసరం.`,
  },
  life: {
    harmony: { title: "అవగాహన, సామరస్యం", good: "మీరు ఒకరినొకరు బాగా అర్థం చేసుకుని, వైవాహిక జీవితంలో సౌకర్యంగా స్థిరపడే అవకాశం ఉంది.", mixed: "ప్రేమ ఉంది, కొన్ని అభిప్రాయ భేదాలతో; మనసు విప్పి మాట్లాడితే శాంతి ఉంటుంది.", hard: "స్వభావ భేదాలు ఘర్షణ తేవచ్చు; ఓర్పు, గౌరవం, ఒకరికొకరు స్వేచ్ఛ ముఖ్యం." },
    love: { title: "ప్రేమ, ఆకర్షణ", good: "మీ మధ్య మంచి ఆకర్షణ, ప్రేమ.", mixed: "ప్రేమ మధ్యస్థం, కలిసి గడిపే సమయంతో పెరుగుతుంది.", hard: "మొదట ఆకర్షణ తక్కువగా అనిపించవచ్చు; శ్రద్ధ, కలిసి గడిపే సమయం బంధాన్ని పెంచుతాయి." },
    children: { title: "సంతానం, వారి ఎదుగుదల", good: "జాతకాలు సంతానానికి మద్దతు ఇస్తాయి; వారి చదువు, ఎదుగుదల సానుకూలంగా ఉంటాయి.", mixed: "సంతానం సూచించబడింది, బహుశా కొంత ఆలస్యం లేదా చింతలతో; మంచి సంరక్షణతో బాగా ఎదుగుతారు.", hard: "సంతానం ఆలస్యంగా రావచ్చు లేదా అదనపు జాగ్రత్త అవసరం; వైద్య సలహా పాటించి ఓర్పుగా ఉండండి." },
    money: { title: "ధనం, కుటుంబ జీవితం", good: "వివాహం తర్వాత ధనం, కుటుంబ జీవితం నిలకడగా పెరిగే అవకాశం.", mixed: "ఆదాయం బాగుంటుంది, కానీ పొదుపు, కుటుంబ ఖర్చులకు ప్రణాళిక అవసరం.", hard: "ధన విషయాల్లో క్రమశిక్షణ అవసరం; ఖర్చులు కలిసి ప్రణాళిక చేయండి, పెద్ద అప్పులు నివారించండి." },
    health: { title: "ఆరోగ్యం, కలిసి దీర్ఘ జీవితం", good: "ఆరోగ్యానికి, కలిసి దీర్ఘ జీవితానికి మంచి మద్దతు.", mixed: "ఆరోగ్యం సాధారణంగా బాగుంటుంది; ఒకరి దినచర్య, ఒత్తిడి మరొకరు చూసుకోండి.", hard: "ఆరోగ్యానికి క్రమం తప్పని శ్రద్ధ అవసరం; ఇద్దరికీ పరీక్షలు, ఆరోగ్యకర దినచర్య ముఖ్యం." },
    career: { title: "వృత్తిలో తోడ్పాటు", good: "ఒకరి వృత్తికి మరొకరు తోడ్పడే అవకాశం.", mixed: "వృత్తులు పెరుగుతాయి, పని-ఇల్లు మధ్య కొంత సర్దుబాటుతో.", hard: "పని ఒత్తిడి ఇంటి జీవితంపై ప్రభావం చూపవచ్చు; బాధ్యతలు న్యాయంగా పంచుకోండి." },
  },
  ui: {
    tabs: { verdict: "తీర్పు", points: "36 గుణాలు", poruthams: "10 పొంతనలు", doshas: "దోషాలు", life: "కలిసి జీవితం", people: "రెండు జాతకాలు", ai: "AI ఫలితం ✦" },
    groom: "వరుడు", bride: "వధువు", plus: "ఈ సంబంధానికి సహాయపడేవి", minus: "శ్రద్ధ అవసరమైనవి", outOf36: "36కి", poruthamsOf: (n, max) => `${max}లో ${n} పొంతనలు`, scoreHead: "గుణ మిలన్ స్కోరు",
    yearsHead: "దంపతులకు ముఖ్యమైన సంవత్సరాలు", past: "గతం", coming: "రాబోయేవి", sinceNote: (y) => `మీ ఇద్దరికీ 18 ఏళ్లు నిండిన ${y} నుండి రాబోయే 15 సంవత్సరాల వరకు.`, marry: "వివాహానికి అనుకూల సంవత్సరాలు", goodYears: "కలిసి మంచి సంవత్సరాలు", carefulYears: "జాగ్రత్తగా ఉండవలసిన సంవత్సరాలు", none: "లేవు", forGroom: "వరుడి జాతకం", forBride: "వధువు జాతకం", checks: "ఇది ఏమి చూస్తుంది",
    status: { none: "లేదు", cancelled: "రద్దు", present: "ఉంది" }, loadingCharts: "రెండు జాతకాలు చదువుతున్నాం…",
    peopleIntro: "ప్రతి ఒక్కరి జన్మ జాతకం నుండి ముఖ్య వివరాలు.", star: "జన్మ నక్షత్రం", moonSign: "చంద్ర రాశి", lagna: "లగ్నం", mangal: "కుజ దోషం", yes: "ఉంది", no: "లేదు",
    currentDasha: "నడుస్తున్న దశ", aiTitle: "దంపతుల AI ఫలితం", aiIntro: "రెండు జాతకాల ఆధారంగా Claude AI రాసే వివరమైన వైవాహిక జీవితం, సంతానం, సమయ వివరణ.",
    aiConsent: "ఇద్దరి లెక్కించిన గ్రహ స్థితులను (పేర్లు, జన్మస్థలాలు, జన్మ సమయాలు కాదు) Anthropic వారి Claude AI కి పంపడానికి అంగీకరిస్తున్నాను. Claude అందుబాటులో లేకపోతే Google Gemini వాడతాం; Google ఉచిత సేవలో ఆ డేటాను Google తమ ఉత్పత్తుల మెరుగుదలకు వాడవచ్చు.",
    disclaimer: "పొంతన సంప్రదాయ మార్గదర్శి మాత్రమే, హామీ కాదు. అవగాహన, గౌరవం, కృషి వివాహాన్ని నిలబెడతాయి; తుది నిర్ణయం కుటుంబాలదే.",
    seriousTag: "ముఖ్యం", intro: "పూర్తి పొంతన: 36 గుణాల మిలన్, 10 దక్షిణ భారత పొంతనలు, దోషాలు, రెండు జన్మ జాతకాలు.",
    minimumOk: "కనీస పొంతనలు (రజ్జు + మరొకటి) ఉన్నాయి.", minimumNo: "సంప్రదాయ కనీసం (రజ్జు + వధువు చంద్ర రాశి ప్రకారం మరొక పొంతన) పూర్తిగా లేదు — ఇది జాగ్రత్త అంశం, దీనితోనే తిరస్కరణ కాదు.", openChart: "పూర్తి జాతకం తెరవండి",
  },
};

const ta: MatchCopy = {
  mangalWhy: { status: { present: "உள்ளது", reduced: "உள்ளது, ஆனால் குறைந்தது", cancelled: "ரத்து", mild: "லேசானது (சந்திரன் அல்லது சுக்கிரனிலிருந்து மட்டும்)", none: "இல்லை" },
      house: (who, n) => `${who}: செவ்வாய் லக்னத்திலிருந்து ${n} பாவத்தில் உள்ளது`, cancels: "ரத்துக்குக் காரணம்", reduces: "குறைவுக்குக் காரணம்", noEx: "எந்த விதிவிலக்கும் பொருந்தவில்லை",
      ex: EXTA },
  verdict: { excellent: "மிக நல்லது", good: "நல்லது", mixed: "கலவை", care: "கவனம் தேவை", challenging: "கடினம்" },
  koota: {
    varna: { label: "வர்ணம் (வேலை இயல்பு)", what: "வேலை, கடமை, அகங்காரம் பற்றிய உங்கள் பார்வைகள் பொருந்துகின்றனவா.", full: "உங்கள் மதிப்புகளும் வேலை முறையும் நன்கு பொருந்துகின்றன.", partial: "மதிப்புகளில் சிறிது வேறுபாடு; ஒருவர் வழியை மற்றவர் மதியுங்கள்.", zero: "கடமை, அகங்காரம் பற்றி வேறுபட்ட பார்வை; ஒருவரோடு ஒருவர் போட்டியிடாதீர்கள்." },
    vashya: { label: "வசியம் (ஈர்ப்பு)", what: "இயல்பான ஈர்ப்பு, ஒருவர் மீது மற்றவரின் தாக்கம்.", full: "வலுவான இயல்பான ஈர்ப்பும் கொடுக்கல் வாங்கலும்.", partial: "மிதமான ஈர்ப்பு; காலப்போக்கில் அன்பு வளரும்.", zero: "இயல்பான ஈர்ப்பு குறைவு; அக்கறையும் சேர்ந்து செலவிடும் நேரமும் பிணைப்பை வளர்க்கும்." },
    tara: { label: "தாரை (அதிர்ஷ்டம், நலன்)", what: "ஒருவருக்கொருவர் அதிர்ஷ்டமும் நலனும் தருகிறீர்களா.", full: "ஒருவரின் ஆரோக்கியத்திற்கும் அதிர்ஷ்டத்திற்கும் மற்றவர் துணை.", partial: "அதிர்ஷ்டம், ஆரோக்கிய ஆதரவு பகுதியளவு.", zero: "ஒருவர் மற்றவருக்குத் தடை தருவதாகத் தோன்றலாம்; ஒருவர் நலனை மற்றவர் கவனியுங்கள்." },
    yoni: { label: "யோனி (உடல் பிணைப்பு)", what: "உடல், தாம்பத்திய பொருத்தம்.", full: "சிறந்த உடல், தாம்பத்திய பொருத்தம்.", partial: "நியாயமான உடல் பொருத்தம்; பொறுமை உதவும்.", zero: "தாம்பத்தியத் தேவைகள் வேறுபடும்; மென்மையான, திறந்த பேச்சு முக்கியம்." },
    graha_maitri: { label: "கிரக மைத்ரி (நட்பு)", what: "மன நட்பு: உங்கள் எண்ணங்களும் கருத்துகளும் ஒத்துப்போகின்றனவா.", full: "ஒரே மாதிரி சிந்திப்பீர்கள், நல்ல நண்பர்களாவீர்கள்.", partial: "சில கருத்து வேறுபாடுகள், பேசினால் சரியாகும்.", zero: "சிந்தனை மிகவும் வேறுபடும்; தவறான புரிதலுக்குப் பொறுமை தேவை." },
    gana: { label: "கணம் (குணம்)", what: "அடிப்படை குணம்: தேவ, மனுஷ, ராட்சஸ கணம்.", full: "உங்கள் குணங்கள் பொருந்துகின்றன; அன்றாட வாழ்க்கை எளிதாக இருக்கும்.", partial: "குணத்தில் சிறிது வேறுபாடு; ஒருவருக்கொருவர் அனுசரியுங்கள்.", zero: "குணங்கள் மிகவும் வேறுபடும்; பொறுமை இல்லையெனில் சண்டைகள் வரலாம்." },
    bhakoot: { label: "பகூட் (அன்பு, குடும்ப நலன்)", what: "திருமணத்திற்குப் பின் அன்பு, குடும்ப வளர்ச்சி, பணம்.", full: "அன்பு, குடும்ப வளர்ச்சி, பணத்திற்கு நல்லது.", partial: "குடும்ப, பண விஷயங்களுக்குச் சிறிது கவனம் தேவை.", zero: "குடும்ப நலனும் பணமும் பாதிக்கப்படலாம்; மரபில் இது தீவிரமான அம்சம்." },
    nadi: { label: "நாடி (ஆரோக்கியம், குழந்தைகள்)", what: "தம்பதி, எதிர்காலக் குழந்தைகளின் ஆரோக்கியம் — மிக முக்கியமான கூடம் (8 புள்ளிகள்).", full: "ஆரோக்கியத்திற்கும் ஆரோக்கியமான குழந்தைகளுக்கும் நல்லது.", partial: "ஆரோக்கிய விஷயங்களுக்குப் பகுதி ஆதரவு.", zero: "ஒரே நாடி: மரபில் ஆரோக்கியம், குழந்தைகளைப் பாதிக்கும் என்பர்; இது மிகத் தீவிரமான அம்சம்." },
  },
  porutham: {
    dina: { label: "தினம்", what: "சேர்ந்து ஆரோக்கியம், அன்றாடச் செழிப்பு.", ok: "ஆரோக்கியத்திற்கும் சுமுகமான வாழ்க்கைக்கும் நல்லது.", no: "அன்றாட வாழ்க்கையில் சிறு ஆரோக்கிய, பணக் கவலைகள் வரலாம்." },
    gana: { label: "கணம்", what: "குணப் பொருத்தம்.", ok: "குணங்கள் நன்கு பொருந்துகின்றன.", no: "குணங்கள் வேறுபடும்; பொறுமை தேவை." },
    mahendra: { label: "மகேந்திரம்", what: "குடும்பம், குழந்தைகள், செல்வ வளர்ச்சி.", ok: "குழந்தைகளுக்கும் குடும்ப வளர்ச்சிக்கும் நல்லது.", no: "குடும்ப வளர்ச்சிக்கு அதிக முயற்சி தேவைப்படலாம்." },
    sthree_dheerga: { label: "ஸ்திரீ தீர்க்கம்", what: "மணமகளின் நலன், நீண்ட மகிழ்ச்சியான திருமண வாழ்க்கை.", ok: "மணமகளின் மகிழ்ச்சிக்கும் நீண்ட திருமண வாழ்க்கைக்கும் நல்லது.", no: "மணமகளின் சௌகரியத்தில் குடும்பம் கூடுதல் அக்கறை காட்ட வேண்டும்." },
    yoni: { label: "யோனி", what: "உடல், தாம்பத்திய பொருத்தம்.", ok: "உடல் பொருத்தம் நன்று.", no: "தாம்பத்தியத் தேவைகள் வேறுபடலாம்." },
    rasi: { label: "ராசி", what: "சந்திர ராசிகள் மூலம் குடும்ப வளர்ச்சி, இணக்கம்.", ok: "சந்திர ராசிகள் குடும்ப வளர்ச்சிக்குத் துணை.", no: "சந்திர ராசிகள் ஒன்றுக்கொன்று சாதகமாக இல்லை." },
    rasi_adhipathi: { label: "ராசி அதிபதி", what: "உங்கள் சந்திர ராசி அதிபதிகளுக்கிடையே நட்பு (மனங்கள், குடும்பங்கள்).", ok: "மனங்களும் குடும்பங்களும் ஒத்துப்போகும்.", no: "மனங்களோ குடும்பங்களோ எளிதில் ஒத்துப்போகாமல் போகலாம்." },
    vasya: { label: "வசியம்", what: "பரஸ்பர ஈர்ப்பு, அன்பு.", ok: "நல்ல பரஸ்பர ஈர்ப்பு.", no: "ஈர்ப்பு குறைவு; அக்கறையால் அன்பு வளரும்." },
    rajju: { label: "ரஜ்ஜு", what: "திருமண பந்தத்தின் நீடிப்பு — தென்னிந்தியாவில் மிக முக்கியமான பொருத்தம்.", ok: "ரஜ்ஜு பொருந்துகிறது — மிக முக்கியமானது, நல்லது.", no: "ரஜ்ஜு பொருந்தவில்லை — மரபில் தீவிரமான அம்சம்; பெரியோர் பொதுவாகக் கவனமான ஆய்வைக் கேட்பர்." },
    vedha: { label: "வேதை", what: "நட்சத்திரங்கள் ஒன்றுக்கொன்று தடையாக உள்ளனவா.", ok: "உங்கள் நட்சத்திரங்களுக்கிடையே தடை இல்லை.", no: "வேதை உள்ளது: நட்சத்திரங்கள் ஒன்றுக்கொன்று தடை; மரபில் தவிர்க்கப்படும்." },
  },
  dosha: {
    nadi: { label: "நாடி தோஷம்", none: "இல்லை — ஆரோக்கியத்திற்கும் குழந்தைகளுக்கும் நல்லது.", cancelled: "மதிப்பெண்படி உள்ளது, ஆனால் மரபு விதிவிலக்கால் ரத்து (ஒரே ராசி அல்லது வேறு பாதம்/ராசியுடன் ஒரே நட்சத்திரம்).", present: "உள்ளது (நாடி 0/8), ரத்து இல்லை — மரபில் ஆரோக்கியம், குழந்தைகளுடன் தொடர்புடையது; கவனமாக ஆலோசியுங்கள்." },
    bhakoot: { label: "பகூட் தோஷம்", none: "இல்லை — குடும்ப நலனுக்கு நல்லது.", cancelled: "மதிப்பெண்படி உள்ளது, ஆனால் உங்கள் சந்திர ராசி அதிபதிகள் ஒருவரே அல்லது நண்பர்கள் என்பதால் ரத்து.", present: "உள்ளது (பகூட் 0/7), ரத்து இல்லை — குடும்ப, பண விஷயங்களுக்குக் கவனம் தேவை." },
    gana: { label: "கண தோஷம்", none: "இல்லை — குணங்கள் பொருந்துகின்றன.", cancelled: "மதிப்பெண்படி உள்ளது, ஆனால் நல்ல கிரக மைத்ரி அல்லது பகூட்டால் சமன்.", present: "உள்ளது — குணங்கள் மிகவும் வேறுபடும்; பொறுமையும் மரியாதையும் தேவை." },
    mangal: { label: "செவ்வாய் தோஷம்", none: "இருவருக்கும் செவ்வாய் தோஷம் இல்லை — கவலை இல்லை.", both: "இருவருக்கும் செவ்வாய் தோஷம் உள்ளது — மரபில் இது ரத்தாகும், கவலை இல்லை.", groom: "மணமகனுக்கு மட்டும் செவ்வாய் தோஷம் — மரபில் கவனிக்க வேண்டிய அம்சம்; பல குடும்பங்கள் மேலும் ஆய்வு செய்யும் அல்லது பரிகாரம் செய்யும்.", bride: "மணமகளுக்கு மட்டும் செவ்வாய் தோஷம் — மரபில் கவனிக்க வேண்டிய அம்சம்; பல குடும்பங்கள் மேலும் ஆய்வு செய்யும் அல்லது பரிகாரம் செய்யும்." },
    rajju: { label: "ரஜ்ஜு தோஷம்", none: "இல்லை — நீண்ட திருமண வாழ்க்கைக்கு நல்லது.", present: "உள்ளது — தென்னிந்தியாவின் மிகத் தீவிரமான தோஷம்; பெரியோர் பொதுவாக விரிவான ஆய்வைப் பரிந்துரைப்பர்." },
    vedha: { label: "வேதை தோஷம்", none: "இல்லை.", present: "உள்ளது — ஜென்ம நட்சத்திரங்கள் ஒன்றுக்கொன்று தடை; மரபில் தவிர்க்கப்படும்." },
  },
  score: {
    excellent: { label: "சிறந்த பொருத்தம்", text: "36-க்கு 28 அல்லது அதற்கு மேல் — மிக நல்ல மதிப்பெண்." },
    good: { label: "நல்ல பொருத்தம்", text: "36-க்கு 24–27 — நல்ல மதிப்பெண்." },
    ok: { label: "ஏற்கத்தக்க பொருத்தம்", text: "36-க்கு 18–23 — ஏற்கத்தக்கது; தோஷங்களையும் இரு ஜாதகங்களையும் பாருங்கள்." },
    low: { label: "குறைந்த பொருத்தம்", text: "36-க்கு 18-க்குக் கீழ் — மரபில் பரிந்துரைக்கப்படுவதில்லை." },
  },
  level: {
    good: { label: "நல்ல பொருத்தம் — பரிந்துரைக்கப்படுகிறது", text: "மதிப்பெண்கள், தோஷங்கள், இரு ஜாதகங்களும் இந்தத் திருமணத்தை ஆதரிக்கின்றன. மரபில் இது நல்ல பொருத்தம்." },
    care: { label: "கவனத்துடன் திருமணம் செய்யலாம்", text: "பொருத்தம் சாத்தியம், ஆனால் கீழே உள்ள சில அம்சங்களுக்குக் கவனம் தேவை. பல குடும்பங்கள் கவனமான ஆய்வும் எளிய பரிகாரமும் செய்து முன்னேறுகின்றன." },
    no: { label: "பரிந்துரைக்கப்படவில்லை — பெரியோரையும் ஜோதிடரையும் அணுகுங்கள்", text: "பல முக்கிய அம்சங்கள் பொருந்தவில்லை. அனுபவமுள்ள ஜோதிடரின் விரிவான ஆய்வின்றி இந்தப் பொருத்தம் மரபில் பரிந்துரைக்கப்படுவதில்லை." },
  },
  reason: {
    score: (n) => `குண மதிப்பெண் ${n}/36 ஏற்கத்தக்கது அல்லது அதற்கு மேல்.`,
    lowScore: (n) => `குண மதிப்பெண் ${n}/36 மரபு குறைந்தபட்சமான 18-க்குக் கீழ்.`,
    poruthams: (n) => `10-ல் ${n} பொருத்தங்கள் பொருந்துகின்றன.`,
    fewPoruthams: (n) => `10-ல் ${n} பொருத்தங்கள் மட்டுமே பொருந்துகின்றன.`,
    cancelled: (l) => `${l} மரபு விதிவிலக்கால் ரத்தாகிறது.`,
    present: (l) => `${l} உள்ளது.`,
    lifeGood: (t) => `${t} தம்பதிக்கு நன்றாக உள்ளது.`,
    lifeCare: (t) => `${t} கவனம் தேவை.`,
  },
  life: {
    harmony: { title: "புரிதல், இணக்கம்", good: "ஒருவரையொருவர் நன்கு புரிந்து திருமண வாழ்க்கையில் சௌகரியமாக அமைவீர்கள்.", mixed: "அன்பு உண்டு, சில கருத்து வேறுபாடுகளுடன்; திறந்து பேசினால் அமைதி நிலைக்கும்.", hard: "குண வேறுபாடுகள் உரசல் தரலாம்; பொறுமை, மரியாதை, ஒருவருக்கொருவர் இடம் முக்கியம்." },
    love: { title: "அன்பு, ஈர்ப்பு", good: "உங்களிடையே நல்ல ஈர்ப்பும் அன்பும்.", mixed: "அன்பு மிதமானது, சேர்ந்து செலவிடும் நேரத்தால் வளரும்.", hard: "முதலில் ஈர்ப்பு குறைவாகத் தோன்றலாம்; அக்கறையும் நேரமும் பிணைப்பை வளர்க்கும்." },
    children: { title: "குழந்தைகள், அவர்களின் வளர்ச்சி", good: "ஜாதகங்கள் குழந்தைப் பேற்றை ஆதரிக்கின்றன; அவர்களின் படிப்பும் வளர்ச்சியும் சாதகமாக இருக்கும்.", mixed: "குழந்தைகள் குறிக்கப்படுகின்றனர், சிறிது தாமதம் அல்லது கவலைகளுடன்; நல்ல பராமரிப்பால் நன்கு வளர்வர்.", hard: "குழந்தைப் பேறு தாமதமாகலாம் அல்லது கூடுதல் கவனம் தேவை; மருத்துவ ஆலோசனையைப் பின்பற்றிப் பொறுமையாக இருங்கள்." },
    money: { title: "பணம், குடும்ப வாழ்க்கை", good: "திருமணத்திற்குப் பின் பணமும் குடும்ப வாழ்க்கையும் நிலையாக வளரும் வாய்ப்பு.", mixed: "வருமானம் நன்று, ஆனால் சேமிப்புக்கும் குடும்பச் செலவுக்கும் திட்டமிடல் தேவை.", hard: "பண விஷயங்களில் ஒழுக்கம் தேவை; செலவுகளைச் சேர்ந்து திட்டமிடுங்கள், பெரிய கடன்களைத் தவிருங்கள்." },
    health: { title: "ஆரோக்கியம், சேர்ந்து நீண்ட வாழ்க்கை", good: "ஆரோக்கியத்திற்கும் சேர்ந்து நீண்ட வாழ்க்கைக்கும் நல்ல ஆதரவு.", mixed: "ஆரோக்கியம் பொதுவாக நன்று; ஒருவர் வழக்கத்தையும் மன அழுத்தத்தையும் மற்றவர் கவனியுங்கள்.", hard: "ஆரோக்கியத்திற்கு வழக்கமான கவனம் தேவை; இருவருக்கும் பரிசோதனையும் ஆரோக்கியமான வழக்கமும் முக்கியம்." },
    career: { title: "தொழிலில் ஆதரவு", good: "ஒருவர் தொழிலுக்கு மற்றவர் துணை நிற்கும் வாய்ப்பு.", mixed: "தொழில்கள் வளரும், வேலை-வீடு இடையே சிறிது அனுசரிப்புடன்.", hard: "வேலை அழுத்தம் வீட்டு வாழ்க்கையைப் பாதிக்கலாம்; பொறுப்புகளை நியாயமாகப் பகிருங்கள்." },
  },
  ui: {
    tabs: { verdict: "தீர்ப்பு", points: "36 குணங்கள்", poruthams: "10 பொருத்தங்கள்", doshas: "தோஷங்கள்", life: "சேர்ந்த வாழ்க்கை", people: "இரு ஜாதகங்கள்", ai: "AI பலன் ✦" },
    groom: "மணமகன்", bride: "மணமகள்", plus: "இந்தப் பொருத்தத்தை ஆதரிப்பவை", minus: "கவனம் தேவைப்படுபவை", outOf36: "36-க்கு", poruthamsOf: (n, max) => `${max}-ல் ${n} பொருத்தங்கள்`, scoreHead: "குண மிலன் மதிப்பெண்",
    yearsHead: "தம்பதிக்கு முக்கியமான ஆண்டுகள்", past: "கடந்தவை", coming: "வருபவை", sinceNote: (y) => `இருவருக்கும் 18 வயது நிறைந்த ${y} முதல் அடுத்த 15 ஆண்டுகள் வரை.`, marry: "திருமணத்திற்குச் சாதகமான ஆண்டுகள்", goodYears: "சேர்ந்து நல்ல ஆண்டுகள்", carefulYears: "கவனமாக இருக்க வேண்டிய ஆண்டுகள்", none: "இல்லை", forGroom: "மணமகன் ஜாதகம்", forBride: "மணமகள் ஜாதகம்", checks: "இது எதைப் பார்க்கிறது",
    status: { none: "இல்லை", cancelled: "ரத்து", present: "உள்ளது" }, loadingCharts: "இரு ஜாதகங்களையும் படிக்கிறோம்…",
    peopleIntro: "ஒவ்வொருவரின் ஜென்ம ஜாதகத்திலிருந்து முக்கிய விவரங்கள்.", star: "ஜென்ம நட்சத்திரம்", moonSign: "சந்திர ராசி", lagna: "லக்னம்", mangal: "செவ்வாய் தோஷம்", yes: "உள்ளது", no: "இல்லை",
    currentDasha: "நடக்கும் தசை", aiTitle: "தம்பதி AI பலன்", aiIntro: "இரு ஜாதகங்களிலிருந்து Claude AI எழுதும் விரிவான திருமண வாழ்க்கை, குழந்தைகள், கால விளக்கம்.",
    aiConsent: "இருவரின் கணக்கிட்ட கிரக நிலைகளை (பெயர்கள், பிறந்த இடங்கள், நேரங்கள் அல்ல) Anthropic நிறுவனத்தின் Claude AI-க்கு அனுப்ப ஒப்புக்கொள்கிறேன். Claude கிடைக்காவிட்டால் Google Gemini பயன்படுத்தப்படும்; Google இலவசச் சேவையில் அத்தரவை Google தன் தயாரிப்புகளை மேம்படுத்தப் பயன்படுத்தலாம்.",
    disclaimer: "பொருத்தம் ஒரு மரபு வழிகாட்டி மட்டுமே, உத்தரவாதம் அல்ல. புரிதல், மரியாதை, முயற்சியே திருமணத்தை நிலைநிறுத்தும்; இறுதி முடிவு குடும்பங்களுடையது.",
    seriousTag: "முக்கியம்", intro: "முழுமையான பொருத்தம்: 36 குண மிலன், 10 தென்னிந்தியப் பொருத்தங்கள், தோஷங்கள், இரு ஜென்ம ஜாதகங்கள்.",
    minimumOk: "குறைந்தபட்சப் பொருத்தங்கள் (ரஜ்ஜு + இன்னொன்று) உள்ளன.", minimumNo: "மரபு குறைந்தபட்சம் (ரஜ்ஜு + மணமகள் சந்திர ராசிப்படி இன்னொரு பொருத்தம்) முழுமையாக இல்லை — இது கவனிக்க வேண்டியது, இதனால் மட்டும் நிராகரிப்பு அல்ல.", openChart: "முழு ஜாதகத்தைத் திற",
  },
};

const COPY: Record<Locale, MatchCopy> = { en, te, ta };
export const matchCopy = (locale: Locale) => COPY[locale];
