---
name: "DuoFit"
description: "Mobile-first light-mode fitness challenge design system for couples, pairing vibrant coral and teal partner identities with violet cooperative milestones."
---

## Overview

DuoFit is an energetic, clean, and friendly mobile-first Progressive Web App (PWA) designed exclusively for couples competing and collaborating in a fitness challenge. The interface balances playful 1v1 rivalry with shared cooperative milestones, keeping every check-in, VAR approval, and daily streak scannable at a glance.

The visual direction follows a **Modern Light-Mode Card** aesthetic: a soft neutral `#F8F9FA` canvas, crisp `#FFFFFF` cards with `16px` rounded corners, subtle ambient elevation, and expressive color coding that instantly distinguishes Partner A (Vibrant Coral), Partner B (Turquoise Teal), and Cooperative Goals (Electric Violet).

## Colors

Each partner has a dedicated, high-contrast color identity so scores, avatars, check-ins, and alerts are immediately recognizable without reading a label first. Cooperative goals, shared bonuses, and milestone badges use Electric Violet (`tertiary`), while approval/rejection actions in the VAR feed use semantic `success` and `error` tokens.

- **Primary (Partner A — Coral):** Represents Partner A's score, streak, and actions. Uses deep coral `#B52603` for accessible text/buttons and `#FF5A36` (`primary-container`) for vibrant badges and rings.
- **Secondary (Partner B — Teal):** Represents Partner B's score, streak, and actions. Uses deep teal `#006A61` for accessible text/buttons and `#86F2E4` (`secondary-container`) for soft highlights, plus `#0D9488` (`teal-accent`) for avatar rings and progress accents.
- **Tertiary (Cooperative — Violet):** Reserved for joint couple goals, "Treino Junto" bonus badges, and cooperative rewards.
- **Surfaces:** `#F8F9FA` (`surface`) canvas with `#FFFFFF` (`surface-container-lowest`) elevated cards.

```yaml
colors:
  coral-accent: "#FF5A36"
  teal-accent: "#0D9488"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#B52603"
    on-primary: "#FFFFFF"
    primary-container: "#FF5A36"
    on-primary-container: "#5A0C00"
    primary-soft: "#FFEDE9"
    secondary: "#006A61"
    on-secondary: "#FFFFFF"
    secondary-container: "#86F2E4"
    on-secondary-container: "#004D46"
    secondary-soft: "#E6FAF7"
    tertiary: "#732EE4"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#EADDFF"
    on-tertiary-container: "#380081"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8F9FA"
    on-background: "#191C1D"
    surface: "#F8F9FA"
    surface-dim: "#D9DADB"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F4F5"
    surface-container: "#EDEEEF"
    surface-container-high: "#E7E8E9"
    surface-container-highest: "#E1E3E4"
    on-surface: "#191C1D"
    surface-variant: "#F0F1F2"
    on-surface-variant: "#5C5F60"
    outline: "#757778"
    outline-variant: "#E1E3E4"
    inverse-surface: "#2E3132"
    inverse-on-surface: "#F0F1F2"
    inverse-primary: "#FFB4A3"
  dark:
    primary: "#FFB4A3"
    on-primary: "#630F00"
    primary-container: "#FF5A36"
    on-primary-container: "#5A0C00"
    primary-soft: "#3D0600"
    secondary: "#6BD8CB"
    on-secondary: "#003732"
    secondary-container: "#29A195"
    on-secondary-container: "#001D1A"
    secondary-soft: "#00201D"
    tertiary: "#D2BBFF"
    on-tertiary: "#3F008E"
    tertiary-container: "#A579FF"
    on-tertiary-container: "#380081"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111415"
    on-background: "#E1E3E4"
    surface: "#111415"
    surface-dim: "#111415"
    surface-bright: "#373A3B"
    surface-container-lowest: "#0C0F10"
    surface-container-low: "#191C1D"
    surface-container: "#1D2021"
    surface-container-high: "#282A2B"
    surface-container-highest: "#323536"
    on-surface: "#E1E3E4"
    surface-variant: "#2E3132"
    on-surface-variant: "#AAABAC"
    outline: "#8F9192"
    outline-variant: "#2E3132"
    inverse-surface: "#E1E3E4"
    inverse-on-surface: "#2E3132"
    inverse-primary: "#B52603"
```

## Typography

DuoFit pairs **Wix Madefor Display** for punchy, athletic headlines and scores with **Radio Canada Big** for crisp, legible Portuguese body copy, labels, and form controls. **Red Hat Mono** is used for tabular point values, countdowns, and timestamps.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 30px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 17px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first single-column fluid grid (`390px` target viewport) with `16px` horizontal page padding and a fixed bottom navigation bar (`72px` height + safe area) featuring a prominent centered floating `+` check-in action button. Content scrolls beneath a clean top header and above the bottom navigation bar with generous `96px` bottom clearance.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 20px
  page-margin: 16px
```

## Elevation & Depth

Depth is conveyed through **soft ambient shadows** on `#FFFFFF` cards resting over the `#F8F9FA` background (`shadow-sm` / `0 2px 10px rgba(25, 28, 29, 0.05)`), avoiding heavy drop shadows or harsh 1px borders. Interactive floating controls (like the central `+` FAB) use a slightly stronger `0 6px 16px rgba(181, 38, 3, 0.28)` shadow to lift off the navigation bar.

## Shapes

Friendly, approachable geometry with `16px` (`rounded-lg`) corners on all primary cards, `12px` (`rounded-md`) on nested tiles and media thumbnails, and `9999px` (`rounded-full`) pill shapes for status badges, filter chips, progress bars, and primary action buttons.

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

Interactions feel snappy and rewarding, like a modern fitness tracker. Button presses and chip toggles respond within `120ms`, while progress bars and modal sheets enter smoothly over `240ms` with decelerating easing.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All UI copy is in **Portuguese (Brasil)** with a warm, motivating, and slightly playful tone — like a supportive partner teasing you to hit the gym.

- **Tone:** Energetic, direct, and friendly. Short micro-copy over long explanations.
- **Capitalisation:** Sentence case for headings, buttons, and descriptions; concise 1–2 word labels for navigation tabs (`Home`, `Diário`, `Regras`, `Perfil`).
- **Terminology:** Consistently use *Check-in*, *VAR*, *Treino Junto*, *Streak*, *Carta de Imunidade / Day Off*, and *pts*.
- **Numbers:** Use `tabular-nums` for all scores, countdowns, and points (e.g., `145 / 300 pts`, `0.5 pt`, `4/5`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
