import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { getJson, postJson, type Locale } from "./src/api";

type Feature = "chart" | "panchangam" | "name";
type PlaceOption = { display_name: string; latitude: number; longitude: number; time_zone: string };
type ChartPosition = { planet: string; sign: number; longitude: number; house: number };
type BirthChartResult = {
  birth: { place: string; time_zone: string; utc_offset_hours: number };
  summary: { ascendant_sign: number; moon_sign: number; nakshatra_index: number; nakshatra_pada: number };
  charts: { rasi: ChartPosition[]; navamsa: ChartPosition[] };
  engine: { name: string; version: string };
};

const signNames: Record<Locale, string[]> = {
  en: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"],
  te: ["మేషం", "వృషభం", "మిథునం", "కర్కాటకం", "సింహం", "కన్య", "తుల", "వృశ్చికం", "ధనుస్సు", "మకరం", "కుంభం", "మీనం"],
  ta: ["மேஷம்", "ரிஷபம்", "மிதுனம்", "கடகம்", "சிம்மம்", "கன்னி", "துலாம்", "விருச்சிகம்", "தனுசு", "மகரம்", "கும்பம்", "மீனம்"],
};
const nakshatraNames: Record<Locale, string[]> = {
  en: ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"],
  te: ["అశ్విని", "భరణి", "కృత్తిక", "రోహిణి", "మృగశిర", "ఆరుద్ర", "పునర్వసు", "పుష్యమి", "ఆశ్లేష", "మఖ", "పుబ్బ", "ఉత్తర", "హస్త", "చిత్త", "స్వాతి", "విశాఖ", "అనూరాధ", "జ్యేష్ఠ", "మూల", "పూర్వాషాఢ", "ఉత్తరాషాఢ", "శ్రవణం", "ధనిష్ఠ", "శతభిషం", "పూర్వాభాద్ర", "ఉత్తరాభాద్ర", "రేవతి"],
  ta: ["அசுவினி", "பரணி", "கார்த்திகை", "ரோகிணி", "மிருகசீரிடம்", "திருவாதிரை", "புனர்பூசம்", "பூசம்", "ஆயில்யம்", "மகம்", "பூரம்", "உத்திரம்", "அஸ்தம்", "சித்திரை", "சுவாதி", "விசாகம்", "அனுஷம்", "கேட்டை", "மூலம்", "பூராடம்", "உத்திராடம்", "திருவோணம்", "அவிட்டம்", "சதயம்", "பூரட்டாதி", "உத்திரட்டாதி", "ரேவதி"],
};
const planetNames: Record<Locale, Record<string, string>> = {
  en: { ascendant: "Ascendant", sun: "Sun", moon: "Moon", mars: "Mars", mercury: "Mercury", jupiter: "Jupiter", venus: "Venus", saturn: "Saturn", rahu: "Rahu", ketu: "Ketu" },
  te: { ascendant: "లగ్నం", sun: "సూర్యుడు", moon: "చంద్రుడు", mars: "కుజుడు", mercury: "బుధుడు", jupiter: "గురుడు", venus: "శుక్రుడు", saturn: "శని", rahu: "రాహు", ketu: "కేతు" },
  ta: { ascendant: "லக்னம்", sun: "சூரியன்", moon: "சந்திரன்", mars: "செவ்வாய்", mercury: "புதன்", jupiter: "குரு", venus: "சுக்கிரன்", saturn: "சனி", rahu: "ராகு", ketu: "கேது" },
};
const resultLabels: Record<Locale, Record<string, string>> = {
  en: { selectPlace: "Select a matching birth place from the suggestions.", rasi: "Rasi chart", navamsa: "Navamsa chart", ascendant: "Ascendant", moon: "Moon sign", star: "Birth star", pada: "Pada", planets: "Planetary positions", sign: "Sign", house: "House", degree: "Degrees", place: "Resolved place", timezone: "Time zone", method: "Sidereal · Lahiri · South Indian" },
  te: { selectPlace: "సూచనల నుండి సరైన జన్మస్థలాన్ని ఎంచుకోండి.", rasi: "రాశి చక్రం", navamsa: "నవాంశ చక్రం", ascendant: "లగ్నం", moon: "చంద్ర రాశి", star: "జన్మ నక్షత్రం", pada: "పాదం", planets: "గ్రహ స్థితులు", sign: "రాశి", house: "భావం", degree: "డిగ్రీలు", place: "ఎంచుకున్న స్థలం", timezone: "సమయ మండలం", method: "నిరయణ · లాహిరి · దక్షిణ భారత శైలి" },
  ta: { selectPlace: "பரிந்துரைகளில் இருந்து பிறந்த இடத்தைத் தேர்ந்தெடுக்கவும்.", rasi: "ராசி சக்கரம்", navamsa: "நவாம்ச சக்கரம்", ascendant: "லக்னம்", moon: "சந்திர ராசி", star: "ஜென்ம நட்சத்திரம்", pada: "பாதம்", planets: "கிரக நிலைகள்", sign: "ராசி", house: "பாவம்", degree: "பாகை", place: "தேர்ந்தெடுத்த இடம்", timezone: "நேர மண்டலம்", method: "நிராயணம் · லஹிரி · தென்னிந்திய முறை" },
};

function SouthIndianChart({ title, positions, locale }: { title: string; positions: ChartPosition[]; locale: Locale }) {
  const gridSigns = [11, 0, 1, 2, 10, -1, -1, 3, 9, -1, -1, 4, 8, 7, 6, 5];
  const abbreviations: Record<string, string> = { ascendant: "As", sun: "Su", moon: "Mo", mars: "Ma", mercury: "Me", jupiter: "Ju", venus: "Ve", saturn: "Sa", rahu: "Ra", ketu: "Ke" };
  return <View style={styles.chartBlock}>
    <Text style={styles.chartTitle}>{title}</Text>
    <View style={styles.chartGrid}>
      {gridSigns.map((sign, index) => {
        const occupants = positions.filter((p) => p.sign === sign);
        return <View key={`${sign}-${index}`} style={[styles.chartCell, sign < 0 && styles.chartCenter]}>
          {sign >= 0 ? <><Text style={styles.chartSign}>{signNames[locale][sign]}</Text><Text style={styles.chartPlanets}>{occupants.map((p) => abbreviations[p.planet] ?? p.planet).join(" · ")}</Text></> : null}
        </View>;
      })}
      <View pointerEvents="none" style={styles.chartCenterOverlay}><Text style={styles.chartCenterCaption}>SIDEREAL</Text><Text style={styles.chartCenterMethod}>LAHIRI</Text></View>
    </View>
  </View>;
}

const copy = {
  en: {
    eyebrow: "VEDIC ASTROLOGY, MADE CLEAR",
    title: "Your sky,\nthoughtfully read.",
    intro: "South Indian astrology for everyday life. Private by design, clear about its traditions.",
    chart: "Birth chart",
    panchangam: "Panchangam",
    name: "Name reading",
    chartSub: "Explore your Rasi and Navamsa",
    panchSub: "See today's traditional timings",
    nameSub: "Start with the name you know",
    date: "Birth date",
    time: "Birth time",
    place: "Birth place",
    placeHint: "City, region, country",
    chartAction: "Prepare my chart",
    dateAction: "View Panchangam",
    nameField: "Your name",
    nameAction: "Explore this name",
    dateToday: "Today",
    privacy: "Your details stay yours",
    privacyText: "No account. No cloud history. Core astrology features will not depend on an AI service.",
    method: "Calculation method",
    methodText: "Sidereal zodiac · Lahiri ayanamsa · South Indian chart",
    note: "A name alone cannot determine a birth chart or birth star. Name readings are a separate, limited tradition.",
    resultReady: "Request received",
    enginePending: "The calculation engine is not connected yet. Your form is ready; chart results will appear when the verified engine is integrated.",
    loading: "Preparing…",
    fallback: "Backend unavailable. Start the API server to continue.",
    select: "Choose a section",
    fillRequired: "Please complete the required fields first.",
    chartKicker: "01 / BIRTH DETAILS",
    panchKicker: "02 / DAILY ALMANAC",
    nameKicker: "03 / NAME TRADITION",
  },
  te: {
    eyebrow: "వేద జ్యోతిష్యం — సులభంగా",
    title: "మీ ఆకాశం,\nస్పష్టమైన వివరణతో.",
    intro: "దక్షిణ భారత సంప్రదాయ జ్యోతిష్యం. మీ గోప్యతకు ప్రాధాన్యం, సంప్రదాయాలపై స్పష్టత.",
    chart: "జన్మ కుండలి",
    panchangam: "పంచాంగం",
    name: "పేరు విశ్లేషణ",
    chartSub: "రాశి, నవాంశం తెలుసుకోండి",
    panchSub: "నేటి సంప్రదాయ సమయాలు చూడండి",
    nameSub: "మీకు తెలిసిన పేరుతో ప్రారంభించండి",
    date: "పుట్టిన తేదీ",
    time: "పుట్టిన సమయం",
    place: "పుట్టిన ప్రదేశం",
    placeHint: "నగరం, ప్రాంతం, దేశం",
    chartAction: "నా కుండలి చూడండి",
    dateAction: "పంచాంగం చూడండి",
    nameField: "మీ పేరు",
    nameAction: "పేరు తెలుసుకోండి",
    dateToday: "ఈ రోజు",
    privacy: "మీ వివరాలు మీవే",
    privacyText: "ఖాతా అవసరం లేదు. క్లౌడ్ చరిత్ర లేదు. ప్రధాన జ్యోతిష్య ఫీచర్లకు AI అవసరం లేదు.",
    method: "గణన పద్ధతి",
    methodText: "నిరయణం · లాహిరి అయనాంశం · దక్షిణ భారత కుండలి",
    note: "పేరు మాత్రమే జన్మ కుండలి లేదా జన్మ నక్షత్రాన్ని నిర్ణయించదు. పేరు విశ్లేషణ వేరైన, పరిమిత సంప్రదాయం.",
    resultReady: "అభ్యర్థన అందింది",
    enginePending: "గణన వ్యవస్థ ఇంకా అనుసంధానించబడలేదు. ధృవీకరించిన గణన వ్యవస్థ జోడించిన తర్వాత ఫలితాలు కనిపిస్తాయి.",
    loading: "సిద్ధం చేస్తున్నాం…",
    fallback: "బ్యాకెండ్ అందుబాటులో లేదు. కొనసాగించడానికి API సర్వర్‌ను ప్రారంభించండి.",
    select: "విభాగాన్ని ఎంచుకోండి",
    fillRequired: "దయచేసి అవసరమైన వివరాలను నమోదు చేయండి.",
    chartKicker: "01 / జన్మ వివరాలు",
    panchKicker: "02 / నేటి పంచాంగం",
    nameKicker: "03 / పేరు సంప్రదాయం",
  },
  ta: {
    eyebrow: "வேத ஜோதிடம் — தெளிவாக",
    title: "உங்கள் வானம்,\nகவனமான விளக்கத்துடன்.",
    intro: "தென்னிந்திய ஜோதிடம். தனியுரிமைக்கு முன்னுரிமை; மரபுகள் தெளிவாகக் குறிப்பிடப்படும்.",
    chart: "ஜாதகம்",
    panchangam: "பஞ்சாங்கம்",
    name: "பெயர் வாசிப்பு",
    chartSub: "ராசி மற்றும் நவாம்சத்தை அறியுங்கள்",
    panchSub: "இன்றைய பாரம்பரிய நேரங்களைப் பாருங்கள்",
    nameSub: "உங்களுக்குத் தெரிந்த பெயரில் தொடங்குங்கள்",
    date: "பிறந்த தேதி",
    time: "பிறந்த நேரம்",
    place: "பிறந்த இடம்",
    placeHint: "நகரம், பகுதி, நாடு",
    chartAction: "என் ஜாதகத்தைப் பார்க்கவும்",
    dateAction: "பஞ்சாங்கத்தைப் பார்க்கவும்",
    nameField: "உங்கள் பெயர்",
    nameAction: "இந்தப் பெயரை அறியுங்கள்",
    dateToday: "இன்று",
    privacy: "உங்கள் விவரங்கள் உங்களுக்கே",
    privacyText: "கணக்கு இல்லை. மேக வரலாறு இல்லை. முக்கிய ஜோதிட அம்சங்களுக்கு AI தேவையில்லை.",
    method: "கணிப்பு முறை",
    methodText: "நிரயண ராசி · லாஹிரி அயனாம்சம் · தென்னிந்திய ஜாதகம்",
    note: "பெயர் மட்டும் பிறப்பு ஜாதகம் அல்லது நட்சத்திரத்தை நிர்ணயிக்காது. பெயர் வாசிப்பு தனியான, வரையறுக்கப்பட்ட மரபு.",
    resultReady: "கோரிக்கை பெறப்பட்டது",
    enginePending: "கணிப்பு இயந்திரம் இன்னும் இணைக்கப்படவில்லை. சரிபார்க்கப்பட்ட இயந்திரம் இணைந்த பிறகு ஜாதக முடிவுகள் காட்டப்படும்.",
    loading: "தயார் செய்கிறது…",
    fallback: "API கிடைக்கவில்லை. தொடர FastAPI சேவையகத்தைத் தொடங்கவும்.",
    select: "ஒரு பகுதியைத் தேர்ந்தெடுக்கவும்",
    fillRequired: "தேவையான விவரங்களை முதலில் நிரப்பவும்.",
    chartKicker: "01 / பிறப்பு விவரங்கள்",
    panchKicker: "02 / தினசரி பஞ்சாங்கம்",
    nameKicker: "03 / பெயர் மரபு",
  },
} satisfies Record<Locale, Record<string, string>>;

const features: Feature[] = ["chart", "panchangam", "name"];

function localDateISO() {
  const now = new Date();
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export default function App() {
  const [locale, setLocale] = useState<Locale>("en");
  const [feature, setFeature] = useState<Feature>("chart");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [place, setPlace] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [placeOptions, setPlaceOptions] = useState<PlaceOption[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceOption | null>(null);
  const [chartResult, setChartResult] = useState<BirthChartResult | null>(null);
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const t = copy[locale];

  useEffect(() => {
    if (feature !== "chart" || place.trim().length < 2 || selectedPlace?.display_name === place.trim()) {
      setPlaceOptions([]);
      return;
    }
    let active = true;
    const timer = setTimeout(() => {
      getJson<{ results: PlaceOption[] }>(`/places/search?q=${encodeURIComponent(place.trim())}`)
        .then((response) => { if (active) setPlaceOptions(response.results); })
        .catch(() => { if (active) setPlaceOptions([]); });
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [feature, place, selectedPlace]);

  async function submit() {
    const isMissing = feature === "chart"
      ? !birthDate.trim() || !birthTime.trim() || !selectedPlace
      : feature === "panchangam"
        ? !place.trim()
        : !name.trim();
    if (isMissing) {
      setMessage(feature === "chart" && !selectedPlace ? resultLabels[locale].selectPlace : t.fillRequired);
      return;
    }
    setBusy(true);
    setMessage("");
    setChartResult(null);
    try {
      if (feature === "chart") {
        const result = await postJson<BirthChartResult>("/charts/birth", {
          birth: {
            date: birthDate,
            local_time: birthTime,
            place_query: selectedPlace!.display_name,
            latitude: selectedPlace!.latitude,
            longitude: selectedPlace!.longitude,
            time_zone: selectedPlace!.time_zone,
          },
          conventions: { zodiac: "sidereal", ayanamsa: "lahiri", chart_style: "south_indian" },
          locale,
        });
        setChartResult(result);
      } else if (feature === "panchangam") {
        await postJson("/panchangam", { place_query: place, date: localDateISO(), locale });
      } else {
        await postJson("/readings/name", { name, reading_locale: locale });
      }
      if (feature !== "chart") setMessage(t.enginePending);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.fallback);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={[styles.page, wide && styles.pageWide]}>
        <View style={styles.topbar}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}><Text style={styles.brandGlyph}>ॐ</Text></View>
            <Text style={styles.brand}>JYOTISH<Text style={styles.brandLight}> / ஜோதிடம்</Text></Text>
          </View>
          <View style={styles.languages}>
            {(["en", "te", "ta"] as Locale[]).map((value) => (
              <Pressable key={value} onPress={() => setLocale(value)} style={[styles.language, locale === value && styles.languageActive]}>
                <Text style={[styles.languageText, locale === value && styles.languageTextActive]}>{value.toUpperCase()}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.hero, wide && styles.heroWide]}>
          <View style={[styles.heroCopy, wide && styles.heroCopyWide]}>
            <Text style={styles.eyebrow}>{t.eyebrow}</Text>
            <Text style={styles.heroTitle}>{t.title}</Text>
            <Text style={styles.heroIntro}>{t.intro}</Text>
            <View style={styles.traditionPill}><View style={styles.pulse} /><Text style={styles.pillText}>SIDEREAL · LAHIRI · SOUTH INDIAN</Text></View>
          </View>
          <View style={[styles.mandala, wide && styles.mandalaWide]}>
            <View style={styles.mandalaRing}><View style={styles.mandalaCore}><Text style={styles.mandalaOm}>ॐ</Text><Text style={styles.mandalaCaption}>आकाश</Text></View></View>
            <View style={[styles.star, styles.starTop]} /><View style={[styles.star, styles.starRight]} /><View style={[styles.star, styles.starBottom]} /><View style={[styles.star, styles.starLeft]} />
          </View>
        </View>

        <View style={styles.content}>
          <View style={[styles.featureGrid, wide && styles.featureGridWide]}>
            {features.map((item, index) => (
              <Pressable key={item} onPress={() => { setFeature(item); setMessage(""); }} style={[styles.featureCard, feature === item && styles.featureSelected, wide && styles.featureCardWide]}>
                <Text style={[styles.featureIndex, feature === item && styles.featureIndexSelected]}>0{index + 1}</Text>
                <Text style={styles.featureTitle}>{t[item]}</Text>
                <Text style={styles.featureSub}>{t[item === "chart" ? "chartSub" : item === "panchangam" ? "panchSub" : "nameSub"]}</Text>
                <Text style={[styles.featureArrow, feature === item && styles.featureArrowSelected]}>↗</Text>
              </Pressable>
            ))}
          </View>

          <View style={[styles.mainGrid, wide && styles.mainGridWide]}>
            <View style={[styles.formPanel, wide && styles.formPanelWide]}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionKicker}>{feature === "chart" ? t.chartKicker : feature === "panchangam" ? t.panchKicker : t.nameKicker}</Text>
                <Text style={styles.sectionTitle}>{feature === "chart" ? t.chart : feature === "panchangam" ? t.panchangam : t.name}</Text>
              </View>
              {feature === "chart" && <>
                <View style={styles.fieldRow}>
                  <View style={styles.fieldHalf}><Text style={styles.label}>{t.date}</Text><TextInput value={birthDate} onChangeText={setBirthDate} placeholder="YYYY-MM-DD" placeholderTextColor="#968E82" style={styles.input} /></View>
                  <View style={styles.fieldHalf}><Text style={styles.label}>{t.time}</Text><TextInput value={birthTime} onChangeText={setBirthTime} placeholder="HH:MM" placeholderTextColor="#968E82" style={styles.input} /></View>
                </View>
                <Text style={styles.label}>{t.place}</Text><TextInput value={place} onChangeText={(value) => { setPlace(value); setSelectedPlace(null); setChartResult(null); }} placeholder={t.placeHint} placeholderTextColor="#968E82" style={styles.input} />
                {placeOptions.length > 0 && <View style={styles.placeOptions}>{placeOptions.map((option) => <Pressable key={`${option.display_name}-${option.time_zone}`} onPress={() => { setSelectedPlace(option); setPlace(option.display_name); setPlaceOptions([]); }} style={styles.placeOption}><Text style={styles.placeOptionName}>{option.display_name}</Text><Text style={styles.placeOptionZone}>{option.time_zone}</Text></Pressable>)}</View>}
                {selectedPlace && <Text style={styles.selectedPlace}>{selectedPlace.time_zone} · {selectedPlace.latitude.toFixed(4)}, {selectedPlace.longitude.toFixed(4)}</Text>}
              </>}
              {feature === "panchangam" && <>
                <Text style={styles.label}>{t.place}</Text><TextInput value={place} onChangeText={setPlace} placeholder={t.placeHint} placeholderTextColor="#968E82" style={styles.input} />
                <View style={styles.dateChip}><Text style={styles.dateChipDot}>◷</Text><Text style={styles.dateChipText}>{t.dateToday} · {new Date().toLocaleDateString(locale === "en" ? "en-IN" : locale === "te" ? "te-IN" : "ta-IN", { weekday: "long", day: "numeric", month: "long" })}</Text></View>
              </>}
              {feature === "name" && <>
                <Text style={styles.label}>{t.nameField}</Text><TextInput value={name} onChangeText={setName} placeholder="" placeholderTextColor="#968E82" style={styles.input} />
                <Text style={styles.disclaimer}>{t.note}</Text>
              </>}
              <Pressable onPress={submit} disabled={busy} style={[styles.submit, busy && styles.submitBusy]}>
                {busy ? <ActivityIndicator color="#FFFDF8" /> : <Text style={styles.submitText}>{feature === "chart" ? t.chartAction : feature === "panchangam" ? t.dateAction : t.nameAction}<Text style={styles.submitArrow}>  ↗</Text></Text>}
              </Pressable>
              {!!message && <View style={styles.response}><Text style={styles.responseLabel}>{t.resultReady}</Text><Text style={styles.responseText}>{message}</Text></View>}
              {chartResult && <View style={styles.chartResults}>
                <Text style={styles.chartResultHeading}>{resultLabels[locale].ascendant}: {signNames[locale][chartResult.summary.ascendant_sign]}</Text>
                <Text style={styles.chartResultLine}>{resultLabels[locale].moon}: {signNames[locale][chartResult.summary.moon_sign]}</Text>
                <Text style={styles.chartResultLine}>{resultLabels[locale].star}: {nakshatraNames[locale][chartResult.summary.nakshatra_index - 1]} · {resultLabels[locale].pada} {chartResult.summary.nakshatra_pada}</Text>
                <Text style={styles.chartResultLine}>{resultLabels[locale].place}: {chartResult.birth.place} ({chartResult.birth.time_zone})</Text>
                <SouthIndianChart title={resultLabels[locale].rasi} positions={chartResult.charts.rasi} locale={locale} />
                <SouthIndianChart title={resultLabels[locale].navamsa} positions={chartResult.charts.navamsa} locale={locale} />
                <Text style={styles.chartResultHeading}>{resultLabels[locale].planets}</Text>
                {chartResult.charts.rasi.map((position) => <View key={position.planet} style={styles.planetRow}>
                  <Text style={styles.planetName}>{planetNames[locale][position.planet] ?? position.planet}</Text>
                  <Text style={styles.planetValue}>{signNames[locale][position.sign]} · {position.longitude.toFixed(2)}° · {resultLabels[locale].house} {position.house}</Text>
                </View>)}
                <Text style={styles.engineNote}>{chartResult.engine.name} {chartResult.engine.version} · {resultLabels[locale].method}</Text>
              </View>}
            </View>

            <View style={[styles.privacyPanel, wide && styles.privacyPanelWide]}>
              <View style={styles.privacyIcon}><Text style={styles.lock}>⌑</Text></View>
              <Text style={styles.privacyTitle}>{t.privacy}</Text>
              <Text style={styles.privacyText}>{t.privacyText}</Text>
              <View style={styles.rule} />
              <Text style={styles.methodLabel}>{t.method}</Text>
              <Text style={styles.methodText}>{t.methodText}</Text>
              <View style={styles.privacyFooter}><View style={styles.localDot} /><Text style={styles.localText}>LOCAL-FIRST BY DESIGN</Text></View>
            </View>
          </View>
          <Text style={styles.footer}>A REFLECTIVE TOOL, ROOTED IN TRADITION <Text style={styles.footerDot}>✳</Text> NO ACCOUNT REQUIRED</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F7F3EA" },
  page: { width: "100%", maxWidth: 1280, alignSelf: "center", paddingHorizontal: 22, paddingBottom: 42 },
  pageWide: { paddingHorizontal: 64 },
  topbar: { minHeight: 80, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#E7DFD1" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#6C7755", alignItems: "center", justifyContent: "center" },
  brandGlyph: { color: "#FFFDF8", fontSize: 19 },
  brand: { color: "#27312B", fontSize: 12, letterSpacing: 2.2, fontWeight: "800" },
  brandLight: { color: "#8C8578", fontWeight: "500", letterSpacing: 0.5 },
  languages: { flexDirection: "row", backgroundColor: "#EFE9DE", borderRadius: 24, padding: 4 },
  language: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20 },
  languageActive: { backgroundColor: "#FFFDF8" },
  languageText: { color: "#8D8579", fontSize: 10, fontWeight: "700", letterSpacing: 0.8 },
  languageTextActive: { color: "#394438" },
  hero: { minHeight: 310, paddingTop: 52, paddingBottom: 34, flexDirection: "row", alignItems: "center", justifyContent: "space-between", overflow: "hidden" },
  heroWide: { paddingTop: 62, paddingBottom: 50, minHeight: 360 },
  heroCopy: { flex: 1, maxWidth: 590, zIndex: 2 },
  heroCopyWide: { paddingLeft: 20 },
  eyebrow: { color: "#A16D43", fontSize: 10, fontWeight: "800", letterSpacing: 2.4, marginBottom: 18 },
  heroTitle: { color: "#27312B", fontSize: 43, lineHeight: 49, fontWeight: "500", letterSpacing: -1.3 },
  heroIntro: { maxWidth: 455, color: "#777368", fontSize: 14, lineHeight: 23, marginTop: 17 },
  traditionPill: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 8, marginTop: 21, paddingVertical: 9, paddingHorizontal: 12, borderWidth: 1, borderColor: "#DED7C9", borderRadius: 30 },
  pulse: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#A16D43" },
  pillText: { color: "#786D5C", fontSize: 9, fontWeight: "700", letterSpacing: 1.15 },
  mandala: { width: 190, height: 190, alignItems: "center", justifyContent: "center", marginRight: 4, opacity: 0.86 },
  mandalaWide: { width: 280, height: 280, marginRight: 58 },
  mandalaRing: { width: "88%", height: "88%", borderRadius: 999, borderWidth: 1, borderColor: "#D8C7A9", alignItems: "center", justifyContent: "center" },
  mandalaCore: { width: "71%", height: "71%", borderRadius: 999, borderWidth: 1, borderColor: "#D9CDBA", backgroundColor: "#F1EBDD", alignItems: "center", justifyContent: "center" },
  mandalaOm: { color: "#A87349", fontSize: 54, fontWeight: "400" },
  mandalaCaption: { color: "#8D806D", fontSize: 10, letterSpacing: 2, marginTop: -4 },
  star: { position: "absolute", width: 8, height: 8, backgroundColor: "#A87349", transform: [{ rotate: "45deg" }] },
  starTop: { top: 12 }, starRight: { right: 12 }, starBottom: { bottom: 12 }, starLeft: { left: 12 },
  content: { width: "100%" },
  featureGrid: { gap: 10 },
  featureGridWide: { flexDirection: "row", gap: 14 },
  featureCard: { minHeight: 94, backgroundColor: "#F0EADF", borderWidth: 1, borderColor: "transparent", borderRadius: 4, padding: 15, position: "relative", justifyContent: "center" },
  featureCardWide: { flex: 1, minHeight: 112, paddingHorizontal: 20 },
  featureSelected: { backgroundColor: "#FFFDF8", borderColor: "#BFAE8F" },
  featureIndex: { color: "#A79C88", fontSize: 9, fontWeight: "700", letterSpacing: 1, marginBottom: 7 },
  featureIndexSelected: { color: "#A16D43" },
  featureTitle: { color: "#303B31", fontSize: 16, fontWeight: "600" },
  featureSub: { color: "#827C70", fontSize: 11, marginTop: 4 },
  featureArrow: { position: "absolute", right: 16, top: 16, color: "#A9A08F", fontSize: 16 },
  featureArrowSelected: { color: "#A16D43" },
  mainGrid: { marginTop: 18, gap: 14 },
  mainGridWide: { flexDirection: "row", alignItems: "stretch", marginTop: 16, gap: 14 },
  formPanel: { backgroundColor: "#FFFDF8", padding: 22, borderRadius: 4, borderWidth: 1, borderColor: "#EBE4D7" },
  formPanelWide: { flex: 1.45, padding: 27 },
  sectionHead: { marginBottom: 22 },
  sectionKicker: { color: "#A16D43", fontSize: 9, fontWeight: "800", letterSpacing: 1.6, marginBottom: 8 },
  sectionTitle: { color: "#29342C", fontSize: 22, fontWeight: "500" },
  fieldRow: { flexDirection: "row", gap: 12 },
  fieldHalf: { flex: 1 },
  label: { color: "#625F55", fontSize: 11, fontWeight: "700", marginBottom: 8, marginTop: 3 },
  input: { minHeight: 48, borderWidth: 1, borderColor: "#E3DCCE", borderRadius: 3, paddingHorizontal: 13, color: "#30382F", backgroundColor: "#FFFEFB", fontSize: 13, marginBottom: 17 },
  placeOptions: { marginTop: -13, marginBottom: 14, borderWidth: 1, borderColor: "#E3DCCE", backgroundColor: "#FFFEFB" },
  placeOption: { minHeight: 45, paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#EEE8DC", justifyContent: "center" },
  placeOptionName: { color: "#30382F", fontSize: 12, fontWeight: "600" },
  placeOptionZone: { color: "#827C70", fontSize: 10, marginTop: 3 },
  selectedPlace: { color: "#627252", fontSize: 10, marginTop: -12, marginBottom: 14 },
  dateChip: { minHeight: 43, flexDirection: "row", alignItems: "center", gap: 9, paddingHorizontal: 13, backgroundColor: "#F5F0E6", borderRadius: 3, marginTop: 3, marginBottom: 15 },
  dateChipDot: { color: "#A16D43", fontSize: 16 },
  dateChipText: { color: "#615E54", fontSize: 12 },
  submit: { minHeight: 49, backgroundColor: "#59664B", alignItems: "center", justifyContent: "center", borderRadius: 3, marginTop: 3 },
  submitBusy: { opacity: 0.75 },
  submitText: { color: "#FFFDF8", fontWeight: "700", fontSize: 13, letterSpacing: 0.2 },
  submitArrow: { color: "#E8C9A9", fontSize: 16 },
  disclaimer: { color: "#8A7860", backgroundColor: "#F6F0E4", padding: 13, fontSize: 11, lineHeight: 17, marginTop: 3, marginBottom: 16 },
  response: { marginTop: 14, backgroundColor: "#F6F0E4", padding: 13, borderLeftWidth: 2, borderLeftColor: "#A16D43" },
  responseLabel: { color: "#4E5944", fontSize: 11, fontWeight: "800", marginBottom: 4 },
  responseText: { color: "#6F685B", fontSize: 12, lineHeight: 18 },
  chartResults: { marginTop: 20, paddingTop: 18, borderTopWidth: 1, borderTopColor: "#E4DCCD" },
  chartResultHeading: { color: "#354034", fontSize: 14, fontWeight: "700", marginTop: 13, marginBottom: 5 },
  chartResultLine: { color: "#6F685B", fontSize: 12, lineHeight: 20 },
  chartBlock: { marginTop: 18 },
  chartTitle: { color: "#A16D43", fontSize: 11, fontWeight: "800", letterSpacing: 1, marginBottom: 8 },
  chartGrid: { flexDirection: "row", flexWrap: "wrap", position: "relative", borderTopWidth: 1, borderLeftWidth: 1, borderColor: "#CBBCA3", backgroundColor: "#FFFDF8" },
  chartCell: { width: "25%", minHeight: 72, borderRightWidth: 1, borderBottomWidth: 1, borderColor: "#CBBCA3", padding: 5, justifyContent: "space-between" },
  chartCenter: { backgroundColor: "#F5F0E6" },
  chartSign: { color: "#6A655B", fontSize: 9, fontWeight: "700" },
  chartPlanets: { color: "#59664B", fontSize: 9, lineHeight: 13, fontWeight: "700" },
  chartCenterOverlay: { position: "absolute", left: "25%", top: "25%", width: "50%", height: "50%", alignItems: "center", justifyContent: "center" },
  chartCenterCaption: { color: "#A16D43", fontSize: 8, letterSpacing: 1.2, fontWeight: "800" },
  chartCenterMethod: { color: "#667153", fontSize: 11, letterSpacing: 1.4, marginTop: 3, fontWeight: "700" },
  planetRow: { flexDirection: "row", justifyContent: "space-between", gap: 8, paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: "#EEE8DC" },
  planetName: { color: "#394438", fontSize: 11, fontWeight: "600" },
  planetValue: { color: "#6F685B", fontSize: 10, textAlign: "right", flexShrink: 1 },
  engineNote: { color: "#9A9182", fontSize: 9, marginTop: 14, lineHeight: 15 },
  privacyPanel: { padding: 21, backgroundColor: "#EDEDE2", borderRadius: 4, minHeight: 205 },
  privacyPanelWide: { flex: 1, justifyContent: "center", paddingHorizontal: 27 },
  privacyIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: "#DCE0D2", alignItems: "center", justifyContent: "center", marginBottom: 14 },
  lock: { color: "#59664B", fontSize: 19 },
  privacyTitle: { color: "#354034", fontSize: 15, fontWeight: "700" },
  privacyText: { color: "#77776A", fontSize: 11, lineHeight: 18, marginTop: 7 },
  rule: { height: 1, backgroundColor: "#D8D9CC", marginVertical: 16 },
  methodLabel: { color: "#8C755D", fontSize: 9, fontWeight: "800", letterSpacing: 1.25 },
  methodText: { color: "#555E4C", fontSize: 12, lineHeight: 19, marginTop: 6 },
  privacyFooter: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 17 },
  localDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#728161" },
  localText: { color: "#74806A", fontSize: 8, fontWeight: "800", letterSpacing: 1.1 },
  footer: { color: "#A69C8C", fontSize: 8, fontWeight: "700", letterSpacing: 1.2, textAlign: "center", marginTop: 26 },
  footerDot: { color: "#A16D43", fontSize: 11 },
});
