<div align="center">

# Travel Rescue — Partner (Agent / Spot) App

### The on-the-ground app for the people who get rescue kits to travellers.

Spot staff and delivery agents accept jobs, hand over and return kits via QR, navigate with
Google Maps **or** Waze, broadcast live location, chat with the traveller, and track earnings.

![Status](https://img.shields.io/badge/status-Phase%205%20%E2%80%94%20live%20demo-5B52F0)
![Platform](https://img.shields.io/badge/platform-Expo%20%2B%20React%20Native-000020)
![Backend](https://img.shields.io/badge/backend-Convex%20(shared)-4F46E5)
![RBAC](https://img.shields.io/badge/RBAC-server--enforced-1E8A5F)

</div>

> **Satellite app.** A client of the **Convex backend owned by
> [`travel-rescue-customer`](https://github.com/plinkdev1/travel-rescue-customer)** (canonical).
> Every job action (accept, advance status, broadcast, chat) is RBAC-guarded server-side and
> routes reservation status changes through the shared **state machine**.

## What is Travel Rescue?

The **inverse of luggage-storage platforms** — on-demand rental of pre-packed emergency "rescue kit" bags. This is
the agent/spot app of the ecosystem; full product context lives in the canonical repo.

## Screenshots

> Captured from the **Expo web export against the live seeded backend** (real Lisbon job, map + chat).

| Onboarding | Queue | Job |
|:---:|:---:|:---:|
| <img src="./docs/screenshots/01-onboarding.png" width="200" alt="Onboarding"> | <img src="./docs/screenshots/02-queue.png" width="200" alt="Queue"> | <img src="./docs/screenshots/03-job.png" width="200" alt="Job (navigate · QR · live map · chat)"> |
| **Earnings** | **Settings** | **Notifications** |
| <img src="./docs/screenshots/04-earnings.png" width="200" alt="Earnings"> | <img src="./docs/screenshots/05-settings.png" width="200" alt="Settings (Maps/Waze)"> | <img src="./docs/screenshots/06-notifications.png" width="200" alt="Notifications"> |

## Features (live)

- 🧭 **Onboarding** (content-driven, E2) + white-label theme read from `tenants.theme` (E1).
- 📋 **Job queue** — open/active jobs, nearest first, with per-job earnings and "assigned to you".
- ✅ **Accept & fulfil** — accept a job, then advance it through the **reservation state machine**
  (dispatched → picked up → active → return → returned); illegal transitions are rejected server-side.
- 🗺️ **Navigate** — one tap to **Google Maps or Waze** (user setting, E7) to the spot or delivery address.
- 📦 **QR handover** — scan to hand over and to process returns (releases the deposit).
- 📍 **Live tracking** — broadcast location during delivery; the customer app tracks it in real time (Leaflet/OSM map).
- 💬 **Chat** — message the traveller (resource-scoped: only the job's customer + agent).
- 💸 **Earnings** — take-rate payouts per completed job, by currency.
- 🧰 **Provider type** — choose **fixed spot** vs **flexible agent** and the **capabilities** you offer (handover / intake / delivery / pickup / storage); each gates the fees you can earn (E10).

## Tech stack

Expo + Expo Router + React Native Web · Convex (`convex/react`, shared real-time backend) ·
Leaflet/OpenStreetMap (web map) · Zustand · TypeScript. Design tokens are vendored from
`@rebound/ui` (the satellite will consume the published package once it ships).

## Getting started

> **Standing up your supply side (B2B)?** See [`docs/SETUP.md`](docs/SETUP.md) — point at your backend,
> provision agents/spots/hosts (RBAC + capabilities), run the QR handover/return + host walk-in flow, deploy.
> Rollout cadence: the **30/60/90 Launch Playbook** in the `travel-rescue-ecosystem` bundle.

```bash
# 1) Start the canonical backend (from the travel-rescue-customer repo):
#    CONVEX_AGENT_MODE=anonymous pnpm --filter @rebound/backend dev   # http://127.0.0.1:3210
#    pnpm --filter @rebound/backend seed

# 2) Run the agent app (this repo):
pnpm install
EXPO_PUBLIC_CONVEX_URL=http://127.0.0.1:3210 npx expo start --web --port 8082   # e-mailed links point at this port locally
```

**Signing in.** People sign in with an e-mail address and a password, or with a link e-mailed to
them (Google and Apple appear when the backend has credentials for them). An account has work in
this app only after the operator has invited its address as agent, spot owner or host — from **Admin → Users &
access**, or from the command line — and the person has accepted; until then the app says so and
shows any invitation that is waiting. On a backend with the demo switched on
(`pnpm --filter @rebound/backend dev:env`), the sign-in screen also offers a shared demo account
as an agent, a host or hub staff. The app never tells the backend who is using it: the backend works that out from
the session on every call.

## Shared with the other provider apps

The partner, driver and servicer apps are three apps with one sign-in layer. These files are the
same in all three, copied — not edited per app:

| What | Files |
|---|---|
| Sign-in and the session | `lib/auth.tsx`, `lib/nav.ts`, `lib/errors.ts`, `app/signin.tsx`, `app/auth/*` |
| The gate in front of every work screen | `components/Gate.tsx`, `app/(work)/_layout.tsx`, `components/RouteError.tsx` |
| Account | `app/(work)/account.tsx`, `security.tsx`, `settings.tsx`, `notifications.tsx`, `components/Invitations.tsx` |
| Frame and pieces | `components/Header.tsx`, `ui.tsx`, `forms.tsx`, `AuthShell.tsx`, `PageHeader.tsx`, `lib/theme.tsx`, `store/appStore.ts` |
| Translations | `lib/locale/*` (original: `travel-rescue-customer/packages/i18n`) |
| The backend's typed API | `lib/convexApi.ts` (generated: `pnpm api --sync` in `travel-rescue-customer`) |

Everything that differs between the apps is in **`lib/app.ts`**: which app this is, the permission
its work needs, its header tabs and colour, its demo accounts.

To change a shared file, change it in `travel-rescue-partner` and run `pnpm shared` in
`travel-rescue-customer`; `pnpm shared --check` fails when a copy has drifted. A change made
directly in another app's copy is overwritten by the next sync.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm web` | Run the app (Expo web) |
| `pnpm export:web` | Export the web build to `dist/` |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm release` | Build a versioned source ZIP into `releases/` |

## License

Proprietary — © 2026. No third-party trademarks or luggage-storage platforms IP are used.

## 🎥 Walkthrough

A screen recording of the main flows is committed at
[`docs/videos/partner-walkthrough.webm`](docs/videos/partner-walkthrough.webm) (396K). GitHub shows a **View raw**
download for `.webm` files — click through to download and play. _(Optional: host it on YouTube/Loom and paste the
link in the table below for an inline player.)_

| Demo | What it shows | Hosted |
|---|---|---|
| **Partner (node operator) app** | Queue → **node-operator station** (sealed dispense / receive with seal scan; the never-open rule for sealed-only nodes) → earnings | _(add link)_ |

## 📄 Ownership & license

Proprietary software. Intellectual property is **retained by [Developer]**; **[Client]** holds a
**perpetual license** to run, modify, and deploy it (see [`LICENSE`](LICENSE)). Your deployment, data,
keys, and branding are yours. The builder's involvement ends at handover; ongoing support is a separate,
optional contract. Full statement: [`docs/OWNERSHIP.md`](docs/OWNERSHIP.md).

## Status & roadmap

**node-operator app — feature-complete PoC** (v0.9.1). Part of the Travel Rescue ecosystem — the full, canonical status register (what's shipped ecosystem-wide and the standards/hardening backlog) lives in **`travel-rescue-customer/ROADMAP.md`**.

- **Shipped here:** onboarding, job queue, QR handover/return, sealed dispense/receive station, walk-in host flow, live tracking, chat, earnings.
- **Ahead (tracked centrally):** real auth, real payment capture, native mobile builds, and the trust/safety/compliance + testing/docs hardening backlog; plus the per-capability earnings preview from `feeConfig`.
