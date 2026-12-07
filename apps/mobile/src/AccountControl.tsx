// Top-bar account menu for the signed-in user: photo or initial, name, sign out and delete account.
import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Locale } from "./api";
import { type Session, deleteAccount, logout } from "./auth";
import { forgetGoogleChoice } from "./gis";

type Copy = { signOut: string; deleteAccount: string; confirmDelete: string; failed: string };
const COPY: Record<Locale, Copy> = {
  en: { signOut: "Sign out", deleteAccount: "Delete my account", failed: "Could not delete the account. Please try again.",
    confirmDelete: "Delete your account? Your sign-in details are removed from our server. This cannot be undone." },
  te: { signOut: "సైన్ అవుట్", deleteAccount: "నా ఖాతాను తొలగించు", failed: "ఖాతాను తొలగించలేకపోయాం. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    confirmDelete: "మీ ఖాతాను తొలగించాలా? మీ సైన్ ఇన్ వివరాలు మా సర్వర్ నుండి తీసివేయబడతాయి. దీన్ని తిరిగి పొందలేరు." },
  ta: { signOut: "வெளியேறு", deleteAccount: "என் கணக்கை நீக்கு", failed: "கணக்கை நீக்க முடியவில்லை. மீண்டும் முயலுங்கள்.",
    confirmDelete: "உங்கள் கணக்கை நீக்கவா? உங்கள் உள்நுழைவு விவரங்கள் எங்கள் சேவையகத்திலிருந்து அகற்றப்படும். இதைத் திரும்பப் பெற முடியாது." },
};

export function AccountControl({ locale, session, onSignedOut, compact = false }: { locale: Locale; session: Session; onSignedOut: () => void; compact?: boolean }) {
  const c = COPY[locale];
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [badPicture, setBadPicture] = useState(false);
  const { user } = session;
  const initial = (user.name || user.email).trim().charAt(0).toUpperCase();

  const signOut = () => {
    forgetGoogleChoice();
    logout(session.token).catch(() => undefined); // the session is dropped here even if the server is unreachable
    onSignedOut();
  };
  const remove = () => {
    if (typeof window !== "undefined" && !window.confirm(c.confirmDelete)) return;
    deleteAccount(session.token)
      .then(() => { forgetGoogleChoice(); onSignedOut(); })
      .catch(() => setNote(c.failed));
  };

  return <View style={st.wrap}>
    <Pressable accessibilityRole="button" accessibilityLabel={user.email} onPress={() => setOpen((v) => !v)} style={[st.chip, compact && st.chipCompact]}>
      {user.picture && !badPicture
        ? <Image source={{ uri: user.picture }} style={[st.avatar, compact && st.avatarCompact]} onError={() => setBadPicture(true)} />
        : <View style={[st.avatar, compact && st.avatarCompact, st.avatarFallback]}><Text style={st.avatarText}>{initial}</Text></View>}
      {!compact && <Text style={st.chipName} numberOfLines={1}>{user.name || user.email}</Text>}
    </Pressable>
    {open && <View style={st.menu}>
      <Text style={st.menuName} numberOfLines={1}>{user.name}</Text>
      <Text style={st.menuEmail} numberOfLines={1}>{user.email}</Text>
      <Pressable onPress={signOut} style={st.menuItem}><Text style={st.menuItemText}>{c.signOut}</Text></Pressable>
      <Pressable onPress={remove} style={st.menuItem}><Text style={[st.menuItemText, st.danger]}>{c.deleteAccount}</Text></Pressable>
      {!!note && <Text style={st.note}>{note}</Text>}
    </View>}
  </View>;
}

const st = StyleSheet.create({
  wrap: { position: "relative", justifyContent: "center", zIndex: 20 },
  chip: { flexDirection: "row", alignItems: "center", backgroundColor: "#1A2050", borderRadius: 22, paddingVertical: 4, paddingLeft: 4, paddingRight: 12,
    maxWidth: 200, borderWidth: 1, borderColor: "#2E3670" },
  chipCompact: { paddingRight: 4 },
  avatarCompact: { marginRight: 0, width: 30, height: 30, borderRadius: 15 },
  avatar: { width: 26, height: 26, borderRadius: 13, marginRight: 8 },
  avatarFallback: { backgroundColor: "#7059E0", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  chipName: { color: "#F4EFE2", fontSize: 13, fontWeight: "600", flexShrink: 1 },
  menu: { position: "absolute", top: 40, right: 0, minWidth: 230, backgroundColor: "#10153A", borderRadius: 12, borderWidth: 1, borderColor: "#2A3266",
    padding: 12, shadowColor: "#000", shadowOpacity: 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  menuName: { color: "#F4EFE2", fontWeight: "700", fontSize: 14 },
  menuEmail: { color: "#8F94BC", fontSize: 12, marginBottom: 8 },
  menuItem: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: "#2A3266" },
  menuItemText: { color: "#F4EFE2", fontSize: 14 },
  danger: { color: "#FF8A7A" },
  note: { color: "#FF8A7A", fontSize: 12, marginTop: 4 },
});
