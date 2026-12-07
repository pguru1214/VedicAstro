// Floating "Ask your chart" chat. Stateless on the server; the conversation lives only in this component
// (it is cleared when the chart changes or the page reloads).
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { postJson, type Locale } from "./api";
import { aiErrorText, aiLeftText, aiLimitText, usedUp, type AiUsage } from "./ai-limit-copy";
import { chatCopy } from "./chat-copy";
import { premiumCopy } from "./premium-copy";

export type ChatReply = {
  answer: string; tone: "good" | "mixed" | "care" | "not_in_chart" | "declined";
  basis: { planet: string; house: number; point: string }[]; caution: string; follow_ups: string[];
  usage?: AiUsage;
};
type Message = { role: "user" | "assistant"; text: string; reply?: ChatReply };

const C = { card: "#10153A", line: "#2A3266", ink: "#F4EFE2", body: "#C8CAE3", muted: "#8F94BC", accent: "#E8B04B", green: "#7059E0", soft: "#171D47", amber: "#241D3A" };

export function ChatBubble({ locale, scale, couple, contextKey, payload, planetName, ord, fallbackError, usage, onUsage, onUpgrade }: {
  locale: Locale; scale: number; couple: boolean; contextKey: string;
  /** Builds the chart part of the request (birth + areas, or groom + bride) when a question is sent. */
  payload: () => Record<string, unknown>;
  planetName: (planet: string) => string; ord: (n: number) => string; fallbackError: string;
  /** Today's chat allowance (loaded by the app) and a callback with the new count after each answer. */
  usage?: AiUsage; onUsage?: (usage: AiUsage) => void;
  /** Opens the Premium screen (shown once the free questions are used up, when payments are open). */
  onUpgrade?: () => void;
}) {
  const c = chatCopy(locale);
  const { width, height } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const left = aiLeftText(usage, locale);
  const done = usedUp(usage);
  const [openWhy, setOpenWhy] = useState<Record<number, boolean>>({});
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const fs = (n: number) => Math.round(n * scale);

  useEffect(() => { setMessages([]); setOpenWhy({}); setError(""); }, [contextKey]);
  useEffect(() => { setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 50); }, [messages, busy]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy || !consent || done) return;
    const history = messages.slice(-6).map((m) => ({ role: m.role, text: m.text.slice(0, 2900) }));
    setMessages((cur) => [...cur, { role: "user", text: q }]);
    setInput("");
    setBusy(true);
    setError("");
    try {
      const reply = await postJson<ChatReply>("/ai/chat", { question: q.slice(0, 600), history, locale, consent, ...payload() });
      setMessages((cur) => [...cur, { role: "assistant", text: reply.answer, reply }]);
      if (reply.usage) onUsage?.(reply.usage);
    } catch (e) {
      setError(aiErrorText(e, locale, "chat", fallbackError));
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return <Pressable onPress={() => setOpen(true)} style={st.bubble} accessibilityLabel={c.bubble}>
      <Text style={[st.bubbleIcon, { fontSize: fs(20) }]}>✦</Text>
      {width >= 600 && <Text style={[st.bubbleText, { fontSize: fs(15) }]}>{c.bubble}</Text>}
    </Pressable>;
  }

  // Phones: the chat takes the whole screen (over the bottom bar); larger screens keep the floating panel.
  const phone = width < 600;
  const panelW = Math.min(440, width - 16);
  const panelH = Math.min(680, height - 24);
  const starters = couple ? c.startersCouple : c.starters;
  return <View style={phone ? st.panelFull : [st.panel, { width: panelW, height: panelH }]}>
    <View style={st.head}>
      <Text style={[st.title, { fontSize: fs(17) }]} numberOfLines={1}>{couple ? c.titleCouple : c.title}</Text>
      {messages.length > 0 && <Pressable onPress={() => { setMessages([]); setOpenWhy({}); }} style={st.headBtn}><Text style={[st.headBtnText, { fontSize: fs(13) }]}>{c.clear}</Text></Pressable>}
      <Pressable onPress={() => setOpen(false)} style={st.headBtn} accessibilityLabel={c.close}><Text style={[st.headBtnText, { fontSize: fs(18) }]}>✕</Text></Pressable>
    </View>
    <ScrollView ref={scroller} style={st.body} contentContainerStyle={{ padding: 12, gap: 10 }}>
      <Text style={[st.intro, { fontSize: fs(14) }]}>{couple ? c.introCouple : c.intro}</Text>
      {!consent && <Pressable onPress={() => setConsent(true)} style={st.consent}>
        <View style={st.checkbox} />
        <Text style={[st.consentText, { fontSize: fs(13) }]}>{c.consent}</Text>
      </Pressable>}
      {messages.length === 0 && <View style={st.chips}>
        {starters.map((q) => <Pressable key={q} disabled={!consent || busy} onPress={() => ask(q)} style={[st.chip, !consent && st.dim]}>
          <Text style={[st.chipText, { fontSize: fs(14) }]}>{q}</Text>
        </Pressable>)}
      </View>}
      {messages.map((m, i) => m.role === "user"
        ? <View key={i} style={st.userMsg}><Text style={[st.userText, { fontSize: fs(15) }]}>{m.text}</Text></View>
        : <View key={i} style={st.botMsg}>
          {m.text.split(/\n+/).map((para, p) => <Text key={p} style={[st.botText, { fontSize: fs(15) }, p > 0 && { marginTop: 6 }]}>{para}</Text>)}
          {!!m.reply?.caution && <View style={st.caution}><Text style={[st.cautionText, { fontSize: fs(13) }]}>⚠ {m.reply.caution}</Text></View>}
          {!!m.reply?.basis.length && <Pressable onPress={() => setOpenWhy((cur) => ({ ...cur, [i]: !cur[i] }))}>
            <Text style={[st.link, { fontSize: fs(13) }]}>{openWhy[i] ? c.hideWhy : c.why} {openWhy[i] ? "▴" : "▾"}</Text>
          </Pressable>}
          {openWhy[i] && m.reply?.basis.map((b, k) => <Text key={k} style={[st.basis, { fontSize: fs(13) }]}>
            • <Text style={{ fontWeight: "700" }}>{planetName(b.planet)} · {c.house(ord(b.house))}</Text> — {b.point}
          </Text>)}
          {i === messages.length - 1 && !!m.reply?.follow_ups.length && <View style={[st.chips, { marginTop: 8 }]}>
            {m.reply.follow_ups.map((q) => <Pressable key={q} disabled={busy} onPress={() => ask(q)} style={st.chip}>
              <Text style={[st.chipText, { fontSize: fs(13) }]}>{q}</Text>
            </Pressable>)}
          </View>}
        </View>)}
      {busy && <View style={st.thinking}><ActivityIndicator color={C.green} /><Text style={[st.note, { fontSize: fs(13) }]}>{c.thinking}</Text></View>}
      {!!error && !busy && <Text style={[st.error, { fontSize: fs(13) }]}>{error}</Text>}
    </ScrollView>
    <View style={st.inputRow}>
      <TextInput value={input} onChangeText={setInput} placeholder={c.placeholder} placeholderTextColor={C.muted} editable={consent && !busy && !done}
        onSubmitEditing={() => ask(input)} maxLength={600} style={[st.input, { fontSize: fs(15) }]} />
      <Pressable disabled={!consent || busy || done || !input.trim()} onPress={() => ask(input)} style={[st.send, (!consent || busy || done || !input.trim()) && st.dim]}>
        <Text style={[st.sendText, { fontSize: fs(15) }]}>{c.send}</Text>
      </Pressable>
    </View>
    {!!left && <Text style={[st.foot, { fontSize: fs(12), color: done ? "#FF9F6B" : C.accent }]}>{done ? aiLimitText("chat", locale) : `✦ ${left}`}</Text>}
    {done && onUpgrade && <Pressable accessibilityRole="button" onPress={onUpgrade}><Text style={[st.foot, { fontSize: fs(13), color: C.accent, fontWeight: "800" }]}>★ {premiumCopy(locale).upgradeLink}</Text></Pressable>}
    <Text style={[st.foot, { fontSize: fs(11) }]}>{c.note}</Text>
  </View>;
}

const st = StyleSheet.create({
  bubble: { position: "absolute", right: 16, bottom: 16, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#3A2A9E", borderWidth: 1, borderColor: "#E8B04B", borderRadius: 30, paddingHorizontal: 18, paddingVertical: 14, shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  bubbleIcon: { color: "#F3D9A4" },
  bubbleText: { color: "#FFFDF8", fontWeight: "700" },
  panelFull: { position: (Platform.OS === "web" ? "fixed" : "absolute") as "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 100, backgroundColor: C.card },
  panel: { position: "absolute", right: 8, bottom: 8, backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, overflow: "hidden", shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 10 },
  head: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#241A5E", paddingHorizontal: 14, paddingVertical: 12 },
  title: { flex: 1, color: "#FFFDF8", fontWeight: "700" },
  headBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  headBtnText: { color: "#F3D9A4", fontWeight: "700" },
  body: { flex: 1 },
  intro: { color: C.muted, lineHeight: 20 },
  consent: { flexDirection: "row", gap: 10, backgroundColor: C.amber, borderRadius: 12, padding: 10, alignItems: "flex-start" },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 2, borderColor: C.accent, marginTop: 2 },
  consentText: { flex: 1, color: C.body, lineHeight: 19 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { maxWidth: "100%", flexShrink: 1, backgroundColor: C.soft, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: C.line },
  chipText: { color: C.ink },
  dim: { opacity: 0.45 },
  userMsg: { alignSelf: "flex-end", maxWidth: "85%", backgroundColor: C.green, borderRadius: 14, borderBottomRightRadius: 4, paddingHorizontal: 12, paddingVertical: 8 },
  userText: { color: "#FFFDF8", lineHeight: 21 },
  botMsg: { alignSelf: "flex-start", maxWidth: "95%", backgroundColor: C.soft, borderRadius: 14, borderBottomLeftRadius: 4, padding: 12 },
  botText: { color: C.ink, lineHeight: 22 },
  caution: { marginTop: 8, backgroundColor: C.amber, borderLeftWidth: 3, borderLeftColor: C.accent, borderRadius: 6, padding: 8 },
  cautionText: { color: C.body, lineHeight: 18 },
  link: { color: "#B3A6FF", fontWeight: "700", marginTop: 8, textDecorationLine: "underline" },
  basis: { color: C.body, marginTop: 4, lineHeight: 19 },
  thinking: { flexDirection: "row", gap: 8, alignItems: "center" },
  note: { color: C.muted },
  error: { color: "#FF8A7A" },
  inputRow: { flexDirection: "row", gap: 8, padding: 10, borderTopWidth: 1, borderTopColor: C.line },
  input: { flex: 1, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, color: C.ink, backgroundColor: "#0C1130" },
  send: { backgroundColor: C.green, borderRadius: 12, paddingHorizontal: 16, justifyContent: "center" },
  sendText: { color: "#FFFDF8", fontWeight: "700" },
  foot: { color: C.muted, textAlign: "center", paddingBottom: 8 },
});
