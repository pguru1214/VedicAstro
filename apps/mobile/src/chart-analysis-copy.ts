import type { Locale } from "./api";

export const analysisCopy: Record<Locale, {
  overall: string; strengthTitle: string; meets: string; below: string; strengthNote: string;
  overallCount: (count: number) => string; doshaTitle: string; noDoshas: string;
  yogaTitle: string; noYogas: string; analysisUnavailable: string; interpretationNotProvided: string;
  yogas: Record<string, string>;
}> = {
  en: {
    overall: "Calculated indicators", strengthTitle: "Shadbala ratio (Sun–Saturn)", meets: "At or above the method's minimum", below: "Below the method's minimum", strengthNote: "This is the engine's Shadbala ratio. It is a calculation result, not a full life prediction.", overallCount: (count) => `${count} of 7 classical planets meet this method's minimum ratio.`, doshaTitle: "Dosha checks returned", noDoshas: "No match was returned by the eight checks in this version.", yogaTitle: "Selected yoga checks returned", noYogas: "No match was returned by the four checks in this version.", analysisUnavailable: "Analysis data is not available in this API response. Restart the updated API and create the chart again.", interpretationNotProvided: "This calculator provides chart positions and selected calculations. It does not provide sourced explanations of what these placements mean in a person's life, so no prediction is shown.",
    yogas: { gaja_kesari: "Gaja Kesari Yoga", chandra_mangala: "Chandra Mangala Yoga", adhi: "Adhi Yoga", amala: "Amala Yoga" },
  },
  te: {
    overall: "గణించిన సూచికలు", strengthTitle: "షడ్బల నిష్పత్తి (సూర్యుడు–శని)", meets: "ఈ పద్ధతి కనీస స్థాయికి సమానం లేదా ఎక్కువ", below: "ఈ పద్ధతి కనీస స్థాయి కంటే తక్కువ", strengthNote: "ఇది ఇంజిన్ గణించిన షడ్బల నిష్పత్తి మాత్రమే; పూర్తి జీవిత భవిష్యవాణి కాదు.", overallCount: (count) => `7 ప్రధాన గ్రహాల్లో ${count} గ్రహాలు ఈ పద్ధతి కనీస నిష్పత్తిని చేరాయి.`, doshaTitle: "తిరిగి వచ్చిన దోష తనిఖీలు", noDoshas: "ఈ వెర్షన్‌లోని ఎనిమిది తనిఖీల్లో ఏదీ సరిపోలలేదు.", yogaTitle: "తిరిగి వచ్చిన ఎంపిక చేసిన యోగ తనిఖీలు", noYogas: "ఈ వెర్షన్‌లోని నాలుగు తనిఖీల్లో ఏదీ సరిపోలలేదు.", analysisUnavailable: "ఈ API ప్రతిస్పందనలో విశ్లేషణ సమాచారం లేదు. నవీకరించిన APIని మళ్లీ ప్రారంభించి కుండలిని తిరిగి రూపొందించండి.", interpretationNotProvided: "ఈ గణన సాధనం గ్రహ స్థానాలు, కొన్ని గణన ఫలితాలను ఇస్తుంది. ఈ స్థానాలు వ్యక్తి జీవితంలో ఏమి సూచిస్తాయనే మూలాధార వివరణ దీని వద్ద లేదు; అందువల్ల భవిష్యవాణి చూపడం లేదు.",
    yogas: { gaja_kesari: "గజకేసరి యోగం", chandra_mangala: "చంద్ర మంగళ యోగం", adhi: "అధి యోగం", amala: "అమల యోగం" },
  },
  ta: {
    overall: "கணக்கிடப்பட்ட குறியீடுகள்", strengthTitle: "ஷட்பல விகிதம் (சூரியன்–சனி)", meets: "இந்த முறையின் குறைந்தபட்ச அளவுக்கு சமம் அல்லது அதிகம்", below: "இந்த முறையின் குறைந்தபட்ச அளவுக்குக் கீழே", strengthNote: "இது கணிப்பொறி கணக்கிட்ட ஷட்பல விகிதம் மட்டுமே; முழுமையான வாழ்க்கைக் கணிப்பு அல்ல.", overallCount: (count) => `7 முக்கிய கிரகங்களில் ${count} கிரகங்கள் இந்த முறையின் குறைந்தபட்ச விகிதத்தை எட்டுகின்றன.`, doshaTitle: "கிடைத்த தோஷச் சரிபார்ப்புகள்", noDoshas: "இந்த பதிப்பின் எட்டு சரிபார்ப்புகளிலும் பொருத்தம் கிடைக்கவில்லை.", yogaTitle: "கிடைத்த தேர்ந்தெடுத்த யோகச் சரிபார்ப்புகள்", noYogas: "இந்த பதிப்பின் நான்கு சரிபார்ப்புகளிலும் பொருத்தம் கிடைக்கவில்லை.", analysisUnavailable: "இந்த API பதிலில் பகுப்பாய்வுத் தரவு இல்லை. புதுப்பிக்கப்பட்ட API-ஐ மீண்டும் தொடங்கி ஜாதகத்தை மீண்டும் உருவாக்கவும்.", interpretationNotProvided: "இந்தக் கணிப்பான் கிரக நிலைகளையும் சில கணக்கீட்டு முடிவுகளையும் வழங்குகிறது. இவை ஒருவரின் வாழ்க்கையில் எதைக் குறிக்கின்றன என்பதற்கான ஆதாரமுள்ள விளக்கம் இதில் இல்லை; எனவே கணிப்பு காட்டப்படவில்லை.",
    yogas: { gaja_kesari: "கஜகேசரி யோகம்", chandra_mangala: "சந்திர மங்கள யோகம்", adhi: "ஆதி யோகம்", amala: "அமல யோகம்" },
  },
};
