import React, { useRef, useState } from "react";
import { Image, Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "convex/react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "../lib/api";
import { APP } from "../lib/app";
import { useT } from "../lib/i18n";
import { useTheme, useBrand } from "../lib/theme";
import { Body, Button, Heading } from "../components/ui";
import { useAppStore } from "../store/appStore";

export default function Onboarding() {
  const t = useTheme();
  const router = useRouter();
  const brand = useBrand();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { t: tr } = useT();
  const slides = useQuery(api.content.onboarding, { app: APP.key });
  const [idx, setIdx] = useState(0);
  const ref = useRef<ScrollView>(null);
  const setDone = useAppStore((s) => s.setOnboardingComplete);
  const finish = () => {
    setDone(true);
    router.replace("/"); // the entry point decides: sign-in, or this person's first screen
  };

  if (slides === undefined) {
    return (
      <View style={{ flex: 1, backgroundColor: t.colors.brand.primary, alignItems: "center", justifyContent: "center" }}>
        <Heading level={0} color="#FFFFFF">{brand} {tr(`wk_role_${APP.key}`)}</Heading>
      </View>
    );
  }
  const isLast = idx >= slides.length - 1;
  const next = () => {
    if (isLast) return finish();
    const n = idx + 1;
    ref.current?.scrollTo({ x: n * width, animated: true });
    setIdx(n);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <View style={{ position: "absolute", top: insets.top + 8, right: 16, zIndex: 5 }}>
        <Pressable onPress={finish} accessibilityRole="button"><Body weight="700">{tr("skip")}</Body></Pressable>
      </View>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(e) => setIdx(Math.round(e.nativeEvent.contentOffset.x / width))} style={{ flex: 1 }}>
        {slides.map((s) => (
          <View key={s._id} style={{ width, flex: 1, paddingTop: insets.top + 60, paddingHorizontal: 28 }}>
            <View style={{ height: 300, borderRadius: t.radii.card, overflow: "hidden", backgroundColor: t.colors.surface.lavender }}>
              {s.imageUrl ? <Image source={{ uri: s.imageUrl }} style={{ width: "100%", height: "100%" }} /> : null}
            </View>
            <Heading level={1} style={{ marginTop: 32 }}>{s.title}</Heading>
            <Body size="bodyLg" style={{ marginTop: 12 }}>{s.body}</Body>
          </View>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 28, paddingBottom: insets.bottom + 24, gap: 20 }}>
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 8 }}>
          {slides.map((s, i) => (
            <View key={s._id} style={{ width: i === idx ? 22 : 8, height: 8, borderRadius: 999, backgroundColor: i === idx ? t.colors.brand.cta : t.colors.surface.muted }} />
          ))}
        </View>
        <Button label={isLast ? tr("getStarted") : tr("continue")} onPress={next} />
      </View>
    </View>
  );
}
