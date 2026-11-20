import React, { useState } from "react";
import { Linking, Platform, Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { api, type Id } from "../../../lib/api";
import { can } from "../../../lib/auth";
import { errorMessage } from "../../../lib/errors";
import { useT } from "../../../lib/i18n";
import { currentPosition } from "../../../lib/location";
import { useTheme } from "../../../lib/theme";
import { Chat } from "../../../components/Chat";
import { useWorker } from "../../../components/Gate";
import { Notice } from "../../../components/forms";
import { PageHeader } from "../../../components/PageHeader";
import { Body, Button, Card, Heading, Pill } from "../../../components/ui";
import MapView from "../../../components/Map/MapView";
import { formatMoney, STATUS_LABEL, nextSteps, type JobStep } from "../../../lib/format";
import { useAppStore } from "../../../store/appStore";

const ADVANCE_LABEL: Record<JobStep, string> = {
  dispatched: "Mark dispatched",
  picked_up: "Mark picked up",
  active: "Hand over (active)",
  return_initiated: "Start return",
  returned: "Complete return",
  completed: "Complete",
};

export default function Job() {
  const t = useTheme();
  const { t: tr } = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const reservationId = id as Id<"reservations">;
  const me = useWorker();
  const job = useQuery(api.partner.getJob, { reservationId });
  const accept = useMutation(api.partner.acceptJob);
  const advance = useMutation(api.partner.advanceStatus);
  const broadcast = useMutation(api.partner.broadcastLocation);
  const mapsProvider = useAppStore((s) => s.mapsProvider);

  const [showQr, setShowQr] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (job === undefined) return <View style={{ flex: 1, backgroundColor: t.colors.surface.lavender }} />;

  const backOffice = can(me, "operations:all");
  // An open job shows only its area; the steps appear once it is this person's.
  const steps = job.offer ? [] : nextSteps(job.status, backOffice);
  const canAccept = job.offer || job.agentId === null;
  const dest = job.destination;

  /** Run one action, with one tap at a time and a visible reason when it is refused. */
  const run = async (key: string, action: () => Promise<unknown>, done?: string) => {
    if (busy !== null) return;
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      await action();
      if (done) setNotice(done);
    } catch (cause) {
      setError(errorMessage(tr, cause));
    } finally {
      setBusy(null);
    }
  };

  const navigate = () => {
    if (!dest) return;
    const url = mapsProvider === "waze"
      ? `https://waze.com/ul?ll=${dest.lat},${dest.lng}&navigate=yes`
      : `https://www.google.com/maps/dir/?api=1&destination=${dest.lat},${dest.lng}`;
    Linking.openURL(url);
  };
  const doAccept = () => run("accept", () => accept({ reservationId }));
  const doAdvance = (to: JobStep) => run(to, () => advance({ reservationId, to }));
  const doBroadcast = () =>
    run(
      "broadcast",
      async () => {
        // The shared demo account has no courier on the road: stand in a point near the destination.
        const geo = me.isDemo && dest ? { lat: dest.lat + 0.003, lng: dest.lng + 0.002 } : await currentPosition();
        await broadcast({ reservationId, geo });
      },
      "Location shared with the traveller.",
    );
  const confirmQr = () => {
    setShowQr(false);
    if (steps[0]) doAdvance(steps[0]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <PageHeader title="Job" fallback="/queue" />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Pill label={STATUS_LABEL[job.status] ?? job.status} bg={t.colors.surface.lavender} color={t.colors.brand.primary} />
            <Heading level={3}>{formatMoney(job.earningsMinor, job.currency)}</Heading>
          </View>
          <Heading level={1}>{job.tierName}</Heading>
          <Body size="bodyLg">{[job.customerName, job.fulfillmentMode === "delivery" ? "Delivery" : "Pickup"].filter(Boolean).join(" · ")}</Body>
        </View>

        {job.offer ? <Notice tone="info">{tr("wk_offerNote")}</Notice> : null}

        <Card style={{ gap: 10 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Ionicons name="location" size={18} color={t.colors.accent.plum} />
            <Body color={t.colors.text.ink} weight="700" style={{ flex: 1 }}>{job.addressFormatted ?? job.spotName ?? job.regionName ?? ""}</Body>
            {job.offer ? <Pill label={tr("wk_areaOnly")} bg={t.colors.surface.muted} /> : null}
          </View>
          {/* An open job shows only its area: there is nowhere exact to navigate to yet. */}
          {dest && !job.offer ? <Button label={`Navigate · ${mapsProvider === "waze" ? "Waze" : "Google Maps"}`} icon="navigate" variant="secondary" onPress={navigate} /> : null}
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
            {job.assignedToMe && can(me, "tracking:broadcast") ? (
              <View style={{ padding: 14 }}>
                <Button label="Share my location" icon="radio-outline" onPress={doBroadcast} loading={busy === "broadcast"} disabled={busy !== null && busy !== "broadcast"} />
                {Platform.OS !== "web" && !me.isDemo ? <Body size="caption" style={{ marginTop: 6 }}>Uses this device&apos;s location when you tap.</Body> : null}
              </View>
            ) : null}
          </Card>
        ) : null}

        {error ? <Notice tone="error">{error}</Notice> : null}
        {notice ? <Notice tone="success">{notice}</Notice> : null}

        <View style={{ gap: 10 }}>
          {canAccept ? <Button label="Accept job" icon="checkmark-circle" onPress={doAccept} loading={busy === "accept"} disabled={busy !== null && busy !== "accept"} /> : null}
          {steps.includes("picked_up") || steps.includes("returned") ? (
            <Button label="Scan QR" icon="qr-code-outline" variant="secondary" onPress={() => setShowQr(true)} disabled={busy !== null} />
          ) : null}
          {steps.map((step) => (
            <Button key={step} label={ADVANCE_LABEL[step]} icon="arrow-forward" onPress={() => doAdvance(step)} loading={busy === step} disabled={busy !== null && busy !== step} />
          ))}
        </View>

        {job.offer ? null : <Chat reservationId={reservationId} />}
      </ScrollView>

      {showQr ? (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(22,22,26,0.6)", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <Card style={{ width: "100%", maxWidth: 340, alignItems: "center", gap: 14, paddingVertical: 28 }}>
            <Heading level={2}>Scan kit QR</Heading>
            <View style={{ width: 180, height: 180, borderRadius: 16, backgroundColor: t.colors.surface.muted, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="qr-code" size={140} color={t.colors.text.ink} />
            </View>
            <Body size="bodySm">{job.qrCode ?? ""}</Body>
            <Button label="Confirm handover" icon="checkmark" onPress={confirmQr} style={{ alignSelf: "stretch" }} />
            <Pressable onPress={() => setShowQr(false)} accessibilityRole="button"><Body weight="700">{tr("cancel")}</Body></Pressable>
          </Card>
        </View>
      ) : null}
    </View>
  );
}
