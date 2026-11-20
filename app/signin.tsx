/**
 * Sign in to work.
 *
 * Ways in: an e-mail address with a password, a link e-mailed to that address,
 * Google or Apple where the deployment has them configured, and — where the
 * deployment allows it — the shared demo accounts.
 *
 * Anyone can create an account here, but an account only has work in this app
 * once the operator has invited its address and the person has accepted. So a
 * new account lands on the "no work yet" screen, where the invitation waits.
 */
import React, { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useSignInWithEmailPassword, useSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react";
import { useSendEmailMagicLink } from "@convex-dev/auth/methods/email-magic-link/react";
import { useOauth, useSignInWithGoogle } from "@convex-dev/auth/methods/google/react";
import { useSignInWithApple } from "@convex-dev/auth/methods/apple/react";
import { api } from "../lib/api";
import { APP } from "../lib/app";
import { authApi, useSession } from "../lib/auth";
import { errorMessage, userErrorMessage, type UserError } from "../lib/errors";
import { useT } from "../lib/i18n";
import { rememberReturnTo, safePath, takeReturnTo } from "../lib/nav";
import { useTheme } from "../lib/theme";
import { AuthShell } from "../components/AuthShell";
import { Field, Notice, Segmented, TextLink } from "../components/forms";
import { Body, Button } from "../components/ui";

type Mode = "signIn" | "create";
type Sent = { kind: "verify" | "link"; email: string } | null;
type DemoRole = (typeof APP.demos)[number]["role"];

const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export default function SignIn() {
  const t = useTheme();
  const router = useRouter();
  const { t: tr } = useT();
  const params = useLocalSearchParams<{ next?: string; mode?: string; invited?: string; email?: string }>();
  const invitedEmail = params.invited === "1" && typeof params.email === "string" && looksLikeEmail(params.email) ? params.email.trim().toLowerCase() : null;

  const session = useSession();
  const providers = useQuery(api.auth.providers, {});
  const { signIn, pending: signingIn } = useSignInWithEmailPassword(authApi);
  const { signUp, pending: signingUp } = useSignUpWithEmailPassword(authApi);
  const { sendMagicLink, pending: sendingLink } = useSendEmailMagicLink(authApi);
  const google = useSignInWithGoogle(api.auth);
  const apple = useSignInWithApple(api.auth);
  const { flowError } = useOauth();
  const signInDemo = useMutation(api.auth.signInDemo);
  const { setSession } = useAuthActions();

  const [mode, setMode] = useState<Mode>(params.mode === "create" || invitedEmail !== null ? "create" : "signIn");
  const [withLink, setWithLink] = useState(false);
  const [email, setEmail] = useState(invitedEmail ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent>(null);
  const [resent, setResent] = useState(false);
  const [other, setOther] = useState<"google" | "apple" | DemoRole | null>(null);
  const busy = signingIn || signingUp || sendingLink || other !== null;

  // Come back to where the person was going (a job opened from a notification, say).
  useEffect(() => {
    const next = safePath(params.next);
    if (next !== null) rememberReturnTo(next);
  }, [params.next]);

  // Signed in — by this screen, by another tab, or by returning from Google/Apple.
  useEffect(() => {
    if (session.status === "signedIn") router.replace(takeReturnTo());
  }, [session.status, router]);

  const fail = (userError: UserError) => setError(userErrorMessage(tr, userError));

  const submit = async () => {
    if (busy) return;
    setError(null);
    setResent(false);
    const address = email.trim();
    if (!looksLikeEmail(address)) {
      setError(tr("err_INVALID_EMAIL"));
      return;
    }
    if (withLink) {
      const result = await sendMagicLink({ email: address });
      if (result.success) setSent({ kind: "link", email: address });
      else fail(result.userError);
      return;
    }
    if (mode === "create") {
      const result = await signUp({ email: address, password });
      if (result.success) setSent({ kind: "verify", email: address });
      else if (result.userError.error === "EMAIL_TAKEN") {
        // The address has an account: this is a sign-in.
        setMode("signIn");
        fail(result.userError);
      } else fail(result.userError);
      return;
    }
    const result = await signIn({ email: address, password });
    if (result.status === "error") fail(result.userError);
  };

  const resend = async () => {
    if (sent === null || busy) return;
    setError(null);
    const result = sent.kind === "link" ? await sendMagicLink({ email: sent.email }) : await signUp({ email: sent.email, password });
    if (result.success) setResent(true);
    else fail(result.userError);
  };

  const withProvider = async (provider: "google" | "apple") => {
    if (busy) return;
    setError(null);
    setOther(provider);
    const result = await (provider === "google" ? google : apple).signIn();
    // On success the browser has already left for the provider.
    if (result.status === "error") {
      fail(result.userError);
      setOther(null);
    }
  };

  const tryDemo = async (role: DemoRole) => {
    if (busy) return;
    setError(null);
    setOther(role);
    try {
      const result = await signInDemo({ role });
      if (result.status === "complete") await setSession(result.tokens);
      else fail(result.userError);
    } catch (cause) {
      setError(errorMessage(tr, cause));
    } finally {
      setOther(null);
    }
  };

  if (sent !== null) {
    return (
      <AuthShell title={tr("au_checkInbox")}>
        <Notice tone="info">
          <Body color={t.colors.accent.plum}>{tr(sent.kind === "link" ? "au_checkInboxLink" : "au_checkInboxVerify", { email: sent.email })}</Body>
          <Body size="bodySm" color={t.colors.accent.plum} style={{ marginTop: 6 }}>
            {tr("au_sameDevice")}
          </Body>
        </Notice>
        {error ? <Notice tone="error">{error}</Notice> : null}
        {resent ? <Notice tone="success">{tr("au_resent")}</Notice> : null}
        <Button label={tr("au_resend")} icon="refresh" variant="secondary" onPress={resend} loading={signingUp || sendingLink} />
        <TextLink
          label={tr("au_useDifferentEmail")}
          onPress={() => {
            setSent(null);
            setError(null);
            setResent(false);
          }}
        />
      </AuthShell>
    );
  }

  const creating = mode === "create";
  const oauthOnThisPlatform = Platform.OS === "web"; // the providers' native flows arrive with the native builds
  const showGoogle = providers?.google === true && oauthOnThisPlatform;
  const showApple = providers?.apple === true && oauthOnThisPlatform;
  const demos = providers?.demo === true ? APP.demos.filter((demo) => providers.demoRoles.includes(demo.role)) : [];
  const flowErrorText = flowError === null ? null : userErrorMessage(tr, flowError);

  return (
    <AuthShell title={creating ? tr("au_createTitle") : tr("wk_signInTitle")} subtitle={creating ? tr("wk_createSubtitle") : tr(`wk_signInSubtitle_${APP.key}`)}>
      {invitedEmail !== null ? <Notice tone="info">{tr("au_invited", { email: invitedEmail })}</Notice> : null}

      <Segmented<Mode>
        value={mode}
        onChange={(next) => {
          setMode(next);
          setError(null);
        }}
        options={[
          { value: "signIn", label: tr("au_signIn") },
          { value: "create", label: tr("au_createAccount") },
        ]}
      />
      {creating && invitedEmail === null ? <Body size="bodySm">{tr("wk_createNote")}</Body> : null}

      <View style={{ gap: 14 }}>
        <Field
          label={tr("au_email")}
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          placeholder={tr("au_emailPlaceholder")}
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          inputMode="email"
          returnKeyType={withLink ? "send" : "next"}
          onSubmitEditing={withLink ? submit : undefined}
        />
        {!withLink ? (
          <Field
            label={tr("au_password")}
            icon="lock-closed-outline"
            secret
            value={password}
            onChangeText={setPassword}
            hint={creating ? tr("au_passwordHint") : undefined}
            autoComplete={creating ? "new-password" : "current-password"}
            textContentType={creating ? "newPassword" : "password"}
            returnKeyType="go"
            onSubmitEditing={submit}
          />
        ) : null}
        {error ?? flowErrorText ? <Notice tone="error">{error ?? flowErrorText ?? ""}</Notice> : null}
        <Button
          label={withLink ? tr("au_sendLink") : creating ? tr("au_createAccount") : tr("au_signIn")}
          icon={withLink ? "paper-plane-outline" : undefined}
          onPress={submit}
          loading={signingIn || signingUp || sendingLink}
          disabled={other !== null}
        />
        <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", gap: 4 }}>
          <TextLink
            align="left"
            label={withLink ? tr("au_usePasswordInstead") : tr("au_emailLinkInstead")}
            onPress={() => {
              setWithLink((v) => !v);
              setError(null);
            }}
          />
          {!withLink && !creating ? (
            <TextLink align="left" label={tr("au_forgot")} onPress={() => router.push({ pathname: "/auth/forgot", params: looksLikeEmail(email) ? { email: email.trim() } : {} })} />
          ) : null}
        </View>
      </View>

      {showGoogle || showApple || demos.length > 0 ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: t.colors.surface.muted }} />
          <Body size="bodySm">{tr("orLabel")}</Body>
          <View style={{ flex: 1, height: 1, backgroundColor: t.colors.surface.muted }} />
        </View>
      ) : null}

      {showGoogle ? <Button label={tr("au_continueGoogle")} icon="logo-google" variant="secondary" onPress={() => withProvider("google")} loading={other === "google"} disabled={busy && other !== "google"} /> : null}
      {showApple ? <Button label={tr("au_continueApple")} icon="logo-apple" variant="secondary" onPress={() => withProvider("apple")} loading={other === "apple"} disabled={busy && other !== "apple"} /> : null}
      {demos.length > 0 ? (
        <View style={{ gap: 10 }}>
          {demos.map((demo) => (
            <Button key={demo.role} label={tr(`wk_demoAs_${demo.role}`)} icon={demo.icon} variant="secondary" onPress={() => tryDemo(demo.role)} loading={other === demo.role} disabled={busy && other !== demo.role} />
          ))}
          <Body size="bodySm" style={{ textAlign: "center" }}>
            {tr("wk_demoNote")}
          </Body>
        </View>
      ) : null}

      <Body size="caption" style={{ textAlign: "center", marginTop: 4 }}>
        {tr("au_terms")}
      </Body>
    </AuthShell>
  );
}
