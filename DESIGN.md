---
name: "Tervanoq — Editorial Precision AIOps"
description: "A calm, authoritative light-mode design system for Tervanoq.com, pairing tinted mint-paper surfaces and forest green authority with editorial serif headlines and crisp monospace telemetry."
---

## Overview

Tervanoq is an enterprise AI observability, anomaly detection, and incident intelligence platform built for platform engineering and SRE teams. Rather than mimicking dark, neon-lit NOC dashboards, the visual system projects calm operational authority: crisp tinted mint-paper surfaces, deep forest green primary actions, alert-rust accents reserved strictly for anomaly signals, and editorial serif display typography paired with structured grotesk body copy and monospace telemetry.

The aesthetic blends **Corporate / Modern** clarity with **Editorial** typographic contrast. Every screen prioritizes instant signal-to-noise proof, generous whitespace around a single focal point, and scannable data density.

## Colors

The palette pairs a grounded **Forest Green** primary (`#00652C` / `#15803D`) representing system health and resolution with an **Alert Rust** secondary (`#AC3400` / `#C2410C`) reserved for anomaly spikes, incident badges, and critical escalation cues. Surfaces step cleanly from pure white elevated cards (`surface-container-lowest`) over a subtle mint-tinted canvas (`surface`) so multi-panel telemetry previews separate naturally without heavy drop shadows.

- **Primary:** System health, primary CTAs, and active navigation states.
- **Secondary:** Anomaly detection callouts, incident severity tags, and predictive breach warnings.
- **Surface & Containers:** Tonal hierarchy from `#ECFDF3` canvas to `#FFFFFF` product cards and `#D5E7DD` subtle structural containers.

```yaml
colors:
  light:
    primary: "#00652C"
    on-primary: "#FFFFFF"
    primary-container: "#15803D"
    on-primary-container: "#D3FFD5"
    secondary: "#AC3400"
    on-secondary: "#FFFFFF"
    secondary-container: "#FD6B36"
    on-secondary-container: "#5D1900"
    tertiary: "#97344A"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#B64C62"
    on-tertiary-container: "#FFF1F1"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#ECFDF3"
    on-background: "#101E19"
    surface: "#ECFDF3"
    surface-dim: "#CDDED4"
    surface-bright: "#ECFDF3"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#E6F8EE"
    surface-container: "#E1F2E8"
    surface-container-high: "#DBECE2"
    surface-container-highest: "#D5E7DD"
    on-surface: "#101E19"
    surface-variant: "#DAE6D7"
    on-surface-variant: "#3F493F"
    outline: "#6F7A6E"
    outline-variant: "#BECABC"
    inverse-surface: "#25332D"
    inverse-on-surface: "#E4F5EB"
    inverse-primary: "#79DB8D"
    warning: "#9B4500"
    on-warning: "#FFFFFF"
    warning-container: "#FFDBCA"
    on-warning-container: "#331200"
    info: "#006A63"
    on-info: "#FFFFFF"
    info-container: "#72F7EA"
    on-info-container: "#00201D"
  dark:
    primary: "#79DB8D"
    on-primary: "#003916"
    primary-container: "#15803D"
    on-primary-container: "#D3FFD5"
    secondary: "#FFB59D"
    on-secondary: "#5D1800"
    secondary-container: "#B43700"
    on-secondary-container: "#FFD8CC"
    tertiary: "#FFB2BD"
    on-tertiary: "#630A25"
    tertiary-container: "#B64C62"
    on-tertiary-container: "#FFF1F1"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#081611"
    on-background: "#D5E7DD"
    surface: "#081611"
    surface-dim: "#081611"
    surface-bright: "#2D3C36"
    surface-container-lowest: "#04110C"
    surface-container-low: "#101E19"
    surface-container: "#14221D"
    surface-container-high: "#1E2D27"
    surface-container-highest: "#293831"
    on-surface: "#D5E7DD"
    surface-variant: "#3F493F"
    on-surface-variant: "#BECABC"
    outline: "#889487"
    outline-variant: "#3F493F"
    inverse-surface: "#D5E7DD"
    inverse-on-surface: "#25332D"
    inverse-primary: "#006D30"
    warning: "#FFB68E"
    on-warning: "#532200"
    warning-container: "#763300"
    on-warning-container: "#FFDBCA"
    info: "#51DBCE"
    on-info: "#003733"
    info-container: "#00504A"
    on-info-container: "#72F7EA"
```

## Typography

A three-family modern technical pairing:
- **Display & Section Headlines (`Mona Sans`):** Clean, architectural grotesque sans-serif that gives Tervanoq's business narrative crisp modern authority.
- **UI & Body (`Commissioner`):** High-legibility humanist sans-serif engineered for scannable feature copy, navigation, and dense enterprise tables.
- **Telemetry & Metrics (`Red Hat Mono`):** Tabular monospace for trace IDs, latency percentiles, timestamps, and incident correlation logs.

```yaml
typography:
  display-lg:
    fontFamily: "Mona Sans"
    fontSize: 64px
    fontWeight: 600
    lineHeight: 68px
    letterSpacing: -1.0px
  display-lg-mobile:
    fontFamily: "Mona Sans"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Mona Sans"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 54px
    letterSpacing: -0.75px
  display-md-mobile:
    fontFamily: "Mona Sans"
    fontSize: 30px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Mona Sans"
    fontSize: 38px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Mona Sans"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Commissioner"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Commissioner"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Commissioner"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop marketing and product showcase pages use a centered **12-column Fixed-Max-Width Grid** (`max-w-[1240px]`) with `24px` gutters and `32px` outer page margins, collapsing cleanly to a single-column fluid grid with `16px` gutters on mobile. All spacing steps derive from a strict `4px` / `8px` base unit. Keep internal component padding (`gutter-sm`, `gutter-md`, `gutter-lg`) distinct from vertical section rhythm (`section`, `section-lg`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  section-lg: 96px
  page-margin: 32px
```

## Elevation & Depth

Tervanoq uses **Tonal Layering** paired with **Low-Contrast Outlines** (`1px solid` using `outline-variant`) and subtle ambient elevation on primary product previews. Pure white cards (`surface-container-lowest`) sit cleanly atop the mint-tinted `surface` canvas, while nested telemetry panels step into `surface-container-low` or `surface-container`. Avoid heavy drop shadows, neon glows, or backdrop-blur glassmorphism; depth is communicated through crisp surface contrast and hairline borders.

## Shapes

The system follows a **Soft Enterprise** shape language: generous yet disciplined corner radii (`12px` for feature cards and telemetry windows, `8px` for buttons and inputs, `9999px` for status badges and pills) that soften technical complexity without feeling playful.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, deterministic, and understated. Button and tab transitions resolve within `120ms` (`state-change`), while interactive architecture panels and telemetry drawers enter smoothly over `240ms` with a decelerating curve. Nothing loops decoratively, and all animations respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Precise, calm, and technically credible. Speak directly to SRE and platform engineering outcomes (MTTR, alert compression, root-cause isolation) without hype or buzzwords like "reimagine" or "seamlessly."
- **Capitalisation:** Sentence case for all headings, navigation links, buttons, and badges; uppercase `Spline Sans Mono` only for short status tags (`P1 RESOLVED`, `OTEL NATIVE`).
- **Terminology:** Use *signal*, *anomaly*, *incident*, *blast radius*, and *correlation* consistently.
- **Button & action labels:** Verb-first outcome labels (`Request Architecture Demo`, `Explore Live Incident`, `Inspect Trace`).
- **Numbers & units:** Always apply `tabular-nums` to latency (`42 ms`), uptime (`99.994%`), alert counts (`1,420 -> 1`), and timestamps (`14:22:08 UTC`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
