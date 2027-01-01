---
type: component
title: "ScreenRefresh"
description: "Full-screen black, then white flash that clears ghost images from an e-ink display, driven by useScreenRefresh()."
tags: [react, e-ink, ui-component, okf-v0.2]
resource: "src/components/screen-refresh/screen-refresh.component.tsx"
version: "1.0.0"
created_by: "agent:claude-opus-5-6" (2027-01-01T12:00:00Z)
---

# ScreenRefresh

> **OKF Concept Document** — Follows Open Knowledge Format (OKF v0.2). TypeScript interfaces, standard prop signatures, and JSDoc types are intentionally excluded. Refer to source files for API types.

---

## Key Features
- Covers the viewport in the colour of the current `frame` (`"black"` or `"white"`); renders nothing for `null`.
- `useScreenRefresh()` provides the frame and a `refresh()` trigger. With `step` and `every` it also refreshes by itself every few steps (turns, pages), never on mount and never when the step falls.
- Hidden from assistive technology.

---

## Code Conventions
- Uses `cx()` from `src/utils/cx.utils.ts` for className merging.
- BEM classes prefixed `eink-`: `.eink-screen-refresh` with the modifiers `--black` and `--white`.
- Timing and counting live in the hook; the component only renders.

---

## Primary Use Cases
- A "Refresh screen" button in apps that update small regions and leave ghost images behind.
- Automatic refreshes in games and readers, as an option: flashing unasked can be disturbing.

---

## Limits & Restrictions
- An ancestor with a `transform` or `filter` limits `position: fixed` to its own box. Render `ScreenRefresh` at the top of the app.
- Only changes what the browser draws. Whether the panel runs a full refresh waveform is up to the device.

---

## Component-Specific CSS & Tokens
- `--eink-color-refresh-black` and `--eink-color-refresh-white` are independent of the primary/secondary colours, so the flash stays black and white in an app with a dark theme.
- `--eink-z-index-refresh` lies above modals and notifications.

---

## Related Concepts
- `src/hooks/use-screen-refresh/` — state and timing.
