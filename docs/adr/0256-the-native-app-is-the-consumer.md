# ADR-0256 — The native app is the consumer

**Date:** 2026-12-02
**Status:** Accepted
**Amends:** ADR-0019 (its deferred native platform ships), ADR-0003 (the mobile type scale gets its native context)

## Context

ADR-0019 deferred a native platform with an explicit trigger: *"Native ships **the day a native app exists**"*, on
the rule that a platform needs a consumer, not a hypothetical. That day has come: the Tolbi field app (Expo,
React Native 0.86, New Architecture) is a product of the same brand, used on the ground by the same organisations
as the SaaS.

It currently carries its own theme (inherited from a starter template), and an audit of it measured what a
system without a shared source produces:

- the brand greens are **the same hexes** as `color.brand.*` — copied, not consumed;
- **814** literal `fontSize` values across ~15 sizes, where this system has one mobile scale;
- **588** literal `borderRadius` values across 10+ steps, where this system has six roles;
- **800** hex literals outside its theme, two parallel UI kits, nine buttons.

Sharing components is not possible — the SaaS is Vue, the app is React Native. Sharing **decisions** is: that
is what tokens are. This is the common shape of brands that ship both (Polaris, Atlassian, Primer, Material 3):
one token source, one component kit per platform, the same component vocabulary.

## Decisions

### 1. `./tokens/native` ships, generated from the same sources

`tokens/native.mjs` builds it; `npm run tokens` writes `tokens/dist/native.js` + `native.d.ts`, and the export
map publishes it as `@abi-shai/tolbi-design-system/tokens/native`. No source changes: the native platform reads
the files every other platform reads.

### 2. Everything is resolved to what a `StyleSheet` accepts

React Native has no cascade, no `var()`, no `rem`, no `color-mix()`. A value that slips through unresolved is not
an error there — **it is a style silently dropped**. So:

| Source | Native |
|---|---|
| `1.5rem` | `24` (the sources are authored against a 16px root) |
| `2px`, `300ms`, `0.96` | `2`, `300`, `0.96` |
| `color-mix(in srgb, X 60%, transparent)` | `rgba(…, 0.6)` — mixing with transparent in sRGB **is** an alpha |
| `cubic-bezier(0.25, 0, 0, 1)` | `[0.25, 0, 0, 1]`, for `Easing.bezier(...)` |
| a `box-shadow` list | the same list, colours resolved — React Native's `boxShadow` reads it (0.76+, New Architecture) |
| `-0.005em` letter-spacing | points: `em × fontSize` (React Native's unit) |

Any other `color-mix()` form, or a dimension in another unit, **throws** — the build fails rather than ship a
value the app would drop.

### 3. Both modes ship side by side

CSS chooses a mode with `[data-theme="dark"]`; React Native has no selector to scope it. `colors` and `elevation`
are therefore `{ light, dark }`, and `themes.{light,dark}` pairs them for a theme provider. ADR-0029's rule
carries over unchanged: **the product chooses the mode, not the OS**. Parity is guaranteed upstream by
`dark-mode-parity`, and checked again on the output.

### 4. Typography is the mobile scale, as ready `TextStyle`s

ADR-0003 defined the mobile scale as a *native* context (`sp`, Dynamic Type). This is it: the 23 roles, sizes and
line heights from `semantic.mobile.json`, weight and letter-spacing from the web roles — exactly what the cascade
gives under `[data-typography="mobile"]`, where the mobile file redefines only size and line height.

A role carries a **font file**, not a `fontWeight`: on Android a custom font's weight *is* its file, and a
`fontWeight` beside a custom `fontFamily` falls back to a synthesised or system face. The files are named as
`@expo-google-fonts/*` exports them (`Poppins_600SemiBold`), and `fontFiles` lists them, so the app registers
exactly those keys. Poppins everywhere, JetBrains Mono for `code-md` only (ADR-0003) — the app's Inter body text
is the app's to migrate, not this system's to accommodate.

### 5. What ships, and what does not

**Ships:** semantic colours (`text` / `bg` / `border`, both modes), `spacing`, `radius` (**roles only** —
ADR-0013: a raw step is drift), `borderWidth`, `controlPadding` (as `{ paddingVertical, paddingHorizontal }`),
`zIndex`, `typography`, `motion`, `elevation` (both modes), and — re-exported from the JS platform, since they are
platform-neutral — the chart palettes and the `easing` functions.

**Does not:** primitive ramps (ADR-0009: components consume the semantic layer), `widths` and `containers` (web
layout), `backdrop.*` (a CSS filter with no `StyleSheet` form), focus rings (no keyboard focus on touch — revisit
if the app ships one). Each returns with its first consumer, on ADR-0019's rule.

### 6. Components are not shared — their vocabulary is

The app builds its own React Native components. A component that exists here keeps **its name, its anatomy and
its props' vocabulary** there (`Button` `primary`/`secondary`/`ghost`, `Badge` `tone`, …). A component the app
needs that has no web counterpart is still recorded here as an ADR, so the catalogue stays the one place the
brand's UI is decided.

## Verification

`scripts/native-tokens.test.mjs` (13 tests, in `npm test`): nothing CSS-only survives (`rem`, `var(`,
`color-mix`, `{`, `ms`), every dimension is a finite number, every colour is a hex or an `rgba()`, the modes have
the same keys and actually differ, typography is the mobile scale with no `fontWeight`, radius has no raw step,
each conversion fires and refuses, and the module and its declarations name the same exports. Mutation-checked
(ADR-0018): dropping the rem conversion, the mobile override, the dark source or the alpha conversion each fails
the suite.

## Still open

- **The app's migration** — its `src/theme/` re-pointed at `./tokens/native`, then its literals, feature by feature.
- **A lint for the app**, the equivalent of `no-colour-literal` and `no-raw-radius` for `StyleSheet` objects.
- **Dynamic Type ceiling** — React Native scales text with the OS setting; whether roles cap it
  (`maxFontSizeMultiplier`) is a decision for the app's first component pass.
