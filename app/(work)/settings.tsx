import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../lib/api";
import { APP } from "../../lib/app";
import { errorMessage } from "../../lib/errors";
import { useT, locales } from "../../lib/i18n";
import { useTheme } from "../../lib/theme";
import { APP_VERSION } from "../../lib/version";
import { LoadingBlock, useWorker } from "../../components/Gate";
import { Header } from "../../components/Header";
import { Field, Notice, ToggleRow } from "../../components/forms";
import { Body, Button, Card, Heading, Pill } from "../../components/ui";
import { useAppStore } from "../../store/appStore";

type IconName = React.ComponentProps<typeof Ionicons>["name"];
type Service = "handover" | "intake" | "delivery" | "pickup" | "storage";

const SERVICES: { key: Service; label: string; hint: string }[] = [
  { key: "handover", label: "Handover", hint: "Hand sealed kits to travellers" },
  { key: "intake", label: "Intake (returns)", hint: "Take used kits back" },
  { key: "delivery", label: "Delivery", hint: "Deliver kits to travellers" },
  { key: "pickup", label: "Pickup", hint: "Collect returns from travellers" },
  { key: "storage", label: "Storage", hint: "Hold stock at your location" },
];

function LinkRow({ icon, label, sub, onPress, tint }: { icon: IconName; label: string; sub?: string; onPress: () => void; tint?: string }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={label} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 }}>
      <Ionicons name={icon} size={22} color={tint ?? t.colors.text.ink} />
      <View style={{ flex: 1 }}>
        <Body size="bodyLg" color={tint ?? t.colors.text.ink} weight="600">{label}</Body>
        {sub ? <Body size="caption">{sub}</Body> : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={t.colors.text.secondary} />
    </Pressable>
  );
}

function RadioRow({ icon, label, selected, onPress }: { icon: IconName; label: string; selected: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" aria-checked={selected} accessibilityLabel={label} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 }}>
      <Ionicons name={icon} size={22} color={t.colors.text.ink} />
      <Body size="bodyLg" color={t.colors.text.ink} weight="600" style={{ flex: 1 }}>{label}</Body>
      <Ionicons name={selected ? "radio-button-on" : "radio-button-off"} size={22} color={selected ? t.colors.brand.cta : t.colors.text.secondary} />
    </Pressable>
  );
}

const Divider = () => {
  const t = useTheme();
  return <View style={{ height: 1, backgroundColor: t.colors.surface.muted }} />;
};

/**
 * What a provider can set about their own work: whether they are taking jobs,
 * which of their approved services they offer right now, and their vehicle.
 * Everything else on the profile — its type, what was approved, where they
 * work, their rating — is the operator's to decide and is shown, not edited.
 */
function ProviderProfile({ locked }: { locked: boolean }) {
  const t = useTheme();
  const { t: tr } = useT();
  const profile = useQuery(api.partner.myProfile, {});
  const update = useMutation(api.partner.updateProfile);

  const [takingJobs, setTakingJobs] = useState(true);
  const [services, setServices] = useState<Service[]>([]);
  const [vehicle, setVehicle] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stored = profile?.providerProfile ?? null;
  const offered = (stored?.capabilities ?? []).filter((c): c is Service => SERVICES.some((s) => s.key === c));

  // Fill the form once, when the profile arrives.
  useEffect(() => {
    if (stored === null || loaded) return;
    setTakingJobs(stored.status === "active");
    setServices(offered);
    setVehicle(stored.vehicle ?? "");
    setLoaded(true);
  }, [stored, loaded, offered]);

  if (profile === undefined) return <LoadingBlock />;
  if (stored === null) {
    return (
      <Card>
        <Body>{tr("wk_noProfile")}</Body>
      </Card>
    );
  }

  const selectable: readonly Service[] = profile.selectableCapabilities;
  // A provider whose work is not one of these services (a servicer) has nothing to switch here.
  const showServices = selectable.length > 0 || offered.length > 0;
  const serviceTypes = stored.serviceTypes ?? [];
  const pending = stored.status === "pending";
  const suspended = stored.pausedByOperator === true;
  const readOnly = locked || pending;
  const sameServices = services.length === offered.length && services.every((s) => offered.includes(s));
  const changed = {
    paused: !pending && takingJobs !== (stored.status === "active"),
    services: !sameServices,
    vehicle: vehicle.trim() !== (stored.vehicle ?? ""),
  };
  const dirty = changed.paused || changed.services || changed.vehicle;
  const touch = () => {
    setSaved(false);
    setError(null);
  };

  const save = async () => {
    if (saving || !dirty) return;
    setSaving(true);
    setError(null);
    try {
      await update({
        paused: changed.paused ? !takingJobs : undefined,
        capabilities: changed.services ? services : undefined,
        vehicle: changed.vehicle ? vehicle.trim() : undefined,
      });
      setSaved(true);
    } catch (cause) {
      setError(errorMessage(tr, cause));
      // Show what is really stored again (a refused resume, say).
      setTakingJobs(stored.status === "active");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Heading level={3}>{tr("wk_profile")}</Heading>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <Pill label={tr(`wk_type_${stored.type}`)} bg={t.colors.surface.lavender} color={t.colors.accent.plum} />
          {stored.ratingCount > 0 ? <Pill label={`★ ${stored.ratingAvg.toFixed(1)}`} bg={t.colors.surface.muted} /> : null}
          <Pill
            label={tr(`wk_status_${stored.status}`)}
            bg={stored.status === "active" ? t.colors.success.pillBg : t.colors.surface.muted}
            color={stored.status === "active" ? t.colors.success.pillText : t.colors.text.ink}
          />
        </View>
      </View>
      <Body size="caption">{tr("wk_typeSetByOperator")}</Body>

      {locked ? <Notice tone="info">{tr("ac_demoLocked")}</Notice> : null}
      {pending ? <Notice tone="info">{tr("wk_pendingBody")}</Notice> : null}
      {suspended ? <Notice tone="error">{tr("wk_pausedByOperator")}</Notice> : null}

      {pending ? null : (
        <View>
          <ToggleRow
            label={tr("wk_takingJobs")}
            value={takingJobs}
            disabled={readOnly || suspended}
            onChange={(value) => {
              setTakingJobs(value);
              touch();
            }}
          />
          {!takingJobs && !suspended ? <Body size="caption">{tr("wk_takingJobsOff")}</Body> : null}
        </View>
      )}

      {serviceTypes.length > 0 ? (
        <>
          <Divider />
          <View style={{ gap: 6 }}>
            <Body weight="800" color={t.colors.text.ink}>{tr("wk_serviceTypes")}</Body>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {serviceTypes.map((kind) => (
                <Pill key={kind} label={tr(`wk_serviceType_${kind}`)} bg={t.colors.surface.muted} />
              ))}
            </View>
            <Body size="caption">{tr("wk_serviceTypesHint")}</Body>
          </View>
        </>
      ) : null}

      {showServices ? <Divider /> : null}
      {showServices ? (
        <View style={{ gap: 2 }}>
          <Body weight="800" color={t.colors.text.ink}>{tr("wk_services")}</Body>
          <Body size="caption">{tr("wk_servicesHint")}</Body>
        </View>
      ) : null}
      <View>
        {(showServices ? SERVICES : []).map((service, i) => {
          const approved = selectable.includes(service.key);
          const on = services.includes(service.key);
          const disabled = readOnly || !approved;
          return (
            <View key={service.key}>
              {i > 0 ? <Divider /> : null}
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={service.label}
                aria-checked={on}
                disabled={disabled}
                onPress={() => {
                  setServices((prev) => (prev.includes(service.key) ? prev.filter((x) => x !== service.key) : [...prev, service.key]));
                  touch();
                }}
                style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, opacity: approved ? 1 : 0.5 }}
              >
                <View style={{ flex: 1 }}>
                  <Body size="bodyLg" color={t.colors.text.ink} weight="600">{service.label}</Body>
                  <Body size="caption">{approved ? service.hint : tr("wk_serviceLocked")}</Body>
                </View>
                <Ionicons name={approved ? (on ? "checkbox" : "square-outline") : "lock-closed-outline"} size={24} color={on && approved ? t.colors.brand.cta : t.colors.text.secondary} />
              </Pressable>
            </View>
          );
        })}
      </View>

      {stored.type === "agent" || stored.type === "driver" ? (
        <Field
          label={tr("wk_vehicle")}
          icon="bicycle-outline"
          value={vehicle}
          editable={!readOnly}
          maxLength={60}
          placeholder={tr("wk_vehiclePlaceholder")}
          autoCapitalize="none"
          onChangeText={(value) => {
            setVehicle(value);
            touch();
          }}
        />
      ) : null}

      {error ? <Notice tone="error">{error}</Notice> : null}
      {saved && !dirty ? <Notice tone="success">{tr("ac_saved")}</Notice> : null}
      <Button label={tr("wk_saveProfile")} icon="checkmark" onPress={save} loading={saving} disabled={!dirty || readOnly} />
    </Card>
  );
}

export default function Settings() {
  const t = useTheme();
  const router = useRouter();
  const { t: tr } = useT();
  const me = useWorker();
  const { mapsProvider, setMapsProvider, setOnboardingComplete, locale, setLocale } = useAppStore();
  const { signOut } = useAuthActions();
  const updateAccount = useMutation(api.users.updateProfile);
  // Someone who runs a rescue point also gets the walk-in tool (in the app that has it).
  const host = useQuery(api.host.myHostInfo, APP.walkIn ? {} : "skip");
  const [leaving, setLeaving] = useState(false);

  const chooseLanguage = (code: string) => {
    setLocale(code);
    // Kept with the account too, so messages arrive in it. A language this brand
    // does not offer simply stays a preference of this device.
    void updateAccount({ locale: code }).catch(() => undefined);
  };

  const leave = async () => {
    if (leaving) return;
    setLeaving(true);
    try {
      await signOut(); // the gate then shows the sign-in screen
    } finally {
      setLeaving(false);
    }
  };

  const go = (href: Href) => () => router.push(href);

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.surface.page }}>
      <Header active="settings" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 18 }} keyboardShouldPersistTaps="handled">
        <Heading level={1}>{tr("profileSettings")}</Heading>

        <Card style={{ paddingVertical: 6 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 }}>
            <View style={{ width: 48, height: 48, borderRadius: 999, backgroundColor: t.colors.surface.lavender, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="person" size={24} color={t.colors.accent.plum} />
            </View>
            <View style={{ flex: 1 }}>
              <Heading level={3} numberOfLines={1}>{me.name ?? me.email ?? ""}</Heading>
              <Body size="bodySm" numberOfLines={1}>{me.email ?? ""}</Body>
            </View>
            {me.isDemo ? <Pill label={tr("ac_demoBadge")} bg={t.colors.surface.lavender} color={t.colors.accent.plum} /> : null}
          </View>
          <Divider />
          <LinkRow icon="person-outline" label={tr("wk_personal")} sub={tr("wk_personalBody")} onPress={go("/account")} />
          <Divider />
          <LinkRow icon="shield-checkmark-outline" label={tr("wk_security")} sub={tr("wk_securityBody")} onPress={go("/security")} />
          {host?.spot ? (
            <>
              <Divider />
              <LinkRow icon="person-add-outline" label={tr("wk_walkIn")} sub={host.spot.name} onPress={go("/walkin")} />
            </>
          ) : null}
        </Card>

        <ProviderProfile locked={me.isDemo} />

        {APP.navigates ? (
          <View>
            <Heading level={3} style={{ marginBottom: 6 }}>{tr("wk_mapsApp")}</Heading>
            <Card style={{ paddingVertical: 4 }}>
              <RadioRow icon="map" label="Google Maps" selected={mapsProvider === "google"} onPress={() => setMapsProvider("google")} />
              <Divider />
              <RadioRow icon="navigate" label="Waze" selected={mapsProvider === "waze"} onPress={() => setMapsProvider("waze")} />
            </Card>
          </View>
        ) : null}

        <View>
          <Heading level={3} style={{ marginBottom: 8 }}>
            {tr("language")} <Body size="bodySm">· {locales.length}</Body>
          </Heading>
          <Card style={{ paddingVertical: 4 }}>
            {locales.map((l, i) => (
              <View key={l.code}>
                {i > 0 ? <Divider /> : null}
                <Pressable onPress={() => chooseLanguage(l.code)} accessibilityRole="radio" aria-checked={locale === l.code} accessibilityLabel={l.english} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13 }}>
                  <Body size="bodyLg" color={t.colors.text.ink} weight="600" style={{ flex: 1 }}>
                    {l.name} <Body size="bodySm">· {l.english}</Body>
                  </Body>
                  <Ionicons name={locale === l.code ? "radio-button-on" : "radio-button-off"} size={22} color={locale === l.code ? t.colors.brand.cta : t.colors.text.secondary} />
                </Pressable>
              </View>
            ))}
          </Card>
        </View>

        <Card style={{ paddingVertical: 4 }}>
          <LinkRow
            icon="refresh-outline"
            label={tr("replayOnboarding")}
            onPress={() => {
              setOnboardingComplete(false);
              router.replace("/onboarding");
            }}
          />
          <Divider />
          <Pressable onPress={leave} accessibilityRole="button" accessibilityLabel={tr("signOut")} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, opacity: leaving ? 0.5 : 1 }}>
            <Ionicons name="log-out-outline" size={22} color={t.colors.brand.cta} />
            <Body size="bodyLg" color={t.colors.brand.cta} weight="700" style={{ flex: 1 }}>{tr("signOut")}</Body>
          </Pressable>
        </Card>
        <Body size="caption" style={{ textAlign: "center" }}>{tr("wk_version", { app: `${me.tenant?.name ?? ""} ${tr(`wk_app_${APP.key}`)}`.trim(), version: APP_VERSION })}</Body>
      </ScrollView>
    </View>
  );
}
