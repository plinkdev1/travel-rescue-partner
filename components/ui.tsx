import React from "react";
import { ActivityIndicator, Pressable, StyleProp, Text, TextStyle, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../lib/theme";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

export function Heading({ children, level = 1, color, style, numberOfLines }: { children: React.ReactNode; level?: 0 | 1 | 2 | 3; color?: string; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  const t = useTheme();
  const s = [t.typography.scale.display, t.typography.scale.h1, t.typography.scale.h2, t.typography.scale.h3][level];
  return <Text numberOfLines={numberOfLines} style={[{ fontFamily: t.typography.fontFamily.display, fontSize: s.size, lineHeight: s.lineHeight, fontWeight: s.weight as TextStyle["fontWeight"], color: color ?? t.colors.text.ink, letterSpacing: -0.4 }, style]}>{children}</Text>;
}

export function Body({ children, color, size = "body", weight, style, numberOfLines }: { children: React.ReactNode; color?: string; size?: "bodyLg" | "body" | "bodySm" | "caption"; weight?: TextStyle["fontWeight"]; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  const t = useTheme();
  const s = t.typography.scale[size];
  return <Text numberOfLines={numberOfLines} style={[{ fontFamily: t.typography.fontFamily.body, fontSize: s.size, lineHeight: s.lineHeight, fontWeight: (weight ?? s.weight) as TextStyle["fontWeight"], color: color ?? t.colors.text.secondary }, style]}>{children}</Text>;
}

export function Button({ label, onPress, variant = "primary", icon, disabled, loading, style }: { label: string; onPress?: () => void; variant?: "primary" | "secondary" | "danger"; icon?: IconName; disabled?: boolean; loading?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const primary = variant === "primary";
  const danger = variant === "danger";
  const fg = primary || danger ? "#FFFFFF" : t.colors.brand.cta;
  const bg = disabled ? t.colors.surface.muted : danger ? "#9A2C2C" : primary ? t.colors.brand.cta : t.colors.surface.page;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled === true || loading === true}
      aria-busy={loading === true}
      onPress={onPress}
      style={({ pressed }) => [{ height: 54, paddingHorizontal: 22, borderRadius: t.buttonRadius, backgroundColor: bg, borderWidth: variant === "secondary" ? 1.5 : 0, borderColor: disabled ? t.colors.surface.muted : t.colors.brand.cta, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, opacity: pressed ? 0.92 : 1 }, style]}
    >
      {loading ? <ActivityIndicator color={disabled ? t.colors.text.secondary : fg} /> : <>{icon ? <Ionicons name={icon} size={20} color={disabled ? t.colors.text.secondary : fg} /> : null}<Text style={{ color: disabled ? t.colors.text.secondary : fg, fontSize: 16, fontWeight: "700", fontFamily: t.typography.fontFamily.body }}>{label}</Text></>}
    </Pressable>
  );
}

export function IconButton({ icon, onPress, size = 44, bg, color, border, label }: { icon: IconName; onPress?: () => void; size?: number; bg?: string; color?: string; border?: string; label?: string }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => ({ width: size, height: size, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundColor: bg ?? t.colors.surface.page, borderWidth: border ? 1 : 0, borderColor: border ?? "transparent", opacity: pressed ? 0.85 : 1 })}>
      <Ionicons name={icon} size={size * 0.45} color={color ?? t.colors.text.ink} />
    </Pressable>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.colors.surface.page, borderRadius: t.radii.card, padding: 16, ...t.elevation.card }, style]}>{children}</View>;
}

export function Pill({ label, icon, bg, color, style }: { label: string; icon?: IconName; bg?: string; color?: string; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View style={[{ flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: bg ?? t.colors.surface.lavender }, style]}>
      {icon ? <Ionicons name={icon} size={13} color={color ?? t.colors.text.ink} /> : null}
      <Text style={{ fontSize: 13, fontWeight: "700", color: color ?? t.colors.text.ink }}>{label}</Text>
    </View>
  );
}

export function StickyFooter({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 28, backgroundColor: t.colors.surface.page, borderTopWidth: 1, borderTopColor: t.colors.surface.muted, gap: 10 }}>{children}</View>;
}
