/**
 * Invitations waiting for the signed-in person's e-mail address. Accepting one
 * is what gives an account its work: nobody can give themselves a role.
 */
import React, { useState } from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "convex/react";
import { api, type Id } from "../lib/api";
import { errorMessage } from "../lib/errors";
import { useT } from "../lib/i18n";
import type { Catalogue } from "../lib/locale";
import { useTheme } from "../lib/theme";
import { Notice } from "./forms";
import { Body, Button, Card, Heading } from "./ui";

export function Invitations() {
  const t = useTheme();
  const { t: tr } = useT();
  const invitations = useQuery(api.invitations.mine, {});
  const accept = useMutation(api.invitations.accept);
  const decline = useMutation(api.invitations.decline);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<string | null>(null);

  /** A catalogue entry whose key is built from a value the backend sent; falls back to that value. */
  const named = (prefix: string, value: string) => {
    const key = `${prefix}${value}` as keyof Catalogue;
    const text = tr(key);
    return text === key ? value : text;
  };

  const act = async (invitationId: Id<"invitations">, action: "accept" | "decline") => {
    if (busy !== null) return;
    setBusy(invitationId);
    setError(null);
    try {
      if (action === "accept") {
        const result = await accept({ invitationId });
        setAccepted(tr("ac_invitationAccepted", { app: named("wk_app_", result.app) }));
      } else {
        await decline({ invitationId });
      }
    } catch (cause) {
      setError(errorMessage(tr, cause));
    } finally {
      setBusy(null);
    }
  };

  if (accepted !== null) return <Notice tone="success">{accepted}</Notice>;
  if (invitations === undefined || invitations.length === 0) return null;
  return (
    <View style={{ gap: 10 }}>
      {invitations.map((invitation) => {
        const roles = [...invitation.roles.map((role) => named("wk_roleName_", role)), ...invitation.customRoleKeys].join(", ");
        return (
          <Card key={invitation._id} style={{ gap: 10, backgroundColor: t.colors.surface.lavender }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="mail-open-outline" size={20} color={t.colors.accent.plum} />
              <Heading level={3}>{tr("ac_invitations")}</Heading>
            </View>
            <Body color={t.colors.text.ink}>{tr("ac_invitationBody", { brand: invitation.tenantName, roles })}</Body>
            {invitation.blocked !== null ? <Notice tone="error">{named("ac_invitationBlocked_", invitation.blocked)}</Notice> : null}
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button label={tr("ac_accept")} onPress={() => act(invitation._id, "accept")} loading={busy === invitation._id} disabled={invitation.blocked !== null} style={{ flex: 1, height: 46 }} />
              <Button label={tr("ac_decline")} variant="secondary" onPress={() => act(invitation._id, "decline")} disabled={busy !== null} style={{ flex: 1, height: 46 }} />
            </View>
          </Card>
        );
      })}
      {error ? <Notice tone="error">{error}</Notice> : null}
    </View>
  );
}
