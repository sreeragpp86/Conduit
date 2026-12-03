---
name: Conduit
description: Swiss Transit & Wayfinding Studio design system for Conduit's spatial DAG workflow engine.
colors:
  bg: "#f6f5f0"
  bg-elevated: "#ffffff"
  bg-subtle: "#eceae2"
  fg: "#171717"
  fg-muted: "#52524e"
  fg-subtle: "#6e6d67"
  border: "#d6d4cc"
  border-strong: "#171717"
  canvas-grid: "#d0cec4"
  edge-idle: "#8c8a82"
  primary: "#d9381e"
  primary-hover: "#b92b14"
  primary-light: "#fdece9"
  prompt: "#d9381e"
  llm: "#1d4ed8"
  output: "#15803d"
  warning: "#b45309"
  danger: "#dc2626"
  dark-bg: "#131417"
  dark-bg-elevated: "#1b1c20"
  dark-bg-subtle: "#24262b"
  dark-fg: "#f3f2ed"
typography:
  heading:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  ui:
    fontFamily: "Geist, system-ui, -apple-system, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
  mono:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0em"
  telemetry:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0em"
  micro:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "10px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.04em"
rounded:
  md: "8px"
  lg: "12px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.bg-elevated}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
---

## Overview

Conduit adopts a **Swiss Transit & Wayfinding Studio** aesthetic: warm station-ivory daylight surfaces (`#F6F5F0`) with crisp white-enamel panels (`#FFFFFF`), 1px architectural hairlines (`#D6D4CC`), and signal-coded node lines—completely free of purple/blue AI gradients. Dark mode (`[data-theme="dark"]`) translates the same hierarchy onto matte railway slate (`#131417` ground, `#1B1C20` enamel cards, `#F3F2ED` chalk ink).

## Colors

- **Daylight surfaces:** `#F6F5F0` canvas ground, `#FFFFFF` elevated panels/cards, `#ECEAE2` recessed wells and inputs.
- **Ink & hairlines:** `#171717` primary ink, `#52524E` secondary ink, `#D6D4CC` structural hairlines, `#D0CEC4` 24px engineering grid.
- **Signal inks (zero gradients):**
  - Primary CTA & Prompt Input: `#D9381E` (signal vermilion)
  - LLM Agent: `#1D4ED8` (cobalt)
  - Output Renderer: `#15803D` (forest)
  - Running state: `#B45309` (amber)
  - Error state: `#DC2626` (red)

## Typography

- **UI sans (`Geist`):** Tight `-0.02em` tracking on product title (`Conduit`), neutral `0` tracking on body and controls.
- **Technical monospace (`Geist Mono`):** Used exclusively for data, type identifiers (`prompt_input`, `llm_inference`, `output_renderer`), shortcuts, and `tabular-nums` latency/token telemetry (`0ms`, `602ms`, `~156 tok`).

## Layout

Full-viewport (`h-dvh w-screen`) flex shell with non-overlapping regions:
1. **TopBar (`h-14`):** Full-width header with solid ink brand badge, single-line title, workflow chip, action buttons with tooltips, theme toggle, backend health indicator, and signal-vermilion `Execute` CTA.
2. **Workspace Body (`flex-1 min-h-0`):** Collapsible `280px` (`64px` collapsed) left `Menu` sidebar (`Nodes` / `Workflow` tabs) beside the React Flow canvas (`flex-1 min-w-0`), with bottom-left MiniMap, top-right node/edge counter, and bottom-right `CanvasToolbar`.
3. **StatusFooter:** Anchored below the workspace body with live engine health, `API Docs`, `GitHub`, and attribution.

## Elevation & Depth

- Structural separation uses `1px` hairline borders (`--color-border`) and surface stepping (`--color-bg` → `--color-bg-elevated` → `--color-bg-subtle`) rather than heavy drop shadows.
- Node cards use soft offset shadows (`--shadow-md`) and `3px` top signal strips; modals use `--shadow-2xl` over a subtle backdrop scrim.

## Shapes

- `8px` (`rounded-lg`) for buttons, inputs, tabs, and palette items.
- `12px` (`rounded-xl`) for station node cards, canvas toolbar, and modals.
- `9999px` (`rounded-full`) for port handles and status indicator dots.

## Components

- **Buttons:** Immediate tactile press feedback (`active:scale-[0.97]`, `150ms cubic-bezier(0.23, 1, 0.32, 1)`). Solid `--color-primary` for primary actions; square `size="icon"` (`32×32`) for toolbar buttons.
- **Station Nodes (`BaseNode`):** Capped with a `3px` color-coded signal bar, solid port handles (`w-3 h-3`), and `tabular-nums` latency badges on completion.
- **Tooltips:** Portaled with viewport-clamped `getBoundingClientRect()` coordinates and high-contrast ink background (`#171717` in daylight, `#F3F2ED` in dark mode) on every icon button.

## Do's and Don'ts

- **Do** use flat, high-contrast signal inks and CSS theme variables (`var(--color-*)`) across all controls and modals.
- **Do** honor `prefers-reduced-motion` and keep UI transitions under `200ms` using `cubic-bezier(0.23, 1, 0.32, 1)`.
- **Don't** introduce purple/violet gradients, neon handle halos, or `transition: all`.
- **Don't** hardcode `text-white/*` or `bg-white/*` in shared primitives; always pair surfaces and text through semantic theme tokens.
