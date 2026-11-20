import React from "react";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "convex/react";
import { api } from "../lib/api";
import { useMe } from "../lib/session";
import { useTheme, useBrand } from "../lib/theme";

type IconName = React.ComponentProps<typeof Ionicons>["name"];
const NAV: { key: string; route: Href; icon: IconName; label: string }[] = [
  { key: "queue", route: "/queue", icon: "list", label: "Queue" },
  { key: "station", route: "/station", icon: "cube-outline", label: "Station" },
  { key: "earnings", route: "/earnings", icon: "wallet-outline", label: "Earnings" },
  { key: "settings", route: "/settings", icon: "person-outline", label: "Profile and settings" },
];
const ROLE = "agent";

/** Header metrics: 44pt targets (bell + tabs) with a 2pt gap. */
const NAV_SIZE = 44;
const NAV_GAP = 2;
const H_PADDING = 16;
const BRAND_MARK = 30;
const BRAND_GAP = 8;
// Average advance of the display face at heavy weights, as a fraction of font size.
const CHAR_W = 0.56;

/**
 * Fit "<brand> <role>" into whatever width the nav leaves over, so a long
 * white-label name can never push a tab off-screen: one line while legible,
 * then brand over role, then the role alone, then just the mark.
 */
function fitTitle(brand: string, available: number): { brand: string | null; size: number; stacked: boolean } | null {
  if (available <= 0) return null;
  const sizeFor = (chars: number) => Math.floor(available / (Math.max(chars, 1) * CHAR_W));
  const single = sizeFor(brand.length + 1 + ROLE.length);
  if (single >= 16) return { brand, size: Math.min(20, single), stacked: false };
  const stacked = sizeFor(Math.max(brand.length, ROLE.length));
  if (stacked >= 11) return { brand, size: Math.min(16, stacked), stacked: true };
  const roleOnly = sizeFor(ROLE.length);
  return roleOnly >= 12 ? { brand: null, size: Math.min(18, roleOnly), stacked: false } : null;
}

export function Header({ active }: { active: string }) {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const brand = useBrand().toLowerCase();
  // The badge belongs to whoever is signed in — not the seeded demo account.
  const me = useMe();
  const unread = useQuery(api.notifications.unreadCount, me ? { userId: me._id } : "skip") ?? 0;

  const navWidth = (NAV.length + 1) * NAV_SIZE + NAV.length * NAV_GAP;
  const title = fitTitle(brand, width - H_PADDING * 2 - navWidth - BRAND_GAP - BRAND_MARK - BRAND_GAP);
  const brandStyle = { color: "#FFFFFF", fontWeight: "900" as const, fontFamily: t.typography.fontFamily.display };
  const roleStyle = { color: t.colors.surface.lavender, fontWeight: "700" as const, fontFamily: t.typography.fontFamily.display };

  return (
    <View style={{ backgroundColor: t.colors.brand.primary, paddingTop: insets.top + 10, paddingBottom: 14, paddingHorizontal: H_PADDING, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: BRAND_GAP, zIndex: 20 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: BRAND_GAP, flexShrink: 1, minWidth: 0 }}>
        <View style={{ width: BRAND_MARK, height: BRAND_MARK, borderRadius: 999, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Ionicons name="navigate" size={16} color={t.colors.brand.primary} />
        </View>
        {title ? (
          <View style={{ flexShrink: 1, minWidth: 0 }} accessibilityRole="header">
            {title.stacked ? (
              <>
                <Text numberOfLines={1} style={{ ...brandStyle, fontSize: title.size, lineHeight: title.size + 1 }}>{title.brand}</Text>
                <Text numberOfLines={1} style={{ ...roleStyle, fontSize: title.size, lineHeight: title.size + 1 }}>{ROLE}</Text>
              </>
            ) : (
              <Text numberOfLines={1} style={{ ...brandStyle, fontSize: title.size }}>
                {title.brand ? `${title.brand} ` : ""}
                <Text style={roleStyle}>{ROLE}</Text>
              </Text>
            )}
          </View>
        ) : null}
      </View>
      <View style={{ flexDirection: "row", gap: NAV_GAP, alignItems: "center", flexShrink: 0 }}>
        <Pressable
          onPress={() => router.push("/notifications")}
          accessibilityRole="button"
          accessibilityLabel={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
          style={{ width: NAV_SIZE, height: NAV_SIZE, borderRadius: 999, alignItems: "center", justifyContent: "center" }}
        >
          <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
          {unread > 0 ? (
            <View style={{ position: "absolute", top: 6, right: 6, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 999, backgroundColor: "#FF4D4F", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: "#FFFFFF", fontSize: 10, fontWeight: "800" }}>{unread > 9 ? "9+" : unread}</Text>
            </View>
          ) : null}
        </Pressable>
        {NAV.map((n) => (
          <Pressable
            key={n.key}
            onPress={() => router.replace(n.route)}
            accessibilityRole="tab"
            accessibilityLabel={n.label}
            accessibilityState={{ selected: n.key === active }}
            style={{ width: NAV_SIZE, height: NAV_SIZE, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundColor: n.key === active ? t.colors.brand.primaryPressed : "transparent" }}
          >
            <Ionicons name={n.icon} size={22} color="#FFFFFF" />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
