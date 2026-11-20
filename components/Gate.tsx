/**
 * The door to the working part of the app. Every screen under `app/(work)` is
 * rendered inside `WorkGate`, which lets through only a signed-in account that
 * has work here:
 *
 *  - while the stored session is being read: a spinner;
 *  - signed out: the sign-in screen (coming back to where the person was going);
 *  - signed in, but without this app's permission: an explanation, any
 *    invitation waiting for the address, and a way to switch accounts;
 *  - otherwise: the screen, with the account available through `useWorker()`.
 *
 * This shapes what the app shows. It is not the protection: the backend decides
 * every call from the session, whatever the app displays.
 */
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect, usePathname } from "expo-router";
import { useAuthActions } from "@convex-dev/auth/react";
import { APP } from "../lib/app";
import { useSession, worksHere, type Me } from "../lib/auth";
import { useT } from "../lib/i18n";
import { rememberReturnTo } from "../lib/nav";
import { useTheme } from "../lib/theme";
import { AuthShell } from "./AuthShell";
import { Invitations } from "./Invitations";
import { Notice } from "./forms";
import { Body, Button } from "./ui";

const WorkerContext = createContext<Me | null>(null);

/** The signed-in account. Available to every screen under `app/(work)`. */
export function useWorker(): Me {
  const me = useContext(WorkerContext);
  if (me === null) throw new Error("useWorker() is only available to the screens inside app/(work).");
  return me;
}

/** A spinner that fills the screen. */
export function LoadingScreen() {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: t.colors.surface.page }} accessibilityRole="progressbar">
      <ActivityIndicator size="large" color={t.colors.brand.cta} />
    </View>
  );
}

/** A spinner for part of a screen that is still loading. */
export function LoadingBlock() {
  const t = useTheme();
  return (
    <View style={{ paddingVertical: 48, alignItems: "center" }} accessibilityRole="progressbar">
      <ActivityIndicator color={t.colors.brand.cta} />
    </View>
  );
}

function ToSignIn({ from }: { from: string | null }) {
  useEffect(() => {
    if (from !== null) rememberReturnTo(from);
  }, [from]);
  return <Redirect href="/signin" />;
}

/** Signed in, but this account has not been given work in this app. */
function NoAccess({ me }: { me: Me }) {
  const { t: tr } = useT();
  const { signOut } = useAuthActions();
  const [leaving, setLeaving] = useState(false);
  const switchAccount = async () => {
    setLeaving(true);
    try {
      await signOut(); // the gate then shows the sign-in screen
    } finally {
      setLeaving(false);
    }
  };
  return (
    <AuthShell title={tr("wk_noAccessTitle")}>
      <Notice tone="info">{tr("wk_noAccessBody", { email: me.email ?? me.name ?? "", app: tr(`wk_app_${APP.key}`) })}</Notice>
      {me.pendingInvitations > 0 ? <Body>{tr("wk_noAccessInvited")}</Body> : null}
      <Invitations />
      <Button label={tr("wk_otherAccount")} icon="swap-horizontal-outline" variant="secondary" onPress={switchAccount} loading={leaving} />
    </AuthShell>
  );
}

export function WorkGate({ children }: { children: React.ReactNode }) {
  const session = useSession();
  const pathname = usePathname();
  // Someone who opens a link while signed out comes back to it after signing in.
  // Someone who signed out from inside the app does not: they chose to leave.
  const wasSignedIn = useRef(false);
  if (session.status === "signedIn") wasSignedIn.current = true;

  if (session.status === "loading") return <LoadingScreen />;
  if (session.status === "signedOut") return <ToSignIn from={wasSignedIn.current ? null : pathname} />;
  if (!worksHere(session.user)) return <NoAccess me={session.user} />;
  return <WorkerContext.Provider value={session.user}>{children}</WorkerContext.Provider>;
}
