import React from "react";
import { useRouter } from "expo-router";
import { errorMessage } from "../lib/errors";
import { useT } from "../lib/i18n";
import { AuthShell } from "./AuthShell";
import { Notice } from "./forms";
import { Button } from "./ui";

/**
 * What a screen shows when it could not load — a job that is no longer this
 * person's, a link to something that was removed, a dropped connection. The
 * reason is given in words, with a way to try again and a way out.
 */
export function RouteError({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  const router = useRouter();
  const { t: tr } = useT();
  return (
    <AuthShell title={tr("wk_errorTitle")}>
      <Notice tone="error">{errorMessage(tr, error)}</Notice>
      <Button label={tr("wk_tryAgain")} icon="refresh" variant="secondary" onPress={() => void retry()} />
      <Button label={tr("wk_backToStart")} onPress={() => router.replace("/")} />
    </AuthShell>
  );
}
