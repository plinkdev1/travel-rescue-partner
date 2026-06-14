import React from "react";
import { ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { api } from "../lib/api";
import { useTheme } from "../lib/theme";
import { useT } from "../lib/i18n";
import { useMe } from "../lib/session";
import { Header } from "../components/Header";
import { Body, Card, Heading } from "../components/ui";
import { formatMoney } from "../lib/format";

export default function Earnings() {
  const t = useTheme();
  const { t: tr } = useT();
  const agent = useMe();
  const e = useQuery(api.partner.earnings, agent ? { agentId: agent._id } : "skip");

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="earnings" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Heading level={1} style={{ marginBottom: 16 }}>{tr("earnings")}</Heading>
        {!e ? (
          <Body>Loading…</Body>
        ) : (
          <View style={{ gap: 14 }}>
            <Card style={{ backgroundColor: t.colors.brand.primary, gap: 4 }}>
              <Body size="bodySm" color={t.colors.surface.lavender}>Total earned</Body>
              <Heading level={0} color="#FFFFFF">
                {e.byCurrency.length ? formatMoney(e.byCurrency[0].amountMinor, e.byCurrency[0].currency) : formatMoney(0, "EUR")}
              </Heading>
              {e.byCurrency.length > 1 ? (
                <Body color={t.colors.surface.lavender}>{e.byCurrency.slice(1).map((c: any) => formatMoney(c.amountMinor, c.currency)).join(" · ")}</Body>
              ) : null}
            </Card>
            <View style={{ flexDirection: "row", gap: 14 }}>
              <Card style={{ flex: 1, gap: 2 }}>
                <Ionicons name="checkmark-done-circle-outline" size={24} color={t.colors.success.text} />
                <Heading level={2}>{e.jobsCompleted}</Heading>
                <Body size="bodySm">Jobs completed</Body>
              </Card>
              <Card style={{ flex: 1, gap: 2 }}>
                <Ionicons name="trending-up-outline" size={24} color={t.colors.accent.plum} />
                <Heading level={2}>{e.takeRatePct}%</Heading>
                <Body size="bodySm">Your take rate</Body>
              </Card>
            </View>
            <Card style={{ gap: 8 }}>
              <Heading level={3}>Per currency</Heading>
              {e.byCurrency.length === 0 ? (
                <Body size="bodySm">No earnings yet — accept a job to get started.</Body>
              ) : (
                e.byCurrency.map((c: any) => (
                  <View key={c.currency} style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Body color={t.colors.text.ink} weight="600">{c.currency}</Body>
                    <Body color={t.colors.text.ink} weight="800">{formatMoney(c.amountMinor, c.currency)}</Body>
                  </View>
                ))
              )}
            </Card>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
