import React, { useState } from "react";
import { Linking, Pressable, ScrollView, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../lib/api";
import { useTheme } from "../../lib/theme";
import { useMe } from "../../lib/session";
import { Body, Button, Card, Heading, IconButton, Pill } from "../../components/ui";
import MapView from "../../components/Map/MapView";
import { formatMoney, STATUS_LABEL, NEXT_STATES } from "../../lib/format";
import { useAppStore } from "../../store/appStore";

const ADVANCE_LABEL: Record<string, string> = {
  dispatched: "Mark dispatched",
  picked_up: "Mark picked up",
  active: "Hand over (active)",
  return_initiated: "Start return",
  returned: "Complete return",
  completed: "Complete",
};

export default function Job() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const agent = useMe();
  const job = useQuery(api.partner.getJob, { reservationId: id });
  const chat = useQuery(api.chat.byReservation, { reservationId: id });
  const accept = useMutation(api.partner.acceptJob);
  const advance = useMutation(api.partner.advanceStatus);
  const broadcast = useMutation(api.partner.broadcastLocation);
  const send = useMutation(api.chat.send);
  const mapsProvider = useAppStore((s) => s.mapsProvider);

  const [showQr, setShowQr] = useState(false);
  const [msg, setMsg] = useState("");

  if (job === undefined) return <View style={{ flex: 1, backgroundColor: t.colors.surface.lavender }} />;

  const agentId = agent?._id;
  const nextStates = NEXT_STATES[job.status] ?? [];
  const dest = job.destination;

  const navigate = () => {
    if (!dest) return;
    const url = mapsProvider === "waze"
      ? `https://waze.com/ul?ll=${dest.lat},${dest.lng}&navigate=yes`
      : `https://www.google.com/maps/dir/?api=1&destination=${dest.lat},${dest.lng}`;
    Linking.openURL(url);
  };
  const doAccept = () => agentId && accept({ actorAgentId: agentId, reservationId: id });
  const doAdvance = (to: string) => agentId && advance({ actorAgentId: agentId, reservationId: id, to });
  const doBroadcast = () => {
    if (!agentId || !dest) return;
    broadcast({ actorAgentId: agentId, reservationId: id, geo: { lat: dest.lat + 0.003, lng: dest.lng + 0.002 }, heading: 90 });
  };
  const confirmQr = () => {
    setShowQr(false);
    if (nextStates[0]) doAdvance(nextStates[0]);
  };
  const sendMsg = () => {
    if (!agentId || !msg.trim()) return;
    send({ actorUserId: agentId, reservationId: id, body: msg.trim() });
    setMsg("");
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 10, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <IconButton icon="arrow-back" onPress={() => router.back()} border={t.colors.surface.muted} />
        <Heading level={2}>Job</Heading>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Pill label={STATUS_LABEL[job.status] ?? job.status} bg={t.colors.surface.lavender} color={t.colors.brand.primary} />
            <Heading level={3}>{formatMoney(job.earningsMinor, job.currency)}</Heading>
          </View>
          <Heading level={1}>{job.tierName}</Heading>
          <Body size="bodyLg">{job.customerName} · {job.fulfillmentMode === "delivery" ? "Delivery" : "Pickup"}</Body>
        </View>

        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Ionicons name="location" size={18} color={t.colors.accent.plum} />
            <Body color={t.colors.text.ink} weight="700" style={{ flex: 1 }}>{job.addressFormatted ?? job.spotName ?? job.regionName}</Body>
          </View>
          <Button label={`Navigate · ${mapsProvider === "waze" ? "Waze" : "Google Maps"}`} icon="navigate" variant="secondary" onPress={navigate} />
        </Card>

        {job.fulfillmentMode === "delivery" && dest ? (
          <Card style={{ padding: 0, overflow: "hidden" }}>
            <View style={{ height: 200 }}>
              <MapView
                center={dest}
                markers={[
                  { id: "dest", lat: dest.lat, lng: dest.lng, kind: "dest", color: t.colors.accent.plum },
                  ...(job.agentLocation ? [{ id: "agent", lat: job.agentLocation.geo.lat, lng: job.agentLocation.geo.lng, kind: "agent" as const, color: t.colors.brand.primary }] : []),
                ]}
                tint={t.colors.brand.primary}
              />
            </View>
            <View style={{ padding: 14 }}>
              <Button label="Broadcast my location" icon="radio-outline" onPress={doBroadcast} />
            </View>
          </Card>
        ) : null}

        <View style={{ gap: 10 }}>
          {!job.agentId || job.agentId !== agentId ? (
            <Button label="Accept job" icon="checkmark-circle" onPress={doAccept} disabled={!agentId} />
          ) : null}
          {nextStates.includes("picked_up") || nextStates.includes("returned") ? (
            <Button label="Scan QR" icon="qr-code-outline" variant="secondary" onPress={() => setShowQr(true)} />
          ) : null}
          {nextStates.map((s) => (
            <Button key={s} label={ADVANCE_LABEL[s] ?? s} icon="arrow-forward" onPress={() => doAdvance(s)} disabled={!agentId} />
          ))}
        </View>

        <View style={{ gap: 10 }}>
          <Heading level={2}>Chat</Heading>
          <Card style={{ gap: 8 }}>
            {chat && chat.messages.length > 0 ? (
              chat.messages.map((m: any) => {
                const mine = m.senderUserId === agentId;
                return (
                  <View key={m._id} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "85%", backgroundColor: mine ? t.colors.brand.cta : t.colors.surface.muted, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 }}>
                    <Body size="bodySm" color={mine ? "#FFFFFF" : t.colors.text.ink}>{m.body}</Body>
                  </View>
                );
              })
            ) : (
              <Body size="bodySm">No messages yet.</Body>
            )}
          </Card>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <TextInput
              value={msg}
              onChangeText={setMsg}
              placeholder="Message the traveller…"
              placeholderTextColor={t.colors.text.secondary}
              style={{ flex: 1, height: 48, borderRadius: 999, paddingHorizontal: 16, backgroundColor: t.colors.surface.muted, color: t.colors.text.ink }}
            />
            <IconButton icon="send" onPress={sendMsg} bg={t.colors.brand.cta} color="#FFFFFF" />
          </View>
        </View>
      </ScrollView>

      {showQr ? (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(22,22,26,0.6)", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <Card style={{ width: "100%", maxWidth: 340, alignItems: "center", gap: 14, paddingVertical: 28 }}>
            <Heading level={2}>Scan kit QR</Heading>
            <View style={{ width: 180, height: 180, borderRadius: 16, backgroundColor: t.colors.surface.muted, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="qr-code" size={140} color={t.colors.text.ink} />
            </View>
            <Body size="bodySm">{job.qrCode ?? "RBND-KIT"}</Body>
            <Button label="Confirm handover" icon="checkmark" onPress={confirmQr} style={{ alignSelf: "stretch" }} />
            <Pressable onPress={() => setShowQr(false)}><Body weight="700">Cancel</Body></Pressable>
          </Card>
        </View>
      ) : null}
    </View>
  );
}
