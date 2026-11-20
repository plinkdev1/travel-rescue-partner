# Changelog

All notable changes to **Travel Rescue — Partner**. Format follows
[Keep a Changelog](https://keepachangelog.com/); versioning is [SemVer](https://semver.org/).

## [0.9.4] — 2026-11-20

Header — fits every phone width for any brand name (brand and role on one line → stacked → role only → mark only) with 44pt labelled tabs; the last tabs were off-screen at 390pt. The notification badge (and, in the partner app, the inbox) now follow the signed-in user instead of the seeded demo account. Verified in a browser at 390, 360 and 320pt. See the canonical repo's `docs/AUDIT-2026-11.md` for the full review of this app.

## [0.9.3] — 2026-11-20

Security — pnpm overrides tightened to patched, same-major releases of vulnerable build-tool dependencies (`tar`, `shell-quote`, `undici`, `node-forge`, `js-yaml`, `@xmldom/xmldom`, `brace-expansion`, `fast-uri`, `compression`, `postcss`, `nanoid`, `browserslist`, `source-map-js`). `pnpm audit`: ~100 advisories (2 critical, ~60 high) → **0 critical, 3–4 high**; what remains (`image-size`, `decode-uri-component`, `glob`, `minimatch`) needs major-version bumps that arrive with the planned Expo SDK upgrade. Typecheck, web export and a browser smoke test verified.

## [0.9.0] — 2026-06-15

Licensing & ownership: proprietary **LICENSE** (vendor-retained IP + perpetual client license), **docs/OWNERSHIP.md** handover statement, and a README “Ownership & license” section. Placeholders ([Developer]/[Client]) to fill at handover.

## [0.8.1] — 2026-06-15

R11: README screenshot gallery — uniform fixed-width images + filled the empty grid cell (notifications).

## [0.8.0] — 2026-06-15

Revision v2 — Phase R11: walkthrough video (`docs/videos/partner-walkthrough.webm`) + README section.

## [0.7.0] — 2026-06-15

Revision v2 — Phase R9: node-operator station (node-role-aware sealed custody).

### Added
- **`app/station.tsx`** — a node-aware operator console. Resolves the agent's home node via
  `fulfilment.nodeContext` and shows its trust tier + roles. A `sealed_only` node displays the **never-open**
  rule and only sealed-safe work (hand over / receive, each behind a **seal scan**); a `trusted` hub also gets
  assemble→seal→stage, open-at-QC and QC pass/fail. Work lists come from `fulfilment.nodeWork` (role-gated
  server-side — the UI only ever shows what the node is permitted to do).
- **`components/SealScan.tsx`** — tamper-evident seal capture used at dispense + return-receipt (the backend
  re-checks the number against the kit's recorded seal and blocks the hop on a mismatch).
- "Station" tab in the header nav; v2 sealed-custody status labels. Typecheck + web export clean.

## [0.6.3] — 2026-06-14

Phase H — dependency pass (zeroed).

### Changed
- Added uuid override (>=11.1.1) — Expo tree now **0 advisories** (verified via web-export Metro bundle).

## [0.6.2] — 2026-06-14

Phase H — dependency security pass.

### Changed
- pnpm overrides (@xmldom/xmldom, tar, postcss, esbuild). 15→2 advisories (residual: uuid, Expo-tree major).

## [0.6.1] — 2026-06-14

Phase H — B2B setup guide.

### Added
- **`docs/SETUP.md`** — supply-side standup guide (point at backend → provision agents/spots/hosts with RBAC
  + capabilities → QR handover/return + host walk-in → deploy) + **`.env.example`** (`EXPO_PUBLIC_CONVEX_URL`).
  Linked from the README.

## [0.6.0] — 2026-06-14

Host walk-in rental (Phase F) + de-brand to Travel Rescue.

### Added
- **"Rent to a walk-in"** screen for the renting-spot **host** persona — pick a kit + days + (optional)
  traveller name/phone, then **generate a pickup code** for a traveller who lost everything (phone
  included). Backed by `host.myHostInfo` / `host.createWalkInReservation`; host collects payment, platform
  settles the cut. Sign-in gains **"Continue as a renting-spot host"**.

### Changed
- De-branded to **Travel Rescue** across app strings, 16-locale catalogue, theme and `app.json`.

## [0.5.0] — 2026-06-14

Real session sign-in (Convex Auth groundfloor).

### Added
- A branded **sign-in gate** — one-tap **demo agent** (`auth.signInDemo` role=agent) or **provider email**
  (`auth.signInStaff`, existing accounts only) issues a real session; `lib/session.ts` `useMe()` resolves
  the agent via `auth.currentUser` (token persisted), falling back to the demo agent pre-sign-in. **Sign
  out** from Settings invalidates the session server-side. Queue / job / earnings / settings now run as the
  signed-in agent.

## [0.4.0] — 2026-06-14

Notifications centre.

### Added
- A **Notifications** inbox (job assigned / leg available / payout, with type icons, unread state and
  time-ago) plus a **header bell with an unread badge** — backed by `notifications.*` against the canonical
  backend. Mark-one / mark-all read.

## [0.3.0] — 2026-06-13

Internationalization — 16 languages.

### Added
- Vendored `@rebound/i18n` (16 locales incl. Arabic RTL) + `useT()`; **language switcher** in
  Profile & settings; queue/earnings/settings titles translate live. Locale persists per device.

## [0.2.0] — 2026-06-13

Provider types (E10).

### Added
- **Profile & settings**: choose **fixed spot vs flexible agent** and toggle **capabilities**
  (handover / intake / delivery / pickup / storage) — each gates the fees you earn. Shows rating +
  status. Backed by `partner.myProfile` / `partner.updateProfile`.

## [0.1.0] — 2026-06-13

First live agent/spot app (Phase 5) against the canonical Convex backend.

### Added
- **Expo + Expo Router + RN-Web** app, white-labelled from `tenants.theme` (E1); demo-mode agent.
- **Onboarding** (content-driven, E2).
- **Job queue** — open/active jobs with earnings and assignment.
- **Job detail** — accept; advance through the **reservation state machine** (server-validated);
  **Navigate via Google Maps / Waze** (E7); **QR handover** for pickup/return; **live location
  broadcast** + Leaflet/OSM map; **chat** with the traveller (resource-scoped).
- **Earnings** — take-rate payouts per completed job, by currency.
- **Settings** — Maps/Waze choice, replay onboarding.
- Showcase README with screenshots from the live backend; release ZIP workflow.

### Backend (in the canonical repo)
- `partner.ts` (queue / getJob / acceptJob / advanceStatus / broadcastLocation / earnings),
  `chat.ts` (resource-scoped), `users.getDemoAgent`; seeded partner onboarding + a guided tour.
