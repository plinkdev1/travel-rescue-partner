/**
 * The frame every sign-in screen shares: the brand mark, a title, and the
 * content in a column that stays narrow on a wide screen. A screen that has
 * somewhere to go back to passes `onClose`.
 */
import React from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { APP } from "../lib/app";
import { useT } from "../lib/i18n";
import { useBrand, useTheme } from "../lib/theme";
import { BackendSwitch } from "./BackendSwitch";
import { Body, Heading } from "./ui";

export function AuthShell({
  title,
  subtitle,
  onClose,
  closeLabel,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Leave this screen. Without it there is no close button. */
  onClose?: () => void;
  closeLabel?: string;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const { t: tr } = useT();
  const insets = useSafeAreaInsets();
  const brand = useBrand();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, minHeight: insets.top + 46, flexDirection: "row", justifyContent: "flex-end" }}>
        {onClose ? (
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={closeLabel ?? tr("wk_back")} style={{ flexDirection: "row", alignItems: "center", gap: 4, padding: 6 }}>
            {closeLabel ? (
              <Body weight="700" color={t.colors.text.secondary}>
                {closeLabel}
              </Body>
            ) : null}
            <Ionicons name="close" size={22} color={t.colors.text.secondary} />
          </Pressable>
        ) : null}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: insets.bottom + 40, alignItems: "center" }}>
        <View style={{ width: "100%", maxWidth: 440, gap: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <View style={{ width: 40, height: 40, borderRadius: 999, backgroundColor: t.colors.brand.primary, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name={APP.icon} size={20} color={t.colors.brand.onPrimary} />
            </View>
            <Body weight="800" color={t.colors.text.ink} size="bodyLg">
              {brand} {tr(`wk_role_${APP.key}`)}
            </Body>
          </View>
          <View style={{ gap: 6 }}>
            <Heading level={1}>{title}</Heading>
            {subtitle ? <Body size="bodyLg">{subtitle}</Body> : null}
          </View>
          {children}
          <BackendSwitch />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
