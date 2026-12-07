// Daily AI allowance texts (the server counts per plan, per day, India time; bought questions are added to "left").
import type { Locale } from "./api";

export type AiUsage = { kind: "reading" | "chat"; used: number; limit: number | null; left: number | null; credits?: number; premium?: boolean };

const COPY = {
  en: {
    reading: "You have used today's free AI readings. Please come back tomorrow.",
    chat: "You have used today's free chat questions. Please come back tomorrow.",
    signIn: "Please sign in again to use AI readings and chat.",
    leftReading: (left: number, limit: number) => `${left} of ${limit} free AI readings left today`,
    leftChat: (left: number, limit: number) => `${left} of ${limit} free questions left today`,
    unlimited: "Unlimited AI access on this account",
    leftBought: (n: number) => `${n} bought questions left`,
    leftPremium: (left: number, limit: number) => `Premium: ${left} of ${limit} left today`,
  },
  te: {
    reading: "ఈ రోజు ఉచిత AI విశ్లేషణలు అయిపోయాయి. దయచేసి రేపు మళ్ళీ రండి.",
    chat: "ఈ రోజు ఉచిత ప్రశ్నలు అయిపోయాయి. దయచేసి రేపు మళ్ళీ రండి.",
    signIn: "AI విశ్లేషణ మరియు చాట్ కోసం దయచేసి మళ్ళీ సైన్ ఇన్ చేయండి.",
    leftReading: (left: number, limit: number) => `ఈ రోజు ${limit} లో ${left} ఉచిత AI విశ్లేషణలు మిగిలి ఉన్నాయి`,
    leftChat: (left: number, limit: number) => `ఈ రోజు ${limit} లో ${left} ఉచిత ప్రశ్నలు మిగిలి ఉన్నాయి`,
    unlimited: "ఈ ఖాతాకు AI అపరిమితంగా అందుబాటులో ఉంది",
    leftBought: (n: number) => `కొన్న ప్రశ్నలు ${n} మిగిలి ఉన్నాయి`,
    leftPremium: (left: number, limit: number) => `ప్రీమియం: ఈ రోజు ${limit} లో ${left} మిగిలి ఉన్నాయి`,
  },
  ta: {
    reading: "இன்றைய இலவச AI பலன்கள் முடிந்துவிட்டன. நாளை மீண்டும் வாருங்கள்.",
    chat: "இன்றைய இலவச கேள்விகள் முடிந்துவிட்டன. நாளை மீண்டும் வாருங்கள்.",
    signIn: "AI பலன் மற்றும் அரட்டைக்கு மீண்டும் உள்நுழையவும்.",
    leftReading: (left: number, limit: number) => `இன்று ${limit} இல் ${left} இலவச AI பலன்கள் மீதம்`,
    leftChat: (left: number, limit: number) => `இன்று ${limit} இல் ${left} இலவச கேள்விகள் மீதம்`,
    unlimited: "இந்தக் கணக்கிற்கு AI வரம்பு இல்லை",
    leftBought: (n: number) => `வாங்கிய கேள்விகள் ${n} மீதம்`,
    leftPremium: (left: number, limit: number) => `பிரீமியம்: இன்று ${limit} இல் ${left} மீதம்`,
  },
};

/** The limit message itself, shown in place of the button once nothing is left today. */
export function aiLimitText(kind: "reading" | "chat", locale: Locale): string {
  return kind === "chat" ? COPY[locale].chat : COPY[locale].reading;
}

export const usedUp = (usage: AiUsage | null | undefined) => usage?.left === 0;

/** The message to show for a failed AI request: our own words for the daily limit and sign-in, else the server's. */
export function aiErrorText(error: unknown, locale: Locale, kind: "reading" | "chat", fallback: string): string {
  const code = (error as { code?: string } | null)?.code;
  const c = COPY[locale];
  if (code === "AI_DAILY_LIMIT") return kind === "chat" ? c.chat : c.reading;
  if (code === "NOT_SIGNED_IN") return c.signIn;
  return error instanceof Error ? error.message : fallback;
}

/** "2 of 3 free AI readings left today"; a short note for unlimited accounts; "" before the count is known. */
export function aiLeftText(usage: AiUsage | null | undefined, locale: Locale): string {
  if (!usage) return "";
  const c = COPY[locale];
  if (usage.limit == null || usage.left == null) return c.unlimited;
  const credits = usage.credits ?? 0;
  const daily = usage.left - credits;
  if (credits > 0 && daily <= 0) return c.leftBought(credits);
  if (usage.premium) return c.leftPremium(daily, usage.limit);
  return usage.kind === "chat" ? c.leftChat(daily, usage.limit) : c.leftReading(daily, usage.limit);
}
