---
name: "CraftLeads Design System"
description: "High-contrast SaaS CRM design system for CraftLeads by CraftTech, pairing deep emerald authority with crisp slate surfaces and monospace telemetry."
---

## Overview

CraftLeads by CraftTech is a high-contrast, data-dense B2B lead-generation CRM built for regional sales and scraping teams across 11 global territories. The interface balances authoritative **deep emerald** brand anchoring with crisp, high-legibility slate surfaces in light mode (default) and deep navy-slate surfaces in dark mode.

The design style is **Corporate / Modern** with **High-Contrast** data clarity: flat tonal elevation, sharp hairline borders, tabular monospace phone numbers and timestamps, and unmistakable semantic badges for website-gap opportunities and lead status.

## Colors

The palette preserves CraftTech's exact brand hexes: `#F8FAFC` light canvas, `#FFFFFF` elevated cards, `#064E3B` deep emerald primary, `#10B981` mint accent, `#F59E0B` amber opportunity highlights, `#EF4444` red "No Website" badges, and `#0B1120` / `#1E293B` dark mode surfaces.

- **Primary & Accent:** Deep emerald (`#064E3B`) anchors navigation, primary actions, and the split-screen brand panel. Mint (`#10B981`) highlights active states, hover borders, and live progress indicators.
- **Semantic Signals:** Amber (`#F59E0B`) calls out high-value "Leads Without Website" opportunities; red (`#EF4444`) flags missing-website badges; emerald-tinted containers confirm completed scrapes and active users.
- **Light & Dark Modes:** Light mode is the default; every surface, text, and border token has a paired `dark:` counterpart for instant theme switching.

```yaml
colors:
  emerald-primary: "#064E3B"
  mint-accent: "#10B981"
  amber-opportunity: "#F59E0B"
  no-website-red: "#EF4444"
  light:
    primary: "#064E3B"
    on-primary: "#FFFFFF"
    primary-container: "#D1FAE5"
    on-primary-container: "#064E3B"
    secondary: "#059669"
    on-secondary: "#1C1C1C"
    secondary-container: "#ECFDF5"
    on-secondary-container: "#064E3B"
    tertiary: "#B45309"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FEF3C7"
    on-tertiary-container: "#78350F"
    error: "#DC2626"
    on-error: "#FFFFFF"
    error-container: "#FEE2E2"
    on-error-container: "#991B1B"
    surface: "#F8FAFC"
    on-surface: "#0F172A"
    on-surface-variant: "#475569"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F5F9"
    surface-container: "#FFFFFF"
    surface-container-high: "#E2E8F0"
    outline: "#CBD5E1"
    outline-variant: "#E2E8F0"
  dark:
    primary: "#10B981"
    on-primary: "#022C22"
    primary-container: "#064E3B"
    on-primary-container: "#D1FAE5"
    secondary: "#34D399"
    on-secondary: "#022C22"
    secondary-container: "#065F46"
    on-secondary-container: "#ECFDF5"
    tertiary: "#F59E0B"
    on-tertiary: "#2A1700"
    tertiary-container: "#78350F"
    on-tertiary-container: "#FEF3C7"
    error: "#F87171"
    on-error: "#450A0A"
    error-container: "#7F1D1D"
    on-error-container: "#FEE2E2"
    surface: "#0B1120"
    on-surface: "#F8FAFC"
    on-surface-variant: "#94A3B8"
    surface-container-lowest: "#0F172A"
    surface-container-low: "#1E293B"
    surface-container: "#1E293B"
    surface-container-high: "#334155"
    outline: "#334155"
    outline-variant: "#1E293B"
```

## Typography

**Inter** handles all UI headlines, navigation, labels, and body copy for crisp SaaS readability. **Geist Mono** is reserved for phone numbers, scrape timestamps, countdown timers (`HH:MM:SS`), and tabular metric counts so digits align vertically across cards and tables.

```yaml
typography:
  display-md:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-md-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-lg:
    fontFamily: "Geist Mono"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  mono-md:
    fontFamily: "Geist Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop uses a persistent `260px` fixed left sidebar paired with a fluid main workspace (`max-w-[1440px]`, `24px` page padding, `16px–24px` grid gutters). Mobile uses a sticky `56px` top header and a fixed `64px` bottom navigation bar with `16px` horizontal page padding and `12px–16px` vertical gaps. All spacing follows a strict `4px` base grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface contrast** and **1px hairline borders** (`outline-variant` / `outline`) rather than heavy drop shadows. Cards sit on `#FFFFFF` (`dark:#1E293B`) over `#F8FAFC` (`dark:#0B1120`) canvas, with subtle `shadow-sm` only on interactive dropdowns, sticky headers, and hovered directory cards (which also gain a mint `#10B981` border highlight).

## Shapes

Clean, structured SaaS geometry: `8px` (`DEFAULT`) for buttons, inputs, and table containers; `12px` (`md`) for KPI, directory, and dashboard cards; `16px` (`lg`) for auth panels and modal containers; `9999px` (`full`) for status pills, region chips, and avatars.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Button hovers, card border highlights, and dark-mode switches complete in `120ms`. Tab panels and drawers enter with a decelerating `200ms` transition. Only `transform`, `opacity`, and `color` / `border-color` animate.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, operational, and data-first. Clear labels ("Scrape Both", "WhatsApp Pitch", "No Website") without marketing fluff.
- **Capitalisation:** Title Case for navigation items, page titles, and primary CTA buttons; Sentence case for helper text, notes, and Do's & Don'ts guidance.
- **Numbers & Timestamps:** Always use `tabular-nums` and `Geist Mono` for phone numbers (`+91 98401 22410`), countdowns (`00:04:18`), and scrape timestamps (`19 Dec 2026, 05:30 AM`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
