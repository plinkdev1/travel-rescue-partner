import React, { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useT } from "../lib/i18n";
import { useTheme } from "../lib/theme";
import { Notice, TextLink } from "./forms";
import { Body, Button, Card, Heading } from "./ui";

/**
 * Reading a tamper seal at a handover.
 *
 * The person holding the bag reads the number off the seal and enters it; the
 * backend compares it with the number on file and blocks the hop on a mismatch.
 * The app is never told the number on file — if it were shown here, "the seal
 * matches" would be a tap rather than a check.
 *
 * The one exception is the shared demo account, which has no bag to read: the
 * backend sends it the number as a stand-in (`demoSeal`), shown as such.
 * Camera scanning arrives with the phone builds; until then the number is typed.
 */
export function SealScan({
  title,
  subtitle,
  demoSeal,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  subtitle?: string;
  /** Demo accounts only: what the seal on the bag would read. */
  demoSeal?: string | null;
  confirmLabel: string;
  onConfirm: (sealNumber: string) => void;
  onCancel: () => void;
}) {
  const t = useTheme();
  const { t: tr } = useT();
  const [seal, setSeal] = useState("");
  const entered = seal.trim();
  return (
    <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(22,22,26,0.6)", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <Card style={{ width: "100%", maxWidth: 360, gap: 14, paddingVertical: 24 }}>
        <Heading level={2}>{title}</Heading>
        {subtitle ? <Body size="bodySm">{subtitle}</Body> : null}
        <View style={{ alignItems: "center", paddingVertical: 4 }}>
          <View style={{ width: 120, height: 120, borderRadius: 16, backgroundColor: t.colors.surface.muted, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="scan-outline" size={84} color={t.colors.text.ink} />
          </View>
        </View>
        <View style={{ gap: 6 }}>
          <Body size="caption" weight="800" color={t.colors.text.secondary}>{tr("wk_sealNumber").toUpperCase()}</Body>
          <TextInput
            value={seal}
            onChangeText={setSeal}
            autoCapitalize="characters"
            autoCorrect={false}
            autoFocus
            accessibilityLabel={tr("wk_sealNumber")}
            placeholder="SEAL-7F3K"
            placeholderTextColor={t.colors.text.secondary}
            maxLength={40}
            onSubmitEditing={() => entered.length >= 3 && onConfirm(entered)}
            style={{ height: 50, borderRadius: 12, paddingHorizontal: 14, backgroundColor: t.colors.surface.muted, color: t.colors.text.ink, fontWeight: "700", letterSpacing: 1 }}
          />
          <Body size="caption">{tr("wk_sealTypeHint")}</Body>
        </View>
        {demoSeal ? (
          <Notice tone="info">
            <Body size="bodySm" color={t.colors.accent.plum}>{tr("wk_sealDemo", { seal: demoSeal })}</Body>
            <TextLink align="left" label={tr("wk_sealDemoUse")} onPress={() => setSeal(demoSeal)} />
          </Notice>
        ) : null}
        <Button label={confirmLabel} icon="shield-checkmark" onPress={() => onConfirm(entered)} disabled={entered.length < 3} />
        <Pressable onPress={onCancel} accessibilityRole="button" style={{ alignSelf: "center", paddingVertical: 6 }}>
          <Body weight="700">{tr("cancel")}</Body>
        </Pressable>
      </Card>
    </View>
  );
}
