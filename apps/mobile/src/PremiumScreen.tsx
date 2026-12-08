// The Premium page (plans and one-time purchases) and the small "part of Premium" lock card.
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { legalLinks } from "./credits";
import type { Locale } from "./api";
import { buy, getBillingConfig, loadCheckout, rupees, type BillingConfig, type Plan, type ProductId } from "./billing";
import { premiumCopy } from "./premium-copy";

const C = { bg: "#0B0F2E", card: "#10153A", line: "#2A3266", ink: "#F4EFE2", body: "#C8CAE3", muted: "#8F94BC", gold: "#E8B04B", violet: "#7059E0", soft: "#171D47", good: "#7BD7A6", care: "#F2A65A" };

/** Puts the server's daily AI limits into a plan line ("{r}" readings, "{c}" chat questions). */
const fill = (line: string, limits?: { reading: number; chat: number }) =>
  line.replace("{r}", limits ? String(limits.reading) : "…").replace("{c}", limits ? String(limits.chat) : "…");

const dateText = (iso: string, locale: Locale) =>
  new Date(iso).toLocaleDateString(locale === "en" ? "en-IN" : locale === "te" ? "te-IN" : "ta-IN", { day: "numeric", month: "long", year: "numeric" });

export function PremiumPage({ locale, plan, onBack, onPlan }: {
  locale: Locale; plan?: Plan | null; onBack: () => void;
  /** Called with the new plan after a purchase, so the app can unlock at once. */
  onPlan: (plan: Plan) => void;
}) {
  const p = premiumCopy(locale);
  const [config, setConfig] = useState<BillingConfig | null>(null);
  const [busy, setBusy] = useState<ProductId | null>(null);
  const [message, setMessage] = useState<{ text: string; good: boolean } | null>(null);

  const [configFailed, setConfigFailed] = useState(false);
  useEffect(() => {
    getBillingConfig().then((next) => {
      setConfig(next);
      if (next.enabled) loadCheckout().catch(() => undefined); // ready before Buy is pressed
    }).catch(() => setConfigFailed(true));
  }, []);

  const price = (id: ProductId) => config?.products.find((item) => item.id === id);
  const open = Boolean(config?.enabled);

  async function purchase(id: ProductId, title: string, description: string) {
    setBusy(id); setMessage(null);
    try {
      const result = await buy(id, p.title, `${title} · ${description}`);
      if (result.plan) onPlan({ ...(plan ?? {}), ...result.plan });
      if (result.outcome === "paid") setMessage({ text: p.paid, good: true });
      if (result.outcome === "pending") setMessage({ text: p.pending, good: true });
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "BILLING_NOT_CONFIGURED") setConfig((current) => current && { ...current, enabled: false });
      setMessage({ text: code === "WEB_ONLY" ? p.webOnly : code === "NOT_SIGNED_IN" ? p.signIn : code === "BILLING_NOT_CONFIGURED" ? p.notOpen : p.failed, good: false });
    } finally {
      setBusy(null);
    }
  }

  const buyButton = (id: ProductId, title: string, description: string, primary = false) => <Pressable
    accessibilityRole="button" disabled={!open || busy !== null} onPress={() => purchase(id, title, description)}
    style={[st.buy, primary && st.buyPrimary, (!open || busy !== null) && st.buyOff]}>
    {busy === id ? <ActivityIndicator color={primary ? "#1A1240" : C.ink} /> :
      <Text style={[st.buyText, primary && st.buyTextPrimary]}>{open ? p.buy : p.notOpen}</Text>}
  </Pressable>;

  const month = price("premium_month"), year = price("premium_year"), match = price("match_report"), chats = price("chat_pack");
  const save = month && year ? Math.round((1 - year.amount / (month.amount * 12)) * 100) : 0;
  const credits = (plan?.chat_credits ?? 0) + (plan?.match_credits ?? 0) > 0 ? p.credits(plan?.chat_credits ?? 0, plan?.match_credits ?? 0) : "";

  return <View style={st.page}>
        <Pressable accessibilityRole="button" onPress={onBack} hitSlop={10} style={st.back}><Text style={st.backText}>← {p.close}</Text></Pressable>
        <Text style={st.title}>★ {p.title}</Text>
        <View style={st.body}>
          <Text style={st.sub}>{p.sub}</Text>
          {plan?.premium && plan.premium_until && <View style={st.active}><Text style={st.activeText}>✔ {p.active(dateText(plan.premium_until, locale))}</Text></View>}
          {!!credits && <Text style={st.credits}>{credits}</Text>}
          {message && <View style={[st.note, message.good ? st.noteGood : st.noteBad]}><Text style={st.noteText}>{message.text}</Text></View>}

          <View style={st.columns}>
            <View style={st.column}>
              <Text style={st.colTitle}>{p.freeTitle}</Text>
              {p.free.map((line) => <Text key={line} style={st.line}>• {fill(line, config?.limits?.free)}</Text>)}
            </View>
            <View style={[st.column, st.columnPremium]}>
              <Text style={[st.colTitle, { color: C.gold }]}>★ {p.premiumTitle}</Text>
              <Text style={st.lineMuted}>{p.freeTitle} +</Text>
              {p.premium.map((line) => <Text key={line} style={st.line}>✦ {fill(line, config?.limits?.premium)}</Text>)}
            </View>
          </View>

          <View style={st.plans}>
            {year && <View style={[st.plan, st.planBest]}>
              <View style={st.saveRow}>{save > 0 && <Text style={st.save}>{p.yearSave.replace(/\d+%/, `${save}%`)}</Text>}</View>
              <Text style={st.planName}>{p.year}</Text>
              <Text style={st.price}>{rupees(year.amount)}<Text style={st.per}> {p.perYear}</Text></Text>
              <View style={st.planBuy}>{buyButton("premium_year", p.year, p.premiumTitle, true)}</View>
            </View>}
            {month && <View style={st.plan}>
              <View style={st.saveRow} />
              <Text style={st.planName}>{p.month}</Text>
              <Text style={st.price}>{rupees(month.amount)}<Text style={st.per}> {p.perMonth}</Text></Text>
              <View style={st.planBuy}>{buyButton("premium_month", p.month, p.premiumTitle)}</View>
            </View>}
          </View>

          <Text style={st.extrasTitle}>{p.extrasTitle}</Text>
          {match && <View style={st.extra}>
            <View style={st.extraInfo}><Text style={st.extraName}>{p.matchReport} · {rupees(match.amount)}</Text><Text style={st.lineMuted}>{p.matchReportSub}</Text></View>
            {buyButton("match_report", p.matchReport, p.matchReportSub)}
          </View>}
          {chats && <View style={st.extra}>
            <View style={st.extraInfo}><Text style={st.extraName}>{p.chatPack(chats.chat_credits ?? 20)} · {rupees(chats.amount)}</Text><Text style={st.lineMuted}>{p.chatPackSub}</Text></View>
            {buyButton("chat_pack", p.chatPack(chats.chat_credits ?? 20), p.chatPackSub)}
          </View>}
          {!config && !configFailed && <ActivityIndicator color={C.gold} style={{ marginVertical: 16 }} />}
          {configFailed && <Text style={st.lineMuted}>{p.failed}</Text>}
          <Text style={st.secure}>🔒 {p.secure}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 14 }}>
            {legalLinks(locale).map((link) => <Pressable key={link.url} accessibilityRole="link" onPress={() => Linking.openURL(link.url)}>
              <Text style={[st.secure, { textDecorationLine: "underline" }]}>{link.label}</Text>
            </Pressable>)}
          </View>
        </View>
  </View>;
}

/** A card shown in place of a Premium section on the free plan. */
export function PremiumLock({ locale, text, onOpen }: { locale: Locale; text?: string; onOpen: () => void }) {
  const p = premiumCopy(locale);
  return <View style={st.lock}>
    <Text style={st.lockTitle}>★ {p.lockTitle}</Text>
    <Text style={st.lockText}>{text ?? p.lockText}</Text>
    <Pressable accessibilityRole="button" onPress={onOpen} style={[st.buy, st.buyPrimary, { alignSelf: "flex-start", marginTop: 10 }]}>
      <Text style={[st.buyText, st.buyTextPrimary]}>{p.lockButton} →</Text>
    </Pressable>
  </View>;
}

const st = StyleSheet.create({
  page: { width: "100%", maxWidth: 820, alignSelf: "center", paddingBottom: 24 },
  back: { alignSelf: "flex-start", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 99, backgroundColor: C.soft, borderWidth: 1, borderColor: C.line, marginBottom: 12 },
  backText: { color: C.ink, fontSize: 14, fontWeight: "700" },
  title: { color: C.gold, fontSize: 26, fontWeight: "800", marginBottom: 6 },
  body: { gap: 14 },
  sub: { color: C.body, fontSize: 15, lineHeight: 23 },
  active: { backgroundColor: "rgba(123,215,166,0.12)", borderColor: "rgba(123,215,166,0.4)", borderWidth: 1, borderRadius: 12, padding: 12 },
  activeText: { color: C.good, fontSize: 14, fontWeight: "700", lineHeight: 21 },
  credits: { color: C.body, fontSize: 13 },
  note: { borderRadius: 12, padding: 12, borderWidth: 1 },
  noteGood: { backgroundColor: "rgba(123,215,166,0.12)", borderColor: "rgba(123,215,166,0.4)" },
  noteBad: { backgroundColor: "rgba(242,166,90,0.12)", borderColor: "rgba(242,166,90,0.4)" },
  noteText: { color: C.ink, fontSize: 14, lineHeight: 21 },
  columns: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  column: { flexGrow: 1, flexShrink: 1, flexBasis: 260, minWidth: 0, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 14, gap: 6 },
  columnPremium: { borderColor: "rgba(232,176,75,0.45)", backgroundColor: "#151339" },
  colTitle: { color: C.ink, fontSize: 16, fontWeight: "800", marginBottom: 2 },
  line: { color: C.body, fontSize: 14, lineHeight: 21 },
  lineMuted: { color: C.muted, fontSize: 13, lineHeight: 19 },
  plans: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  plan: { flexGrow: 1, flexShrink: 1, flexBasis: 220, minWidth: 0, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 16, gap: 8 },
  planBest: { borderColor: C.gold, borderWidth: 1.5 },
  saveRow: { height: 22, justifyContent: "center", alignItems: "flex-start" },
  planBuy: { marginTop: "auto", paddingTop: 4 },
  save: { alignSelf: "flex-start", color: "#1A1240", backgroundColor: C.gold, fontSize: 11, fontWeight: "800", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: "hidden" },
  planName: { color: C.ink, fontSize: 15, fontWeight: "700" },
  price: { color: C.ink, fontSize: 28, fontWeight: "800" },
  per: { color: C.muted, fontSize: 14, fontWeight: "600" },
  buy: { minHeight: 42, borderRadius: 12, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", backgroundColor: C.soft, borderWidth: 1, borderColor: C.line },
  buyPrimary: { backgroundColor: C.gold, borderColor: C.gold },
  buyOff: { opacity: 0.55 },
  buyText: { color: C.ink, fontSize: 15, fontWeight: "800" },
  buyTextPrimary: { color: "#1A1240" },
  extrasTitle: { color: C.ink, fontSize: 15, fontWeight: "800", marginTop: 6 },
  extra: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 14 },
  extraInfo: { flexGrow: 1, flexShrink: 1, flexBasis: 200, minWidth: 0, gap: 2 },
  extraName: { color: C.ink, fontSize: 15, fontWeight: "700", lineHeight: 22 },
  secure: { color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 6 },
  lock: { backgroundColor: "#151339", borderWidth: 1, borderColor: "rgba(232,176,75,0.45)", borderRadius: 14, padding: 16, marginBottom: 12 },
  lockTitle: { color: C.gold, fontSize: 15, fontWeight: "800" },
  lockText: { color: C.body, fontSize: 14, lineHeight: 21, marginTop: 4 },
});
