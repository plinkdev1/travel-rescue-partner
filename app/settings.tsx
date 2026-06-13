import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "../lib/theme";
import { Header } from "../components/Header";
import { Body, Card, Heading } from "../components/ui";
import { useAppStore } from "../store/appStore";

function RadioRow({ icon, label, selected, onPress }: { icon: React.ComponentProps<typeof Ionicons>["name"]; label: string; selected: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 }}>
      <Ionicons name={icon} size={22} color={t.colors.text.ink} />
      <Body size="bodyLg" color={t.colors.text.ink} weight="600" style={{ flex: 1 }}>{label}</Body>
      <Ionicons name={selected ? "radio-button-on" : "radio-button-off"} size={22} color={selected ? t.colors.brand.cta : t.colors.text.secondary} />
    </Pressable>
  );
}

export default function Settings() {
  const t = useTheme();
  const router = useRouter();
  const { mapsProvider, setMapsProvider, setOnboardingComplete } = useAppStore();
  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="settings" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 18 }}>
        <Heading level={1}>Settings</Heading>
        <View>
          <Heading level={3} style={{ marginBottom: 6 }}>Navigation</Heading>
          <Card>
            <RadioRow icon="map" label="Google Maps" selected={mapsProvider === "google"} onPress={() => setMapsProvider("google")} />
            <View style={{ height: 1, backgroundColor: t.colors.surface.muted }} />
            <RadioRow icon="navigate" label="Waze" selected={mapsProvider === "waze"} onPress={() => setMapsProvider("waze")} />
          </Card>
        </View>
        <View>
          <Heading level={3} style={{ marginBottom: 6 }}>Help</Heading>
          <Card>
            <Pressable onPress={() => { setOnboardingComplete(false); router.replace("/onboarding"); }} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 }}>
              <Ionicons name="refresh-outline" size={22} color={t.colors.text.ink} />
              <Body size="bodyLg" color={t.colors.text.ink} weight="600" style={{ flex: 1 }}>Replay onboarding</Body>
              <Ionicons name="chevron-forward" size={18} color={t.colors.text.secondary} />
            </Pressable>
          </Card>
        </View>
        <Body size="caption" style={{ textAlign: "center" }}>Rebound Partner · v0.1.0</Body>
      </ScrollView>
    </View>
  );
}
