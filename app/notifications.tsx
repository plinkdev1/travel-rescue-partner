import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation, useQuery } from "convex/react";
import { api } from "../lib/api";
import { useMe } from "../lib/session";
import { useTheme } from "../lib/theme";
import { Body, Card, Heading, IconButton } from "../components/ui";

const ICONS: Record<string, React.ComponentProps<typeof Ionicons>["name"]> = {
  job_assigned: "briefcase",
  leg_available: "bicycle",
  service_requested: "construct",
  payout_paid: "wallet",
  kit_dispatched: "cube",
};

function timeAgo(ts: number): string {
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function Notifications() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // The inbox belongs to whoever is signed in — not the seeded demo account.
  const agent = useMe();
  const inbox = useQuery(api.notifications.listForUser, agent ? { userId: agent._id } : "skip");
  const markAllRead = useMutation(api.notifications.markAllRead);
  const markRead = useMutation(api.notifications.markRead);

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <IconButton icon="arrow-back" onPress={() => router.back()} border={t.colors.surface.muted} />
        <Heading level={2}>Notifications</Heading>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 12 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Heading level={3}>Inbox</Heading>
          {agent && (inbox?.unread ?? 0) > 0 ? (
            <Pressable onPress={() => markAllRead({ userId: agent._id })}>
              <Body weight="700" color={t.colors.brand.cta}>Mark all read</Body>
            </Pressable>
          ) : null}
        </View>

        {inbox && inbox.items.length === 0 ? (
          <Card style={{ alignItems: "center", gap: 8, paddingVertical: 28 }}>
            <Ionicons name="notifications-off-outline" size={40} color={t.colors.text.secondary} />
            <Body>You&apos;re all caught up.</Body>
          </Card>
        ) : null}

        {(inbox?.items ?? []).map((n: any) => (
          <Pressable key={n._id} onPress={() => !n.read && markRead({ notificationId: n._id })}>
            <Card style={{ flexDirection: "row", gap: 12, alignItems: "flex-start", backgroundColor: n.read ? t.colors.surface.page : t.colors.surface.lavender }}>
              <View style={{ width: 40, height: 40, borderRadius: 999, backgroundColor: t.colors.surface.muted, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name={ICONS[n.type] ?? "notifications"} size={20} color={t.colors.accent.plum} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Body size="bodyLg" weight="700" color={t.colors.text.ink} numberOfLines={1} style={{ flex: 1 }}>{n.title}</Body>
                  {!n.read ? <View style={{ width: 9, height: 9, borderRadius: 999, backgroundColor: t.colors.brand.cta, marginLeft: 8 }} /> : null}
                </View>
                <Body size="bodySm">{n.body}</Body>
                <Body size="caption" style={{ marginTop: 2 }}>{timeAgo(n.createdAt)}</Body>
              </View>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
