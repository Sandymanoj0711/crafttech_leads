---
name: "CraftLeads Design System"
description: "Clean, high-contrast SaaS design system for CraftLeads, CraftTech's Tamil Nadu lead-generation CRM."
---

## Overview

CraftLeads is a fast, sales-focused lead-generation CRM built for CraftTech, a web and mobile app development agency in Tamil Nadu, India. Inspired by Linear, Vercel, and HubSpot, the interface prioritizes rapid scannability, clear opportunity signals, and zero-friction outreach (WhatsApp, Call, Maps) across both desktop dashboards and mobile field-sales workflows.

The visual personality is **crisp, trustworthy, and action-oriented**: generous whitespace on a cool `#F8FAFC` canvas, pure white elevated cards with subtle slate borders, deep emerald green (`#064E3B`) for primary brand authority, bright mint (`#10B981`) for positive momentum, warm amber (`#F59E0B`) for high-value website opportunities, and red (`#EF4444`) to flag prospects without a website.

## Colors

The palette pairs CraftTech's deep emerald green primary with bright mint, warm amber, and alert red semantic accents over neutral slate surfaces. Light mode is the default; a full dark mode token set is provided for optional dark theme switching.

- **Primary (`#064E3B`):** Deep emerald green for primary CTAs, active navigation states, and brand headers.
- **Accent (`#10B981`):** Bright mint for positive trends, active indicators, and success states.
- **Opportunity (`#F59E0B`):** Warm amber for highlighting high-potential leads and "Leads Without Website" KPIs.
- **No Website (`#EF4444`):** High-visibility red for "No Website – Opportunity" ribbons and failed scrape alerts.

```yaml
colors:
  brand-emerald: "#064E3B"
  brand-mint: "#10B981"
  brand-amber: "#F59E0B"
  brand-red: "#EF4444"
  accent: "#10B981"
  on-accent: "#022C22"
  accent-container: "#D1FAE5"
  on-accent-container: "#065F46"
  opportunity: "#F59E0B"
  on-opportunity: "#1C1917"
  opportunity-container: "#FFFBEB"
  on-opportunity-container: "#92400E"
  error: "#DC2626"
  on-error: "#FFFFFF"
  error-container: "#FEF2F2"
  on-error-container: "#B91C1C"
  info: "#2563EB"
  on-info: "#FFFFFF"
  info-container: "#EFF6FF"
  on-info-container: "#1E40AF"
  light:
    primary: "#064E3B"
    on-primary: "#FFFFFF"
    primary-container: "#ECFDF5"
    on-primary-container: "#064E3B"
    secondary: "#334155"
    on-secondary: "#FFFFFF"
    secondary-container: "#F1F5F9"
    on-secondary-container: "#1E293B"
    background: "#F8FAFC"
    on-background: "#0F172A"
    surface: "#F8FAFC"
    on-surface: "#0F172A"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8FAFC"
    surface-container: "#F1F5F9"
    surface-container-high: "#E2E8F0"
    on-surface-variant: "#475569"
    outline: "#94A3B8"
    outline-variant: "#E2E8F0"
  dark:
    primary: "#10B981"
    on-primary: "#022C22"
    primary-container: "#064E3B"
    on-primary-container: "#D1FAE5"
    secondary: "#CBD5E1"
    on-secondary: "#0F172A"
    secondary-container: "#1E293B"
    on-secondary-container: "#E2E8F0"
    background: "#0B1120"
    on-background: "#F8FAFC"
    surface: "#0F172A"
    on-surface: "#F8FAFC"
    surface-container-lowest: "#1E293B"
    surface-container-low: "#1E293B"
    surface-container: "#273549"
    surface-container-high: "#334155"
    on-surface-variant: "#94A3B8"
    outline: "#64748B"
    outline-variant: "#334155"
```

## Typography

CraftLeads uses **Inter** across all headings, UI labels, tables, and body copy for crisp geometric legibility and tabular-numeral alignment. **Spline Sans Mono** is used for timestamps, scrape run IDs, and phone/CSV codes.

Use inline Lucide-style `<svg>` icons (`stroke="currentColor"`, `stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`) throughout the interface instead of icon fonts or text-only links.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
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
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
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
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop uses a persistent collapsible left sidebar (`240px` expanded, `72px` collapsed) paired with a sticky `64px` top bar and a fluid main content area (`max-w-7xl` with `24px`–`32px` padding). Mobile (`<768px`) collapses the sidebar into a fixed bottom navigation bar (`64px` height) with a compact top header and `16px` page gutters.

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

Hierarchy relies on clean tonal separation (`#F8FAFC` page ground vs `#FFFFFF` cards) reinforced by `1px` slate-200 (`outline-variant`) hairline borders and ultra-soft ambient shadows (`0 1px 3px rgba(15, 23, 42, 0.05)`). Slide-over drawers and modals use a deeper ambient shadow with a subtle slate scrim.

## Shapes

Cards, modals, and panels use `12px` (`md`) to `16px` (`lg`) rounded corners for a modern, approachable SaaS feel. Buttons, inputs, and dropdowns use `12px` (`md`), while status chips and badges use `full` pill radii.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Hover and focus transitions resolve in `120ms`, while slide-over detail panels and modals enter with a decelerating `220ms` curve.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-in
```

## Voice & Content Strategy

- **Tone:** Direct, sales-focused, and locally grounded in Tamil Nadu (Chennai, Coimbatore, Madurai, Trichy, Salem, Tirunelveli, Erode, Vellore).
- **Capitalisation:** Sentence case for headings, labels, and buttons ("Start scrape", "Export CSV", "Add note").
- **Numbers:** Tabular numerals (`tabular-nums`) for all KPIs, ratings, review counts, phone numbers, and scrape durations.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
