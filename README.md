<div align="center">

# Rebound — Partner App (Storage / Agent)

### The operational arm of the Rebound rescue-kit network.

The mobile app for **spot staff and delivery agents**: accept reservations, scan kits in
and out, broadcast live location on deliveries, chat with travellers, and manage inventory.

![Status](https://img.shields.io/badge/status-Phase%205%20(planned)-6E7079)
![Platform](https://img.shields.io/badge/platform-Expo%20%2B%20React%20Native-000020)
![Backend](https://img.shields.io/badge/backend-Convex%20(shared)-4F46E5)
![Contract](https://img.shields.io/badge/contract-%40rebound%2Fapi-5B52F0)

</div>

> **Satellite app.** This repo is a thin, type-safe client of the **Convex backend owned by
> [`travel-rescue-customer`](https://github.com/plinkdev1/travel-rescue-customer)** (the
> canonical repo). It consumes the published `@rebound/api` contract + `@rebound/ui` tokens —
> it does **not** define schema.

## What is Rebound?

Rebound is the **inverse of Bounce**: on-demand rental of pre-packed emergency "rescue kit"
bags for travellers who've lost access to their belongings. The network reuses local
infrastructure (cafés/shops/hotels/lockers) as **spots** that dispense and receive kits.
This app is what the people running those spots — and the agents delivering kits — use.
See the canonical repo for full product context.

## The ecosystem

| App | Persona | Platform | Repo |
|-----|---------|----------|------|
| Customer | Traveller in need | Expo | `travel-rescue-customer` *(canonical — owns Convex)* |
| **Partner** | **Spot staff / agents** | **Expo** | **this repo** |
| Admin + Merchant | Ops + brand partners | Next.js | `travel-rescue-admin` |

## Planned features

- 📋 **Today's queue** — handovers & returns; toggle online/available; capacity by tier
- ✅ **Accept / decline** incoming reservations (spot or delivery) with full order detail
- 📷 **Scan QR** to hand over a kit (`→ active`) and to receive returns + log condition
- 🚚 **Delivery mode** — turn-by-turn nav (**Google Maps or Waze**, user choice), live location broadcast, status updates
- 💬 **In-app chat** with the traveller (real-time via Convex)
- 📦 **Inventory & servicing** — mark kits dirty/serviced, request laundry/repair jobs
- 💸 **Earnings** — per-handover/per-delivery, payout status
- 🧭 **Onboarding + replayable guided tours** · 🎨 **white-label theming** · 🌐 i18n

## Tech stack

Expo + Expo Router · Convex (shared, real-time) · `@rebound/api` (typed client) ·
`@rebound/ui` (design tokens) · Expo Push notifications · Google Maps / Waze deep-links.

## Status

⏳ **Phase 5** in the [ecosystem roadmap](https://github.com/plinkdev1/travel-rescue-customer/blob/main/ROADMAP.md).
The customer app (Phases 0–3) and the shared backend are built first; this app is scaffolded
once `@rebound/api` is published. UI screenshots will be added here per release.

## License

Proprietary — © 2026. No third-party trademarks or Bounce IP are used.
