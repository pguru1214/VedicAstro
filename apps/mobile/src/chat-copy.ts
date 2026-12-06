// Words for the "Ask your chart" chat bubble (en / te / ta).
import type { Locale } from "./api";

export type ChatCopy = {
  bubble: string; title: string; titleCouple: string; intro: string; introCouple: string; placeholder: string; send: string;
  consent: string; thinking: string; why: string; hideWhy: string; house: (n: string) => string; close: string; clear: string;
  starters: string[]; startersCouple: string[]; note: string;
};

const en: ChatCopy = {
  bubble: "Ask your chart", title: "Ask your chart ✦", titleCouple: "Ask about this match ✦",
  intro: "Ask anything about your life. Answers come only from your own chart's calculated facts.",
  introCouple: "Ask about this couple's married life, children or timing. Answers come only from both charts.",
  placeholder: "Type your question…", send: "Send", thinking: "Reading your chart… (5–20 seconds)",
  consent: "I agree to send my calculated chart positions (not my name, birth place or birth time) to Anthropic's Claude AI to prepare this. If Claude is unavailable, Google Gemini is used instead; on Google's free tier, Google may use that data to improve its products.",
  why: "Why? (planets behind this)", hideWhy: "Hide why", house: (n) => `${n} house`, close: "Close", clear: "New chat",
  starters: ["Tell me about my life", "Which profession suits me?", "Will I get a government job or a private job?",
    "Will I settle in India or abroad?", "How will my married life be?", "Why am I facing problems now, and when will they ease?",
    "When can I expect children?", "How will my children's future be?", "Which health areas should I take care of?"],
  startersCouple: ["How will our married life be?", "Should we marry? What care is needed?", "When can we expect children?",
    "Which years are good for us?", "How will money and family life be?", "How serious are the doshas in our match?"],
  note: "Astrological guidance, not a guarantee. History is not saved.",
};

const te: ChatCopy = {
  bubble: "మీ జాతకాన్ని అడగండి", title: "మీ జాతకాన్ని అడగండి ✦", titleCouple: "ఈ పొంతన గురించి అడగండి ✦",
  intro: "మీ జీవితం గురించి ఏదైనా అడగండి. సమాధానాలు మీ జాతకపు లెక్కించిన వివరాల నుండి మాత్రమే వస్తాయి.",
  introCouple: "ఈ దంపతుల వైవాహిక జీవితం, సంతానం, సమయం గురించి అడగండి. సమాధానాలు రెండు జాతకాల నుండి మాత్రమే.",
  placeholder: "మీ ప్రశ్న రాయండి…", send: "పంపు", thinking: "మీ జాతకం చదువుతున్నాం… (5–20 సెకన్లు)",
  consent: "దీనిని సిద్ధం చేయడానికి నా లెక్కించిన గ్రహ స్థితులను (నా పేరు, పుట్టిన ప్రదేశం, సమయం కాదు) Anthropic వారి Claude AI కి పంపడానికి అంగీకరిస్తున్నాను. Claude అందుబాటులో లేకపోతే Google Gemini వాడతాం; Google ఉచిత సేవలో ఆ డేటాను Google తమ ఉత్పత్తుల మెరుగుదలకు వాడవచ్చు.",
  why: "ఎందుకు? (దీని వెనుక గ్రహాలు)", hideWhy: "దాచు", house: (n) => `${n} భావం`, close: "మూసివేయి", clear: "కొత్త చాట్",
  starters: ["నా జీవితం గురించి చెప్పండి", "నాకు ఏ వృత్తి సరిపోతుంది?", "నాకు ప్రభుత్వ ఉద్యోగం వస్తుందా, ప్రైవేట్ ఉద్యోగమా?",
    "నేను భారతదేశంలో స్థిరపడతానా, విదేశాల్లోనా?", "నా వైవాహిక జీవితం ఎలా ఉంటుంది?", "ఇప్పుడు సమస్యలు ఎందుకు వస్తున్నాయి, ఎప్పుడు తగ్గుతాయి?",
    "సంతానం ఎప్పుడు కలుగుతుంది?", "నా పిల్లల భవిష్యత్తు ఎలా ఉంటుంది?", "ఏ ఆరోగ్య విషయాల్లో జాగ్రత్తగా ఉండాలి?"],
  startersCouple: ["మా వైవాహిక జీవితం ఎలా ఉంటుంది?", "మేము వివాహం చేసుకోవచ్చా? ఏ జాగ్రత్త అవసరం?", "మాకు సంతానం ఎప్పుడు?",
    "మాకు ఏ సంవత్సరాలు మంచివి?", "ధనం, కుటుంబ జీవితం ఎలా ఉంటుంది?", "మా పొంతనలో దోషాలు ఎంత తీవ్రం?"],
  note: "జ్యోతిష్య మార్గదర్శి మాత్రమే, హామీ కాదు. చాట్ సేవ్ కాదు.",
};

const ta: ChatCopy = {
  bubble: "உங்கள் ஜாதகத்திடம் கேளுங்கள்", title: "உங்கள் ஜாதகத்திடம் கேளுங்கள் ✦", titleCouple: "இந்தப் பொருத்தம் பற்றிக் கேளுங்கள் ✦",
  intro: "உங்கள் வாழ்க்கை பற்றி எதையும் கேளுங்கள். பதில்கள் உங்கள் ஜாதகத்தின் கணக்கிட்ட விவரங்களிலிருந்து மட்டுமே.",
  introCouple: "இந்தத் தம்பதியின் திருமண வாழ்க்கை, குழந்தைகள், காலம் பற்றிக் கேளுங்கள். பதில்கள் இரு ஜாதகங்களிலிருந்து மட்டுமே.",
  placeholder: "உங்கள் கேள்வியை எழுதுங்கள்…", send: "அனுப்பு", thinking: "உங்கள் ஜாதகத்தைப் படிக்கிறோம்… (5–20 விநாடிகள்)",
  consent: "இதைத் தயாரிக்க என் கணக்கிட்ட கிரக நிலைகளை (என் பெயர், பிறந்த இடம், நேரம் அல்ல) Anthropic நிறுவனத்தின் Claude AI-க்கு அனுப்ப ஒப்புக்கொள்கிறேன். Claude கிடைக்காவிட்டால் Google Gemini பயன்படுத்தப்படும்; Google இலவசச் சேவையில் அத்தரவை Google தன் தயாரிப்புகளை மேம்படுத்தப் பயன்படுத்தலாம்.",
  why: "ஏன்? (இதற்குப் பின்னால் உள்ள கிரகங்கள்)", hideWhy: "மறை", house: (n) => `${n} பாவம்`, close: "மூடு", clear: "புதிய உரையாடல்",
  starters: ["என் வாழ்க்கை பற்றிச் சொல்லுங்கள்", "எனக்கு எந்தத் தொழில் பொருந்தும்?", "எனக்கு அரசு வேலையா, தனியார் வேலையா?",
    "நான் இந்தியாவில் குடியேறுவேனா, வெளிநாட்டிலா?", "என் திருமண வாழ்க்கை எப்படி இருக்கும்?", "இப்போது ஏன் பிரச்சனைகள், எப்போது குறையும்?",
    "குழந்தை எப்போது பிறக்கும்?", "என் குழந்தைகளின் எதிர்காலம் எப்படி?", "எந்த ஆரோக்கிய விஷயங்களில் கவனம் தேவை?"],
  startersCouple: ["எங்கள் திருமண வாழ்க்கை எப்படி இருக்கும்?", "நாங்கள் திருமணம் செய்யலாமா? என்ன கவனம் தேவை?", "எங்களுக்குக் குழந்தை எப்போது?",
    "எங்களுக்கு எந்த ஆண்டுகள் நல்லவை?", "பணம், குடும்ப வாழ்க்கை எப்படி இருக்கும்?", "எங்கள் பொருத்தத்தில் தோஷங்கள் எவ்வளவு தீவிரம்?"],
  note: "ஜோதிட வழிகாட்டி மட்டுமே, உத்தரவாதம் அல்ல. உரையாடல் சேமிக்கப்படாது.",
};

const COPY: Record<Locale, ChatCopy> = { en, te, ta };
export const chatCopy = (locale: Locale) => COPY[locale];
