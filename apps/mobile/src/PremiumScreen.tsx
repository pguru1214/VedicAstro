// The Premium screen (plans and one-time purchases) and the small "part of Premium" lock card.
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Locale } from "./api";
import { buy, getBillingConfig, rupees, type BillingConfig, type Plan, type ProductId } from "./billing";
import { premiumCopy } from "./premium-copy";

const C = { bg: "#0B0F2E", card: "#10153A", line: "#2A3266", ink: "#F4EFE2", body: "#C8CAE3", muted: "#8F94BC", gold: "#E8B04B", violet: "#7059E0", soft: "#171D47", good: "#7BD7A6", care: "#F2A65A" };

const dateText = (iso: string, locale: Locale) =>
  new Date(iso).toLocaleDateString(locale === "en" ? "en-IN" : locale === "te" ? "te-IN" : "ta-IN", { day: "numeric", month: "long", year: "numeric" });

export function PremiumScreen({ locale, visible, plan, onClose, onPlan }: {
  locale: Locale; visible: boolean; plan?: Plan | null; onClose: () => void;
  /** Called with the new plan after a purchase, so the app can unlock at once. */
  onPlan: (plan: Plan) => void;
}) {
  const p = premiumCopy(locale);
  const [config, setConfig] = useState<BillingConfig | null>(null);
  const [busy, setBusy] = useState<ProductId | null>(null);
  const [message, setMessage] = useState<{ text: string; good: boolean } | null>(null);

  useEffect(() => {
    if (visible && !config) getBillingConfig().then(setConfig).catch(() => undefined);
    if (!visible) setMessage(null);
  }, [visible, config]);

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

  return <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
    <View style={st.backdrop}>
      <View style={st.sheet}>
        <View style={st.head}>
          <Text style={st.title}>★ {p.title}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={p.close} onPress={onClose} hitSlop={12}><Text style={st.close}>✕</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={st.body}>
          <Text style={st.sub}>{p.sub}</Text>
          {plan?.premium && plan.premium_until && <View style={st.active}><Text style={st.activeText}>✔ {p.active(dateText(plan.premium_until, locale))}</Text></View>}
          {!!credits && <Text style={st.credits}>{credits}</Text>}
          {message && <View style={[st.note, message.good ? st.noteGood : st.noteBad]}><Text style={st.noteText}>{message.text}</Text></View>}

          <View style={st.columns}>
            <View style={st.column}>
              <Text style={st.colTitle}>{p.freeTitle}</Text>
              {p.free.map((line) => <Text key={line} style={st.line}>• {line}</Text>)}
            </View>
            <View style={[st.column, st.columnPremium]}>
              <Text style={[st.colTitle, { color: C.gold }]}>★ {p.premiumTitle}</Text>
              <Text style={st.lineMuted}>{p.freeTitle} +</Text>
              {p.premium.map((line) => <Text key={line} style={st.line}>✦ {line}</Text>)}
            </View>
          </View>

          <View style={st.plans}>
            {year && <View style={[st.plan, st.planBest]}>
              {save > 0 && <Text style={st.save}>{p.yearSave.replace(/\d+%/, `${save}%`)}</Text>}
              <Text style={st.planName}>{p.year}</Text>
              <Text style={st.price}>{rupees(year.amount)}<Text style={st.per}> {p.perYear}</Text></Text>
              {buyButton("premium_year", p.year, p.premiumTitle, true)}
            </View>}
            {month && <View style={st.plan}>
              <Text style={st.planName}>{p.month}</Text>
              <Text style={st.price}>{rupees(month.amount)}<Text style={st.per}> {p.perMonth}</Text></Text>
              {buyButton("premium_month", p.month, p.premiumTitle)}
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
          {!config && <ActivityIndicator color={C.gold} style={{ marginVertical: 16 }} />}
          <Text style={st.secure}>🔒 {p.secure}</Text>
        </ScrollView>
      </View>
    </View>
  </Modal>;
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
  backdrop: { flex: 1, backgroundColor: "rgba(4,6,20,0.78)", alignItems: "center", justifyContent: "center", padding: 0 },
  sheet: { width: "100%", maxWidth: 760, height: "100%", maxHeight: 900, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 18, overflow: "hidden" },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line, backgroundColor: C.card },
  title: { color: C.gold, fontSize: 19, fontWeight: "800", flexShrink: 1 },
  close: { color: C.ink, fontSize: 22, paddingHorizontal: 4 },
  body: { padding: 18, paddingBottom: 40, gap: 14 },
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
