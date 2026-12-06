import type { Locale } from "./api";

export type UiCopy = {
  tabSummary: string; tabPlanets: string; tabCharts: string; tabDasha: string; tabMore: string; tabAi: string;
  tabOverview: string; tabDates: string; tabYearChart: string;
  yourDetails: string; edit: string; textSize: string; keyFacts: string; currentDasha: string; sadeSatiNow: string;
  chooseChart: string; strength: string; showNotes: string; hideNotes: string; privacyShort: string;
  aiTitle: string; aiSub: string; aiConsent: string; aiButton: string; aiLoading: string; aiDisclaimer: string;
  aiAgain: string; aiNotSetUp: string; aiCtaTitle: string; aiCtaText: string; aiCtaButton: string;
  aiPeriodTitle: string; planetGuideNote: string;
  aiPlanetHead: string; aiEffects: string; aiBenefits: string; aiCare: string; aiPlanetCta: string; aiChartCta: string;
};

const en: UiCopy = {
  tabSummary: "Summary", tabPlanets: "Planets", tabCharts: "Charts", tabDasha: "Dasha & transits", tabMore: "More details", tabAi: "AI reading ✦",
  tabOverview: "Overview", tabDates: "Key dates", tabYearChart: "Year chart",
  yourDetails: "Your birth details", edit: "Edit", textSize: "Text size", keyFacts: "Key facts", currentDasha: "Running dasha now", sadeSatiNow: "Sade Sati now",
  chooseChart: "Choose a divisional chart", strength: "Planet strength (Shadbala)", showNotes: "Show method notes", hideNotes: "Hide method notes",
  privacyShort: "Your birth details are used only to calculate and are not stored.",
  aiTitle: "AI reading", aiSub: "A plain-language reading written by Claude AI from the positions calculated above.",
  aiConsent: "I agree to send my calculated chart positions (not my name, birth place or birth time) to Anthropic's Claude AI to prepare this. If Claude is unavailable, Google Gemini is used instead; on Google's free tier, Google may use that data to improve its products.",
  aiButton: "Write my AI reading", aiLoading: "Writing your reading… this usually takes 30–60 seconds.",
  aiDisclaimer: "AI interpretation of traditional rules. It shows tendencies, not certainties. Please do not make important health, money or life decisions only from this.",
  aiAgain: "Write again", aiNotSetUp: "AI readings are not set up on the server.",
  aiCtaTitle: "Want it explained in simple words?", aiCtaText: "Get a full reading about career, money, relationships, health and your current period, written from your chart.", aiCtaButton: "Open AI reading",
  aiPeriodTitle: "AI reading for this period",
  planetGuideNote: "The good/bad rating is a simple guide from traditional rules (sign strength and the type of house). The whole chart, dashas and transits also matter. Turn on method notes below for the technical details.",
  aiPlanetHead: "✦ AI reading for your chart", aiEffects: "Effects", aiBenefits: "Benefits", aiCare: "Take care",
  aiPlanetCta: "Want a fuller, personal reading of every planet in your chart? Open the AI tab.",
  aiChartCta: "For a detailed personal reading of each chart, open the AI tab.",
};

const te: UiCopy = {
  tabSummary: "సారాంశం", tabPlanets: "గ్రహాలు", tabCharts: "చక్రాలు", tabDasha: "దశ & గోచారం", tabMore: "ఇతర వివరాలు", tabAi: "AI ఫలితం ✦",
  tabOverview: "సారాంశం", tabDates: "ముఖ్య తేదీలు", tabYearChart: "వార్షిక చక్రం",
  yourDetails: "మీ జనన వివరాలు", edit: "మార్చండి", textSize: "అక్షర పరిమాణం", keyFacts: "ముఖ్యాంశాలు", currentDasha: "ప్రస్తుతం నడుస్తున్న దశ", sadeSatiNow: "ఏలినాటి శని ఇప్పుడు",
  chooseChart: "వర్గ చక్రాన్ని ఎంచుకోండి", strength: "గ్రహ బలం (షడ్బలం)", showNotes: "పద్ధతి గమనికలు చూపించు", hideNotes: "పద్ధతి గమనికలు దాచు",
  privacyShort: "మీ జన్మ వివరాలు గణనకు మాత్రమే వాడతాం; భద్రపరచం.",
  aiTitle: "AI ఫలితం", aiSub: "పైన లెక్కించిన గ్రహ స్థితుల ఆధారంగా Claude AI సరళమైన భాషలో రాసే ఫలితం.",
  aiConsent: "దీనిని సిద్ధం చేయడానికి నా లెక్కించిన గ్రహ స్థితులను (నా పేరు, పుట్టిన ప్రదేశం, సమయం కాదు) Anthropic వారి Claude AI కి పంపడానికి అంగీకరిస్తున్నాను. Claude అందుబాటులో లేకపోతే Google Gemini వాడతాం; Google ఉచిత సేవలో ఆ డేటాను Google తమ ఉత్పత్తుల మెరుగుదలకు వాడవచ్చు.",
  aiButton: "నా AI ఫలితం రాయండి", aiLoading: "మీ ఫలితం రాస్తున్నాం… సాధారణంగా 30–60 సెకన్లు పడుతుంది.",
  aiDisclaimer: "ఇది సంప్రదాయ నియమాలపై AI వివరణ. ఇవి సూచనలు మాత్రమే, ఖచ్చితమైనవి కావు. ఆరోగ్యం, డబ్బు లేదా జీవిత నిర్ణయాలు దీని ఆధారంగా మాత్రమే తీసుకోకండి.",
  aiAgain: "మళ్లీ రాయండి", aiNotSetUp: "సర్వర్‌లో AI ఫలితాలు ఇంకా ఏర్పాటు చేయలేదు.",
  aiCtaTitle: "సరళమైన మాటల్లో వివరణ కావాలా?", aiCtaText: "వృత్తి, ధనం, సంబంధాలు, ఆరోగ్యం, ప్రస్తుత దశ గురించి మీ జాతకం ఆధారంగా పూర్తి ఫలితం పొందండి.", aiCtaButton: "AI ఫలితం తెరవండి",
  aiPeriodTitle: "ఈ కాలానికి AI ఫలితం",
  planetGuideNote: "మంచి/చెడు రేటింగ్ సంప్రదాయ నియమాల (రాశి బలం, భావ రకం) ఆధారంగా ఇచ్చిన సరళమైన మార్గదర్శి. మొత్తం జాతకం, దశలు, గోచారం కూడా ముఖ్యమే. సాంకేతిక వివరాల కోసం కింద పద్ధతి గమనికలు ఆన్ చేయండి.",
  aiPlanetHead: "✦ మీ జాతకంపై AI వివరణ", aiEffects: "ప్రభావాలు", aiBenefits: "లాభాలు", aiCare: "జాగ్రత్త",
  aiPlanetCta: "మీ జాతకంలోని ప్రతి గ్రహం గురించి మరింత వ్యక్తిగత వివరణ కావాలా? AI ట్యాబ్ తెరవండి.",
  aiChartCta: "ప్రతి చక్రం గురించి వివరమైన వ్యక్తిగత వివరణ కోసం AI ట్యాబ్ తెరవండి.",
};

const ta: UiCopy = {
  tabSummary: "சுருக்கம்", tabPlanets: "கிரகங்கள்", tabCharts: "சக்கரங்கள்", tabDasha: "தசை & கோசாரம்", tabMore: "மேலும் விவரங்கள்", tabAi: "AI பலன் ✦",
  tabOverview: "சுருக்கம்", tabDates: "முக்கிய தேதிகள்", tabYearChart: "வருடச் சக்கரம்",
  yourDetails: "உங்கள் பிறப்பு விவரங்கள்", edit: "மாற்று", textSize: "எழுத்து அளவு", keyFacts: "முக்கிய தகவல்கள்", currentDasha: "தற்போது நடக்கும் தசை", sadeSatiNow: "ஏழரை சனி இப்போது",
  chooseChart: "வர்க்கச் சக்கரத்தைத் தேர்ந்தெடுக்கவும்", strength: "கிரக பலம் (ஷட்பலம்)", showNotes: "முறைக் குறிப்புகளைக் காட்டு", hideNotes: "முறைக் குறிப்புகளை மறை",
  privacyShort: "உங்கள் பிறப்பு விவரங்கள் கணிப்புக்கு மட்டுமே; சேமிக்கப்படாது.",
  aiTitle: "AI பலன்", aiSub: "மேலே கணக்கிட்ட கிரக நிலைகளிலிருந்து Claude AI எளிய மொழியில் எழுதும் பலன்.",
  aiConsent: "இதைத் தயாரிக்க என் கணக்கிட்ட கிரக நிலைகளை (என் பெயர், பிறந்த இடம், நேரம் அல்ல) Anthropic நிறுவனத்தின் Claude AI-க்கு அனுப்ப ஒப்புக்கொள்கிறேன். Claude கிடைக்காவிட்டால் Google Gemini பயன்படுத்தப்படும்; Google இலவசச் சேவையில் அத்தரவை Google தன் தயாரிப்புகளை மேம்படுத்தப் பயன்படுத்தலாம்.",
  aiButton: "என் AI பலனை எழுது", aiLoading: "உங்கள் பலன் எழுதப்படுகிறது… பொதுவாக 30–60 விநாடிகள் ஆகும்.",
  aiDisclaimer: "இது மரபு விதிகளின் AI விளக்கம். இவை போக்குகள் மட்டுமே, உறுதியானவை அல்ல. உடல்நலம், பணம் அல்லது வாழ்க்கை முடிவுகளை இதை மட்டும் வைத்து எடுக்க வேண்டாம்.",
  aiAgain: "மீண்டும் எழுது", aiNotSetUp: "சேவையகத்தில் AI பலன் இன்னும் அமைக்கப்படவில்லை.",
  aiCtaTitle: "எளிய வார்த்தைகளில் விளக்கம் வேண்டுமா?", aiCtaText: "தொழில், பணம், உறவுகள், உடல்நலம், தற்போதைய தசை பற்றி உங்கள் ஜாதகத்திலிருந்து முழு பலனைப் பெறுங்கள்.", aiCtaButton: "AI பலனைத் திற",
  aiPeriodTitle: "இந்தக் காலத்திற்கான AI பலன்",
  planetGuideNote: "நல்லது/கெட்டது மதிப்பீடு மரபு விதிகளின் (ராசி பலம், பாவ வகை) அடிப்படையிலான எளிய வழிகாட்டி. முழு ஜாதகம், தசைகள், கோசாரமும் முக்கியம். தொழில்நுட்ப விவரங்களுக்குக் கீழே முறைக் குறிப்புகளை இயக்கவும்.",
  aiPlanetHead: "✦ உங்கள் ஜாதகத்தின் AI விளக்கம்", aiEffects: "தாக்கங்கள்", aiBenefits: "நன்மைகள்", aiCare: "கவனம்",
  aiPlanetCta: "உங்கள் ஜாதகத்தின் ஒவ்வொரு கிரகத்தைப் பற்றியும் முழுமையான தனிப்பட்ட விளக்கம் வேண்டுமா? AI தாவலைத் திறக்கவும்.",
  aiChartCta: "ஒவ்வொரு சக்கரத்தின் விரிவான தனிப்பட்ட விளக்கத்திற்கு AI தாவலைத் திறக்கவும்.",
};

export const uiCopy: Record<Locale, UiCopy> = { en, te, ta };
