import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { api, type Id } from "../../lib/api";
import { can } from "../../lib/auth";
import { codeMessage, errorMessage } from "../../lib/errors";
import { useT } from "../../lib/i18n";
import { useTheme } from "../../lib/theme";
import { LoadingBlock, useWorker } from "../../components/Gate";
import { Header } from "../../components/Header";
import { Notice } from "../../components/forms";
import { Body, Button, Card, Heading, Pill } from "../../components/ui";
import { SealScan } from "../../components/SealScan";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

type ScanState =
  | { kind: "dispense"; reservationId: Id<"reservations">; demoSeal: string | null }
  | { kind: "receive"; reservationId: Id<"reservations">; demoSeal: string | null }
  | { kind: "seal"; jobId: Id<"assemblyJobs">; tier: string };

/** A work row with a primary action. */
function WorkRow({
  title,
  sub,
  badge,
  actionLabel,
  actionIcon,
  onAction,
  busy,
  disabled,
  secondaryLabel,
  onSecondary,
}: {
  title: string;
  sub?: string | null;
  badge?: { label: string; icon: IconName } | null;
  actionLabel: string;
  actionIcon: IconName;
  onAction: () => void;
  busy?: boolean;
  disabled?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
}) {
  const t = useTheme();
  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <Heading level={3} style={{ flex: 1 }} numberOfLines={1}>{title}</Heading>
        {badge ? <Pill label={badge.label} icon={badge.icon} bg={t.colors.surface.muted} /> : null}
      </View>
      {sub ? <Body size="bodySm">{sub}</Body> : null}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button label={actionLabel} icon={actionIcon} onPress={onAction} loading={busy} disabled={disabled} style={{ flex: 1 }} />
        {secondaryLabel && onSecondary ? <Button label={secondaryLabel} variant="danger" onPress={onSecondary} disabled={disabled || busy} style={{ flex: 1 }} /> : null}
      </View>
    </Card>
  );
}

function Section({ icon, title, count, children }: { icon: IconName; title: string; count: number; children: React.ReactNode }) {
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

/**
 * Sealed-custody work at the node the signed-in person works at. The backend
 * decides which node that is and what may be done there; a sealed-only point
 * hands over and takes in closed bags and never opens one.
 */
export default function Station() {
  const t = useTheme();
  const { t: tr } = useT();
  const me = useWorker();
  const ctx = useQuery(api.fulfilment.nodeContext, {});
  const work = useQuery(api.fulfilment.nodeWork, {});
  const hub = ctx?.can?.assemble === true ? ctx.node : null;
  // Where a sealed kit can be sent: the hand-over points of this hub's own city,
  // nearest first (only needed at a hub that assembles).
  const nearby = useQuery(
    api.nodes.nearby,
    hub !== null && me.tenant !== null ? { tenantId: me.tenant._id, regionId: hub.serviceRegionId, origin: hub.geo } : "skip",
  );
  const points = nearby?.filter((point) => point._id !== hub?._id);

  const dispense = useMutation(api.fulfilment.dispense);
  const receive = useMutation(api.fulfilment.receiveAtNode);
  const seal = useMutation(api.fulfilment.seal);
  const stage = useMutation(api.fulfilment.stage);
  const qcOpen = useMutation(api.fulfilment.qcOpen);
  const qcComplete = useMutation(api.fulfilment.qcComplete);

  const [scan, setScan] = useState<ScanState | null>(null);
  const [staging, setStaging] = useState<Id<"assemblyJobs"> | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "info"; text: string } | null>(null);

  const node = ctx?.node ?? null;
  const caps = ctx?.can ?? null;
  // Opening and judging a returned kit is the servicing team's job, wherever it happens.
  const inspects = can(me, "servicing:manage");

  /** Run one action: one tap at a time, and a sentence when the backend refuses. */
  const run = async (key: string, action: () => Promise<{ tone: "success" | "info"; text: string } | { refused: string }>) => {
    if (busy !== null) return;
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      const outcome = await action();
      if ("refused" in outcome) setError(codeMessage(tr, outcome.refused));
      else setNotice(outcome);
    } catch (cause) {
      setError(errorMessage(tr, cause));
    } finally {
      setBusy(null);
    }
  };

  const onScanConfirm = (sealNumber: string) => {
    if (scan === null || node === null) return;
    const s = scan;
    setScan(null);
    if (s.kind === "dispense") {
      void run(s.reservationId, async () => {
        const result = await dispense({ reservationId: s.reservationId, sealNumberSeen: sealNumber });
        return result.ok ? { tone: "success", text: tr("wk_dispenseDone") } : { refused: result.code };
      });
    } else if (s.kind === "receive") {
      void run(s.reservationId, async () => {
        const result = await receive({ reservationId: s.reservationId, nodeId: node._id, sealNumberSeen: sealNumber });
        return result.integrity === "ok" ? { tone: "success", text: tr("wk_receiveDone") } : { tone: "info", text: tr("wk_receiveMismatch") };
      });
    } else {
      void run(s.jobId, async () => {
        await seal({ jobId: s.jobId, sealNumber, manifest: [{ name: s.tier }] });
        return { tone: "success", text: tr("wk_sealDone") };
      });
    }
  };

  const stageTo = (jobId: Id<"assemblyJobs">, point: { _id: Id<"nodes">; name: string }) => {
    setStaging(null);
    void run(jobId, async () => {
      await stage({ jobId, dispenseNodeId: point._id });
      return { tone: "success", text: tr("wk_stageDone", { name: point.name }) };
    });
  };

  const loading = ctx === undefined || work === undefined;
  const total = work === undefined ? 0 : work.toDispense.length + work.toReceive.length + work.toAssemble.length + (inspects ? work.toQc.length + work.inQc.length : 0);

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="station" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <Heading level={1} style={{ marginBottom: 4 }}>Your station</Heading>
        <Body style={{ marginBottom: 16 }}>Sealed-custody work at your node.</Body>

        {loading ? (
          <LoadingBlock />
        ) : !node || !caps ? (
          <Card style={{ alignItems: "center", paddingVertical: 40, gap: 8 }}>
            <Ionicons name="business-outline" size={40} color={t.colors.text.secondary} />
            <Heading level={3}>No node assigned</Heading>
            <Body style={{ textAlign: "center" }}>Ask your operator to assign you to a hub or spot to start handling kits.</Body>
          </Card>
        ) : (
          <>
            {/* Node identity + the cardinal trust rule */}
            <Card style={{ gap: 10, backgroundColor: node.trustTier === "trusted" ? t.colors.surface.lavender : t.colors.surface.muted }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <Heading level={2} style={{ flex: 1 }} numberOfLines={2}>{node.name}</Heading>
                <Pill
                  style={{ alignSelf: "center" }}
                  label={node.trustTier === "trusted" ? "Trusted hub" : "Sealed-only"}
                  icon={node.trustTier === "trusted" ? "shield-checkmark" : "lock-closed"}
                  bg={node.trustTier === "trusted" ? t.colors.success.pillBg : "#FBE2E0"}
                  color={node.trustTier === "trusted" ? t.colors.success.pillText : "#9A2C2C"}
                />
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {node.roles.map((r) => (
                  <Pill key={r} label={r.replace(/_/g, " ")} bg={t.colors.surface.page} color={t.colors.text.ink} />
                ))}
              </View>
              {!caps.open ? (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Ionicons name="lock-closed" size={16} color="#9A2C2C" />
                  <Body size="bodySm" weight="700" color="#9A2C2C" style={{ flex: 1 }}>
                    Never open a sealed kit here. Handle sealed units only — read the seal at every handover.
                  </Body>
                </View>
              ) : (
                <Body size="bodySm" weight="700" color={t.colors.success.text}>Trusted hub — kits are assembled, sealed, opened and inspected here.</Body>
              )}
            </Card>

            {error ? <Notice tone="error" style={{ marginTop: 12 }}>{error}</Notice> : null}
            {notice ? <Notice tone={notice.tone} style={{ marginTop: 12 }}>{notice.text}</Notice> : null}

            {/* Dispense (sealed handover) */}
            <Section icon="cube-outline" title="To hand over" count={work.toDispense.length}>
              {work.toDispense.map((j) => (
                <WorkRow
                  key={j.reservationId}
                  title={`${j.tierName} · ${j.customerName}`}
                  sub="Read the seal number off the bag, then hand the sealed bag to the traveller."
                  badge={j.hasOutboundSeal ? { label: "Sealed", icon: "ribbon-outline" } : null}
                  actionLabel="Read seal & hand over"
                  actionIcon="scan-outline"
                  busy={busy === j.reservationId}
                  disabled={busy !== null && busy !== j.reservationId}
                  onAction={() => setScan({ kind: "dispense", reservationId: j.reservationId, demoSeal: j.demoOutboundSeal })}
                />
              ))}
            </Section>

            {/* Receive sealed returns */}
            <Section icon="enter-outline" title="To receive" count={work.toReceive.length}>
              {work.toReceive.map((j) => (
                <WorkRow
                  key={j.reservationId}
                  title={`${j.tierName} · ${j.customerName}`}
                  sub="Read the traveller's return seal — do not open the bag."
                  badge={j.hasReturnSeal ? { label: "Sealed", icon: "ribbon-outline" } : null}
                  actionLabel="Read seal & receive"
                  actionIcon="scan-outline"
                  busy={busy === j.reservationId}
                  disabled={busy !== null && busy !== j.reservationId}
                  onAction={() => setScan({ kind: "receive", reservationId: j.reservationId, demoSeal: j.demoReturnSeal })}
                />
              ))}
            </Section>

            {/* Assemble + seal (trusted only) */}
            <Section icon="construct-outline" title="To assemble & seal" count={work.toAssemble.length}>
              {work.toAssemble.map((j) => (
                <WorkRow
                  key={j.jobId}
                  title={`${j.tierName}${j.sizeCode ? ` · ${j.sizeCode}` : ""}`}
                  sub={j.status === "sealed" ? "Sealed — send it to a hand-over point." : "Assemble the contents, then apply the seal and enter its number."}
                  badge={j.sealNumber ? { label: j.sealNumber, icon: "ribbon-outline" } : null}
                  actionLabel={j.status === "sealed" ? "Send to a point" : "Seal kit"}
                  actionIcon={j.status === "sealed" ? "send-outline" : "ribbon-outline"}
                  busy={busy === j.jobId}
                  disabled={busy !== null && busy !== j.jobId}
                  onAction={() => (j.status === "sealed" ? setStaging(j.jobId) : setScan({ kind: "seal", jobId: j.jobId, tier: j.tierName }))}
                />
              ))}
            </Section>

            {inspects ? (
              <>
                {/* QC — open sealed returns (trusted qc_hub only) */}
                <Section icon="search-outline" title="To inspect (QC)" count={work.toQc.length}>
                  {work.toQc.map((j) => (
                    <WorkRow
                      key={j.reservationId}
                      title={`${j.tierName} · ${j.customerName}`}
                      sub="Open the sealed return and inspect the contents."
                      actionLabel="Open at QC"
                      actionIcon="lock-open-outline"
                      busy={busy === j.reservationId}
                      disabled={busy !== null && busy !== j.reservationId}
                      onAction={() =>
                        run(j.reservationId, async () => {
                          await qcOpen({ reservationId: j.reservationId, qcNodeId: node._id });
                          return { tone: "success", text: tr("wk_qcOpened") };
                        })
                      }
                    />
                  ))}
                </Section>

                {/* QC — pass/fail decision */}
                <Section icon="checkmark-done-outline" title="QC decision" count={work.inQc.length}>
                  {work.inQc.map((j) => (
                    <WorkRow
                      key={j.reservationId}
                      title={`${j.tierName} · ${j.customerName}`}
                      sub="Inspected — pass to release the deposit, or fail for damage or loss."
                      actionLabel="Pass · release"
                      actionIcon="checkmark-circle"
                      busy={busy === j.reservationId}
                      disabled={busy !== null && busy !== j.reservationId}
                      onAction={() =>
                        run(j.reservationId, async () => {
                          await qcComplete({ reservationId: j.reservationId, passed: true });
                          return { tone: "success", text: tr("wk_qcPassed") };
                        })
                      }
                      secondaryLabel="Fail"
                      onSecondary={() =>
                        run(j.reservationId, async () => {
                          await qcComplete({ reservationId: j.reservationId, passed: false });
                          return { tone: "info", text: tr("wk_qcFailed") };
                        })
                      }
                    />
                  ))}
                </Section>
              </>
            ) : work.toQc.length + work.inQc.length > 0 ? (
              <Notice tone="info" style={{ marginTop: 16 }}>{tr("wk_qcElsewhere")}</Notice>
            ) : null}

            {total === 0 ? (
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
          title={scan.kind === "dispense" ? "Kit seal" : scan.kind === "receive" ? "Return seal" : "Apply seal"}
          subtitle={
            scan.kind === "dispense"
              ? "The handover goes ahead only if the number matches the one recorded when the kit was sealed."
              : scan.kind === "receive"
                ? "Enter the number on the traveller's return seal. The bag stays closed."
                : "Enter the number of the tamper seal you have just applied."
          }
          demoSeal={scan.kind === "seal" ? null : scan.demoSeal}
          confirmLabel={scan.kind === "dispense" ? "Confirm handover" : scan.kind === "receive" ? "Confirm receipt" : "Confirm seal"}
          onConfirm={onScanConfirm}
          onCancel={() => setScan(null)}
        />
      ) : null}

      {staging !== null ? (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(22,22,26,0.6)", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <Card style={{ width: "100%", maxWidth: 400, maxHeight: "80%", gap: 12, paddingVertical: 24 }}>
            <Heading level={2}>{tr("wk_stageTitle")}</Heading>
            <Body size="bodySm">{tr("wk_stageBody")}</Body>
            {points === undefined ? (
              <LoadingBlock />
            ) : points.length === 0 ? (
              <Notice tone="info">{tr("wk_stageNone")}</Notice>
            ) : (
              <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8 }}>
                {points.map((point) => (
                  <Pressable
                    key={point._id}
                    accessibilityRole="button"
                    accessibilityLabel={point.name}
                    onPress={() => stageTo(staging, point)}
                    style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: t.radii.tile, backgroundColor: t.colors.surface.muted }}
                  >
                    <Ionicons name={point.type === "locker" ? "lock-closed-outline" : "storefront-outline"} size={20} color={t.colors.accent.plum} />
                    <View style={{ flex: 1 }}>
                      <Body weight="700" color={t.colors.text.ink} numberOfLines={1}>{point.name}</Body>
                      <Body size="caption" numberOfLines={1}>{point.addressFormatted}</Body>
                    </View>
                    {point.distanceMeters !== null ? <Body size="caption" weight="700">{point.distanceMeters < 1000 ? `${point.distanceMeters} m` : `${(point.distanceMeters / 1000).toFixed(1)} km`}</Body> : null}
                    <Ionicons name="chevron-forward" size={18} color={t.colors.text.secondary} />
                  </Pressable>
                ))}
              </ScrollView>
            )}
            <Pressable onPress={() => setStaging(null)} accessibilityRole="button" style={{ alignSelf: "center", paddingVertical: 6 }}>
              <Body weight="700">{tr("cancel")}</Body>
            </Pressable>
          </Card>
        </View>
      ) : null}
    </View>
  );
}
