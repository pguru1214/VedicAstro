// Chart-specific lines for a planet: what the houses it RULES do when it sits in its house,
// special combinations with other planets, aspects it receives, and when its dasha runs.
// These change from chart to chart, unlike the general meaning of a planet in a house.
import type { Locale } from "./api";
import type { Names, PlanetFact } from "./explanation-copy";

export type DashaSpan = { from: string; to: string } | null;

type PersonalCopy = {
  headEffects: string; headWhen: string;
  houseShort: string[];
  /** What happens to the matters of a ruled house when its lord sits in house h (index h-1). */
  carried: string[];
  lordIn: (p: string, ruled: string, placed: string, effect: string) => string;
  ownHouse: (p: string, ruled: string) => string;
  lagnaLord: (p: string, placedLife: string) => string;
  yogakaraka: (p: string) => string;
  viparita: (p: string) => string;
  pairs: Record<string, string>;
  withOthers: (p: string, list: string) => string;
  aspect: Record<string, (p: string) => string>;
  retro: (p: string) => string;
  combust: (p: string) => string;
  now: (p: string, to: string) => string;
  future: (p: string, from: string, to: string) => string;
  past: (p: string, from: string, to: string) => string;
};

const en: PersonalCopy = {
  headEffects: "Effects in your chart", headWhen: "When you will feel it most",
  houseShort: ["self & health", "money & family", "courage & siblings", "home & mother", "children & studies", "health, debts & daily work", "marriage & partners", "sudden events & inheritance", "luck & father", "career", "income & gains", "expenses & foreign lands"],
  carried: [
    "shape your personality and get your personal attention", "are tied to your money, family and speech", "grow through your own effort and courage",
    "are linked to your home, mother and property", "get a lucky link with children, studies and new ideas", "come through effort, competition or service — success after some struggle",
    "connect with your spouse and partnerships", "can see sudden changes, delays or hidden turns", "are blessed by luck, elders and faith",
    "show up in your career and public image", "bring gains and fulfilled wishes", "can involve expenses, distance or foreign places",
  ],
  lordIn: (p, ruled, placed, effect) => `${p} rules your ${ruled} and sits in the ${placed} house, so those matters ${effect}.`,
  ownHouse: (p, ruled) => `${p} sits in its own house, the ${ruled}, which protects and strengthens those matters for you.`,
  lagnaLord: (p, life) => `${p} is your Lagna lord (the ruler of your whole chart), so where it sits shows where your life energy goes: ${life}.`,
  yogakaraka: (p) => `${p} rules both a pillar house and a lucky house in your chart, which makes it your Yogakaraka — the most helpful planet for you. Its periods tend to lift your life.`,
  viparita: (p) => `${p} rules a difficult house and sits in another difficult house (Viparita Raja Yoga): problems in your life can turn into unexpected gains.`,
  pairs: {
    "mercury+sun": "Sun with Mercury forms Budha-Aditya Yoga: a sharp, practical mind and good communication.",
    "jupiter+moon": "Moon with Jupiter forms Gaja Kesari Yoga: wisdom, respect and emotional maturity.",
    "mars+moon": "Moon with Mars (Chandra-Mangala Yoga): a strong drive to earn, with quick emotions.",
    "jupiter+rahu": "Jupiter with Rahu (Guru Chandala): unusual beliefs or advisers; check advice before trusting it.",
    "jupiter+ketu": "Jupiter with Ketu: deep spiritual interest; worldly guidance can feel less reliable.",
    "rahu+saturn": "Saturn with Rahu: heavy duties and delays that ease with steady effort.",
    "saturn+sun": "Sun with Saturn: friction with father or bosses; respect is earned slowly.",
    "moon+saturn": "Moon with Saturn: a serious, responsible mind that can worry too much.",
    "moon+rahu": "Moon with Rahu: a restless, imaginative mind; calm routines help a lot.",
    "ketu+moon": "Moon with Ketu: a detached, intuitive mind that sometimes feels lonely.",
    "rahu+sun": "Sun with Rahu: big ambitions, but confidence and the father's role can be tested.",
    "ketu+sun": "Sun with Ketu: a modest ego and spiritual leaning; you may undervalue yourself.",
    "mars+saturn": "Mars with Saturn: energy meets restriction — avoid frustration and hasty risks.",
    "mars+venus": "Venus with Mars: strong passion and attraction; balance desire with care.",
    "mercury+venus": "Mercury with Venus: artistic talent, charm and good business sense.",
    "jupiter+venus": "Jupiter with Venus: comfort, culture and good values, with a taste for the good life.",
    "mars+rahu": "Mars with Rahu: bold, risk-taking energy; anger and haste need control.",
  },
  withOthers: (p, list) => `${p} sits together with ${list}, so their influences mix in this house.`,
  aspect: {
    jupiter: () => "Jupiter's aspect (look) protects this placement and adds wisdom.",
    venus: () => "Venus's aspect adds comfort and charm here.",
    mercury: () => "Mercury's aspect adds thinking and planning here.",
    moon: () => "The Moon's aspect makes this area emotionally important to you.",
    saturn: () => "Saturn's aspect adds delay and responsibility here, but also staying power.",
    mars: () => "Mars's aspect adds energy here, but also heat and haste.",
    sun: () => "The Sun's aspect brings authority and ego into this area.",
  },
  retro: (p) => `${p} is retrograde (appears to move backward) at your birth: its results come after rethinking, repeats or second attempts.`,
  combust: (p) => `${p} is too close to the Sun (combust): it works more quietly, and you may need to put yourself forward on purpose.`,
  now: (p, to) => `You are running ${p}'s main dasha period now (until ${to}), so these effects are active in your life right now.`,
  future: (p, from, to) => `${p}'s main dasha period runs from ${from} to ${to}; these effects become strongest then.`,
  past: (p, from, to) => `${p}'s main dasha period ran from ${from} to ${to}; its effects were strongest then, and still show through its houses.`,
};

const te: PersonalCopy = {
  headEffects: "మీ జాతకంలో ప్రభావాలు", headWhen: "ఎప్పుడు ఎక్కువగా అనుభవిస్తారు",
  houseShort: ["స్వయం, ఆరోగ్యం", "ధనం, కుటుంబం", "ధైర్యం, తోబుట్టువులు", "ఇల్లు, తల్లి", "సంతానం, చదువు", "ఆరోగ్యం, అప్పులు, రోజువారీ పని", "వివాహం, భాగస్వాములు", "ఆకస్మిక సంఘటనలు, వారసత్వం", "అదృష్టం, తండ్రి", "వృత్తి", "ఆదాయం, లాభాలు", "ఖర్చులు, విదేశాలు"],
  carried: [
    "ఆ విషయాలు మీ వ్యక్తిత్వాన్ని తీర్చిదిద్దుతాయి, మీ వ్యక్తిగత శ్రద్ధ పొందుతాయి", "ఆ విషయాలు మీ ధనం, కుటుంబం, మాటతో ముడిపడి ఉంటాయి", "ఆ విషయాలు మీ స్వయంకృషి, ధైర్యంతో పెరుగుతాయి",
    "ఆ విషయాలు మీ ఇల్లు, తల్లి, ఆస్తితో ముడిపడి ఉంటాయి", "ఆ విషయాలకు సంతానం, చదువు, కొత్త ఆలోచనలతో అదృష్ట సంబంధం ఉంటుంది", "ఆ విషయాలు కృషి, పోటీ లేదా సేవ ద్వారా వస్తాయి — కొంత పోరాటం తర్వాత విజయం",
    "ఆ విషయాలు మీ జీవిత భాగస్వామి, భాగస్వామ్యాలతో ముడిపడి ఉంటాయి", "ఆ విషయాల్లో ఆకస్మిక మార్పులు, ఆలస్యాలు లేదా అనుకోని మలుపులు రావచ్చు", "ఆ విషయాలకు అదృష్టం, పెద్దల ఆశీస్సులు, ధర్మబలం ఉంటాయి",
    "ఆ విషయాలు మీ వృత్తి, పేరుప్రతిష్ఠల్లో కనిపిస్తాయి", "ఆ విషయాలు లాభాలు, కోరికల నెరవేర్పు ఇస్తాయి", "ఆ విషయాల్లో ఖర్చులు, దూరం లేదా విదేశాలు ఉండవచ్చు",
  ],
  lordIn: (p, ruled, placed, effect) => `${p} మీ ${ruled} భావాలకు అధిపతి, ${placed} భావంలో ఉన్నాడు; కాబట్టి ${effect}.`,
  ownHouse: (p, ruled) => `${p} తన సొంత భావమైన ${ruled} లో ఉన్నాడు; ఇది ఆ విషయాలను మీకు రక్షించి బలపరుస్తుంది.`,
  lagnaLord: (p, life) => `${p} మీ లగ్నాధిపతి (మొత్తం జాతకానికి అధిపతి); ఇది ఉన్న చోటు మీ జీవిత శక్తి ఎటు వెళ్తుందో చూపుతుంది: ${life}.`,
  yogakaraka: (p) => `${p} మీ జాతకంలో కేంద్రం, త్రికోణం రెండింటికీ అధిపతి — అందుకే ఇది మీ యోగకారకుడు, మీకు అత్యంత సహాయకరమైన గ్రహం. దీని దశలు జీవితాన్ని ఉన్నతికి తీసుకెళ్తాయి.`,
  viparita: (p) => `${p} ఒక దుస్థానానికి అధిపతిగా మరో దుస్థానంలో ఉన్నాడు (విపరీత రాజయోగం): జీవితంలోని సమస్యలు అనుకోని లాభాలుగా మారవచ్చు.`,
  pairs: {
    "mercury+sun": "సూర్య-బుధ కలయిక బుధాదిత్య యోగం: చురుకైన, ఆచరణాత్మక బుద్ధి, మంచి మాటతీరు.",
    "jupiter+moon": "చంద్ర-గురు కలయిక గజకేసరి యోగం: జ్ఞానం, గౌరవం, మానసిక పరిణతి.",
    "mars+moon": "చంద్ర-కుజ కలయిక (చంద్ర-మంగళ యోగం): సంపాదించాలనే బలమైన తపన, త్వరగా స్పందించే మనసు.",
    "jupiter+rahu": "గురు-రాహు కలయిక (గురు చండాలం): అసాధారణ నమ్మకాలు లేదా సలహాదారులు; సలహాను నమ్మే ముందు పరిశీలించండి.",
    "jupiter+ketu": "గురు-కేతు కలయిక: లోతైన ఆధ్యాత్మిక ఆసక్తి; లౌకిక మార్గదర్శనం కొంత తక్కువగా అనిపించవచ్చు.",
    "rahu+saturn": "శని-రాహు కలయిక: భారమైన బాధ్యతలు, ఆలస్యాలు; నిలకడైన కృషితో తగ్గుతాయి.",
    "saturn+sun": "సూర్య-శని కలయిక: తండ్రి లేదా పై అధికారులతో భేదాలు; గౌరవం నెమ్మదిగా వస్తుంది.",
    "moon+saturn": "చంద్ర-శని కలయిక: గంభీరమైన, బాధ్యతాయుత మనసు; అతిగా ఆందోళన చెందవచ్చు.",
    "moon+rahu": "చంద్ర-రాహు కలయిక: చంచలమైన, ఊహాశక్తి గల మనసు; ప్రశాంతమైన దినచర్య చాలా సహాయపడుతుంది.",
    "ketu+moon": "చంద్ర-కేతు కలయిక: నిర్లిప్తమైన, అంతర్దృష్టి గల మనసు; కొన్నిసార్లు ఒంటరిగా అనిపించవచ్చు.",
    "rahu+sun": "సూర్య-రాహు కలయిక: పెద్ద ఆశయాలు; ఆత్మవిశ్వాసం, తండ్రి పాత్ర పరీక్షకు గురికావచ్చు.",
    "ketu+sun": "సూర్య-కేతు కలయిక: వినయం, ఆధ్యాత్మిక మొగ్గు; మిమ్మల్ని మీరు తక్కువ అంచనా వేయవచ్చు.",
    "mars+saturn": "కుజ-శని కలయిక: శక్తికి అడ్డంకులు — నిరాశ, తొందరపాటు రిస్కులు నివారించండి.",
    "mars+venus": "శుక్ర-కుజ కలయిక: బలమైన ఆకర్షణ, అభిరుచి; కోరికను జాగ్రత్తతో సమతుల్యం చేయండి.",
    "mercury+venus": "బుధ-శుక్ర కలయిక: కళానైపుణ్యం, ఆకర్షణ, మంచి వ్యాపార బుద్ధి.",
    "jupiter+venus": "గురు-శుక్ర కలయిక: సుఖం, సంస్కృతి, మంచి విలువలు; మంచి జీవనంపై ఆసక్తి.",
    "mars+rahu": "కుజ-రాహు కలయిక: ధైర్యమైన, రిస్క్ తీసుకునే శక్తి; కోపం, తొందర నియంత్రించాలి.",
  },
  withOthers: (p, list) => `${p} ${list} తో కలిసి ఉంది; ఈ భావంలో వాటి ప్రభావాలు కలుస్తాయి.`,
  aspect: {
    jupiter: () => "గురు దృష్టి ఈ స్థానాన్ని రక్షిస్తుంది, జ్ఞానాన్ని ఇస్తుంది.",
    venus: () => "శుక్ర దృష్టి ఇక్కడ సుఖం, ఆకర్షణ ఇస్తుంది.",
    mercury: () => "బుధ దృష్టి ఇక్కడ ఆలోచన, ప్రణాళికను పెంచుతుంది.",
    moon: () => "చంద్ర దృష్టి వల్ల ఈ విషయం మీకు భావోద్వేగపరంగా ముఖ్యమవుతుంది.",
    saturn: () => "శని దృష్టి ఇక్కడ ఆలస్యం, బాధ్యత ఇస్తుంది, కానీ నిలకడ కూడా ఇస్తుంది.",
    mars: () => "కుజ దృష్టి ఇక్కడ శక్తిని ఇస్తుంది, కానీ వేడి, తొందర కూడా.",
    sun: () => "సూర్య దృష్టి ఈ విషయంలో అధికారం, అహంకారం తెస్తుంది.",
  },
  retro: (p) => `పుట్టినప్పుడు ${p} వక్రంలో ఉంది (వెనక్కి కదులుతున్నట్టు): దీని ఫలితాలు పునరాలోచన, మళ్లీ ప్రయత్నం తర్వాత వస్తాయి.`,
  combust: (p) => `${p} సూర్యుడికి చాలా దగ్గరగా ఉంది (అస్తంగతం): ఇది నిశ్శబ్దంగా పనిచేస్తుంది; మీరు ఉద్దేశపూర్వకంగా ముందుకు రావాల్సి ఉంటుంది.`,
  now: (p, to) => `మీరు ఇప్పుడు ${p} మహాదశలో ఉన్నారు (${to} వరకు), కాబట్టి ఈ ప్రభావాలు ఇప్పుడే మీ జీవితంలో చురుకుగా ఉన్నాయి.`,
  future: (p, from, to) => `${p} మహాదశ ${from} నుండి ${to} వరకు; ఆ కాలంలో ఈ ప్రభావాలు ఎక్కువగా కనిపిస్తాయి.`,
  past: (p, from, to) => `${p} మహాదశ ${from} నుండి ${to} వరకు జరిగింది; అప్పుడు ఈ ప్రభావాలు ఎక్కువగా ఉన్నాయి, ఇప్పటికీ దాని భావాల ద్వారా కనిపిస్తాయి.`,
};

const ta: PersonalCopy = {
  headEffects: "உங்கள் ஜாதகத்தில் தாக்கங்கள்", headWhen: "எப்போது அதிகம் உணர்வீர்கள்",
  houseShort: ["சுயம், ஆரோக்கியம்", "பணம், குடும்பம்", "தைரியம், உடன்பிறந்தோர்", "வீடு, தாய்", "குழந்தைகள், படிப்பு", "ஆரோக்கியம், கடன், அன்றாட வேலை", "திருமணம், கூட்டாளிகள்", "திடீர் நிகழ்வுகள், பரம்பரை", "அதிர்ஷ்டம், தந்தை", "தொழில்", "வருமானம், லாபம்", "செலவு, வெளிநாடு"],
  carried: [
    "அவ்விஷயங்கள் உங்கள் ஆளுமையை வடிவமைக்கின்றன, உங்கள் தனிக் கவனம் பெறுகின்றன", "அவ்விஷயங்கள் உங்கள் பணம், குடும்பம், பேச்சுடன் இணைந்துள்ளன", "அவ்விஷயங்கள் உங்கள் சொந்த முயற்சி, தைரியத்தால் வளரும்",
    "அவ்விஷயங்கள் உங்கள் வீடு, தாய், சொத்துடன் இணைந்துள்ளன", "அவ்விஷயங்களுக்குக் குழந்தைகள், படிப்பு, புதிய யோசனைகளுடன் அதிர்ஷ்டத் தொடர்பு உண்டு", "அவ்விஷயங்கள் முயற்சி, போட்டி அல்லது சேவை மூலம் வரும் — சிறிது போராட்டத்திற்குப் பின் வெற்றி",
    "அவ்விஷயங்கள் உங்கள் வாழ்க்கைத் துணை, கூட்டாண்மையுடன் இணைகின்றன", "அவ்விஷயங்களில் திடீர் மாற்றங்கள், தாமதங்கள் அல்லது எதிர்பாராத திருப்பங்கள் வரலாம்", "அவ்விஷயங்களுக்கு அதிர்ஷ்டம், பெரியோர் ஆசி, தர்ம பலம் உண்டு",
    "அவ்விஷயங்கள் உங்கள் தொழிலிலும் புகழிலும் வெளிப்படும்", "அவ்விஷயங்கள் லாபமும் ஆசை நிறைவேற்றமும் தரும்", "அவ்விஷயங்களில் செலவு, தூரம் அல்லது வெளிநாடு இருக்கலாம்",
  ],
  lordIn: (p, ruled, placed, effect) => `${p} உங்கள் ${ruled} பாவங்களின் அதிபதி, ${placed} பாவத்தில் உள்ளது; எனவே ${effect}.`,
  ownHouse: (p, ruled) => `${p} தன் சொந்தப் பாவமான ${ruled} இல் உள்ளது; இது அவ்விஷயங்களைப் பாதுகாத்து வலுப்படுத்தும்.`,
  lagnaLord: (p, life) => `${p} உங்கள் லக்னாதிபதி (முழு ஜாதகத்தின் அதிபதி); இது இருக்கும் இடம் உங்கள் வாழ்க்கைச் சக்தி எங்கே செல்கிறது என்பதைக் காட்டும்: ${life}.`,
  yogakaraka: (p) => `${p} உங்கள் ஜாதகத்தில் கேந்திரம், திரிகோணம் இரண்டிற்கும் அதிபதி — எனவே இது உங்கள் யோககாரகர், உங்களுக்கு மிகவும் உதவும் கிரகம். இதன் தசைகள் வாழ்க்கையை உயர்த்தும்.`,
  viparita: (p) => `${p} ஒரு துஸ்தானத்தின் அதிபதியாக மற்றொரு துஸ்தானத்தில் உள்ளது (விபரீத ராஜ யோகம்): வாழ்க்கைப் பிரச்சினைகள் எதிர்பாராத லாபமாக மாறலாம்.`,
  pairs: {
    "mercury+sun": "சூரியன்-புதன் சேர்க்கை புதாதித்ய யோகம்: கூர்மையான, நடைமுறை அறிவு, நல்ல பேச்சுத்திறன்.",
    "jupiter+moon": "சந்திரன்-குரு சேர்க்கை கஜகேசரி யோகம்: ஞானம், மரியாதை, மன முதிர்ச்சி.",
    "mars+moon": "சந்திரன்-செவ்வாய் சேர்க்கை (சந்திர-மங்கள யோகம்): சம்பாதிக்கும் வலுவான உந்துதல், விரைவான உணர்ச்சிகள்.",
    "jupiter+rahu": "குரு-ராகு சேர்க்கை (குரு சண்டாளம்): வழக்கத்திற்கு மாறான நம்பிக்கைகள் அல்லது ஆலோசகர்கள்; ஆலோசனையை நம்பும் முன் சரிபாருங்கள்.",
    "jupiter+ketu": "குரு-கேது சேர்க்கை: ஆழ்ந்த ஆன்மிக ஆர்வம்; உலகியல் வழிகாட்டல் குறைவாகத் தோன்றலாம்.",
    "rahu+saturn": "சனி-ராகு சேர்க்கை: கனமான பொறுப்புகள், தாமதங்கள்; தொடர் முயற்சியால் குறையும்.",
    "saturn+sun": "சூரியன்-சனி சேர்க்கை: தந்தை அல்லது மேலதிகாரிகளுடன் உரசல்; மரியாதை மெதுவாக வரும்.",
    "moon+saturn": "சந்திரன்-சனி சேர்க்கை: தீவிரமான, பொறுப்பான மனம்; அதிகம் கவலைப்படலாம்.",
    "moon+rahu": "சந்திரன்-ராகு சேர்க்கை: அமைதியற்ற, கற்பனை மிகுந்த மனம்; அமைதியான வழக்கம் மிகவும் உதவும்.",
    "ketu+moon": "சந்திரன்-கேது சேர்க்கை: பற்றற்ற, உள்ளுணர்வு மிக்க மனம்; சில நேரம் தனிமையாக உணரலாம்.",
    "rahu+sun": "சூரியன்-ராகு சேர்க்கை: பெரிய லட்சியங்கள்; தன்னம்பிக்கையும் தந்தையின் பங்கும் சோதிக்கப்படலாம்.",
    "ketu+sun": "சூரியன்-கேது சேர்க்கை: அடக்கம், ஆன்மிகச் சாய்வு; உங்களை நீங்களே குறைத்து மதிப்பிடலாம்.",
    "mars+saturn": "செவ்வாய்-சனி சேர்க்கை: சக்திக்குத் தடை — விரக்தி, அவசர ரிஸ்க்குகளைத் தவிருங்கள்.",
    "mars+venus": "சுக்கிரன்-செவ்வாய் சேர்க்கை: வலுவான ஈர்ப்பு, ஆர்வம்; ஆசையைக் கவனத்துடன் சமன்படுத்துங்கள்.",
    "mercury+venus": "புதன்-சுக்கிரன் சேர்க்கை: கலைத்திறன், கவர்ச்சி, நல்ல வியாபார அறிவு.",
    "jupiter+venus": "குரு-சுக்கிரன் சேர்க்கை: சுகம், பண்பாடு, நல்ல மதிப்புகள்; நல்ல வாழ்க்கையில் விருப்பம்.",
    "mars+rahu": "செவ்வாய்-ராகு சேர்க்கை: துணிச்சலான, ரிஸ்க் எடுக்கும் சக்தி; கோபம், அவசரத்தைக் கட்டுப்படுத்த வேண்டும்.",
  },
  withOthers: (p, list) => `${p} ${list} உடன் சேர்ந்துள்ளது; இந்தப் பாவத்தில் அவற்றின் தாக்கங்கள் கலக்கின்றன.`,
  aspect: {
    jupiter: () => "குருவின் பார்வை இந்த நிலையைப் பாதுகாத்து ஞானத்தைச் சேர்க்கிறது.",
    venus: () => "சுக்கிரனின் பார்வை இங்கே சுகத்தையும் கவர்ச்சியையும் சேர்க்கிறது.",
    mercury: () => "புதனின் பார்வை இங்கே சிந்தனையையும் திட்டமிடலையும் சேர்க்கிறது.",
    moon: () => "சந்திரனின் பார்வையால் இந்த விஷயம் உணர்வுபூர்வமாக முக்கியமாகிறது.",
    saturn: () => "சனியின் பார்வை இங்கே தாமதமும் பொறுப்பும் தரும், ஆனால் நிலைத்தன்மையும் தரும்.",
    mars: () => "செவ்வாயின் பார்வை இங்கே சக்தி தரும், ஆனால் சூடும் அவசரமும் கூட.",
    sun: () => "சூரியனின் பார்வை இந்த விஷயத்தில் அதிகாரத்தையும் அகங்காரத்தையும் கொண்டுவரும்.",
  },
  retro: (p) => `பிறக்கும்போது ${p} வக்ரத்தில் இருந்தது (பின்னோக்கி நகர்வது போல்): இதன் பலன்கள் மறுபரிசீலனை, மறு முயற்சிக்குப் பின் வரும்.`,
  combust: (p) => `${p} சூரியனுக்கு மிக அருகில் உள்ளது (அஸ்தங்கம்): இது அமைதியாகச் செயல்படும்; நீங்கள் வேண்டுமென்றே முன்வர வேண்டியிருக்கும்.`,
  now: (p, to) => `நீங்கள் இப்போது ${p} மகா தசையில் இருக்கிறீர்கள் (${to} வரை); எனவே இந்தத் தாக்கங்கள் இப்போதே உங்கள் வாழ்க்கையில் செயலில் உள்ளன.`,
  future: (p, from, to) => `${p} மகா தசை ${from} முதல் ${to} வரை; அப்போது இந்தத் தாக்கங்கள் மிக வலுவாக இருக்கும்.`,
  past: (p, from, to) => `${p} மகா தசை ${from} முதல் ${to} வரை நடந்தது; அப்போது இந்தத் தாக்கங்கள் வலுவாக இருந்தன, இன்னும் அதன் பாவங்கள் வழியே தெரியும்.`,
};

const COPY: Record<Locale, PersonalCopy> = { en, te, ta };
const KENDRA = [4, 7, 10];
const TRIKONA = [5, 9];
const DUSTHANA = [6, 8, 12];

export function personalSections(fact: PlanetFact, locale: Locale, names: Names, ord: (n: number) => string, dasha: DashaSpan, today: string) {
  const c = COPY[locale];
  const p = names.planet(fact.planet);
  const effects: string[] = [];
  const owned = fact.owns_houses;
  if (owned.includes(1)) effects.push(c.lagnaLord(p, c.houseShort[fact.house - 1]));
  if (owned.some((h) => KENDRA.includes(h)) && owned.some((h) => TRIKONA.includes(h))) effects.push(c.yogakaraka(p));
  const label = (h: number) => `${ord(h)} (${c.houseShort[h - 1]})`;
  if (owned.includes(fact.house) && fact.house !== 1) effects.push(c.ownHouse(p, label(fact.house)));
  const away = owned.filter((h) => h !== 1 && h !== fact.house);
  if (away.length) effects.push(c.lordIn(p, away.map(label).join(locale === "en" ? " and " : ", "), ord(fact.house), c.carried[fact.house - 1]));
  if (owned.some((h) => DUSTHANA.includes(h)) && DUSTHANA.includes(fact.house) && !owned.includes(fact.house)) effects.push(c.viparita(p));
  const others = fact.conjunct_with.filter((x) => x !== "ascendant");
  const unexplained: string[] = [];
  for (const other of others) {
    const line = c.pairs[[fact.planet, other].sort().join("+")];
    if (line) effects.push(line); else unexplained.push(other);
  }
  if (unexplained.length) effects.push(c.withOthers(p, unexplained.map(names.planet).join(", ")));
  for (const by of fact.aspected_by) if (c.aspect[by] && by !== fact.planet) effects.push(c.aspect[by](p));
  if (fact.retrograde) effects.push(c.retro(p));
  if (fact.combust) effects.push(c.combust(p));

  let when: string | null = null;
  if (dasha) {
    const year = (d: string) => d.slice(0, 4);
    when = dasha.from <= today && today <= dasha.to ? c.now(p, year(dasha.to))
      : dasha.from > today ? c.future(p, year(dasha.from), year(dasha.to))
        : c.past(p, year(dasha.from), year(dasha.to));
  }
  return { headEffects: c.headEffects, headWhen: c.headWhen, effects, when };
}
