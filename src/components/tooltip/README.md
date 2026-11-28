---
type: component
title: "Tooltip"
description: "Inline text trigger that opens a small panel on tap, positioned with CSS anchor positioning and flipping away from the viewport edge."
tags: [react, e-ink, ui-component, okf-v0.2]
resource: "src/components/tooltip/tooltip.component.tsx"
version: "1.0.0"
created_by: "agent:claude-opus-5-5" (2026-11-28T12:00:00Z)
---

# Tooltip

> **OKF Concept Document** — Follows Open Knowledge Format (OKF v0.2). TypeScript interfaces, standard prop signatures, and JSDoc types are intentionally excluded. Refer to source files for API types.

---

## Key Features
- Opens on tap/click (no hover), which suits e-ink touch devices
- Trigger is an inline `<button>` with a wavy (default) or solid underline, so it stays in the text flow
- Panel uses the native Popover API (`popover="auto"`): tapping outside closes it, tapping the trigger toggles it, and tapping the panel closes it
- Optional `title`, `subtitle` and `closeButton` ("X", label via `closeLabel`)
- `position` (`top` default, `bottom`, `left`, `right`) sets the preferred side; `position-try-fallbacks` flips it to the opposite side, or shifts it along the edge, when it would overflow the viewport — CSS only
- Panel renders in the top layer, so tables and scroll containers never clip it

---

## Code Conventions
- Uses `cx()` for modifiers `--top/--bottom/--left/--right` and `__trigger--wavy/--solid`
- Anchor names come from `useId` and are set through the React `style` prop (CSSOM), which works under a strict `style-src 'self'` CSP
- Trigger and panel are `<span>`/`<button>` only, so the component is valid inside `<p>`
- No transitions or animations

---

## Primary Use Cases
- Explaining abbreviations or terms inline in body text
- Short, non-critical context that should not open a full modal

---

## Limits & Restrictions
- Browsers without CSS anchor positioning show the panel as a sheet at the bottom of the viewport
- Browsers without the Popover API never show the panel
- `body` is rendered inside a `<span>`; keep it to inline or phrasing content when used inside a paragraph

---

## Component-Specific CSS & Tokens
- No new custom properties; uses `--eink-border-medium`, `--eink-border-width-medium`, `--eink-color-*`, `--eink-size-*`, `--eink-font-*`

---

## Related Concepts
- `Highlight` (`mono`) uses the same wavy underline; the Tooltip trigger sits closer to the text (`--eink-size-2` offset) so it stays clear of the next line
- `Modal` for content that needs actions or more space
