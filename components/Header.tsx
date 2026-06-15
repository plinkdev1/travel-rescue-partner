import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "convex/react";
import { api } from "../lib/api";
import { useTheme, useBrand } from "../lib/theme";

type IconName = React.ComponentProps<typeof Ionicons>["name"];
const NAV: { key: string; route: Href; icon: IconName }[] = [
  { key: "queue", route: "/queue", icon: "list" },
  { key: "station", route: "/station", icon: "cube-outline" },
  { key: "earnings", route: "/earnings", icon: "wallet-outline" },
  { key: "settings", route: "/settings", icon: "person-outline" },
];

export function Header({ active }: { active: string }) {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const brand = useBrand();
  const agent = useQuery(api.users.getDemoAgent, {});
  const unread = useQuery(api.notifications.unreadCount, agent ? { userId: agent._id } : "skip") ?? 0;
  return (
    <View style={{ backgroundColor: t.colors.brand.primary, paddingTop: insets.top + 10, paddingBottom: 14, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", zIndex: 20 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View style={{ width: 30, height: 30, borderRadius: 999, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="navigate" size={16} color={t.colors.brand.primary} />
        </View>
        <Text style={{ color: "#FFFFFF", fontSize: 20, fontWeight: "900", fontFamily: t.typography.fontFamily.display }}>{brand.toLowerCase()} <Text style={{ color: t.colors.surface.lavender, fontWeight: "700" }}>agent</Text></Text>
      </View>
      <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
        <Pressable onPress={() => router.push("/notifications")} style={{ width: 42, height: 42, borderRadius: 999, alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
          {unread > 0 ? (
            <View style={{ position: "absolute", top: 6, right: 6, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 999, backgroundColor: "#FF4D4F", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: "#FFFFFF", fontSize: 10, fontWeight: "800" }}>{unread > 9 ? "9+" : unread}</Text>
            </View>
          ) : null}
        </Pressable>
        {NAV.map((n) => (
          <Pressable key={n.key} onPress={() => router.replace(n.route)} style={{ width: 42, height: 42, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundColor: n.key === active ? t.colors.brand.primaryPressed : "transparent" }}>
            <Ionicons name={n.icon} size={22} color="#FFFFFF" />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
