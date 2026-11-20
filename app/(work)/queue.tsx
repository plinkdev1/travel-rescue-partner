import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useQuery } from "convex/react";
import { api } from "../../lib/api";
import { useTheme } from "../../lib/theme";
import { useT } from "../../lib/i18n";
import { LoadingBlock } from "../../components/Gate";
import { Header } from "../../components/Header";
import { Body, Card, Heading, Pill } from "../../components/ui";
import { formatMoney, STATUS_LABEL } from "../../lib/format";

function tone(status: string, t: ReturnType<typeof useTheme>) {
  if (status === "active") return { bg: t.colors.success.pillBg, fg: t.colors.success.pillText };
  if (status === "confirmed" || status === "dispatched") return { bg: t.colors.surface.lavender, fg: t.colors.brand.primary };
  return { bg: t.colors.surface.muted, fg: t.colors.text.secondary };
}

/**
 * The signed-in person's jobs: the ones they are on, and open deliveries in the
 * areas where they work. The backend decides the list from the session.
 */
export default function Queue() {
  const t = useTheme();
  const { t: tr } = useT();
  const router = useRouter();
  const jobs = useQuery(api.partner.queue, {});
  // Someone who runs a rescue point can also rent to a walk-in from here.
  const host = useQuery(api.host.myHostInfo, {});

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="queue" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <Heading level={1} style={{ marginBottom: 4 }}>{tr("yourQueue")}</Heading>
        <Body style={{ marginBottom: 16 }}>Nearest jobs first. Tap to view and accept.</Body>

        {host?.spot ? (
          <Pressable onPress={() => router.push("/walkin")} accessibilityRole="link" accessibilityLabel={tr("wk_walkIn")} style={{ marginBottom: 14 }}>
            <Card style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: t.colors.surface.lavender }}>
              <View style={{ width: 44, height: 44, borderRadius: 999, backgroundColor: t.colors.surface.page, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="person-add-outline" size={22} color={t.colors.accent.plum} />
              </View>
              <View style={{ flex: 1 }}>
                <Body size="bodyLg" weight="800" color={t.colors.text.ink}>{tr("wk_walkIn")}</Body>
                <Body size="bodySm">{tr("wk_walkInBody")}</Body>
              </View>
              <Ionicons name="chevron-forward" size={18} color={t.colors.text.secondary} />
            </Card>
          </Pressable>
        ) : null}

        {jobs === undefined ? (
          <LoadingBlock />
        ) : jobs.length === 0 ? (
          <Card style={{ alignItems: "center", paddingVertical: 40, gap: 8 }}>
            <Ionicons name="checkmark-done" size={40} color={t.colors.success.text} />
            <Heading level={3}>All clear</Heading>
            <Body>No open jobs right now.</Body>
          </Card>
        ) : (
          <View style={{ gap: 14 }}>
            {jobs.map((j) => {
              const c = tone(j.status, t);
              return (
                <Pressable key={j._id} onPress={() => router.push(`/job/${j._id}`)} accessibilityRole="link">
                  <Card style={{ gap: 10 }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                      <Pill label={STATUS_LABEL[j.status] ?? j.status} bg={c.bg} color={c.fg} />
                      <View style={{ flexDirection: "row", gap: 6 }}>
                        {j.assignedToMe ? <Pill label="You" bg={t.colors.accent.plumOnLavTile} color={t.colors.accent.plum} /> : null}
                        {j.offer ? <Pill label="Open" icon="hand-left-outline" bg={t.colors.success.pillBg} color={t.colors.success.pillText} /> : null}
                        <Pill label={j.fulfillmentMode === "delivery" ? "Delivery" : "Pickup"} icon={j.fulfillmentMode === "delivery" ? "bicycle-outline" : "storefront-outline"} />
                      </View>
                    </View>
                    <Heading level={3}>{j.customerName ? `${j.tierName} · ${j.customerName}` : j.tierName}</Heading>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Ionicons name="location-outline" size={16} color={t.colors.text.secondary} />
                      <Body size="bodySm" numberOfLines={1} style={{ flex: 1 }}>{j.addressFormatted ?? j.spotName ?? j.regionName ?? ""}</Body>
                      {j.offer ? <Body size="caption">{tr("wk_areaOnly")}</Body> : null}
                    </View>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                      <Body size="bodySm">Earns</Body>
                      <Heading level={3} color={t.colors.text.ink}>{formatMoney(j.earningsMinor, j.currency)}</Heading>
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
