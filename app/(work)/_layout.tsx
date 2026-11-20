import { Stack, type ErrorBoundaryProps } from "expo-router";
import { WorkGate } from "../../components/Gate";
import { RouteError } from "../../components/RouteError";

/**
 * Every screen in this folder needs a signed-in account with work in this app.
 * The gate decides what is shown instead when that is not the case (the folder
 * name is not part of the address: `app/(work)/queue.tsx` is `/queue`).
 */
export default function WorkLayout() {
  return (
    <WorkGate>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#FFFFFF" }, animation: "fade" }} />
    </WorkGate>
  );
}

/** Shown in place of a screen in this folder that failed to load. */
export function ErrorBoundary(props: ErrorBoundaryProps) {
  return <RouteError {...props} />;
}
