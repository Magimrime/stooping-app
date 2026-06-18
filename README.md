# Stooping Club Berkeley 🛒♻️

A mobile app for [Stooping Club Berkeley](https://berkeleystooping.org/), the world's first free online chain store, where every item is $0, always. Shoppers browse donated finds, reserve what they want, and pick everything up once a week on Sunday in El Cerrito. This app brings that whole experience to a phone, running on the store's real, live Shopify inventory.

📺 Demo video: https://www.youtube.com/watch?v=DljkuWAicrY

Built for the Stooping Club App Challenge with React Native and Expo.

---

## Install on Android

The app is published as a downloadable Android build, so you can install the real, fully functional app — custom icon, pickup notifications, and all — with no local setup.

On an Android phone, scan this QR code (or open the [install page](https://expo.dev/accounts/magimrime/projects/stooping-app/builds/31a9523e-f74b-4f84-8106-01cac1a9b9b7)), then tap **Install** and open the downloaded APK. You may need to allow installing from your browser the first time.

<img src="assets/android-install-qr.png" alt="Scan to install Stooping Club Berkeley on Android" width="220" />

Prefer a direct download? Grab the APK here: **[stooping-club-berkeley.apk](https://expo.dev/artifacts/eas/xyiJyEJ_EN0f-LDAYfVuMVGK4dEknSgaBC_Vm36HFKw.apk)**

> **On an iPhone?** A hosted iOS install needs a paid Apple Developer account, so it is not included here. To try the app on iOS, run it locally with `npx expo start` and open it in Expo Go (see [Getting started](#getting-started)), or watch the [demo video](https://www.youtube.com/watch?v=DljkuWAicrY).

---

## Table of contents

- [Install on Android](#install-on-android)
- [Overview](#overview)
- [Feature highlights](#feature-highlights)
- [Screens and flows](#screens-and-flows)
- [How the Shopify integration works](#how-the-shopify-integration-works)
- [Resilience and freshness](#resilience-and-freshness)
- [Design system](#design-system)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Notes and known limitations](#notes-and-known-limitations)
- [How it maps to the judging criteria](#how-it-maps-to-the-judging-criteria)

---

## Overview

Stooping Club is a youth-led nonprofit that fights waste through a circular economy. Instead of letting usable items go to the landfill, the club collects curbside finds and donations, lists them online for $0, and hands them off to neighbors at a weekly Sunday pickup. The Berkeley branch is the flagship, and the model has spread to many cities.

This app is a native companion to that store. It is not a mockup or a static prototype. Open it and the inventory you see is pulled in real time from the store's Shopify catalog, the prices are genuinely free, the order you place creates a real Shopify cart, and the pickup reminders are scheduled on the device. The goal was to take a plain online storefront and turn it into something that feels like a real, polished shopping app with its own personality.

The core loop is simple and complete end to end:

1. Browse live items in one of three modes.
2. Add the ones you want to your order.
3. Confirm, which creates a real Shopify cart and a free checkout.
4. Get reminded on Friday and again on Sunday so you never miss pickup.

---

## Feature highlights

- Live inventory pulled directly from the Shopify Storefront API, with infinite scroll and pull to refresh.
- Three distinct ways to browse: a searchable and sortable Shop grid, visual Category tiles, and a one-at-a-time discovery mode called Stroll.
- A standardized product page with a swipeable, zoomable photo gallery, the $0 price, the estimated retail value the item keeps out of the landfill, its condition, live stock count, tags, and a short origin story.
- A real order flow: items persist on the device, confirming builds a real Shopify cart, and the user finishes with a free checkout so the reservation actually reaches the store.
- On-device pickup reminders scheduled for Friday and Sunday using local notifications.
- A full Home landing screen with impact stats, featured categories, community partners, the mascot, and a footer.
- Dedicated Account, About, and Donate pages.
- A custom brand identity: the recycling-cart logo, a mascot named Stoopy, a consistent color and type system, and reusable button, icon, and toast components.
- Graceful behavior when the network drops, plus inventory that refreshes itself whenever you return to a screen.

---

## Screens and flows

### Home

The app opens on a Home screen rather than a bare product list. It includes:

- A hero banner with the store name and a Shop Now call to action.
- An "Our Impact at a Glance" section with the store's headline numbers (items diverted from landfill, customers served, and value kept in the community).
- An "Officially Recognized" section noting the mayoral proclamations the club has received.
- A "Meet Stoopy" band introducing the mascot.
- A "Featured Categories" grid, pulled live, that links into each category.
- A "Community Reuse Partners" list of the organizations the club works with.
- A footer with About, Donate, Contact, Privacy, and the nonprofit and tax details.

A persistent header sits at the top of every main tab, with the logo (which returns you Home), and search, account, and cart buttons. The cart shows a badge with the number of reserved items.

### Shop

The Shop tab is the primary catalog. It pulls real, in-stock products from Shopify and shows them in a two-column grid. You can search the live catalog from the search bar, change the ordering with the sort control, scroll endlessly, and pull down to refresh. Every price reads FREE.

### Categories

The Categories tab mirrors the store's real category taxonomy. These categories come from the store's product tags, which is the same system the website's category filter uses, so the list lines up exactly with what shoppers see on the website (for example Apparel, Kitchenware, Cal Merch, Books and DVDs, and so on). Each category has a representative photo, and tapping one drills into just the items in that category.

### Stroll

Stroll is a discovery mode built for serendipity. Instead of a grid, it presents a single random find at a time, each with a short generated origin story. You can add the current item to your order, or shuffle to the next one. It recreates the feeling of actually stooping down the block and stumbling on something good.

### Product page

Every item links to a standardized product page that includes:

- A photo gallery you can swipe through, with dot indicators that track the current image, and double-tap to zoom in and out.
- The price, which is always $0.00.
- The estimated retail value, framed as the amount kept out of the landfill.
- The item's condition, parsed from the product description.
- The live stock count and category tags.
- A short origin story.
- An Add to order button (disabled and labeled when an item is out of stock).

### Order, confirmation, and checkout

The cart lists reserved items with quantity steppers and a remove action, and shows the Sunday pickup details. Confirming the order creates a real Shopify cart behind the scenes. The confirmation screen then shows an order number, the pickup window, the reminder status, and a primary button that completes the free Shopify checkout so the reservation actually reaches the store.

### Pickup reminders

When an order is confirmed, the app schedules two local notifications: one on Friday to confirm, and one on Sunday before the 2 to 3 PM pickup window. A preview button lets you fire a sample reminder to see how it works.

### Account, About, and Donate

- Account is the hub for sign-in options, your latest order, and quick links.
- About explains the mission, how the store works, and the impact numbers.
- Donate explains why and how to donate, with a way to contact the team.

---

## How the Shopify integration works

Everything that powers the catalog runs against public Shopify endpoints. There is no custom backend.

### Live products

The app talks to the Shopify Storefront GraphQL API. A small client posts queries for the product feed, search, sort, single products, the stroll pool, and category lists. Results are normalized into a clean product shape used throughout the UI.

### Categories from tags

The store's real categories are defined by product tags, not by Shopify collections. The app reads the full tag list, sorts it, and borrows a representative image from the matching collection where one exists. Tapping a category filters the catalog by that tag. This is what makes the in-app categories line up with the website.

### Recovering the estimated retail value

The estimated retail value is shown on every product page, but the Storefront API does not expose it. To recover it, the app fetches the store's own server-rendered product section and parses the value out of it, then caches the result on the device. This means the app surfaces a real, store-defined number rather than inventing one.

### Real cart and checkout

Adding to an order tracks items locally. Confirming calls the Storefront cart mutation to create a real Shopify cart and returns a checkout URL. Completing that free checkout is what turns the reservation into a real order on the store side.

---

## Resilience and freshness

- Requests retry automatically on transient failures and time out instead of hanging forever.
- If the device is offline, the app shows a clear "You're offline" screen with a retry button instead of a raw error. Technical error text is never shown to the user.
- The product feeds refresh themselves every time you return to a screen, so the inventory stays current without a manual reload.
- The cart and recovered values are persisted on the device, so they survive app restarts.

---

## Design system

- A brand palette built around the store's green, with cream and ink tones, defined in one place.
- A serif typeface for headlines to match the store's editorial feel, and a clean sans for everything else.
- Vector icons from a single icon set, wrapped in one component for consistency.
- Reusable building blocks: a Button with variants and press feedback, an icon button, a chip, a bottom sheet, a product card, a product gallery, an animated toast for messages, and shared loading, empty, and error states.
- A mascot named Stoopy that appears on Home and in empty states to give the app character.
- Custom app icon, splash screen, adaptive icon, and favicon assets.

---

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Expo SDK 56, React Native 0.85, React 19 |
| Language | TypeScript (strict mode) |
| Styling | NativeWind and Tailwind |
| Navigation | React Navigation (native stack and bottom tabs) |
| Data | Shopify Storefront GraphQL API |
| Notifications | expo-notifications (local scheduled) |
| Images | expo-image |
| Storage | AsyncStorage |
| Icons | Ionicons via @expo/vector-icons |
| Other | expo-haptics, expo-linking |

There is no server. Everything runs against public Shopify endpoints and on-device storage.

---

## Project structure

```
App.tsx                 App entry: providers, navigation, notification setup
src/
  api/                  Storefront client, queries, and the retail-value parser
  components/           AppHeader, Button, ProductCard, ProductGallery, Toast, Footer, and more
  hooks/                useProductFeed: infinite scroll, pull to refresh, focus refetch
  lib/                  formatting helpers and local notifications
  navigation/           RootNavigator (stack) and MainTabs (Home, Shop, Categories, Stroll)
  screens/              Home, Shop, Categories, Category, Stroll, Product, Order,
                        OrderConfirmed, Account, About, Donate
  store/                OrderProvider: cart context, persistence, real cart on confirm
  theme/                brand colors and the serif font token
  types/                shared domain and navigation types
assets/                 app icon, splash, adaptive icon, logo, and Stoopy the mascot
```

Most folders expose a barrel index file, so imports stay short, for example `import { Button } from "../components"`.

---

## Getting started

The full source lives on GitHub: **[github.com/Magimrime/stooping-app](https://github.com/Magimrime/stooping-app)** — [download it as a ZIP](https://github.com/Magimrime/stooping-app/archive/refs/heads/master.zip), or clone it:

```
git clone https://github.com/Magimrime/stooping-app.git
cd stooping-app
```

Requirements: Node, the Expo CLI (used through npx), and either the Expo Go app on a phone or an Android or iOS emulator.

Install dependencies:

```
npm install
```

Start the development server:

```
npx expo start
```

Then open the project in Expo Go by scanning the QR code, or press a for an Android emulator or i for an iOS simulator.

To run a full development build (recommended for notifications and the custom app icon):

```
npx expo run:android
```

### Rebuilding the Android app

The [Install on Android](#install-on-android) APK is an [EAS Build](https://docs.expo.dev/build/introduction/) using the `preview` profile in `eas.json`. To produce a fresh APK (a new install page and download link):

```
npx eas-cli build -p android --profile preview
```

---

## Notes and known limitations

- Notifications: Local pickup reminders work in a development build and on iOS, including Expo Go on iOS. Expo Go on Android cannot display notifications because Expo removed that capability in SDK 53, so the app detects this and degrades gracefully with a clear message.
- App icon and splash: The custom icon and splash appear in a development or production build. Expo Go always shows its own icon, so the custom icon will not appear there.
- Credentials: The app uses the store's public Storefront API token, which is designed to ship inside client apps.

---

## How it maps to the judging criteria

- Functionality: The app opens reliably and supports the full core loop from browsing to a scheduled pickup reminder.
- Deployability: It shows real inventory pulled live from Shopify, with real carts and checkout.
- UI and UX: It is clean, mobile-first, and styled to match the store's brand, with consistent components and smooth interactions.
- Creativity: The Stroll discovery mode, the origin stories, the recovered retail values, the impact framing, and the Stoopy mascot all go beyond a basic storefront.

---

Stooping Club Berkeley is a branch of Stooping Club Foundation, a registered 501(c)(3) nonprofit. Everything is free. Happy stooping. 🌱
