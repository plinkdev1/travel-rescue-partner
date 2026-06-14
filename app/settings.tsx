import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { api } from "../lib/api";
import { useTheme } from "../lib/theme";
import { Header } from "../components/Header";
import { Body, Button, Card, Heading, Pill } from "../components/ui";
import { useAppStore } from "../store/appStore";
import { useT, locales } from "../lib/i18n";
import { useMe } from "../lib/session";

type Cap = "handover" | "intake" | "delivery" | "pickup" | "storage";
const ALL_CAPS: { key: Cap; label: string; hint: string }[] = [
  { key: "handover", label: "Handover", hint: "Dispense sealed kits to customers" },
  { key: "intake", label: "Intake (returns)", hint: "Take used kits back" },
  { key: "delivery", label: "Delivery", hint: "Deliver kits to customers" },
  { key: "pickup", label: "Pickup", hint: "Collect returns from customers" },
  { key: "storage", label: "Storage", hint: "Hold inventory at your location" },
];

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
  const { mapsProvider, setMapsProvider, setOnboardingComplete, locale, setLocale } = useAppStore();
  const sessionToken = useAppStore((s) => s.sessionToken);
  const storeSignOut = useAppStore((s) => s.signOut);
  const { t: tr } = useT();
  const agent = useMe();
  const profile = useQuery(api.partner.myProfile, agent ? { agentId: agent._id } : "skip");
  const update = useMutation(api.partner.updateProfile);
  const serverSignOut = useMutation(api.auth.signOut);
  const doSignOut = async () => {
    if (sessionToken) {
      try {
        await serverSignOut({ token: sessionToken });
      } catch {
        /* clear locally regardless */
      }
    }
    storeSignOut();
    router.replace("/signin");
  };

  const [type, setType] = useState<"spot" | "agent">("agent");
  const [caps, setCaps] = useState<Cap[]>([]);
  const [saved, setSaved] = useState(false);
  const [init, setInit] = useState(false);
  useEffect(() => {
    if (!init && profile?.providerProfile) {
      setType(profile.providerProfile.type === "spot" ? "spot" : "agent");
      setCaps(profile.providerProfile.capabilities as Cap[]);
      setInit(true);
    }
  }, [profile, init]);

  const toggleCap = (c: Cap) => setCaps((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));
  const save = async () => {
    if (!agent) return;
    await update({ actorAgentId: agent._id, type, capabilities: caps });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="settings" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 18 }}>
        <Heading level={1}>{tr("profileSettings")}</Heading>

        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Heading level={3}>Provider type</Heading>
            {profile?.providerProfile ? (
              <Pill label={`★ ${profile.providerProfile.ratingAvg} · ${profile.providerProfile.status}`} bg={t.colors.surface.lavender} color={t.colors.accent.plum} />
            ) : null}
          </View>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {(["spot", "agent"] as const).map((tp) => (
              <Pressable key={tp} onPress={() => setType(tp)} style={{ flex: 1 }}>
                <View style={{ borderWidth: 2, borderColor: type === tp ? t.colors.brand.cta : t.colors.surface.muted, borderRadius: t.radii.tile, padding: 14, gap: 4 }}>
                  <Ionicons name={tp === "spot" ? "storefront-outline" : "bicycle-outline"} size={22} color={t.colors.brand.primary} />
                  <Body weight="800" color={t.colors.text.ink}>{tp === "spot" ? "Fixed spot" : "Flexible agent"}</Body>
                  <Body size="caption">{tp === "spot" ? "A location that holds + hands over kits" : "A person who can also move kits"}</Body>
                </View>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card style={{ gap: 6 }}>
          <Heading level={3} style={{ marginBottom: 4 }}>What you do (earns fees)</Heading>
          {ALL_CAPS.map((c, i) => (
            <View key={c.key}>
              {i > 0 ? <View style={{ height: 1, backgroundColor: t.colors.surface.muted }} /> : null}
              <Pressable onPress={() => toggleCap(c.key)} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 }}>
                <View style={{ flex: 1 }}>
                  <Body size="bodyLg" color={t.colors.text.ink} weight="600">{c.label}</Body>
                  <Body size="caption">{c.hint}</Body>
                </View>
                <Ionicons name={caps.includes(c.key) ? "checkbox" : "square-outline"} size={24} color={caps.includes(c.key) ? t.colors.brand.cta : t.colors.text.secondary} />
              </Pressable>
            </View>
          ))}
          <Button label={saved ? "Saved ✓" : "Save provider profile"} onPress={save} disabled={!agent} style={{ marginTop: 8 }} />
        </Card>

        <View>
          <Heading level={3} style={{ marginBottom: 6 }}>Navigation</Heading>
          <Card>
            <RadioRow icon="map" label="Google Maps" selected={mapsProvider === "google"} onPress={() => setMapsProvider("google")} />
            <View style={{ height: 1, backgroundColor: t.colors.surface.muted }} />
            <RadioRow icon="navigate" label="Waze" selected={mapsProvider === "waze"} onPress={() => setMapsProvider("waze")} />
          </Card>
        </View>

        <View>
          <Heading level={3} style={{ marginBottom: 8 }}>
            {tr("language")} <Body size="bodySm">· {locales.length}</Body>
          </Heading>
          <Card style={{ paddingVertical: 4 }}>
            {locales.map((l, i) => (
              <View key={l.code}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: t.colors.surface.muted }} /> : null}
                <Pressable onPress={() => setLocale(l.code)} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13 }}>
                  <Body size="bodyLg" color={t.colors.text.ink} weight="600" style={{ flex: 1 }}>
                    {l.name} <Body size="bodySm">· {l.english}</Body>
                  </Body>
                  <Ionicons name={locale === l.code ? "radio-button-on" : "radio-button-off"} size={22} color={locale === l.code ? t.colors.brand.cta : t.colors.text.secondary} />
                </Pressable>
              </View>
            ))}
          </Card>
        </View>

        <Card>
          <Pressable onPress={() => { setOnboardingComplete(false); router.replace("/onboarding"); }} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 }}>
            <Ionicons name="refresh-outline" size={22} color={t.colors.text.ink} />
            <Body size="bodyLg" color={t.colors.text.ink} weight="600" style={{ flex: 1 }}>Replay onboarding</Body>
            <Ionicons name="chevron-forward" size={18} color={t.colors.text.secondary} />
          </Pressable>
          <View style={{ height: 1, backgroundColor: t.colors.surface.muted }} />
          <Pressable onPress={doSignOut} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 }}>
            <Ionicons name="log-out-outline" size={22} color={t.colors.brand.cta} />
            <Body size="bodyLg" color={t.colors.brand.cta} weight="700" style={{ flex: 1 }}>{tr("signOut")}</Body>
          </Pressable>
        </Card>
        <Body size="caption" style={{ textAlign: "center" }}>Travel Rescue Partner · v0.5.0</Body>
      </ScrollView>
    </View>
  );
}
