// Native: a plain pressable card (the web version adds the pointer spotlight and tilt).
import React from "react";
import { Pressable, View } from "react-native";
import type { SpotlightProps } from "./Spotlight.web";

export type { SpotlightProps };
export function Spotlight({ children, onPress, grow = 1, disabled }: SpotlightProps) {
  return <Pressable onPress={disabled ? undefined : onPress} style={{ flexGrow: grow, flexBasis: 240, minWidth: 0 }}>
    <View style={{ borderRadius: 22, padding: 18, backgroundColor: "rgba(20,24,64,0.92)", borderWidth: 1, borderColor: "rgba(232,176,75,0.3)", flex: 1 }}>{children}</View>
  </Pressable>;
}
