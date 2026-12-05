<div align="center">

<img src="./docs/brand/readme-banner.jpg" alt="Travel Rescue — The rescue-point station" width="100%" />

# Travel Rescue · Partner app

**Hand kits over against a reservation code and seal number, take returns back, rent to walk-ins and keep stock honest.**

![status](https://img.shields.io/badge/status-proof%20of%20concept-FF5A1F)
![role](https://img.shields.io/badge/role-Satellite%20%C2%B7%20Expo-6B6862)
![backend tests](https://img.shields.io/badge/backend%20tests-279%20tests-1E8A5F)

<a href="#the-idea-in-one-minute">The idea</a> · <a href="#the-storefront">The storefront</a> · <a href="#what-this-repository-is">This repository</a> · <a href="#the-platform">The platform</a> · <a href="#where-it-stands">Where it stands</a> · <a href="#ownership">Ownership</a>

</div>

> [!TIP]
> ### Try it — no setup, no account
>
> | On | Download |
> |---|---|
> | **Windows 10/11** | [Travel Rescue Sandbox for Windows](https://github.com/plinkdev1/travel-rescue-customer/raw/main/downloads/Travel-Rescue-Sandbox-Windows.zip) |
> | **Mac (Apple silicon, M1–M4)** | [Travel Rescue Sandbox for Apple silicon](https://github.com/plinkdev1/travel-rescue-customer/raw/main/downloads/Travel-Rescue-Sandbox-Mac-Apple-silicon.zip) |
> | **Mac (Intel)** | [Travel Rescue Sandbox for Intel Macs](https://github.com/plinkdev1/travel-rescue-customer/raw/main/downloads/Travel-Rescue-Sandbox-Mac-Intel.zip) |
> | **Android phone** | [Traveller app](https://github.com/plinkdev1/travel-rescue-customer/raw/main/downloads/travel-rescue-traveller.apk) |
>
> <details><summary><b>How to try it</b> (two minutes)</summary>
>
> **On a computer**
> 1. Download the sandbox for your computer and unzip it.
> 2. Open **Travel Rescue Sandbox** — on Windows the `.exe` inside the folder (if SmartScreen appears: *More info → Run anyway*); on a Mac, right-click the app → *Open* the first time. These test builds aren't code-signed — signing needs paid Apple and Microsoft certificates, which a proof of concept doesn't carry; the software is the same either way.
> 3. A launcher opens with every prototype — the traveller app, the rescue-point, courier and servicer apps, the admin console, the website, the operations console and the operator toolkit — each running on this computer against its own backend with sample data. Nothing leaves the machine.
> 4. Open any app and press **Try the demo** on its sign-in screen. *Reset sample data* in the launcher starts over.
>
> **On an Android phone**
> 1. Keep the sandbox running on your computer.
> 2. Download the app to the phone and install it (Android asks to allow installs from that source the first time).
> 3. Put the phone on the same Wi-Fi as the computer.
> 4. On the app's sign-in screen tap **Backend: … · Change** and enter the address the launcher shows.
> 5. Press **Try the demo**.
>
> A proof of concept: cities, prices, reviews and brands are samples; payments are simulated.
> </details>

> [!NOTE]
> **This is a proof of concept**, built end to end by one developer to show product and
> engineering range: 8 apps on one real-time backend, white-label from day one, in
> two brand editions. It is not a launched company. Cities, prices, reviews and brands on
> screen are samples; payments are simulated.

## The idea in one minute

**The problem.** Millions of bags go astray every year, and the traveller standing at an
empty carousel has the same problem every time: nothing to wear tonight, nothing to brush
their teeth with, and a day of shopping ahead of them. The cause varies — the airline lost
it, it was stolen while they looked the other way, it went over the side of a boat — the
moment doesn't.

**The answer.** A sealed, ready-packed rescue kit — clothes in their size, new toiletries,
a charger, a bag — waiting at a café, hotel or locker nearby, or delivered, in about twenty
minutes. When the luggage turns up, they reseal the kit and drop it at any point and the
deposit comes back. Or they keep it and pay its full value. Nobody has to decide at the
worst moment of their trip.

**Why it can work.** Brands pay for a place in the kits, tier by tier — a captive,
high-intent customer opening their product at exactly the moment they need it. And the hard
part, a network of lockers and partner shops in every city, already exists: a luggage-storage
network could carry the kits on shelves it already has, for the same travellers.

## The storefront

The Travel Rescue website — how a traveller first meets the product. Four kit tiers, a booking flow
in the commerce style, built for phones first.

| Home | Four kit tiers |
|:---:|:---:|
| <img src="./docs/brand/site-home.png" width="420" alt="Travel Rescue home page" /> | <img src="./docs/brand/site-kits.png" width="420" alt="Travel Rescue kit tiers: Essentials, Comfort, Premium, Luxury" /> |
| **A kit page** | **On a phone** |
| <img src="./docs/brand/site-kit-page.png" width="420" alt="Travel Rescue Luxury Kit page" /> | <img src="./docs/brand/site-phone.png" width="200" alt="Travel Rescue home page on a phone" /> |

## What this repository is

The app at every rescue point: a café, a hotel desk, a locker host, a host's apartment. Staff
sign in with the account they were invited to, and the station does the rest:

- **Hand a kit over** against the traveller's reservation code; the seal number is typed and
  checked against the record before the kit leaves the shelf.
- **Take a kit back** from any traveller, from any city, and check its seal in.
- **Rent to a walk-in** — someone who lost everything, phone included — with no app on their side.
- **Keep stock honest:** what is on the shelf, what is reserved, what is on its way.
- **Pick the nearest hand-over point** when a courier needs one, and chat with couriers and
  travellers about a live reservation.

This repo is also the **original of the provider apps' shared layer** — sign-in, the session
gate, account, security, settings, inbox, header and form pieces. The driver and servicer apps
receive a copy (`pnpm shared` in the canonical repo); what differs per app is in
[`lib/app.ts`](./lib/app.ts).

## Screens

Captured from the live app against a local backend by its browser journey (59 of 59 checks).

| Sign in | Invitation | Queue | Station |
|:---:|:---:|:---:|:---:|
| <img src="./docs/screenshots/sign-in.png" width="200" alt="Sign in to work, with demo entry points" /> | <img src="./docs/screenshots/invitation.png" width="200" alt="Accepting an invitation" /> | <img src="./docs/screenshots/queue.png" width="200" alt="Queue of reservations" /> | <img src="./docs/screenshots/station.png" width="200" alt="Station: kits to hand over, sealed" /> |
| **Seal check refused** | **Walk-in rental** | **Nearest hand-over point** | **Settings** |
| <img src="./docs/screenshots/seal-refused.png" width="200" alt="A seal number that does not match is refused" /> | <img src="./docs/screenshots/walk-in.png" width="200" alt="Walk-in rental with a pickup code" /> | <img src="./docs/screenshots/choose-point.png" width="200" alt="Choosing the nearest point" /> | <img src="./docs/screenshots/settings.png" width="200" alt="Settings" /> |

## Run it

```bash
npm install
EXPO_PUBLIC_CONVEX_URL=http://127.0.0.1:3210 npm run web    # against a local backend
npm run typecheck
```

The backend runs from [travel-rescue-customer](https://github.com/plinkdev1/travel-rescue-customer)
(see its *Run it*). A browser journey for this app — sign-in, invitation, hand-over with seal
check, return, walk-in — is `node e2e/live/partner.cjs` there. The typed API in
[`lib/convexApi.ts`](./lib/convexApi.ts) is generated; never edit it by hand.

## The platform

One Convex backend, owned by [travel-rescue-customer](https://github.com/plinkdev1/travel-rescue-customer), and the
apps around it. Each app is its own repository and talks to the backend through one typed
API file generated from the backend (261 public functions).

| Repository | For | Built with | What it does |
|---|---|---|---|
| [travel-rescue-customer](https://github.com/plinkdev1/travel-rescue-customer) | Travellers | Expo (iOS · Android · web) | customer app + backend |
| **travel-rescue-partner** (this repo) | Rescue points: spot owners, agents, hosts | Expo (mobile) | rescue points |
| [travel-rescue-driver](https://github.com/plinkdev1/travel-rescue-driver) | Couriers | Expo (mobile) | delivery and returns |
| [travel-rescue-servicer](https://github.com/plinkdev1/travel-rescue-servicer) | Service partners | Expo (mobile) | inspection and refurbishment |
| [travel-rescue-admin](https://github.com/plinkdev1/travel-rescue-admin) | Operators and brand partners | Next.js (web) | Admin and brand console |
| [travel-rescue-internal-ops](https://github.com/plinkdev1/travel-rescue-internal-ops) | Platform staff | Vite (web) | Internal operations console |
| [travel-rescue-operator-toolkit](https://github.com/plinkdev1/travel-rescue-operator-toolkit) | New operators | Vite (web) | Operator toolkit |
| [travel-rescue-website](https://github.com/plinkdev1/travel-rescue-website) | Visitors | Vite (web) | two editions |

The same apps ship as a second brand, **Rebound**, in
[rebound-ecosystem-bundle](https://github.com/plinkdev1/rebound-ecosystem-bundle); everything visual comes from the
tenant's theme, so a new edition is configuration, not a fork. The whole family, with a
screenshot tour of every surface, is in [travel-rescue-ecosystem](https://github.com/plinkdev1/travel-rescue-ecosystem).

## Where it stands

What is verified:

- The backend's 279 tests in 58 files run in memory with `convex-test`, and the type
  checker passes in every app.
- Real browser journeys drive the customer, partner, driver, servicer and admin apps against a
  local backend: sign in, invitations, hand-overs, deliveries, inspections, money actions.
- Sign-in is real (Convex Auth): every function finds the caller from the session, never from
  an argument; each app has its own sign-in; staff join by invitation only.

What is not done yet, on purpose and in writing ([audit](https://github.com/plinkdev1/travel-rescue-customer/blob/main/docs/AUDIT-2026-11.md)):

- **Payments are simulated.** Stripe Connect is the proposed provider, pending the owner's
  decision; exactly one provider is ever active per operator.
- **Third-party keys are obfuscated, not encrypted**, in the Integrations table. Real
  encryption comes before any real key is stored.
- Tenant separation and money handling are being hardened in the order the audit sets.

## Ownership

© 2026 [plinkdev1](https://github.com/plinkdev1). All rights reserved. Shared for evaluation as a proof of concept;
no licence to use, copy or deploy it is granted without written permission. Brand names inside
the kits are fictional stand-ins. Payment-scheme and other third-party marks belong to their
owners and appear only to show accepted payment methods.
