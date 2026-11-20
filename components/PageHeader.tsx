import React from "react";
import { View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useT } from "../lib/i18n";
import { useTheme } from "../lib/theme";
import { Heading, IconButton } from "./ui";

/**
 * Back header for the screens reached from another screen (a job, notifications,
 * account). `fallback` is where "back" goes when the screen was opened directly
 * — from a link or a reload — and there is nothing to go back to.
 */
export function PageHeader({ title, fallback = "/", right }: { title: string; fallback?: Href; right?: React.ReactNode }) {
  const t = useTheme();
  const { t: tr } = useT();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const back = () => (router.canGoBack() ? router.back() : router.replace(fallback));
  return (
    <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 10, flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: t.colors.surface.page, zIndex: 10 }}>
      <IconButton icon="arrow-back" label={tr("wk_back")} onPress={back} border={t.colors.surface.muted} />
      <Heading level={2} numberOfLines={1} style={{ flex: 1 }}>
        {title}
      </Heading>
      {right}
    </View>
  );
}
