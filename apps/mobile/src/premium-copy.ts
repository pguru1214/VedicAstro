// Texts for the Premium screen and the "part of Premium" locks (English, Telugu, Tamil).
import type { Locale } from "./api";

export type PremiumCopy = {
  title: string; sub: string; close: string;
  freeTitle: string; free: string[];
  premiumTitle: string; premium: string[];
  month: string; year: string; perMonth: string; perYear: string; yearSave: string;
  extrasTitle: string; matchReport: string; matchReportSub: string; chatPack: (n: number) => string; chatPackSub: string;
  buy: string; active: (until: string) => string; credits: (chat: number, match: number) => string;
  paid: string; pending: string; failed: string; webOnly: string; signIn: string; notOpen: string;
  secure: string; policies: string;
  lockTitle: string; lockText: string; lockButton: string;
  lifeMore: (n: number) => string; matchLockText: string; pdfLock: string; upgradeLink: string;
};

const en: PremiumCopy = {
  title: "Grahavani Premium",
  sub: "Your chart, read in full depth: more AI every day, every divisional chart and the year ahead.",
  close: "Back",
  freeTitle: "Free",
  free: ["Live sky, birth chart (Rasi, Navamsa, Moon)", "Planets, dashas and transits", "Panchangam, matching score, name numerology",
    "AI each day: {r} readings, {c} chat questions"],
  premiumTitle: "Premium",
  premium: ["AI each day: {r} readings, {c} chat questions", "AI couple report for matching", "Full life verdict (every area of life)",
    "Year-ahead forecast", "All divisional charts D2–D60 with meanings", "More details: yogas, strengths, all tables", "PDF download of your report"],
  month: "Monthly", year: "Yearly", perMonth: "/ month", perYear: "/ year", yearSave: "Save 40%",
  extrasTitle: "Or buy just what you need",
  matchReport: "AI couple report", matchReportSub: "One detailed AI reading for a couple, in your language",
  chatPack: (n) => `${n} more chat questions`, chatPackSub: "Used after the free questions of the day; never expire",
  buy: "Buy",
  active: (until) => `Premium is active until ${until}`,
  credits: (chat, match) => [chat ? `${chat} chat questions` : "", match ? `${match} couple reports` : ""].filter(Boolean).join(" · ") + " left",
  paid: "Payment received. Thank you! Premium features are unlocked.",
  pending: "Payment received. Razorpay is confirming it; this unlocks within a few minutes.",
  failed: "The payment could not be started. Please try again.",
  webOnly: "Payments are available on the website for now.",
  signIn: "Please sign in again to buy.",
  notOpen: "Payments open soon.",
  secure: "Secure payment by Razorpay · UPI, cards, net banking, wallets. No auto-renewal: you are charged only when you buy.",
  policies: "Terms · Privacy · Refunds",
  lockTitle: "Part of Premium",
  lockText: "This section is included in Premium.",
  lockButton: "See Premium",
  lifeMore: (n) => `${n} more areas of life are in Premium`,
  matchLockText: "The AI couple report is part of Premium, or you can buy one report on its own.",
  pdfLock: "PDF download is part of Premium",
  upgradeLink: "Get more with Premium →",
};

const te: PremiumCopy = {
  title: "గ్రహవాణి ప్రీమియం",
  sub: "మీ జాతకం పూర్తి లోతుగా: ప్రతిరోజూ ఎక్కువ AI, అన్ని వర్గ చక్రాలు, రాబోయే సంవత్సరం.",
  close: "వెనక్కి",
  freeTitle: "ఉచితం",
  free: ["ప్రత్యక్ష ఆకాశం, జన్మ కుండలి (రాశి, నవాంశ, చంద్ర)", "గ్రహాలు, దశలు, గోచారం", "పంచాంగం, పొంతన స్కోరు, పేరు సంఖ్యాశాస్త్రం",
    "రోజుకు AI: {r} విశ్లేషణలు, {c} చాట్ ప్రశ్నలు"],
  premiumTitle: "ప్రీమియం",
  premium: ["రోజుకు AI: {r} విశ్లేషణలు, {c} చాట్ ప్రశ్నలు", "పొంతనకు AI దంపతుల నివేదిక", "పూర్తి జీవిత ఫలితం (అన్ని రంగాలు)",
    "రాబోయే సంవత్సర ఫలితాలు", "D2–D60 అన్ని వర్గ చక్రాలు, వాటి అర్థాలు", "మరిన్ని వివరాలు: యోగాలు, బలాలు, అన్ని పట్టికలు", "మీ నివేదిక PDF డౌన్‌లోడ్"],
  month: "నెలవారీ", year: "వార్షిక", perMonth: "/ నెల", perYear: "/ సంవత్సరం", yearSave: "40% ఆదా",
  extrasTitle: "లేదా కావలసినది మాత్రమే కొనండి",
  matchReport: "AI దంపతుల నివేదిక", matchReportSub: "ఒక జంటకు మీ భాషలో ఒక వివరమైన AI విశ్లేషణ",
  chatPack: (n) => `మరో ${n} చాట్ ప్రశ్నలు`, chatPackSub: "రోజు ఉచిత ప్రశ్నల తర్వాత వాడబడతాయి; గడువు ఉండదు",
  buy: "కొనండి",
  active: (until) => `ప్రీమియం ${until} వరకు అమలులో ఉంది`,
  credits: (chat, match) => [chat ? `${chat} చాట్ ప్రశ్నలు` : "", match ? `${match} దంపతుల నివేదికలు` : ""].filter(Boolean).join(" · ") + " మిగిలి ఉన్నాయి",
  paid: "చెల్లింపు అందింది. ధన్యవాదాలు! ప్రీమియం సదుపాయాలు తెరవబడ్డాయి.",
  pending: "చెల్లింపు అందింది. Razorpay నిర్ధారిస్తోంది; కొన్ని నిమిషాల్లో తెరవబడుతుంది.",
  failed: "చెల్లింపు ప్రారంభం కాలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.",
  webOnly: "ప్రస్తుతానికి చెల్లింపులు వెబ్‌సైట్‌లో మాత్రమే.",
  signIn: "కొనడానికి దయచేసి మళ్ళీ సైన్ ఇన్ చేయండి.",
  notOpen: "చెల్లింపులు త్వరలో ప్రారంభం.",
  secure: "Razorpay ద్వారా సురక్షిత చెల్లింపు · UPI, కార్డులు, నెట్ బ్యాంకింగ్, వాలెట్లు. ఆటో-రెన్యూవల్ లేదు: మీరు కొన్నప్పుడే చెల్లిస్తారు.",
  policies: "నిబంధనలు · గోప్యత · రీఫండ్",
  lockTitle: "ప్రీమియంలో భాగం",
  lockText: "ఈ విభాగం ప్రీమియంలో ఉంది.",
  lockButton: "ప్రీమియం చూడండి",
  lifeMore: (n) => `మరో ${n} జీవిత రంగాలు ప్రీమియంలో ఉన్నాయి`,
  matchLockText: "AI దంపతుల నివేదిక ప్రీమియంలో భాగం, లేదా ఒక నివేదిక మాత్రమే కొనవచ్చు.",
  pdfLock: "PDF డౌన్‌లోడ్ ప్రీమియంలో భాగం",
  upgradeLink: "ప్రీమియంతో మరిన్ని పొందండి →",
};

const ta: PremiumCopy = {
  title: "கிரகவாணி பிரீமியம்",
  sub: "உங்கள் ஜாதகம் முழு ஆழத்தில்: ஒவ்வொரு நாளும் அதிக AI, எல்லா வர்க்க சக்கரங்கள், வரும் ஆண்டு.",
  close: "பின் செல்",
  freeTitle: "இலவசம்",
  free: ["நேரடி வானம், ஜாதகம் (ராசி, நவாம்சம், சந்திரன்)", "கிரகங்கள், தசைகள், கோசாரம்", "பஞ்சாங்கம், பொருத்த மதிப்பெண், பெயர் எண் கணிதம்",
    "நாளுக்கு AI: {r} பலன்கள், {c} அரட்டைக் கேள்விகள்"],
  premiumTitle: "பிரீமியம்",
  premium: ["நாளுக்கு AI: {r} பலன்கள், {c} அரட்டைக் கேள்விகள்", "பொருத்தத்திற்கு AI தம்பதி அறிக்கை", "முழு வாழ்க்கைத் தீர்ப்பு (எல்லாத் துறைகளும்)",
    "வரும் ஆண்டு பலன்கள்", "D2–D60 எல்லா வர்க்க சக்கரங்கள், அவற்றின் பொருள்", "மேலும் விவரங்கள்: யோகங்கள், பலங்கள், எல்லா அட்டவணைகள்", "உங்கள் அறிக்கை PDF பதிவிறக்கம்"],
  month: "மாதாந்திரம்", year: "வருடாந்திரம்", perMonth: "/ மாதம்", perYear: "/ வருடம்", yearSave: "40% சேமிப்பு",
  extrasTitle: "அல்லது தேவையானதை மட்டும் வாங்குங்கள்",
  matchReport: "AI தம்பதி அறிக்கை", matchReportSub: "ஒரு ஜோடிக்கு உங்கள் மொழியில் ஒரு விரிவான AI பலன்",
  chatPack: (n) => `மேலும் ${n} அரட்டைக் கேள்விகள்`, chatPackSub: "அன்றைய இலவசக் கேள்விகளுக்குப் பிறகு பயன்படும்; காலாவதி இல்லை",
  buy: "வாங்கு",
  active: (until) => `பிரீமியம் ${until} வரை செயலில் உள்ளது`,
  credits: (chat, match) => [chat ? `${chat} அரட்டைக் கேள்விகள்` : "", match ? `${match} தம்பதி அறிக்கைகள்` : ""].filter(Boolean).join(" · ") + " மீதம்",
  paid: "பணம் பெறப்பட்டது. நன்றி! பிரீமியம் வசதிகள் திறக்கப்பட்டன.",
  pending: "பணம் பெறப்பட்டது. Razorpay உறுதிப்படுத்துகிறது; சில நிமிடங்களில் திறக்கும்.",
  failed: "பணம் செலுத்துதலைத் தொடங்க முடியவில்லை. மீண்டும் முயலவும்.",
  webOnly: "தற்போது பணம் செலுத்துதல் இணையதளத்தில் மட்டும்.",
  signIn: "வாங்க மீண்டும் உள்நுழையவும்.",
  notOpen: "பணம் செலுத்துதல் விரைவில் தொடங்கும்.",
  secure: "Razorpay மூலம் பாதுகாப்பான கட்டணம் · UPI, கார்டுகள், நெட் பேங்கிங், வாலெட்டுகள். தானியங்கிப் புதுப்பிப்பு இல்லை: வாங்கும்போது மட்டுமே கட்டணம்.",
  policies: "விதிமுறைகள் · தனியுரிமை · பணத்திரும்பல்",
  lockTitle: "பிரீமியத்தின் பகுதி",
  lockText: "இந்தப் பகுதி பிரீமியத்தில் உள்ளது.",
  lockButton: "பிரீமியம் பார்க்க",
  lifeMore: (n) => `மேலும் ${n} வாழ்க்கைத் துறைகள் பிரீமியத்தில் உள்ளன`,
  matchLockText: "AI தம்பதி அறிக்கை பிரீமியத்தின் பகுதி, அல்லது ஒரு அறிக்கையை மட்டும் வாங்கலாம்.",
  pdfLock: "PDF பதிவிறக்கம் பிரீமியத்தின் பகுதி",
  upgradeLink: "பிரீமியத்துடன் மேலும் பெறுங்கள் →",
};

export const premiumCopy = (locale: Locale): PremiumCopy => ({ en, te, ta })[locale];
