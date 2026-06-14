# 🏗️ B2B Setup — the Partner (Agent / Spot / Host) app

The Partner app is for your **supply side on the ground**: agents and spots (cafés/shops/hotels/lockers)
and **renting-spot hosts** who hand kits over, take returns, and can rent to a phone-less walk-in. It's a
**satellite** of `travel-rescue-customer` (which owns the backend) — stand the backend up there first.

> Full standup order: `travel-rescue-customer/docs/SETUP.md`. Rollout cadence: the **30/60/90 Launch
> Playbook** in the `travel-rescue-ecosystem` bundle.

## 0. Prerequisites

- **Node ≥ 20** + **pnpm**.
- Your **backend URL** (local `http://127.0.0.1:3210` for eval, or your production Convex deployment).

## 1. Point it at your backend

```bash
cp .env.example .env
# EXPO_PUBLIC_CONVEX_URL=http://127.0.0.1:3210   (or your production deployment)
```
No third-party keys here — those live encrypted in **Admin → Integrations**.

## 2. Run

```bash
pnpm install
EXPO_PUBLIC_CONVEX_URL=http://127.0.0.1:3210 npx expo start --web --port 8082   # web preview
# or: npx expo start  → scan the QR with Expo Go for a device
```

## 3. Provision providers (in Admin)

Providers are **provisioned** (no self-signup): in **Admin → Users**, create the account with the right
**RBAC** role (`agent` / `spot` / `host`) and **capabilities** (handover · intake · storage). Capabilities
gate which jobs they see and which fees they earn. A **host** earns the handler + returner cut.

## 4. What they do here

Job queue → accept → **QR handover / return** → live location → **earnings**. Hosts get the **"rent to a
walk-in"** flow (create a confirmed reservation + pickup code for a traveller with no phone; the host
collects payment and earns the cut).

## 5. Deploy

- **Web:** `npx expo export -p web` → host `dist/` on any CDN.
- **Mobile:** EAS build → App Store / Google Play (set `EXPO_PUBLIC_CONVEX_URL` in the build profile).

## Guardrails

Provisioned accounts + least-privilege RBAC · keys in Admin → Integrations (never in code) · the platform
never custodies funds · privacy by design (location is sensitive personal data).
