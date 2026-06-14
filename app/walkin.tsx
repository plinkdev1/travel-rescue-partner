import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation, useQuery } from "convex/react";
import { api } from "../lib/api";
import { useTheme, useBrand } from "../lib/theme";
import { useMe } from "../lib/session";
import { useAppStore } from "../store/appStore";
import { Body, Button, Card, Heading, Pill } from "../components/ui";
import { formatMoney } from "../lib/format";

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (n: number) => {
  const d = new Date(n);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/**
 * Host "rent to a walk-in" tool (Phase F). For a traveller who lost everything,
 * phone included — the host drives the whole rental and hands over a pickup code.
 */
export default function WalkIn() {
  const t = useTheme();
  const brand = useBrand();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const me = useMe();
  const info = useQuery(api.host.myHostInfo, me ? { hostId: me._id } : "skip");
  const create = useMutation(api.host.createWalkInReservation);
  const signOut = useAppStore((s) => s.signOut);

  const [tierId, setTierId] = useState<string | undefined>(undefined);
  const [days, setDays] = useState(2);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ code: string; totalMinor: number; depositMinor: number; currency: string } | null>(null);

  useEffect(() => {
    if (!tierId && info?.tiers?.length) setTierId(info.tiers[0]._id);
  }, [info, tierId]);

  const tier = info?.tiers.find((x: any) => x._id === tierId);
  const currency = info?.currency ?? "EUR";

  const rent = async () => {
    if (!me || !tierId) return;
    setBusy(true);
    try {
      const start = startOfDay(Date.now());
      const out = await create({
        actorHostId: me._id,
        tierId: tierId as any,
        startAt: start,
        endAt: start + days * DAY,
        guestName: guestName.trim() || undefined,
        guestPhone: guestPhone.trim() || undefined,
      });
      setResult(out);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <View style={{ backgroundColor: t.colors.brand.primary, paddingTop: insets.top + 12, paddingBottom: 14, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="home" size={20} color="#FFFFFF" />
          <Heading level={3} color="#FFFFFF">{brand} host</Heading>
        </View>
        <Pressable onPress={() => { signOut(); router.replace("/signin"); }} hitSlop={10}>
          <Ionicons name="log-out-outline" size={22} color="#FFFFFF" />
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
          {(info?.tiers ?? []).map((tr: any) => {
            const selected = tr._id === tierId;
            return (
              <Pressable key={tr._id} onPress={() => setTierId(tr._id)}>
                <Card style={{ flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 2, borderColor: selected ? t.colors.brand.cta : "transparent" }}>
                  <View style={{ flex: 1 }}>
                    <Body size="bodyLg" weight="700" color={t.colors.text.ink}>{tr.name}</Body>
                    <Body size="bodySm">{formatMoney(tr.dailyPriceMinor, currency)}/day · deposit {formatMoney(tr.depositMinor, currency)}</Body>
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
            <Pressable onPress={() => setDays((d) => Math.max(1, d - 1))} style={dayBtn(t)}><Ionicons name="remove" size={20} color={t.colors.text.ink} /></Pressable>
            <Body size="bodyLg" weight="800" color={t.colors.text.ink}>{days}</Body>
            <Pressable onPress={() => setDays((d) => Math.min(14, d + 1))} style={dayBtn(t)}><Ionicons name="add" size={20} color={t.colors.text.ink} /></Pressable>
          </View>
        </Card>

        {/* Guest (optional) */}
        <Card style={{ gap: 10 }}>
          <Body size="bodyLg" weight="700" color={t.colors.text.ink}>Traveller (optional)</Body>
          <TextInput value={guestName} onChangeText={setGuestName} placeholder="Name" placeholderTextColor={t.colors.text.secondary} style={input(t)} />
          <TextInput value={guestPhone} onChangeText={setGuestPhone} placeholder="Phone (if they have one)" placeholderTextColor={t.colors.text.secondary} keyboardType="phone-pad" style={input(t)} />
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

        <Button label={busy ? "Renting…" : "Rent & generate code"} icon="qr-code" onPress={rent} disabled={!tier || busy || (info && !info.spot)} />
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
