import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { api } from "../lib/api";
import { useTheme } from "../lib/theme";
import { useMe } from "../lib/session";
import { Header } from "../components/Header";
import { Body, Button, Card, Heading, Pill } from "../components/ui";
import { SealScan } from "../components/SealScan";

type ScanState =
  | { kind: "dispense"; reservationId: string; expected?: string | null; tier: string }
  | { kind: "receive"; reservationId: string; expected?: string | null; tier: string }
  | { kind: "seal"; jobId: string; tier: string };

/** A work row with a primary action. */
function WorkRow({
  title,
  sub,
  seal,
  actionLabel,
  actionIcon,
  onAction,
  secondaryLabel,
  onSecondary,
}: {
  title: string;
  sub?: string | null;
  seal?: string | null;
  actionLabel: string;
  actionIcon: React.ComponentProps<typeof Ionicons>["name"];
  onAction: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}) {
  const t = useTheme();
  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <Heading level={3} style={{ flex: 1 }} numberOfLines={1}>{title}</Heading>
        {seal ? <Pill label={seal} icon="ribbon-outline" bg={t.colors.surface.muted} /> : null}
      </View>
      {sub ? <Body size="bodySm" numberOfLines={1}>{sub}</Body> : null}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button label={actionLabel} icon={actionIcon} onPress={onAction} style={{ flex: 1 }} />
        {secondaryLabel && onSecondary ? (
          <Button label={secondaryLabel} variant="danger" onPress={onSecondary} style={{ flex: 1 }} />
        ) : null}
      </View>
    </Card>
  );
}

function Section({ icon, title, count, children }: { icon: React.ComponentProps<typeof Ionicons>["name"]; title: string; count: number; children: React.ReactNode }) {
  const t = useTheme();
  if (count === 0) return null;
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 }}>
        <Ionicons name={icon} size={18} color={t.colors.accent.plum} />
        <Heading level={2} style={{ flex: 1 }}>{title}</Heading>
        <Pill label={String(count)} bg={t.colors.surface.lavender} color={t.colors.brand.primary} />
      </View>
      {children}
    </View>
  );
}

export default function Station() {
  const t = useTheme();
  const agent = useMe();
  const ctx = useQuery(api.fulfilment.nodeContext, agent ? { agentId: agent._id } : "skip");
  const work = useQuery(api.fulfilment.nodeWork, agent ? { agentId: agent._id } : "skip");
  const nodes = useQuery(api.nodes.list, {});

  const dispense = useMutation(api.fulfilment.dispense);
  const receive = useMutation(api.fulfilment.receiveAtNode);
  const seal = useMutation(api.fulfilment.seal);
  const stage = useMutation(api.fulfilment.stage);
  const qcOpen = useMutation(api.fulfilment.qcOpen);
  const qcComplete = useMutation(api.fulfilment.qcComplete);

  const [scan, setScan] = useState<ScanState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const node = ctx?.node ?? null;
  const can = ctx?.can ?? null;
  const agentId = agent?._id;
  // A sealed_only hub can't stage; staging targets the first dispensing node.
  const dispenseTarget = (nodes ?? []).find((n: any) => n.canDispense)?._id;

  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try {
      await fn();
    } catch (e: any) {
      setError(e?.data?.message ?? e?.message ?? "That action was blocked.");
    }
  };

  const onScanConfirm = (sealNumber: string) => {
    if (!scan || !agentId) return;
    const s = scan;
    setScan(null);
    if (s.kind === "dispense") run(() => dispense({ actorUserId: agentId, reservationId: s.reservationId, sealNumberSeen: sealNumber }));
    else if (s.kind === "receive") run(() => receive({ actorUserId: agentId, reservationId: s.reservationId, nodeId: node!._id, sealNumberSeen: sealNumber }));
    else if (s.kind === "seal") run(() => seal({ actorUserId: agentId, jobId: s.jobId, sealNumber, manifest: [{ name: s.tier }] }));
  };

  const loading = agent === undefined || ctx === undefined || work === undefined;

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="station" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <Heading level={1} style={{ marginBottom: 4 }}>Your station</Heading>
        <Body style={{ marginBottom: 16 }}>Sealed-custody work at your node.</Body>

        {loading ? (
          <Body>Loading…</Body>
        ) : !node || !can ? (
          <Card style={{ alignItems: "center", paddingVertical: 40, gap: 8 }}>
            <Ionicons name="business-outline" size={40} color={t.colors.text.secondary} />
            <Heading level={3}>No node assigned</Heading>
            <Body style={{ textAlign: "center" }}>Ask your operator to assign you to a hub or spot to start handling kits.</Body>
          </Card>
        ) : (
          <>
            {/* Node identity + the cardinal trust rule */}
            <Card style={{ gap: 10, backgroundColor: node.trustTier === "trusted" ? t.colors.surface.lavender : t.colors.surface.muted }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Heading level={2} style={{ flex: 1 }} numberOfLines={1}>{node.name}</Heading>
                <Pill
                  label={node.trustTier === "trusted" ? "Trusted hub" : "Sealed-only"}
                  icon={node.trustTier === "trusted" ? "shield-checkmark" : "lock-closed"}
                  bg={node.trustTier === "trusted" ? t.colors.success.pillBg : "#FBE2E0"}
                  color={node.trustTier === "trusted" ? t.colors.success.pillText : "#9A2C2C"}
                />
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {(node.roles as string[]).map((r) => (
                  <Pill key={r} label={r.replace(/_/g, " ")} bg={t.colors.surface.page} color={t.colors.text.ink} />
                ))}
              </View>
              {!can.open ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Ionicons name="lock-closed" size={16} color="#9A2C2C" />
                  <Body size="bodySm" weight="700" color="#9A2C2C" style={{ flex: 1 }}>
                    Never open a sealed kit here. Handle sealed units only — scan the seal at every handover.
                  </Body>
                </View>
              ) : (
                <Body size="bodySm" weight="700" color={t.colors.success.text}>Trusted hub — you may assemble, seal, open and QC kits.</Body>
              )}
            </Card>

            {error ? (
              <Card style={{ marginTop: 12, flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: "#FBE2E0" }}>
                <Ionicons name="alert-circle" size={18} color="#9A2C2C" />
                <Body size="bodySm" weight="700" color="#9A2C2C" style={{ flex: 1 }}>{error}</Body>
              </Card>
            ) : null}

            {/* Dispense (sealed handover) */}
            <Section icon="cube-outline" title="To hand over" count={work.toDispense.length}>
              {work.toDispense.map((j: any) => (
                <WorkRow
                  key={j.reservationId}
                  title={`${j.tierName} · ${j.customerName}`}
                  sub="Scan the seal, then hand the sealed bag to the traveller."
                  seal={j.outboundSeal}
                  actionLabel="Scan & hand over"
                  actionIcon="scan-outline"
                  onAction={() => setScan({ kind: "dispense", reservationId: j.reservationId, expected: j.outboundSeal, tier: j.tierName })}
                />
              ))}
            </Section>

            {/* Receive sealed returns */}
            <Section icon="enter-outline" title="To receive" count={work.toReceive.length}>
              {work.toReceive.map((j: any) => (
                <WorkRow
                  key={j.reservationId}
                  title={`${j.tierName} · ${j.customerName}`}
                  sub="Confirm the customer's return seal — do not open the bag."
                  seal={j.returnSeal}
                  actionLabel="Scan & receive"
                  actionIcon="scan-outline"
                  onAction={() => setScan({ kind: "receive", reservationId: j.reservationId, expected: j.returnSeal, tier: j.tierName })}
                />
              ))}
            </Section>

            {/* Assemble + seal (trusted only) */}
            <Section icon="construct-outline" title="To assemble & seal" count={work.toAssemble.length}>
              {work.toAssemble.map((j: any) => (
                <WorkRow
                  key={j.jobId}
                  title={`${j.tierName}${j.sizeCode ? ` · ${j.sizeCode}` : ""}`}
                  sub={j.status === "sealed" ? "Sealed — stage to a dispensing point." : "Assemble the manifest, then apply + photograph the seal."}
                  seal={j.sealNumber}
                  actionLabel={j.status === "sealed" ? "Stage to point" : "Seal kit"}
                  actionIcon={j.status === "sealed" ? "send-outline" : "ribbon-outline"}
                  onAction={() =>
                    j.status === "sealed"
                      ? dispenseTarget
                        ? run(() => stage({ actorUserId: agentId!, jobId: j.jobId, dispenseNodeId: dispenseTarget }))
                        : setError("No dispensing point available to stage to.")
                      : setScan({ kind: "seal", jobId: j.jobId, tier: j.tierName })
                  }
                />
              ))}
            </Section>

            {/* QC — open sealed returns (trusted qc_hub only) */}
            <Section icon="search-outline" title="To inspect (QC)" count={work.toQc.length}>
              {work.toQc.map((j: any) => (
                <WorkRow
                  key={j.reservationId}
                  title={`${j.tierName} · ${j.customerName}`}
                  sub="Open the sealed return at QC and inspect the contents."
                  seal={j.returnSeal}
                  actionLabel="Open at QC"
                  actionIcon="lock-open-outline"
                  onAction={() => run(() => qcOpen({ actorUserId: agentId!, reservationId: j.reservationId, qcNodeId: node._id }))}
                />
              ))}
            </Section>

            {/* QC — pass/fail decision */}
            <Section icon="checkmark-done-outline" title="QC decision" count={work.inQc.length}>
              {work.inQc.map((j: any) => (
                <WorkRow
                  key={j.reservationId}
                  title={`${j.tierName} · ${j.customerName}`}
                  sub="Inspected — release the deposit on pass, or flag damage/loss."
                  actionLabel="Pass · release"
                  actionIcon="checkmark-circle"
                  onAction={() => run(() => qcComplete({ actorUserId: agentId!, reservationId: j.reservationId, passed: true }))}
                  secondaryLabel="Fail"
                  onSecondary={() => run(() => qcComplete({ actorUserId: agentId!, reservationId: j.reservationId, passed: false }))}
                />
              ))}
            </Section>

            {work.toDispense.length + work.toReceive.length + work.toAssemble.length + work.toQc.length + work.inQc.length === 0 ? (
              <Card style={{ alignItems: "center", paddingVertical: 40, gap: 8, marginTop: 12 }}>
                <Ionicons name="checkmark-done" size={40} color={t.colors.success.text} />
                <Heading level={3}>All clear</Heading>
                <Body>No sealed-custody work right now.</Body>
              </Card>
            ) : null}
          </>
        )}
      </ScrollView>

      {scan ? (
        <SealScan
          title={scan.kind === "dispense" ? "Scan kit seal" : scan.kind === "receive" ? "Scan return seal" : "Apply seal"}
          subtitle={
            scan.kind === "dispense"
              ? "Confirm the seal number on the bag matches before handing over."
              : scan.kind === "receive"
                ? "Confirm the customer's return seal — the bag stays closed."
                : "Enter the tamper-evident seal number you applied."
          }
          expected={scan.kind === "seal" ? null : scan.expected}
          confirmLabel={scan.kind === "dispense" ? "Confirm handover" : scan.kind === "receive" ? "Confirm receipt" : "Confirm seal"}
          onConfirm={onScanConfirm}
          onCancel={() => setScan(null)}
        />
      ) : null}
    </View>
  );
}
