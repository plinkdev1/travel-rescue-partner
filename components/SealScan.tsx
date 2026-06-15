import React, { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../lib/theme";
import { Body, Button, Card, Heading } from "./ui";

/**
 * Tamper-evident seal scan (PoC: the camera/QR is stubbed — the operator keys the
 * printed seal number). The backend re-checks the number against the kit's recorded
 * seal and BLOCKS the hop on a mismatch (lib/custody), so this is evidence capture,
 * not the trust boundary. Used for sealed dispense + sealed return-receipt.
 */
export function SealScan({
  title,
  subtitle,
  expected,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  subtitle?: string;
  expected?: string | null;
  confirmLabel: string;
  onConfirm: (sealNumber: string) => void;
  onCancel: () => void;
}) {
  const t = useTheme();
  const [seal, setSeal] = useState(expected ?? "");
  return (
    <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(22,22,26,0.6)", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <Card style={{ width: "100%", maxWidth: 360, gap: 14, paddingVertical: 24 }}>
        <Heading level={2}>{title}</Heading>
        {subtitle ? <Body size="bodySm">{subtitle}</Body> : null}
        <View style={{ alignItems: "center", paddingVertical: 8 }}>
          <View style={{ width: 150, height: 150, borderRadius: 16, backgroundColor: t.colors.surface.muted, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="scan-outline" size={110} color={t.colors.text.ink} />
          </View>
        </View>
        <View style={{ gap: 6 }}>
          <Body size="caption" weight="800" color={t.colors.text.secondary}>SEAL NUMBER</Body>
          <TextInput
            value={seal}
            onChangeText={setSeal}
            autoCapitalize="characters"
            placeholder="e.g. SEAL-7F3K"
            placeholderTextColor={t.colors.text.secondary}
            style={{ height: 50, borderRadius: 12, paddingHorizontal: 14, backgroundColor: t.colors.surface.muted, color: t.colors.text.ink, fontWeight: "700", letterSpacing: 1 }}
          />
        </View>
        <Button label={confirmLabel} icon="shield-checkmark" onPress={() => seal.trim() && onConfirm(seal.trim())} disabled={!seal.trim()} />
        <Pressable onPress={onCancel} style={{ alignSelf: "center", paddingVertical: 6 }}>
          <Body weight="700">Cancel</Body>
        </Pressable>
      </Card>
    </View>
  );
}
