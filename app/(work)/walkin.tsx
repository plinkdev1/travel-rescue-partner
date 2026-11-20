import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation, useQuery } from "convex/react";
import { api, type Id } from "../../lib/api";
import { homeFor } from "../../lib/app";
import { errorMessage } from "../../lib/errors";
import { useT } from "../../lib/i18n";
import { useTheme, useBrand } from "../../lib/theme";
import { useWorker } from "../../components/Gate";
import { Notice } from "../../components/forms";
import { Body, Button, Card, Heading, Pill } from "../../components/ui";
import { formatMoney } from "../../lib/format";

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (n: number) => {
  const d = new Date(n);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/**
 * "Rent to a walk-in": for a traveller who lost everything, phone included. The
 * person at the counter drives the whole rental and hands over a pickup code.
 * The rental is made at the signed-in person's own rescue point — the backend
 * works out which one from the session.
 */
export default function WalkIn() {
  const t = useTheme();
  const brand = useBrand();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t: tr } = useT();
  const me = useWorker();
  const info = useQuery(api.host.myHostInfo, {});
  const create = useMutation(api.host.createWalkInReservation);
  // Someone whose work starts here has no queue to go back to; everyone else does.
  const startsHere = homeFor(me) === "/walkin";

  const [tierId, setTierId] = useState<Id<"tiers"> | undefined>(undefined);
  const [days, setDays] = useState(2);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ code: string; totalMinor: number; depositMinor: number; currency: string } | null>(null);

  useEffect(() => {
    if (!tierId && info?.tiers?.length) setTierId(info.tiers[0]._id);
  }, [info, tierId]);

  const tier = info?.tiers.find((x) => x._id === tierId);
  const currency = info?.currency ?? "EUR";

  const rent = async () => {
    if (!tierId || busy) return;
    setBusy(true);
    setError(null);
    try {
      const start = startOfDay(Date.now());
      const out = await create({
        tierId,
        startAt: start,
        endAt: start + days * DAY,
        guestName: guestName.trim() || undefined,
        guestPhone: guestPhone.replace(/[\s().-]/g, "") || undefined,
      });
      setResult(out);
    } catch (cause) {
      setError(errorMessage(tr, cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <View style={{ backgroundColor: t.colors.brand.primary, paddingTop: insets.top + 12, paddingBottom: 14, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {startsHere ? (
            <Ionicons name="home" size={20} color="#FFFFFF" />
          ) : (
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/queue"))} hitSlop={10} accessibilityRole="button" accessibilityLabel={tr("wk_back")}>
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </Pressable>
          )}
          <Heading level={3} color="#FFFFFF">{brand} host</Heading>
        </View>
        <Pressable onPress={() => router.push("/settings")} hitSlop={10} accessibilityRole="button" accessibilityLabel={tr("profileSettings")}>
          <Ionicons name="person-circle-outline" size={26} color="#FFFFFF" />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }} showsVerticalScrollIndicator={false}>
        <Heading level={1}>Rent to a walk-in</Heading>
        <Body size="bodyLg">A traveller who lost everything — phone included — can be set up right here. No app needed on their side.</Body>

        {info && !info.spot ? (
          <Card style={{ gap: 6 }}>
            <Body weight="700" color={t.colors.text.ink}>Your account isn&apos;t a host yet</Body>
            <Body size="bodySm">Ask your administrator to link your place as a rescue point.</Body>
          </Card>
        ) : null}

        {info?.spot ? (
          <Card style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Ionicons name="location" size={18} color={t.colors.accent.plum} />
            <Body weight="700" color={t.colors.text.ink} style={{ flex: 1 }}>{info.spot.name}</Body>
            <Pill label="rescue point" bg={t.colors.surface.lavender} color={t.colors.accent.plum} />
          </Card>
        ) : null}

        {/* Tier */}
        <View style={{ gap: 8 }}>
          <Heading level={3}>Kit</Heading>
          {(info?.tiers ?? []).map((kit) => {
            const selected = kit._id === tierId;
            return (
              <Pressable key={kit._id} onPress={() => setTierId(kit._id)} accessibilityRole="radio" aria-checked={selected} accessibilityLabel={kit.name}>
                <Card style={{ flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 2, borderColor: selected ? t.colors.brand.cta : "transparent" }}>
                  <View style={{ flex: 1 }}>
                    <Body size="bodyLg" weight="700" color={t.colors.text.ink}>{kit.name}</Body>
                    <Body size="bodySm">{formatMoney(kit.dailyPriceMinor, currency)}/day · deposit {formatMoney(kit.depositMinor, currency)}</Body>
                  </View>
                  <Ionicons name={selected ? "radio-button-on" : "radio-button-off"} size={22} color={selected ? t.colors.brand.cta : t.colors.text.secondary} />
                </Card>
              </Pressable>
            );
          })}
        </View>

        {/* Days */}
        <Card style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Body size="bodyLg" weight="700" color={t.colors.text.ink}>Days</Body>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
            <Pressable onPress={() => setDays((d) => Math.max(1, d - 1))} style={dayBtn(t)} accessibilityRole="button" accessibilityLabel="One day fewer"><Ionicons name="remove" size={20} color={t.colors.text.ink} /></Pressable>
            <Body size="bodyLg" weight="800" color={t.colors.text.ink}>{days}</Body>
            <Pressable onPress={() => setDays((d) => Math.min(14, d + 1))} style={dayBtn(t)} accessibilityRole="button" accessibilityLabel="One day more"><Ionicons name="add" size={20} color={t.colors.text.ink} /></Pressable>
          </View>
        </Card>

        {/* Guest (optional) */}
        <Card style={{ gap: 10 }}>
          <Body size="bodyLg" weight="700" color={t.colors.text.ink}>Traveller (optional)</Body>
          <TextInput value={guestName} onChangeText={setGuestName} placeholder="Name" accessibilityLabel="Traveller's name" maxLength={80} placeholderTextColor={t.colors.text.secondary} style={input(t)} />
          <TextInput value={guestPhone} onChangeText={setGuestPhone} placeholder="Phone (if they have one)" accessibilityLabel="Traveller's phone" maxLength={24} placeholderTextColor={t.colors.text.secondary} keyboardType="phone-pad" style={input(t)} />
        </Card>

        {tier ? (
          <Card style={{ gap: 4 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Body color={t.colors.text.secondary}>Charge now ({days} {days === 1 ? "day" : "days"})</Body>
              <Body weight="800" color={t.colors.text.ink}>{formatMoney(tier.dailyPriceMinor * days, currency)}</Body>
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Body color={t.colors.text.secondary}>Refundable deposit</Body>
              <Body color={t.colors.text.ink}>{formatMoney(tier.depositMinor, currency)}</Body>
            </View>
            <Body size="caption" style={{ marginTop: 2 }}>You collect payment (cash or your terminal); the platform settles your cut automatically.</Body>
          </Card>
        ) : null}

        {error ? <Notice tone="error">{error}</Notice> : null}
        <Button label="Rent & generate code" icon="qr-code" onPress={rent} loading={busy} disabled={!tier || info === undefined || info.spot === null} />
      </ScrollView>

      {result ? (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(22,22,26,0.55)", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <Card style={{ width: "100%", maxWidth: 360, alignItems: "center", gap: 12, paddingVertical: 28 }}>
            <View style={{ width: 64, height: 64, borderRadius: 999, backgroundColor: t.colors.success.pillBg, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="checkmark" size={34} color={t.colors.success.pillText} />
            </View>
            <Heading level={2}>Kit reserved</Heading>
            <Body style={{ textAlign: "center" }}>Give the traveller this pickup code:</Body>
            <View style={{ borderWidth: 2, borderStyle: "dashed", borderColor: t.colors.accent.plum, borderRadius: 14, paddingHorizontal: 22, paddingVertical: 12 }}>
              <Heading level={1} color={t.colors.accent.plum}>{result.code}</Heading>
            </View>
            <Body size="bodySm" style={{ textAlign: "center" }}>
              Collected {formatMoney(result.totalMinor, result.currency)} + {formatMoney(result.depositMinor, result.currency)} deposit.
            </Body>
            <Button label="Rent another" onPress={() => { setResult(null); setGuestName(""); setGuestPhone(""); }} style={{ alignSelf: "stretch" }} />
          </Card>
        </View>
      ) : null}
    </View>
  );
}

const dayBtn = (t: ReturnType<typeof useTheme>) => ({
  width: 40, height: 40, borderRadius: 999, borderWidth: 1, borderColor: t.colors.surface.muted,
  alignItems: "center" as const, justifyContent: "center" as const,
});
const input = (t: ReturnType<typeof useTheme>) => ({
  height: 48, borderRadius: 12, paddingHorizontal: 14, backgroundColor: t.colors.surface.muted, color: t.colors.text.ink, fontSize: 16,
});
