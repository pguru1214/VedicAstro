// Words for the sign-in screen (en / te / ta) and the props both LoginScreen versions share.
import type { Locale } from "./api";
import type { AuthConfig, Session } from "./auth";

export type LoginProps = {
  locale: Locale;
  onLocale: (locale: Locale) => void;
  status: "loading" | "offline" | "signed_out";
  config: AuthConfig | null;
  onSignedIn: (session: Session) => void;
  onRetry: () => void;
};

export type LoginCopy = {
  sanskrit: string; tagline: string; features: [string, string, string, string]; begin: string; signInSub: string;
  privacy: string; failed: string; offline: string; retry: string; loading: string; welcome: string; footer: string;
};

export const LOGIN_COPY: Record<Locale, LoginCopy> = {
  en: {
    sanskrit: "ग्रहवाणी · voice of the planets",
    tagline: "Vedic astrology, read from your own birth chart.",
    features: ["Birth chart, Navamsa and dashas", "Daily Panchangam and good timings", "Kundli matching for marriage", "Ask your chart: AI answers from your planets"],
    begin: "Begin your journey",
    signInSub: "Sign in with Google to open your chart",
    privacy: "We keep only your name and email from Google. Your birth details are never stored.",
    failed: "Sign-in failed. Please try again.",
    offline: "Cannot reach the server. Please try again in a moment.",
    retry: "Try again",
    loading: "Aligning the stars…",
    welcome: "Welcome",
    footer: "Sidereal zodiac · Lahiri ayanamsa",
  },
  te: {
    sanskrit: "గ్రహవాణి · గ్రహాల వాణి",
    tagline: "మీ జన్మ జాతకం ఆధారంగా వైదిక జ్యోతిష్యం.",
    features: ["జన్మ జాతకం, నవాంశ, దశలు", "రోజువారీ పంచాంగం, శుభ సమయాలు", "వివాహానికి కుండలి పొంతన", "మీ జాతకాన్ని అడగండి: మీ గ్రహాల నుండి AI సమాధానాలు"],
    begin: "మీ ప్రయాణం ప్రారంభించండి",
    signInSub: "మీ జాతకం తెరవడానికి Google తో సైన్ ఇన్ చేయండి",
    privacy: "Google నుండి మీ పేరు, ఈమెయిల్ మాత్రమే ఉంచుతాం. మీ జన్మ వివరాలు ఎప్పుడూ నిల్వ చేయబడవు.",
    failed: "సైన్ ఇన్ కాలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    offline: "సర్వర్‌ను చేరుకోలేకపోతున్నాం. కొద్దిసేపటి తర్వాత మళ్ళీ ప్రయత్నించండి.",
    retry: "మళ్ళీ ప్రయత్నించు",
    loading: "నక్షత్రాలను అమర్చుతున్నాం…",
    welcome: "స్వాగతం",
    footer: "నిరయన రాశిచక్రం · లాహిరి అయనాంశ",
  },
  ta: {
    sanskrit: "கிரகவாணி · கிரகங்களின் குரல்",
    tagline: "உங்கள் ஜாதகத்திலிருந்தே படிக்கப்படும் வேத ஜோதிடம்.",
    features: ["ஜாதகம், நவாம்சம், தசைகள்", "தினசரி பஞ்சாங்கம், நல்ல நேரங்கள்", "திருமணப் பொருத்தம்", "உங்கள் ஜாதகத்திடம் கேளுங்கள்: உங்கள் கிரகங்களிலிருந்து AI பதில்கள்"],
    begin: "உங்கள் பயணத்தைத் தொடங்குங்கள்",
    signInSub: "உங்கள் ஜாதகத்தைத் திறக்க Google மூலம் உள்நுழையுங்கள்",
    privacy: "Google-இலிருந்து உங்கள் பெயர், மின்னஞ்சல் மட்டுமே வைத்திருப்போம். உங்கள் பிறப்பு விவரங்கள் ஒருபோதும் சேமிக்கப்படாது.",
    failed: "உள்நுழைவு தோல்வியடைந்தது. மீண்டும் முயலுங்கள்.",
    offline: "சேவையகத்தை அடைய முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயலுங்கள்.",
    retry: "மீண்டும் முயல்க",
    loading: "நட்சத்திரங்களை ஒழுங்குபடுத்துகிறோம்…",
    welcome: "வரவேற்கிறோம்",
    footer: "நிராயன ராசிச் சக்கரம் · லாஹிரி அயனாம்சம்",
  },
};
