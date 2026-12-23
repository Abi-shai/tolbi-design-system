# ADR-0264 — One repository, two component kits

**Date:** 2026-12-18
**Status:** Accepted — phases 1 (the restructure) and 2 (the native skeleton) done; 3–8 follow
**Amends:** ADR-0256 §6 (« the components are not shared; their vocabulary is »), ADR-0019 (the
platforms this repository ships)

## Context

ADR-0256 shipped the tokens to React Native and drew the line at components: « a React Native
`Button` is not this package's `Button`, and never will be ». That held while one app consumed them.
On 18 December the owner decided that the iOS app will be **React Native too** (Expo, like the Android
field app). Two apps now need the same mobile components, and the components live in one of them —
tolbi-os `src/components/`, 4 225 lines, 40-odd files — where the second app cannot reach them.

Benchmarked: Coinbase CDS is one monorepo (`cds-common`, `cds-web`, `cds-mobile`), each package
published; Fluent and Ant Design keep a repository per platform; Polaris and Primer share tokens and
keep their mobile components unpublished. The owner chose **Coinbase's model**: this repository is
where Tolbi's UI is decided (ADR-0256 §6 already said so), so it is where the mobile kit is published.

Three facts from the app constrain the package:

- tolbi-os **copies** the tokens with `scripts/sync-ds-tokens.mjs` rather than installing the package,
  because the package depends on Vue, lives on GitHub Packages (auth in EAS), and exposes only an
  `import` condition that Jest cannot resolve.
- The components read the app's `ThemeProvider` (38 imports), its `Text` (31) and **i18n keys** (37:
  `tx`, `TxKeyPath`, `i18next`). None of the three can cross into a package as they are.
- The icons are a **hand-authored Feather registry** (389 lines), which ADR-0004 forbids here.

## Decisions

### 1. Everything in `packages/`

The owner chose the full layout over « web at the root, `packages/native` beside it »: three packages
on one footing, even though it moves every path.

```
packages/
  tokens/   @abi-shai/tolbi-tokens, private — sources, build, native.mjs, lint, contrast, their tests
  web/      @abi-shai/tolbi-design-system — the Vue kit, unchanged for consumers
  native/   @abi-shai/tolbi-mobile-design-system — « Tolbi Mobile Design System », React Native
docs/adr/   one decision log for both platforms
```

npm workspaces at the root; the root `package.json` is private and only orchestrates (`npm run build`
builds the tokens, lints, runs every workspace's tests, then builds each kit). **`tokens` is not
published**: each kit carries its own copy at build — the web one in `dist/tokens/` exactly as before,
the native one inside its bundle — so a consumer installs one package, and a third version line is not
created. Scripts follow their owner: the linter and the contrast and native-token tests go to
`tokens` (they guard the tokens, and the linter reads the kits as siblings, `../web/components`); the
generators, their raw inputs and manifests, and the web's own tests go to `web`.

The web package's **public surface does not move**: same name, same `exports` (`./tokens/native`
included, for tolbi-os until it switches), same `dist/`.

ADRs are records: their paths stay as written. The map, for reading them:

| Before | After |
|---|---|
| `components/`, `composables/`, `stories/`, `public/`, `rules/`, `.storybook/` | `packages/web/…` |
| `docs/Introduction.mdx` | `packages/web/docs/Introduction.mdx` (the web catalogue's page) |
| `tokens/src/`, `tokens/build.js`, `tokens/native.mjs`, `tokens/fonts.css` | `packages/tokens/…` |
| `tokens/stories/` | `packages/web/stories/tokens/` |
| `tokens/dist/` | `packages/tokens/dist/` (build output) |
| `scripts/lint-tokens*.mjs`, `scripts/contrast.test.mjs`, `scripts/native-tokens.test.mjs` | `packages/tokens/scripts/` |
| every other `scripts/…` | `packages/web/scripts/…` |
| `dist/`, `storybook-static/` | `packages/web/dist/`, `packages/web/storybook-static/` |

### 2. The native kit is self-contained

- **No Vue, no i18n, no app context.** Strings are props with French defaults, as on the web
  (`homeLabel`, `closeLabel`…); the app passes `t('…')`. An i18n key in a package is a dependency on
  the app's dictionary.
- **Its own `ThemeProvider`**, built on ADR-0256's `themes` — `mode` is a prop, the product's choice
  (ADR-0029), not `useColorScheme()` and not storage; `useTheme()` returns `{ colors, elevation,
  typography, spacing, radius, … }`.
- **`Text` takes a typography role as `variant`** (`variant="bodyMd"`), the native form of ADR-0011's one
  declaration. Not `role`: React Native spends that name on accessibility (`TextProps.role`), and the
  app already calls it `variant`.
- **Icons are generated** from the same `icons.manifest.txt` — now `packages/tokens/icons.manifest.txt`,
  read by both generators — into `react-native-svg`: one Lucide subset (206), two renderers, ADR-0004's
  sizes — but an **absolute** stroke (`weight`, px), as the mobile Figma draws it (amended below). React Native has no `currentColor`, so an entry is a function of the ink, and the
  few shapes Lucide fills with `currentColor` take the icon's `color`.
- Peer dependencies only: `react`, `react-native`, `react-native-svg`, `react-native-safe-area-context`.
  Anything heavier (camera, Formik, MMKV) stays in the app.
- Built with `react-native-builder-bob`; `exports` carries `react-native`, `import`, `require` and
  `types`, so Metro **and Jest** resolve it — the reason the sync script exists disappears.

### 3. Separate versions

The web keeps its line (0.206.x) and its `v*` tag, now published with `npm publish -w
@abi-shai/tolbi-design-system`. The native kit starts at **0.1.0**, tagged `native-v*`, published by
its own workflow to GitHub Packages. A token change releases whichever kit consumes it; nothing forces
both.

### 4. Two catalogues for the mobile kit

- **Storybook for React Native Web**, on Vercel beside the web catalogue — browsable, shareable, same
  ten categories (ADR-0007, ADR-0093) and the same `stable`/`wip` rule.
- **An Expo app** (`packages/native/example/`), later, for what the web renders wrongly: Android font
  files (ADR-0256 §4), `boxShadow`, Dynamic Type.

### 5. A mobile component takes the mobile name

ADR-0256 §6 said a native component carries the web's name. The owner reversed that: the people who
build and review the app speak the **platforms' vocabulary**, and renaming a `SegmentedControl` to the
web's `ButtonGroup` would teach them a word neither Apple nor Google uses. So:

- A component's **name** is what Apple's Human Interface Guidelines and Material 3 call the pattern.
  Where the two agree (« Text field », « Segmented control » / « Segmented button »), that is the name;
  where they disagree, the batch's table shows both and the owner chooses.
- What stays shared is the **meaning of the props** — `variant`, `size`, `tone`, `selected`,
  `loading`, `disabled` mean what they mean on the web — because a tone is a decision (ADR-0006,
  ADR-0009), not a word.
- Each batch opens with a table — the app's current name, HIG's, Material 3's, the web's, the proposal —
  every name **cited from the guide's page**, none invented, and the owner validates it before code.
- Every component is checked against the mobile Figma (`ovXOmDH79pH2j8ly1p7I9b`, page 🧩 Composants)
  as it enters. A component that exists only on mobile (`BottomSheet`, the PIN and SMS fields, the
  organisation row) gets its own ADR, as ADR-0256 required.

### 6. The guards cover both kits

`npm run lint` will read `packages/native/**/*.tsx` too: no hex, no literal `fontSize`,
`borderRadius` or spacing step that a token carries. `contrast.test.mjs` already runs on tokens and
covers both. `npm test` runs every workspace's suite.

## Migration plan

Each phase is pushed and checked before the next; nothing is published without the owner's agreement.

| # | Phase | Done when |
|---|---|---|
| 0 | This ADR | validated 18 Dec. |
| 1 | **Restructure** into `packages/tokens` and `packages/web`, root workspaces, CI, Vercel, CLAUDE.md | **done** — see Verification |
| 2 | **Native skeleton** — package, bob, Jest, tokens bundled, `ThemeProvider`, `Text`, generated `Icon`, publish workflow, Storybook RN-web | **done** — see Verification; the Vercel project is the owner's to create |
| 3 | **Batch 1 — primitives**: `Button`, `Badge`, `Avatar`, `ProgressBar` (`Tag` and `Card` left — see Batch 1) | **coded** 18 Dec. — see Batch 1; tolbi-os imports them and deletes its copies after the owner's emulator check |
| 4 | **Batch 2 — atoms** (the owner, 18 Dec.: « en partant toujours des éléments les plus basiques »): `RadioButton`, `Flag`, `IconTile`, `SectionHeader`, `ScrollFade` | **coded** 18 Dec. — see Batch 2 |
| 5 | **Batch 3 — input atoms**: `KeypadKey`, `CodeCell`, `PinDots` | **coded** 18 Dec. — see Batch 3 |
| 5b | **Fields**: text field, dropdown, search, text area | **coded** 19 Dec. — see Fields |
| 6 | **Batch 4 — input molecules**: `Keypad`, `VerificationCode`, `PhoneField` | **coded** 19 Dec. — see Batch 4 |
| 6b | **Batch 5 — content molecules**: `BlockTitle`, `Callout`, `LoadingIndicator`, `EmptyState`; then list row, account card, band, thread step, action footer | **coded** 19 Dec. — see Batch 5 |
| 6c | **Organisms**: header, bottom sheet, sheet header, choice sheet | idem |
| 7 | **Mobile-only components from Figma** absent from the code (PIN, SMS, measurement card, organisation) | one ADR each |
| 8 | Expo catalogue app | runs on the emulator |

The names in the table are the app's or Figma's today; each batch's table decides the shipped ones.
From batch 2 the order is **atomic** — the smallest pieces first, each batch built only from what
the kit already ships — and the study of what Figma still draws and the code lacks picks the next.

**Stays in the app**: `DynamicForm` and its fields (product forms on Formik), `CameraScanner` /
`ScannerModal` (expo-camera), `OfflineRow` / `OfflineSheet`, `AsyncContent`, `MarkdownText`, `Screen` —
product behaviour, not vocabulary. Any of them can be proposed later.

## Verification (phase 1)

The restructure is a move, so its test is that **nothing a consumer or a reader sees changed**:

- `packages/web/dist/` is **byte-identical** to `dist/` built from `origin/main` (0.206.1): 585 files,
  same SHA-1 each.
- `npm pack --dry-run` of the web package: the same **586** entries; the only size that differs is
  `package.json` itself (scripts and dev dependencies, 2 698 → 2 559 bytes).
- Storybook from the new layout and from `origin/main`: the same **988** index entries.
- `npm run build` at the root: 0 lint findings, **77** tests (65 in `tokens`, 12 in `web`) — the 77
  that passed before.
- The lockfile's third-party versions are unchanged; only the workspace entries are new.

## Verification (phase 2)

- `@abi-shai/tolbi-mobile-design-system` 0.1.0 builds with bob into `lib/commonjs`, `lib/module` and
  `lib/typescript/{commonjs,module}` — 73 files, 165 kB packed. `tsc` never copies a hand-written
  `.d.ts`, so `scripts/copy-tokens.mjs --declarations` puts the tokens' types beside the emitted ones.
- **Installed as the app would install it** — the tarball unpacked into a fresh `node_modules`: Jest
  with `@react-native/jest-preset` renders `ThemeProvider`, `Text` and `Icon` **untransformed** (the
  `require` condition reaches `lib/commonjs`), and TypeScript resolves the types under both `bundler`
  and `node16`, with `radius.md`, `typography.bodyMd.fontWeight` and an unknown icon name rejected. The
  `react-native` export condition was dropped on that check: ordered before `require`, it sent Jest to
  the ESM build.
- 10 Jest tests (theme, `Text`, `Icon`, the manifest shared with the web), 5 for the generator.
  Mutation-checked: a dark default outside a provider (3 fail), the accessibility inverted (2), the
  variant ignored (1), the ink not handed to Lucide's filled shapes (1).
- The linter reads the kit: `native-no-colour-literal`, `native-no-literal-type`,
  `native-no-literal-radius`, `native-spacing-on-ramp` — each fires and stays silent in its tests, and
  disabling any of the four, or widening the colour keywords to any word, fails the suite. Its first run
  flagged `color = 'default'` in `Text`: a token key, not a colour — the keyword list is CSS's named
  colours, with a regression test.
- The Storybook was **looked at**, not only built: the first render set every role in Times, because
  the kit's `"sideEffects": false` let Vite drop the import that declares the fonts. It is
  `["./.storybook/**"]` now; the shipped `src` still has none.
- `packages/web/dist/` is still byte-identical to 0.206.1's after React Native joined the install.

## Batch 1 (phase 3)

**Names.** All four keep the name both guides already agree on or leave unclaimed: HIG « Buttons » and
M3 « Buttons »; M3 « Badges » is a count on a navigation item, HIG has no page, so `Badge` keeps the
app's and the web's word for a status pill; neither guide documents an avatar; HIG « Progress
indicators » and M3 « Progress indicators » both split a bar from a spinner, and the bar is
`ProgressBar`. **`Tag` and `Card` leave the batch**: the mobile Figma has no component for either
(filters are rows in a bottom sheet, « Bloc » is a frame), and coding one first would make the code
the drawing — ADR-0001 in reverse. They are drawn first.

**Two token groups the mobile kit needs and the web does not** — both resolved by `native.mjs`, both
absent from the CSS:
- `control` (`packages/tokens/src/control/mobile.json`): heights **36 / 48 / 56** and radii
  **10 / 14 / 16**, Figma mobile's `control/height-*` and `radius/control-*`. A touch control's size is
  not the web's (`md` is 48, the platforms' target); 14 has no primitive step, so these are values, not
  aliases. The radius scales with the control (ADR-0013).
- `display`: the seven categorical hues (50, 200, 500, 700, 800, `dark-subtle`, `dark-border`) —
  ADR-0010's categorical clause, read by `Badge color` and `Avatar hue`; no role ramp is exported.

**What each one decides**
- `Button` — `primary | secondary | text | danger-secondary | danger` × `sm | md | lg`, each state
  painted from Figma `10:248`. `text` has no `lg` in Figma and falls back to `md`'s geometry, and it
  carries a trailing chevron, never a leading glyph. Loading **holds the width** and keeps the name
  (ADR-0027): the body stays laid out at opacity 0 and leaves the accessibility tree, the spinner and
  « Un instant… » sit over it, `busy` is set. A target under 48 is completed by `hitSlop`.
- `Badge` — `tone` (status pill, its tint and exact ink) or `color` (a categorical dot + word, no pill);
  `color` wins. **The tone picks the glyph** (ADR-0006): `circle-check`, `triangle-alert`, `circle-x` —
  the web `StatusRow` pairs. Figma's warning and error variants still draw a check, a placeholder.
- `Avatar` — 32 / 40 / 48 / 56, a person `circle`, an organisation `square` (size ÷ 4), `ring` for a
  stack; the hue is display 50/200/700 in light and ADR-0029's tint rule in dark. **No hue is grey**,
  never the brand green: an identity's colour does not say « chosen ».
- `ProgressBar` — segmented (`steps`) or continuous, `default | inverse` (**amended below: segmented only**). `tone` and `showValue` from
  the app are dropped: the bar has one ink, and a figure is the screen's text. On `inverse` the ink is
  `text.onInverse`, the ground's exact partner — the first draft used white and **vanished in dark**,
  where the inverse ground is light; found by rendering both modes, not by a test.

**Verification.** 23 Jest tests (33 with the foundations), each component asserted against the tokens
in both modes; mutation-checked — a wrong glyph, the secondary pressed fill, a visible loading body,
the dark avatar rule, the organisation radius, the step threshold `>=` → `>`, the inverse opacity, the
inverse ink back to white: each fails ≥ 1 test. The linter's colour-keyword rule read
`type BadgeColor = 'blue' | …` as a colour; a type alias paints nothing — regression test both ways.
The Storybook was rendered at 2× in both modes and set beside Figma's components: geometry and paint
match; the pressed state is in the tests, not the stories.

**Amended (18 Dec.) — the stroke is absolute on mobile.** The owner, seeing the badges beside Figma:
the glyphs read thin. They were: the web rule (ADR-0004) scales the stroke with the box, `2 × size /
24`, so a 14px badge glyph drew **1.17px** and a 16px one 1.33. The mobile Figma does not scale it — its
icon set (`Icône/*`, axis `Épaisseur`) draws a **fixed width in px, chosen by what sits beside the
glyph**: « 2,5 dans l'en-tête (titre 22 semi-gras), 2 dans les bandes et les boutons, 1,5 pour les
signes et les chevrons de ligne ». Measured on Figma's exports: the badge glyphs **1.5** at 14 and 16,
the button glyphs **2** at 22 and 16, the text button's chevron **2** at 18, the avatar's **2**, the busy
sign **2.5** at 18. So the native `Icon` takes **`weight: 1.5 | 2 | 2.5`** (px on screen, default 2;
grid width `weight × 24 / size`, Lucide's `absoluteStrokeWidth`): `Badge` 1.5, the spinner 2.5, the
rest 2. A deliberate divergence from the web kit — the same 206 glyphs, a different stroke rule, because
the mobile drawing tunes a stroke to its text and the web's to its box. Asserted both ways (2px at
14…32, 1.5 and 2.5 where asked; each consumer's weight), three mutations each fail ≥ 1 test.

**Amended (18 Dec.) — the kit carries the roles the mobile draws, no more.** The owner asked whether
the mobile scale held only what the apps will use; it did not. ADR-0256 exported all 23 roles of the
mobile *cascade*, which is the web's set at mobile sizes. Counted on every page of the mobile Figma
(Composants, 01–07), the drawings use **15 of them, plus one the web does not have**. Removed from
`./tokens/native` (the web and its `[data-typography="mobile"]` keep them): `body-lg-emphasis`,
`label-xl`, `label-2xl`, `label-2xl-strong`, `metric-xl`, `display-md` (none of them drawn anywhere),
`display-lg` (drawn 3 times on page 07 for a quantity — a figure is a `metric`, and `display` is a
document's role, ADR-0254), and `code-md`, which takes the monospace file and the
`@expo-google-fonts/jetbrains-mono` dependency with it. Added: **`metric-2xl` 40/44, semibold,
untracked**, Figma's « chiffre lu en marchant, au soleil » — the measurement card's three figures,
drawn 78 times — in `typography/semantic.native.json`, a source only `native.mjs` reads, so no web
CSS changes. Its line height is a value, not an alias: the ramp has no 44, and a primitive no web
role reads would be the `blur-*` ramp again (ADR-0015). **The list is `NATIVE_ROLES`** in
`native.mjs`, and a role joins it when a mobile drawing uses it, not before. The approach stays
**semantic**: a component names a role (`Text variant="bodySm"`), never a size, and
`native-no-literal-type` refuses one. Asserted: the kit's roles are exactly the list, in order; the
eight are absent; `metric-2xl` is 40/44/0; no monospace file; removing a role from the list fails the
test. **The drawings followed the same day**, at the owner's word (« si tu vois des choses à rendre
cohérentes sur Figma, fais-le »): every in-app text with a raw size bound to the role of the same
metrics — 183 in the components (`Ligne de liste`, `Bloc d'information`, `Carte du compte`,
`En-tête`), 107 on the screens of pages 01–04 and 07, mostly the screens' 22 semibold titles
(`heading-xl`); the basemap thumbnails 13 → 14 (`label-md` / `-strong`, the floor) and the account
card's « Changer » 15 → 14 (`label-md-strong`, the size of « Réessayer », its sibling action); page
07's three figures `display-lg` → `metric-2xl`. Then the seven styles no mobile drawing used were
deleted (a version saved first), so **the file carries the same 16 roles as `NATIVE_ROLES`**. Left on
purpose: avatar and organisation initials (a size per avatar size, the component's own, as in code),
the measurement marker's 12 on the map, the phone's keypad and Android's permission box (the
system's), and board annotations, which are not the app.

**Amended (18 Dec.) — one progress bar, the segmented one.** The owner, seeing two stories: « un
duplicata ». It was: the mobile Figma draws **one** form, `Progression` (`56:878`) — segments, 19
instances, all in the page header — and the continuous track came from the app's old `ProgressBar`
(`design` branch: a delivery row's percentage), not from a drawing. So `ProgressBar` takes **`steps`
and `done`** (counts, clamped, at least one step) in place of `value` in percent, and is read « 3 sur
8 » (`accessibilityValue.text`). A quantity that is not a count of steps (2,4 ha of 3) is a figure on
the screen, not a bar; the app's delivery row moves to that when it adopts the kit. The web keeps its
continuous `ProgressBar`; the meaning shared across kits is *how far something has gone*, and its
segmented web cousin is `ProgressSteps orientation="horizontal"` (ADR-0081).

## Batch 2 (phase 4)

**The order changes.** The owner, 18 Dec.: build from the most basic elements up. The study of the
mobile Figma found 51 components (icons and system mockups aside), 6 in the kit; the five that
depend on nothing else go first. The rest is ordered in the migration table.

**Names** (validated by the owner): Figma « Radio » → **`RadioButton`** (M3 « radio button »; HIG has
none and draws a check) · « Drapeau » → **`Flag`** (the web's) · « Tuile d'icône » → **`IconTile`**
(neither guide names a leading icon in a container) · « Intertitre de liste » → **`SectionHeader`**
(HIG « section header », M3 « subheader ») · « Fondu de défilement » → **`ScrollFade`** (the web's
`Scrollbar` fade, given a name because on mobile it stands alone).

**What each one decides**
- `RadioButton` — **a mark, not a control**: 20 × 20 in a 48 target, and the target is the whole row,
  never the circle (Figma's rule). So it is hidden from assistive technologies; the row carries
  `accessibilityRole="radio"` + `accessibilityState` and passes `pressed`. Rest `text-subtlest`
  (4.97:1), chosen `brand-solid` ring + 10 dot, pressed a 40 halo (ink 8 %, brand 12 %), disabled all
  grey (the dot takes the ring's grey). `invalid` reddens **the empty marks only** — a chosen one keeps
  its green: the error is on the choices still empty.
- `Flag` — the web's drawings from the **same manifest**, which moves to
  `packages/tokens/flags.manifest.txt` beside the icons' (both kits read it; `npm run flags` at the root
  writes both registries). `scripts/generate-flags.mjs` converts each country-flag-icons drawing to
  react-native-svg element by element and **throws** on anything it cannot carry (an element, an
  attribute, text, an id) — a flag missing a band is a wrong flag that nothing else would report; a
  `class` (4 drawings) names a style no drawing ships and is dropped. 24 × 18, the only size the mobile
  draws, curve 2 (`inner-sm ÷ 2`), `border-inset` hairline. Never the emoji. The generated registry is
  exempt from the native colour rule (`isNativeSource`), as the icons'. The web generator was broken
  since phase 1 — it read `node_modules` beside itself, and the dependency is hoisted — fixed with
  `require.resolve`.
- `IconTile` — `md` 40 / `lg` 56, always neutral (`bg-neutral`, `text-subtle`): the tile says
  « what », never « how is it going ». Their curve is **a quarter of the side** (10, 14), the
  organisation's own rule (`Avatar square`), so the two square things of a row share one family. `xl`
  72 is round and the only size with a tone; **the tone picks the glyph** (ADR-0006) and the type makes
  a toned tile with an `icon` unwritable.
- `SectionHeader` — `label-md`, `text-subtle`, 16 above and 4 below (with the list's 8: 29 / 9 at the
  ink, measured on 19 Dec.). Written as a sentence: the capitals are `textTransform`, so a screen
  reader says words, not letters; `accessibilityRole="header"`.
- `ScrollFade` — 24 at the start, 64 at the end, from the page's ground to the same ground at no
  opacity; laid over the content, never touched, fading in and out with `visible` over `quick`. One
  gradient id per instance (ADR-0249).

**A native-only colour: the mobile ground.** Figma's `mobile/ground` is the app's page under its white
blocks — `gray-light/200` in Clair, **`gray-forest/950`** in Sombre. No shared token is that pair
(`bg-shell-rail` is the same grey in light but rises to 700 in dark), so it is minted for the native
kit only: `colors.bg.ground`, from `color/semantic.native.json` and `semantic.native.dark.json` —
merged per mode by `native.mjs`, absent from the web's sources, and a native colour may **add** a
token, never redefine one (it throws). Figma's `mobile/ground-fade` (the ground at 0 %) is **not** a
token, and the reason is the batch's finding: **react-native-svg keeps a gradient stop's RGB and
replaces its alpha with `stopOpacity`** (`(color & 0x00ffffff) | alpha << 24`), so an `rgba(…, 0)` stop
paints a solid band on the phone — while the browser, Storybook included, paints it right. The first
draft did exactly that; the test that read the packed gradient back caught it. The fade is the ground
at `stopOpacity` 0.

**Both modes, against Figma.** The owner asked that light and dark be checked against Figma, where both
exist. The 19 variables the five components bind were read in Clair and Sombre and written into the
tests as a table: every component is asserted against **Figma's values**, not against the tokens it
reads — a test comparing a component with its own source would pass whatever the source said. All 19
matched the code in both modes. The components were also placed in a Sombre frame in Figma (created,
captured, deleted by id) and set beside the Storybook in dark. One divergence, in the code's favour:
Figma's flag hairline is a raw 8 % ink, unbound, so it does not lighten in Sombre; the code's
`border-inset` does (12 % of `gray-forest/25`). Figma has no `border/inset` variable to bind it to.

**Verification.** 30 Jest tests (65 with batch 1 and the foundations), most run in both modes;
mutation-checked — `invalid` before `selected`, a halo while disabled, a dot always drawn, the rest ring
in `text-subtle`, the tile curve at ÷ 5, the error tile's glyph, the neutral ink, the flag's hairline
and its `meet`, no capitals, the fade reversed, the end fade at 24: each fails ≥ 1 test. Probing found
that `queryByTestId` skips hidden elements, so three « is absent » assertions on the hidden mark passed
for the wrong reason (the halo-while-disabled mutation survived) — now asked with
`includeHiddenElements`. The flag generator has 5 tests (conversion, the refusals, the committed
registry is its output); the ground has one in the token suite (values, no fade token, a redefinition
throws, the web never reads it).

## Batch 3 (phase 5)

The three atoms the PIN and SMS screens are made of — the smallest pieces of input.

**Names** (for the owner): Figma « Touche du pavé » → **`KeypadKey`** (HIG's passcode screen and
Material's dialer call the grid a « keypad ») · « Case de code » → **`CodeCell`** (one cell of a
one-time code; the web's `VerificationCodeInputField` draws the same cell) · « Ronds du PIN » →
**`PinDots`** (HIG « passcode dots », Android « PIN dots » — the product says « code PIN »).

**What each one decides**
- `KeypadKey` — `kind` `digit | delete | empty`. A **rounded rectangle**, not a disc (the owner, 10 Dec.):
  104 × 52, `radius.surface` (12, the fields'), `bg-default` on the ground, the digit `headingLg`.
  Pressed takes `bg-neutral-strong` for the time of the touch. Erase has no ground at rest, Lucide
  `delete` 24 at stroke 2 (an arrow would say « back »). Empty keeps the box and is hidden. The short
  vibration is **Android only**: iOS's `Vibration` ignores the duration and buzzes ~400ms, so it waits for
  a haptic engine the kit does not carry. The key does **not** dim when disabled — the pad dims as a
  whole to 40 % — and a key disabled **under the finger** (the 4th digit starts the check) drops its
  pressed ground at once.
- `CodeCell` — 48 wide, `control.height.lg` (56) high, `radius.surface`. The digit **in clear**,
  `metricLg` (no app of the benchmark masks an SMS code). Active: 2px `border-brand-solid` + a 2 × 28
  cursor (static — Figma draws no blink). Invalid: 2px `border-error-solid`. Disabled: the system's
  disabled, the digit kept in `text-subtle` (7.0:1 — the moment one compares with the SMS). The filled
  state is **derived** from `digit`. **A mark, not a field**: the SMS row owns one hidden `TextInput`
  (keyboard, paste, `oneTimeCode` autofill, the accessible name) and draws the cells — so the cell is
  hidden, like `RadioButton`.
- `PinDots` — 24 every 48. Empty a 2px `text-subtlest` ring, typed a `bg-brand-solid` disc, invalid red
  rings emptied + a sentence (`circle-alert` 16 + `bodySm` `text-error`, 280 measure, 16 under the
  dots; default « Code incorrect. », the counter is the product's sentence). Checking: grey discs
  (`text-subtle`) under **Tolbi AI's thinking wave** (ADR-0057), transcribed from Figma's Motion data —
  100 → 20 % over 200, held 400, back over 200, `inOut`, period 800, a quarter per dot. **One clock for
  the four dots** (one `Animated.Value` interpolated per dot, the eased halves sampled 16 times since
  `interpolate` only draws lines), so they never drift; the curve is a pure function, tested against
  Figma's keyframes. Reduced motion: full and still. The group is a `progressbar` (« Code PIN »,
  0–4, busy while checking); the sentence is an `alert`. The slow network's sentences (5 s, 15 s +
  « Réessayer ») belong to the waiting component the SMS code shares, not here.

**The batch's finding: on the web, a loop played once.** `Animated.loop` with `useNativeDriver: true`
hands the repetition to the native module; on the web there is none, the timing falls back to JS but
the loop does not repeat — the PIN wave and **batch 1's button spinner** froze after one period in the
catalogue (measured by sampling the computed opacity and transform). A loop now asks for the native
driver only off the web (`internal/loopDriver.ts`); a one-shot timing is unaffected. The phone was never
affected. The reduced-motion hook the spinner carried inline is shared (`internal/useReducedMotion.ts`).

**Both modes, against Figma.** The 12 variables the three bind were read in Clair and Sombre and written
into the tests; all match the code. One reading: Figma's error glyph is the `Épaisseur=2` icon scaled to
16, which strokes 1.33px; the kit's weights are 1.5 / 2 / 2.5 and a sign beside `bodySm` is 1.5.

**Verification.** 31 Jest tests (96 in the kit), in both modes; mutation-checked — the pressed ground,
an erase key with a ground, its stroke, a 400ms tick, a tick on iOS, the key's curve, a key disabled
under the finger, the invalid and disabled contours, the disabled digit's ink, a cursor while invalid,
the cell's height, the empty ring, the checking grey, the wave's floor, direction and easing, a wave
under reduced motion, the message's gap and stroke, discs kept while invalid: each fails ≥ 1 test. One
survivor is the data: `border-default` and `border-disabled` are the same value in both modes, so no
value test can tell a resting cell's contour from a disabled one.

## Fields (phase 5b)

The four boxes of Figma's « Champ de saisie » family and the wrapper that names them.

**Names** (for the owner): « Champ de saisie » → **`TextField`** (Material 3's word; HIG says « text
field ») · « Liste déroulante » → **`DropdownField`** (M3 « exposed dropdown menu »; the box only — the
list is the bottom sheet's) · « Recherche » → **`SearchField`** (HIG « search field ») · « Zone de
texte » → **`TextArea`** (multi-line) · the label, hint and error → **`FormField`** (the web's name, as
the web's rule: ADR-0008).

**What each one decides**
- `FormField` owns the label, the hint, the error and the counter's place — ADR-0008 carried over: a
  control has no `label`, it reads the wrapper through a context (`useFormField()`, `null` outside one,
  so a control still works alone) and takes its name and description from it. Invalidity is **derived**
  from `error`. One axis differs from the web: the mobile marks **`optional`** (« (facultatif) »,
  `labelMd` `text-subtlest`) where the web marks `required` — Figma draws only the first, and on a phone
  form most fields are required. Label `labelMdStrong` `text-subtle`, 6 above the box; the error is
  `circle-alert` 16 (stroke 1.5, a sign beside `bodySm`) + `bodySm` `text-error`, announced politely;
  the counter sits at the foot's end, red while invalid.
- `TextField` — 56 high (`control.height.lg`), `control.radius.md` (14), 16 in, 10 between the parts.
  Optional lead `icon` 20, `unit` after the text (`bodyLg` `text-subtle`, read with the description),
  an `action` glyph at the end (the password's eye — a 12px `hitSlop` makes it a 44 target). Read-only
  shows a `lock` 20 in `text-subtlest` and never takes the brand contour. Focus is the **2px
  `border-brand-solid`** contour, invalid 2px `border-error-solid`, disabled `bg-disabled`.
- `DropdownField` — the same box, a `combobox` that opens nothing itself (`open` is the product's: the
  list is a bottom sheet). `chevron-down` 20 at 1.5, `text-brand` and turned while open; `kind="date"`
  swaps it for `calendar` (stroke 2, not turned). A lead `icon` or `flag`; the value in `text-default`,
  the placeholder « Choisir… » in `text-placeholder`.
- `SearchField` — **56, like the fields**, where Figma drew 48 (« un peu plus basse parce qu'elle se
  pose en tête de page »). The owner found it « pas assez imposante »; measured on Mobbin (16 iOS apps,
  search against a form field of the same app): 9 lower, 6 equal, 1 higher, median 0.80 — but **a
  lower search changes material** (a filled grey pill: ChatGPT, Cash App, Revolut, PayPal, Strava),
  while those drawn **like their fields** take their height (Wealthfront 56/56, Wise 49/49, Nike
  56/50; Monzo the one exception). Ours is the fields' box, so it takes their height; a 44 grey pill was
  drawn and declined. `search` 20 at the start, 16 / 12 in, and once there is text a `circle-x` in
  `text-subtlest` on a 32 target that empties the field, keeps the focus and says `onClear`.
- `TextArea` — 120 at least, grows with the text, 16 all round, `textAlignVertical: top`. `maxLength`
  writes « n / max » — **through the `FormField`'s foot** (the context carries a `setCounter`), beside
  the error rather than under it; alone it draws its own.

**Two drawing-to-code readings.** Figma strokes **inside** the frame, so its padding does not move when
the contour goes from 1 to 2; a React Native border eats into the box — the padding is written
`padding − borderWidth`, and the text does not shift by a pixel on focus. A single-line `TextInput`
drops the role's line height (iOS draws it off-centre) and takes it as its height. Figma's lead icons
are hidden layers in every variant, so their ink is not drawn: the kit takes `text-subtle`
(`text-disabled` when disabled), the unit's.

**Both modes, against Figma.** The 16 variables the five bind were read in Clair and Sombre and written
into the tests. `border-default` = `border-disabled` again (Batch 3's survivor, same reason).

**Verification.** 47 Jest tests (143 in the kit), both modes; mutation-checked — 24 mutants (the
precedences of the contour, its width, the compensated padding, the lock's ink, read-only focus, the
chevron's turn and ink, the date glyph, the clear control, the counter's place and colour, the derived
invalidity, the optional mark…), each fails ≥ 1 test. In the catalogue the browser drew its own focus
outline inside the box; the field text now says `outlineStyle: none` on the web.

## Batch 4 (phase 6)

The three input molecules, each built only from what the kit ships: the pieces of batch 3 and the
fields' box.

**Names** (for the owner): « Pavé numérique » → **`Keypad`** (HIG's passcode keypad; the key is
already `KeypadKey`) · « Code SMS » → **`VerificationCode`** (the web's `VerificationCodeInputField`
without its tail; Material's « verification code », HIG's one-time code) · « Champ téléphone » →
**`PhoneField`** (the web's name).

**What each one decides**
- `Keypad` — twelve `KeypadKey`s, 8 apart, 1–9 by rows then the empty place, 0, « Effacer ». It holds
  **no value**: it says which key was pressed (`onDigit`, `onDelete`), and the screen keeps the code
  with `PinDots`. During a check the **whole pad** dims to 40 % and no key answers. Never for the SMS.
  `KeypadKey`'s and `PinDots`' stories drew the grid by hand; they render `Keypad` now (ADR-0001).
- `VerificationCode` — six `CodeCell`s, 8 apart (328, the whole width), and **one hidden
  `TextInput`** over them: the phone's number keypad, paste, the accessible name (« Code reçu par
  SMS ») and the **SMS autofill** (`oneTimeCode` / `sms-otp`). Controlled; digits only, never past
  `length`; the last digit calls `onComplete` — no button, and a good code goes straight on (the
  owner, 10 Dec.: no success state). **`error`'s presence is the refusal**: the cells shake, turn red
  (the screen empties them), and the sentence says what to do, 8 under. The shake is written in
  Figma's description and drawn nowhere: six legs `-8 8 -6 6 -3 0` over `motion.process`, decaying,
  nothing under reduced motion — a distance, not a token. **While it is checked** (`verifying`) the
  cells are the system's disabled with their digits readable, a typed digit is ignored and erasing
  passes (the screen reads it as « cancel »), and a status line takes « Renvoyer le code »'s place 16
  under the cells: a 16 spinner (stroke 2, Figma's — `Spinner` gained `weight`) and `bodySm`
  `text-subtle`; at 5 s « Vérification… le réseau est lent », at 15 s « Toujours en cours… » and
  « Réessayer » (`labelMdStrong` `text-brand`) when `onRetry` is given. A check outweighs a refusal
  still on screen. « Renvoyer le code » and its countdown are the screen's `Button`.
- `PhoneField` — **one box** (the country and the number are one answer): `TextField`'s box, 12
  between the country, a 1px rule from top to bottom, and the number. The country — `Flag`, the dial
  code in `labelLgStrong`, `chevron-down` 16 at 1.5 — is a button that opens the screen's « Choisir le
  pays »; without `onCountryPress` it is fixed. The number is shown grouped and given back as digits;
  `groups` defaults to Figma's `[2, 3, 2, 2]` (« 77 206 10 56 ») and also caps the length; an erased
  space takes its digit, and a number filled with its dial code (the system's autofill) loses it.
  Disabled fades the **flag to half** (a picture has no disabled ink — Figma's 0.5) and greys the rest.
  The label, hint and error are the `FormField`'s.

**Both modes, against Figma.** 15 variables, Clair and Sombre, in the tests. Rendered beside the
Figma sets: one difference found, the disabled flag's opacity, now matched.

**Verification.** 34 Jest tests (177 in the kit), both modes; mutation-checked — 31 mutants (the pad's
dim, order, gaps and wiring; the active cell, the verifying gate on a same-length change, the two
gaps, the shake's decay and its reduced-motion guard, the two thresholds, « Réessayer »'s condition,
the spinner's stroke, the status line's height, the error glyph, check-over-refusal, the length cap,
the step reset; the dial-code strip, the erased space, the chevron's disabled ink, the box gap, the
grouping, the fixed country, the focus, the dial role, the rule's width), each fails ≥ 1 test. One
survivor is the data again: the rule's disabled colour, `border-disabled` = `border-default`.

## Batch 5 (phase 6b)

The first four content molecules: what a screen says around its content.

**Names** (for the owner): « Titre de bloc » → **`BlockTitle`** (the « section title » of a screen of
cards; `SectionHeader` names a group of rows **inside** a list) · « Bloc d'information » →
**`Callout`** (the web's name; Material's banner floats, this one sits in the flow) · « Attente » →
**`LoadingIndicator`** (Material 3's name; HIG's activity indicator) · « État vide » →
**`EmptyState`** (the web's; HIG's « content unavailable »).

**What each one decides**
- `BlockTitle` — `headingLg` `text-strong`; at the end a count (`labelMdStrong` `text-subtlest`) or a
  link (`Button` `text` `sm`), the link outweighing the count. The rhythm is the screen's: 12 to its
  block, 32 from a block to the next title.
- `Callout` — a tint with no border and the tone's **exact** ink; the neutral one is white on the
  app's grey. 12 × 14 inside (control padding), a 20 glyph that says the cause, an optional title, a
  link as the action. On a map (`surface="map"`) the glass edge and shadows, the ground kept opaque.
- `LoadingIndicator` — `loader-circle` 32 at 2.5 in `text-on-brand-subtle`, then the owner's three
  steps (10 Dec.): a line at 5 s, « Toujours en cours… » and « Réessayer » at 15 s. The steps are one
  internal hook, `useWaitSteps`, which `VerificationCode`'s status line now shares.
- `EmptyState` — **one recipe at two sizes** (benchmark of 19 Dec., 27 screens of 25 apps, Figma
  page « 🔎 Benchmark · états vides »): a sign, a title, a sentence, at most one action, centred — 27
  of 27. Revolut Business draws one card for its empty home block and its empty search; ours had a
  centred screen and a left-aligned block with no sign, and a block reduced to its title read as a
  row one could tap. Three tracks were drawn on the Orchestration in both modes; the owner chose **A**:
  `block` is the screen at the block's size — the white card (`radius.block`, a native-only token =
  20), a `lg` tile naming what the block holds (`icon`, `list-checks` by default), `labelLgStrong` +
  `bodySm`, 24 × 16 inside, **no action** (0 of 6 blocks benchmarked carry a primary button; it lives
  in the block's title). `screen` is a `xl` 72 tile (neutral; success for `done`), `headingMd` +
  `bodyMd`, the action primary to create, secondary to clear or retry, none when all is done. The
  glyph signs are neutral: « tout est fait » was green in 0 of 5. Figma's component followed: its
  `Bloc` form takes the tile, and the six empty blocks of the Orchestration their glyph.

**Both modes, against Figma.** 14 variables, Clair and Sombre, in the tests.

**Verification.** 34 Jest tests (211 in the kit), both modes; mutation-checked — every mutant on the four components
and the shared hook fails ≥ 1 test, including the block's default glyph, its tile size and its inset.

**Then the list row and the account card.** Names (validated by the owner): « Ligne de liste » →
**`ListItem`** (Material 3's « list item », HIG's row) · the segmented block its description asks for
→ **`ListGroup`** (Material 3 Expressive's « segmented list », HIG's inset grouped list) · « Carte du
compte » → **`AccountCard`** (a card in Material's sense; HIG has no name).
- `ListItem` — Figma's four ends: `radio` (a button confirms afterwards), `check` (the touch applies;
  its 20 place kept when unchosen), `chevron` (the row leads elsewhere), none (read). The **whole row**
  is the target: a radio to a screen reader for `radio` and `check`, a button for `chevron`, plain text
  with no end and no `onPress`; the radio's halo is the row's touch. The head is a **slot**
  (`leading`) — the object listed at its true size — or a setting's `icon` (24 at 2). Chosen:
  `bg-selected`, every word `on-brand-subtle`, the title semibold; the glyphs **stay `text-strong`**,
  as Figma draws them. 56 at least, 12 / 16 inside, corners of 6. « Vignette de profil » has no native
  component yet — an illustration, its own batch.
- An identity **takes its ring by itself** on a chosen row (Figma's « Fond teinté ou sombre »): the row
  provides an internal `TintedSurface` context, `Avatar`'s `ring` defaults to it, an explicit value wins.
- `ListGroup` — 3 between rows (a seam, off the spacing ramp on purpose), outer corners `radius.block`,
  no ground of its own: on the grey page the seams are the dividers.
- `AccountCard` — avatar 40, name `labelLgStrong` `text-default`, the masked number and the optional
  role in `bodySm` `text-subtle`, 14 / 16 inside, `radius.block`. « Changer » is **its words alone**,
  not a `Button` `text`, whose chevron would say « elsewhere » where this one says « someone else »;
  its target reaches 48 through `hitSlop`. Disabled, only the action fades, to Figma's 40 %.
  25 more Jest tests (lot 6, 236 in the kit), both modes, against Figma's seven variables;
  mutation-checked.

**Then the band, the thread step and the action footer** — the batch is complete. Names (validated by
the owner): « Bande » → **`Banner`** (Material 3's banner; HIG has none) · « Étape du fil » →
**`ProgressStep`** (one step of the web's `ProgressSteps`; Material 2's vertical stepper) · « Pied
d'actions » → **`ActionFooter`** (the web `Dialog`'s foot; Material 3's docked toolbar carries icons).
- `Banner` — 48, full width, the tone's tint and exact ink, a 20 sign, the message in `labelMdStrong`
  on one line, 16 before and **4 after** (Figma's, measured to the edge). Five `kind`s decide the rest:
  `pending` and `action` end on an 18 chevron and the whole band is the button; `sending` and `sent`
  end on the count and are a polite live region; `failed` ends on its one button (`Button`
  `danger-secondary` `sm`, `refresh-cw`, `alignSelf: center` — `Button`'s own `flex-start` had pinned
  it to the band's top). While sending, the sign turns — the internal `Spinner` now takes a `name`.
  Figma's « envoi qui se remplit » draws only the count, and « envoyé puis refermé » names no delay: no
  fill, and the band never dismisses itself. `message-square-text` joins the icon manifest (208).
- `ProgressStep` — the 32 marker carries the state (current: `bg-brand-solid` + white figure; done:
  `bg-default` + an 18 check at 2.5 in `text-brand`; upcoming: a 1.5 ring in `border-default` + a grey
  figure), a 2 wire in `border-default` runs to the next marker, the title in `text-brand` / `-strong` /
  `-subtle`, the description says why. No result, no badge (11 Dec.). One element to a screen reader.
- `ActionFooter` — `mobile/ground`, opaque, no rule; 12 / 14 / 26, 12 between; `lg` full-width
  buttons, the main one on top (`emphasis`: `primary`, `neutral`, `danger`), the second always
  `secondary`; the end `ScrollFade` stands above it while content passes under (`fade`). The home
  indicator's inset is the product's.
  38 more Jest tests (lot 7, 274 in the kit), both modes, against Figma's sixteen variables;
  mutation-checked (15 mutants, all killed).

**Batch 6 — the organisms** (names validated 19 Dec.: Material 3's « top app bar » and « bottom sheet »,
HIG's navigation bar and sheet):

- `TopAppBar` (Figma « En-tête » 12:307) — the band runs under the status bar (`topInset` is the
  product's), `bg.header` online, `bg.headerOffline` offline. `home`: the organisation (its square
  `Avatar` 40 ringed, the name in `labelXlStrong`, a chevron — it opens the switcher) and the settings,
  both 56 on `bg.headerControl` with the 48 control's curve (14); `page`: the back (44, round, a 48
  target), the title in `headingXl`, an optional description and `ProgressBar surface="header"`. Under
  both, the network line; offline on the home page only, the reassurance « Vous pouvez continuer à
  travailler » — Figma draws none on a page. « Connectée à internet » / « Pas connecté à internet » are
  his texts and stay as written (agreement mismatch included).
- **Five native-only colours**, each named, where Figma had raw values: `bg.header` (brand 600 / brand
  dark-subtle), `bg.headerOffline` (gray 700 / forest 700), `bg.headerControl` (white 14 %),
  `bg.scrim` (gray 900 at 40 %, both modes), `text.onHeaderSubtle` (gray 300 / forest 300); and
  `radius.sheet` (24). `ProgressBar`'s `inverse` surface became **`header`**: it took `text.onInverse`,
  which vanishes on the dark band in dark mode; Figma's « Surface=En-tête » binds `text/on-brand-solid`.
- `BottomSheet` (« Feuille du bas » 188:1146) — **no dependency**: `Modal`, `Animated` and
  `PanResponder`. tolbi-os uses react-native-raw-bottom-sheet, but the sheet is the only component
  that needed one, and `Modal`'s `onRequestClose` gives the system's back to the sheet (never the
  screen behind) for free. `bg.ground`, top corners 24, over `bg.scrim`; `content` or `tall` (52 from
  the top); content 4 / 16, 12 between, 26 at the foot without a footer, 8 with `ActionFooter`, whose
  fade follows the scroll. Three ways out — ✕, back, drag down past a quarter or a flick — and **not
  the veil**, which Figma does not name. In over `process` on `easing.out`, out over `enter` on
  `easing.in` (ADR-0021: the exit faster), a fade under reduced motion. The drag is the header's; the
  content scrolls.
- `BottomSheetHeader` (« En-tête de feuille » 186:1317) — the handle (32 × 4, `text-subtlest` at 40 %,
  in a 20 zone; to a screen reader a control whose action closes), a 56 line, the title in
  `headingMd`, the ✕ in a 48 target; level 2 puts the back arrow first and keeps the ✕; an optional
  text action before it.
- `PickerSheet` (« Feuille de choix » 154:695) — draws nothing: `BottomSheet tall`, `SearchField`,
  `SectionHeader`, `ListGroup`s of `ListItem end="check"`. The current choice is checked and leads the
  first section; a value in two sections shows once; choosing calls `onChange` then `onClose` (no
  « Valider »). The search ignores accents and capitals and reads the detail (« +22 »), says « N
  résultats », and an empty result is `EmptyState variant="block"` « Aucun résultat ».
  28 more Jest tests (lot 8, 302 in the kit), both modes; mutation-checked (23 mutants, all killed).

**Batch 7 — the home page** (names validated 19 Dec.):

- `ModuleIcon` — the web's drawings, **generated from the web's generated files**
  (`packages/native/scripts/generate-module-art.mjs`, chained after the web's in `npm run module-art`):
  the web generator already extracts, derives Inset, centres on the ink and binds ids per instance, so
  reading its committed `.vue` keeps one drawing for both kits. Converted element by element; anything
  unknown throws (a static id too). Ids take the instance's `useId()`: react-native-svg scopes them per
  `Svg` on the phone, but the catalogue is one HTML document. The registry is exempt from the
  `native-*` lint as the flags' is — a module's inks are the brand file's.
- `IconBadge` (Figma « Pastille de module » 73:392) — Material 3's badge on an icon, the name `Badge`
  being the word-badge's. A 24 disc ringed 2 **outside** (a 28 box) in its tile's ground — `bg.default`,
  `bg.errorSubtle` for `failed`; `count` (« 99+ » past 99), `new` (the word), `toFix` (pencil, warning
  solid), `failed` (triangle, error solid). Silent alone: its tile reads it (`iconBadgeLabel`).
- `ModuleTile` (« Tuile de module » 11:195) — 104 high, the drawing 44 (`illustration`) over the name
  in `headingSm`, 8 apart, 16 from the foot, corners 6; one signal, the gravest, and `failed` alone tints
  the tile. A disc hangs on the drawing's corner as Figma places it; **a word centres on the drawing**,
  where Figma put « Nouveau » by hand 5.5 right of it — a wider word would have no rule. One element to a
  screen reader (« Yield, 2 nouveaux »). The grid is the product's (3 between tiles, outer corners 20).
- `ActivityRow` (« Ligne d’objet » 11:196) — the drawing 36, the object in `labelLgStrong` taking the
  line, the time at its end on the title's baseline, the cause on one line (subject in
  `bodySmEmphasis` / `text-default`, the rest `text-subtlest`), a 20 chevron at 1.5. Laid at 70 with 12
  above and below — Figma's frame says 14 but renders at 70.
- `ResumeCard` (« Carte « En cours » » 12:326) — `Badge` warning « En cours », the drawing 36 with the
  title in `labelXlStrong` and « N sur M » written from `steps` / `done`, the `ProgressBar`, and
  « Reprendre » secondary `md` full width; white, corners 20, 14 / 16 / 16 / 16, 10 between. Two of
  Figma's choices kept here as drawn and flagged: « Reprendre » carries a **plus** glyph, and the badge's
  glyph is the kit's warning triangle where Figma swapped in a circle-check — `Badge` picks its glyph from
  its tone (ADR-0006) and a check would say « done » on a visit that is not.
  21 more Jest tests (lot 9, 323 in the kit), both modes, plus 4 for the generator; mutation-checked
  (18 mutants, all killed).

**Batch 8 — the sign-up** (names validated 19 Dec.):

- `ProfileIllustration` (« Illustration de profil » 131:107) — the four profiles, « soleil et champ »,
  generated from **raw Figma exports** (`scripts/profile-art-raw/`, `npm run profile-art`): no web
  counterpart to read from. Two things a hand copy gets wrong: Figma writes an inside stroke as a path in
  `<defs>` used twice — as a fill and as the mask that keeps the stroke inside — so `<use>` is
  **inlined**, and the mask's `fill="white"` is moved onto its content (in SVG it is inherited; a
  react-native-svg `Mask` takes no paint, and a mask painting black hides the stroke). Ids are the
  instance's (ADR-0249). A picture, not a surface: its inks do not follow the mode. Default 124.
- `ProfileThumbnail` (« Vignette de profil » 245:4001) — the drawing at 124 in an 88 frame, moved
  −18 / −18 and cut, corners 12 (`radius.surface`): the illustration's note says 16, the component draws
  12, and the component is what is drawn. `round` is the pill override five of its instances carry.
- ~~`OnboardingTopBar`~~ (**became `TopAppBar variant="flow"`** on 19 Dec., below) (« Haut d'onboarding » 340:4682) — a 52 row (4 above, 8 at the sides), « Retour »
  and « Quitter » as round 48 targets with no ground (glyphs 24 at 2.5, `text.default`), and between them
  a **continuous** 6 bar — `bg.neutral`, done part `bg.brandSolid`. Not `ProgressBar`, which is
  segmented: Figma draws the sign-up whole. The fill is `step / steps`, seven by default — the variants'
  fills (50 / 99 / 149 / 198 / 248 of 200) match neither five nor seven, and the description is the rule.
  No step keeps the bar's place, unseen and unread; waiting keeps the step and greys and disables both
  controls (`text.disabled`). « Quitter l'inscription ? » is the product's.
  11 more Jest tests (lot 10, 334 in the kit), both modes, plus 4 for the generator; mutation-checked
  (23 mutants, all killed).

**Batch 9 — on the map and in the viewfinder** (names validated 19 Dec.; the composed blocks —
`MapInstruction`, `MeasurementCard`, `BasemapPicker` — come next):

- `MapButton` (« Bouton de carte » 340:4382) — a 44 disc (**56 since ADR-0266**) of reading glass (`bg.mapRead`,
  `border.mapEdge`, `elevation.mapGlass`), the glyph 22 at 2 in `text.strong`. Figma's 20px backdrop
  blur is **not carried**: React Native has none without a native module, and at 90 % the glass reads
  without it. In dark the code's glass shadow is kept where Figma's mobile variables differ (rim 6 %,
  black shadows) — the code is the source. `locate-fixed` joins the Lucide manifest (both kits).
- `ShutterButton` (« Déclencheur » 340:4429) and `ViewfinderFrame` (« Coins de viseur » 340:4424) —
  a white ring of 72 drawn 4 thick round a 56 disc; eight 40 × 4 strokes at the corners of 280. Both
  white in both modes through one native token, `bg.onCamera`: the camera's image has no mode.
- `MeasurementMarker` (« Repère de mesure » 340:4397) — a 22 disc in `bg.brandSolid` edged 2 in white,
  its accuracy in a pill pulled 8 **under** it. Its words are 12/18 semibold, a new native role,
  **`label-sm-strong`** — under ADR-0144's floor of 14 on purpose: it labels a 22px mark it must not
  outgrow, and the measurement card says the same figure at `metric-2xl`. `NATIVE_ROLES` is 17.
- `LocationMarker` (« Position » 340:4603) — Figma's five states (`reliable`, `uncertain`, `moving`,
  `stale`, `lowAccuracy`), a `heading` from north and a `haloSize`. The sign (dot, arrow, white plate)
  is the same on every basemap and in both modes; the beam and the halo follow the mode (brand/200 on
  Nuit). The beam is a ring sector from the plate's edge (18) to 100, Figma's arc angles (54°, 111.6°,
  81°) and layer opacities (85 / 50 / 60 %), fading by `stopOpacity` — react-native-svg drops a stop's
  own alpha. Found on the catalogue: a Path's `x` / `y` are **dropped on the web**, so the arrow drew in
  the corner; one `transform` carries the turn and the offset.
- `BasemapTile` (« Vignette de fond de carte » 366:4477) — a 100 cell, a 72 render with corners 16 and
  `border.inset`, its name in `labelMd`; chosen, a 2 frame in `border.brandSolid` 3 from the picture
  and the name strong in `text.brand`. A radio. The pictures are the product's; the stories carry
  Figma's three renders of Dakar, outside the package (`!**/stories-assets`).

Native-only tokens for the map: `bg.mapPosition`, `mapPositionPlate`, `mapPositionStale`,
`mapPositionBeam`, `mapPositionHalo`; `border.mapPositionPlate`, `mapMarkerEdge`, `mapMarkerPill`;
`bg.onCamera`; and a native **elevation** file, `effect/elevation.native.json` (`mapMarker`,
`mapPosition`), which — like the native colours — adds and never redefines, and which the web build
never reads. 18 more Jest tests (lot 11, 352 in the kit), both modes; mutation-checked (34 mutants, all
killed).

**Batch 10 — what the map screen composes** (names validated with batch 9):

- `MapInstruction` (« Consigne de carte » 340:4393) — the map's reading glass at corners
  `radius.mapSurface`, 8 / 16 inside, a title in `labelLgStrong` over one sentence in `bodySm` /
  `text.subtle`. Figma's 275 is a **ceiling** (`maxWidth`), the words wrap under it. Read as one and
  a live region, so a new instruction is heard.
- `MeasurementCard` (« Carte de mesure » 340:4561, the gauge internal) — a 40 band that says the step
  (calibrating, verifying, weak signal, done: Figma's four states, glyphs and words), a **gauge** filling
  behind its words at `progress`, then time, accuracy and verifications in three columns at
  `metric-2xl`. The product counts and writes the figures; `null` is « — » in `text.subtlest`, and the
  accuracy stays subtlest while calibrating. The band is a `progressbar` and a live region. The words
  measure **≥ 4.5:1 over the band and over the gauge** in both modes (asserted). The clip is its own
  layer inside the edge — an overflow on the shadow's view cuts the shadow on iOS. Found on the
  catalogue: an absolutely placed gauge **paints over a static `<svg>` sibling on the web** (positioned
  boxes paint above in-flow ones; a `View` is positioned, an `<svg>` is not) — the glyph and words sit
  in a view of their own, after the gauge. The `loader-circle` does not turn: Figma draws it still.
- `BasemapPicker` (« Contenu · Affichage de la carte » 366:4479) — the `BasemapTile`s spread across the
  row, 4 above, a radio group named « Affichage de la carte » (the sheet's title) and **not**
  `accessible` — one element would swallow its radios on iOS. It reports the choice; switching the
  interface to dark with « Nuit » is the product's.

Native-only tokens: `bg.mapGaugeBrand` (Figma map/gauge-brand **and** map/band-done — the same value,
one token, because a finished verification is the gauge at 100 %), `bg.mapGaugeWarning`,
`text.mapBand`, `text.mapBandWarning`. Figma's map/gauge-neutral is `bg/neutral-strong` in both modes,
so no token. 26 more Jest tests (lot 12, 378 in the kit), both modes against Figma's resolved values;
mutation-checked (64 mutants, all killed).

### Lot 13 — the switch between scanning and typing (19 Dec.)

The INA card screens switch between « Scanner » and « Saisir le numéro ». Figma section 55 benchmarked
about seventy iOS screens and drew seven tracks: the camera's mode words, a floating dock, entry over
the camera, a round button, and E2 brought to the kit's active state with the words tinted. The owner
then chose **the iOS segmented control** (Apple Store, GitHub) **at the kit's sizes**, with a glyph
before each word (S2). After one more round he asked for **better padding on the chosen segment**.

- `SegmentedControl` (HIG « segmented control », Material 3 « segmented button »). The rail is
  **recessed** into the ground and the thumb **raised** off it: `bg.segmentRail`, then
  `bg.segmentThumb` + `elevation.surface`. On a light grey ground, 6 of 8 apps recess the rail. In
  dark, 5 of 7 lift it a little above the ground, so the rail is the ground's `bg-default`.
  - **No brand tint.** The thumb alone says which mode is on. R1, which tinted the words in the
    kit's active-state ink, was liked and then set aside by the owner for the iOS form.
  - **The medium Button's sizes:** 48 high, rail curved 14, thumb curved 10, 3 of rail around the
    thumb (ListGroup's seam). The chosen word is `labelLgStrong` in `text.strong`, the other is
    `labelLg` in `text.default`. Each glyph is 20, at its word's ink.
  - **Each segment is as wide as its content, and the room left is shared equally.** This is iOS's
    `apportionsSegmentWidthsByContent`, written in flex as `flexGrow: 1` on an `auto` basis. With
    equal halves of 160, « Saisir le numéro » and its glyph touched the thumb's edge. At 328 wide the
    segments are 127 and 192, and the thumb keeps a margin of 16 on both sides in both states. The
    margin never drops under `spacing.xl`.
    **Amended 23 Dec.**: equal halves are the default again; this form is `segmentWidths="content"`,
    kept for the INA card (see « The segmented control beside a field »).
  - **The thumb slides** to the touched segment over `enter` / `easing.inOut`, the travel of a
    selection between siblings (ADR-0024). Under reduced motion it jumps. Until the segments are
    measured, the chosen segment wears the thumb itself, so the first frame already shows the mode.
  - **Accessibility.** The control is a radio group of radios. The touch reaches the rail's 48
    (`hitSlop` 3).
  - **`surface="camera"`.** Over the camera's image the rail is a dark veil (`bg.segmentRailCamera`,
    gray-light/900 at 45 %, the same in both modes). The thumb is `bg.onCamera`. The words are
    `text.onCamera` (white) and `text.onCameraThumb` (gray-light/900). There is no blur: React Native
    draws none without a dependency, as with `MapButton`.
  - **No separator.** GitHub's separator only falls between two unchosen segments, which never happens
    with two.

Native-only tokens:
- `bg.segmentRail`: gray-light/300 in light, gray-forest/900 in dark.
- `bg.segmentThumb`: white in light, gray-forest/600 in dark.
- `bg.segmentRailCamera`, `text.onCamera`, `text.onCameraThumb`.

The rail and the thumb match Figma's `mobile/segment-rail` and `mobile/segment-thumb` exactly. On the
camera, Figma's black at 45 % becomes gray-light/900 at 45 %, the kit's darkest ink. Both inks clear
4.5:1 on what they sit on, in both modes (asserted).

11 more Jest tests (lot 13, 389 in the kit). The thumb's travel is mutation-checked.

### Lot 14 — the chip (19 Dec.)

A form's short exclusive choices, such as the « Passage » of a service, were a provisional `Tag`
taken from the Orchestration. Figma section 54 benchmarked 46 iOS screens, 22 of them form chips, and
drew three tracks. The owner chose **A, the 48 chip in the kit's active state**. B, the denser 36
pill, needs a touch area stretched to 48 and a shape the kit has nowhere else. C, the segments, stops
holding its words past four values.

- `Chip` (Material 3 « chip »; HIG has none and uses a segmented control). It is a 48 control
  curved 14 (`control.height.md`, `control.radius.md`), the touch target with no hidden margin.
  - **At rest it is a field's box**: `bg.default`, `border.default`, 12 at each end, the word in
    `labelLg` / `text.default`.
  - **Chosen, it takes the active state of « Ligne de choix »**: `bg.selected` and no border. A
    check of 20, then the word in `labelLgStrong`, both in `text.onBrandSubtle`. It pads 8 before the
    check, 4 between check and word, and 12 after.
  - **The check takes the word's ink**, as Figma draws it. `ListItem` keeps its glyphs in
    `text.strong`, but here the check and the word together are the chosen value.
  - **The bordered form pads 11.** A React Native border eats into the box where Figma strokes
    inside, so this keeps the word where Figma puts it, as the fields do.
- `ChipGroup` is a radio group of chips, 8 apart. They wrap onto a second line rather than scroll. In
  a form it goes in a `FormField`, which carries the label. `null` means nothing is chosen.

No new token: every value is a role the kit already has, and all of them match Figma's resolved values
in both modes (asserted). 6 more Jest tests (lot 14, 395 in the kit); the border-adjusted padding is
mutation-checked.

### Lot 15 — the inner pages' header (19 Dec.)

The owner drew a second form of the page header, for the pages reached from the home page (Figma
« En-tête » 517:17345 online, 518:17657 offline). **The network leaves its line and becomes a glyph at
the row's end.** The band shrinks to the row alone, 60 under the status bar against 96 with the line,
and gives that height back to the content.

- `TopAppBar` `variant="page"` gains `network: 'line' | 'icon'`. The default is `line`, so every
  existing page keeps « Connectée à internet ».
- **The `icon` form.** The wifi sits in a 44 box with **no ground**, because Figma hides the box's
  fill: it is a state, not a control. It is drawn at 24 and 2.5, in `text.onBrandSolid` online and in
  the wifi-off of `text.onHeaderSubtle` offline. The box is an image named by the same words as the
  line, and a live region, so a screen reader still hears a change of network.
- **`onClose` adds a ✕ after it**, on the back's 14 % ground (44 round, touched at 48), named
  « Fermer ». It leaves the whole flow. Its presence draws it, in either form.

4 more Jest tests (399 in the kit), both modes against Figma's resolved values.

The **Ligne d'avancement** and the **Carte INA** stay provisional on purpose. The owner will draw them
when he redesigns the journeys that show them. Until then they live on Figma page « 🟡 08 · Ce qui reste
à décider ».

### The safe area is read, not passed (19 Dec.)

The catalogue showed an empty band of 44 above every `TopAppBar`: the stories passed `topInset={44}`
for a status bar nobody draws. The prop was the defect — every screen of a module would have had to
compute the safe area and hand it down, and the one that forgot would put its title under the clock.
tolbi-os's own `TopNavigation` and `ActionButton` read `useSafeAreaInsets()` themselves; so do React
Navigation's header and Material 3's `TopAppBar` (`windowInsets`).

- **`react-native-safe-area-context` becomes a peer dependency**, as §2 already listed (Expo installs
  it; tolbi-os has 5.7). The kit reads its context through an internal `useSafeInsets()`: without a
  provider — the catalogue, a test — it is **0, never a throw**.
- **`TopAppBar` pads by the safe area's top**, **`BottomSheet` (and `PickerSheet`) by its bottom**;
  `topInset` / `bottomInset` stay, only to force another value.
- **`ActionFooter` adds the home bar to Figma's 26** on a page — what its comment called « the
  product's ». Inside a `BottomSheet`, which already pays it, the sheet tells what it holds that the
  bottom is taken (`SafeInsetsTaken`), so the footer keeps 26: the bar is paid once.
- Storybook draws no status bar, so the band starts at its row; `UnderTheStatusBar` simulates 44 with
  the library's context (a web `SafeAreaProvider` measures the browser's own, 0).

6 Jest tests (405 in the kit), two of them mutation-checked.

### A section header belongs to the rows that follow (19 Dec.)

The owner asked whether `SectionHeader`'s drawing rested on research; it did not, so it was measured
(Mobbin iOS, 43 headers on 60 screens; Figma « 🔎 Benchmark · intertitre de liste », 649:2).

- **The form holds.** 15 in small grey capitals, 11 in small grey sentence case, 17 bold and dark —
  and those 17 are a block's title, often with « See all »: `BlockTitle`'s role, not this one.
- **The spacing is measured from the ink**, the edge of the group above to the top of the letters,
  the bottom of the letters to the edge of the group below, on 12 grouped lists: **18–36 above
  (median 30), 7–20 below (median 11)** — about three to one, everywhere.
- **The code was already there**: in `PickerSheet` the sections are 8 apart, so 8 + 16 + 5 of
  leading = **29 above**, 5 + 4 = **9 below**. The « 16 » is not the whole gap: the list's own 8 is
  part of it, and a screen that puts a `SectionHeader` in a wider gap breaks the ratio.
- **Figma had drifted, and follows the code**: the validated sheet case « 9 · Liste longue avec
  recherche » set the header 4 / 0 in a 12 gap — 21 above, 17 below, a header floating between two
  groups, which none of the 12 apps does; « Feuille de choix » (8 / 0 in 8) and « Historique » (16 / 4
  with 24 between groups and 8 inside) the same. All three now wrap header and rows in one `Section`,
  8 apart, the header 16 / 4.

### The sign-up's bar is a form of `TopAppBar` (19 Dec.)

The owner asked why the sign-up had a top bar of its own, and why its progress was not the kit's. It
existed because Figma draws « Haut d'onboarding » as a separate component and it was coded as drawn;
its continuous bar was defended in its comment (« a sign-up is a passage, not a count ») by an
argument found after the fact, against `ProgressBar`'s own rule — **always segmented**.

- **One bar, three forms**, as HIG's navigation bar and Material 3's top app bar have one component
  and several forms: `TopAppBar variant="flow"` — a full-screen passage with steps, the sign-up
  first. No band (it sits on the screen's ground, under the status bar all the same: the safe
  area's top), « Retour » and « Quitter » as round 48 targets with no ground, glyphs 24 at 2.5 in
  `text.default`, the 52 row of « Haut d'onboarding » (4 above, 8 at the sides).
- **The progress is `ProgressBar`**, segmented, one segment per step, with `page`'s prop shape
  (`progress: { steps, done, label }`) — read « 3 sur 7 ». Absent, its place is kept.
- The ✕ is `onClose` as on `page`, named « Quitter » here; `waiting` greys and disables both controls.
- `OnboardingTopBar` is **deleted**, not deprecated: the native kit is unpublished and nothing uses it.

7 Jest tests replace its 6, two mutation-checked.

### A glyph alone is `IconButton` (19 Dec.)

The owner noticed the kit had no button that is a glyph alone. Four places drew one by hand —
`TopAppBar` three times (the home's settings, a page's back and ✕, a passage's « Retour » and
« Quitter »), `BottomSheetHeader` a fourth — each its own `Pressable`, its own size, and **none with a
pressed state**; the passage drew its glyphs in `text.default` where the sheet drew `text.strong`.
ADR-0001 in the native kit, as ADR-0028's `IconButton` was on the web. Drawn first (Figma page 09,
`655:4327`: the four today, the component, before/after in light, pressed and dark), validated.

- **`IconButton`**, Material 3's « icon button »: a glyph 24 at 2.5 and a **required** `label`.
  `standard` has no ground (a sheet, the page's ground), ink `text.strong` everywhere — the passage
  and the sheet stop diverging; `tonal` sits on the header's band, on `bg.headerControl`, ink
  `text.onBrandSolid`.
- **Pressed is a veil, never a size.** Two native state tokens: `bg.veilHover` (text-strong at 10 %:
  it darkens any ground, where an opaque grey vanishes on one of them — Material 3's state layer) and
  `bg.headerControlHover` (white at 24 % where it rests at 14 %). A phone has no hover; the press
  takes the `-hover` slot, as `Button`'s does (ADR-0009's closed set of three). The home's
  organisation presses the same way, so the band's two controls answer alike. Disabled:
  `text.disabled` in standard, the glyph at 40 % in tonal (the band has no disabled ink).
- **Three sizes**: `sm` drawn 44 and touched 48 (a page's back and ✕ — track A of the board: the
  validated header does not move, and Material 3 draws its icon button 40 in a 48 target), `md` 48,
  `lg` a 56 square with a 48 control's curve (the settings, at the organisation tile's corners).
  Track B — 48 everywhere — was drawn and declined: it grew the page header by 4.
- Not on a map (`MapButton` is glass) and not inside a field (a field's action is an ornament).

8 Jest tests, three mutation-checked (the veil, the tonal fade, the 48 target).

### What the app asked for, adopting 0.1.0 (20 Dec.)

`tolbi-os` adopted the published kit and sent nine requests. Four extend a form the kit already
draws and went straight in. The other five needed a form of their own, so they were drawn first:
tracks rendered with the kit's tokens, side by side. The owner chose **track A for all five**, and
**0.2.0** ships all nine.

- **`IconButton selected` / `MapButton selected`** take the kit's chosen state (`bg.selected` under
  `text.onBrandSubtle`, pressed `bg.selectedHover`, read as `selected`), as `Chip` and `ListItem`
  already do.
  - On the map, the glass gives way to that ground; the edge and the shadows stay.
  - Declined: B, the solid brand disc, would read as a main action. C, the ink alone, lets the
    colour carry the state on its own.
  - `selected` belongs to `standard` only: a tonal button ignores it.
- **`IconButton tone="danger"`** is red at rest (`text.error`, no ground). Pressed, it takes
  `bg.errorSubtle` under its exact ink.
  - Declined: B, neutral until the press, which is the web's « on approach » (ADR-0112). A phone has
    no hover, so the red came too late.
- **`IconButton size="xs"`** is drawn 32 and touched 48 (`hitSlop` 8). Its glyph is 16 at 2 in
  `text.subtle`: the actions under a bubble's words step back, as on the web (ADR-0066).
- **`IconButton variant="filled"`** is a composer's brand disc (`bg.brandSolid`, pressed
  `bg.brandSolidHover`, `bg.disabled` when off).
  - The glyph says the state: `mic`, `arrow-up`, or `square` while recording.
  - Declined: B, solid red while recording, because solid red is the kit's destructive.
- **`RemoveButton`** is the ✕ that takes a photo back out of a field, iOS's delete badge.
  - It is a 24 white disc with a hairline and a short shadow, the ✕ 14 in `text.strong`, so it
    carries its own ground on any photo.
  - It **places itself** over its parent's top-right corner, overhanging by 8, and is touched at 44.
  - Declined: B, a dark disc inside the image.

- **`BlockTitle meta`**: a few words in the count's place and style (« 7 derniers jours »,
  « À reprendre »). It is a statement, not a control.
  - One end at a time: `action` outweighs `count`, and `count` outweighs `meta`.
  - The row gains a `spacing.lg` gap, so the end never touches the title, which is cut first.
- **`EmptyState variant="block"` takes `kind`**, so a search with no result in a titled block is
  `kind="noResults"`. The tile stays **neutral**: `IconTile lg` says « what », never « how is it
  going », so `done` keeps `circle-check` without its green. There is still no action in a block.
- **`framed={false}`**: no white ground and no curve when the block already is a card, so the app
  gets one card, not a card in a card. The insides do not move.
- **`surface="map"`**: the map's glass edge and shadows, the ground kept opaque. It is `Callout`'s
  prop, read the same way, with the border taken out of the padding.

The four extensions are tested both ways in both modes (`lot5`, 9 tests): `meta`, and the block's
`kind`, `framed` and `surface`. Each makes tests fail when removed. The five new forms are tested
against the board's values in both modes (`lot18`, 18 tests). Six mutations — selected, danger,
`xs`, filled, the map's selected, and the ✕'s overhang — fail 2 or 3 tests each.

### The fields, second round (20 Dec.)

The app's second round of requests was about fields. There were five.

- **What a keyboard implies is the default.**
  - `SearchField` is never capitalised and never corrected.
  - `TextField` reads its `keyboardType`. An `email-address` or `url` is never capitalised or
    corrected, and an e-mail offers the system's autofill. A `phone-pad` offers the number's
    autofill (`tel`, `telephoneNumber`).
  - These are spread **before** the product's props, so a prop the product passes still wins. The app
    had been writing `autoCapitalize="none"` on every such field.
- **A free-text phone question is a `TextField keyboardType="phone-pad"`**, not a `PhoneField`. No
    new prop is added.
  - `PhoneField` holds a *number*: a country, its dial code and digits in the country's grouping.
  - A backend question that stores the text as typed has no country and no length. It is a text field
    with the phone keyboard, which now brings the autofill above.
- **Drawn first, then chosen by the owner: track A for all three**, shipped in **0.3.0**.
  - **`Composer`** is a chat's box with **its disc inside**: one object, as ChatGPT, Gemini and
    WhatsApp draw it.
    - The box is 52, the field's white and contour, curved at half its height. It grows from one line
      to five (`bodyMd`), then scrolls.
    - The disc is `IconButton filled sm` 44, 4 from the edge. Its glyph says the state: `mic` while
      empty, `arrow-up` with text, `square` while `recording`.
    - It does not clear itself: `onSend` gives the text, trimmed.
    - **Found by rendering**: a multiline input does not grow the same way everywhere (iOS grows,
      Android and the web hold two lines). The box therefore follows `onContentSizeChange`, clamped
      to 1–5 lines.
    - Declined: B, the disc beside the box, two objects.
  - **`Checkbox`** and **`ListItem end="checkbox"`** are **a box for several choices, a circle for
    one** (`RadioButton`'s family).
    - The box is 20, curved 6, its edge 2 in `text.subtlest`. Checked, it fills with
      `bg.brandSolid` and the white check stamps in.
    - The row is the checkbox (`checked`); the mark is hidden.
    - `end="check"` stays a radio.
    - Declined: B, the check glyph with a checkbox role, which says nothing until something is
      checked.
  - **`SearchField action`** puts an action inside the search, after a rule 24 high: a 24 glyph in
    a 48 target at the box's end. « Effacer » takes its place while there is text. There is one
    height and nothing to align.
    - Declined: B, a 56 square beside the search, a second button drawing to keep.

### The end of the app's step 2 (20 Dec.)

The app sent six more requests. Three extend a form the kit already draws:

- **`SegmentedOption.disabled`**: a mode that cannot be chosen now, such as « Scanner » offline.
  - It stays in its place, greyed (`text.disabled`), announced `disabled`, and a touch does nothing.
  - On the camera there is no disabled ink, so the segment's own ink fades to 40 %, as the tonal
    glyph does on the band.
  - The grey alone does not say why; the reason is written near the control.
- **`BottomSheet backLabel` / `handleLabel`** are passed to its header, so the app's i18n reaches
  every word of a sheet.
- **`ActionFooterAction.tone="danger"`** draws the **second** choice `danger-secondary` (« Quitter sans
  enregistrer »). The first keeps `emphasis`.
  - A third choice is the sheet's ✕: closing keeps the user where they were (« Continuer la saisie »).

The other three were drawn first; the owner chose **B, A and A**, and **0.4.0** ships all six.

- **The page bar carries no action** (B). It says where one is; what one can do, « Ouvrir TOLBI
  xAI », lives in the page, as the web took Tolbi AI out of its bar (ADR-0070).
  - Track A, a tonal button before the wifi, took 56 from the title and broke the description over
    two lines.
- **A long page title takes two lines** (A), then is cut; the band grows by a line.
  - B, `headingLg` past a length, still cut « ID · Identité nu… » at 360.
- **`BottomSheet description`** names the title's object under it, in the header (A): `bodySm`
  `text.subtle` (« Urée · Étape 1 sur 3 »).
  - The line grows from its 56 floor.
  - The title stays centred on the 48 controls (`(48 − 24) / 2` above it), so the ✕ keeps the
    title's line.
  - Without a description, the validated header is unchanged.

The six are tested in `lot20` (10 tests).
- Mutation-checked: the disabled ink, the second choice's tone, the passed label, the title's two
  lines, the description's alignment and its offset each make tests fail.
- The disabled segment is guarded twice (`disabled` on the `Pressable`, and the `onPress` check), so
  only removing both fails the press test.

### The home page (20 Dec.)

The app sent seven requests about its home page. One extends a form the kit already promised:

- **`ModuleGrid`**: `ModuleTile` said « the grid rounds its outer corners, as `ListGroup` does », and
  the kit exported no grid, so the app built its own. It is `ListGroup`'s rule in two directions.
  - Each tile keeps its own white and its corners of 6. The grid leaves a seam of 3 both ways and rounds
    **the outer corners of its contour** at `radius.block` (20).
  - Every row has `columns` cells (3 by default), so a tile is a column wide whatever its row holds.
  - An incomplete last row leaves its cells to the ground, and the contour follows the tiles: the last
    tile rounds at the bottom, and so does the corner above the first empty cell.
  - Each cell clips its tile to those corners.
  - `ModuleTile`'s own story now renders it (ADR-0001).

**Measured, not built: the drawings at small sizes.** All thirteen were rendered at 18, 20, 24, 30, 36
and 44.
- Under 30, the three trees — Carbone, Inset, Redd+ — differ only by a satellite, a ↓ or a ↑↓, which
  disappear. They read apart only from 36.
- At 18–24 every drawing is a coloured blob. Trace's « EUDR » is a smudge.
- So under 30 a drawing never stands alone: its name is beside it. That is the web's ADR-0041 finding
  (« distinguishable, not identifiable » at 24) holding on the phone.

**Decided by the owner:**
- **No bell in the home band.** The notifications live behind the settings, so the band stays the
  organisation and the settings, and the organisation keeps its name. With a bell, it fell to
  « Coopérativ… ».
- **« Connecté à internet »**, in the masculine like « Pas connecté à internet »: it is the phone that
  is connected. The default changes; the app no longer needs to pass it. **0.5.0** ships this with
  `ModuleGrid`.

**Decided by the owner: a module the user cannot open is not shown.**
- There is no `locked` signal. The app leaves the module out of the grid, so `ModuleGrid` receives
  only the tiles the user may open.
- The « Module non autorisé » screen stays for a link that still leads there.
- Both locked tracks were drawn (dimmed with a padlock, or the padlock alone) and set aside by this
  principle.

**Not the kit's to make:**
- ~~Orchestration has no drawing~~ — **corrected the same day**: Orchestration *is* drawn. The SaaS
  draws it with **`Finance`**'s drawing (etolbi `feat/finance`, `shared/module-logo.vue`:
  `PACKAGE_ARTWORK = { ORCHESTRATION: 'Finance' }`; ADR-0258/0260's « Financement » is the credit
  module the product calls Orchestration).
  - The app maps it the same way, `ModuleIcon module="Finance"`, and stops borrowing Trace's « EUDR ».
  - The mapping stays the product's, as on the web: the kit adds no alias.
- ~~The INA card's watermark waits for « Carte INA »~~ — **the owner: the need is there.**
  `InaCard` is the provisional recto (Figma `509:372`, « Carte INA · recto · provisoire »),
  **generated, not redrawn** (`npm run ina-card-art`, the profile illustrations' converter widened to
  `stroke-opacity`, `maskUnits` and Figma's `mask-type:luminance`; the export is checked byte for byte
  against Figma).
  - **The drawing already answered request 7.** Its watermark is the ID silhouette in **white at
    5 %**, monochrome, on a flat `brand/600`. The app had diverged, with a gradient and ID's colour
    drawing at 8 %.
  - Placeholder bars stand where the card prints its data: it is the landmark above the manual entry.
  - The card's inks are the printed object's and do not follow the mode. `art.tsx` is exempt from
    `native-no-colour-literal` like the other generated drawings; the component itself is not.
  - It takes the width it is given at the card's ratio (308 × 195). Ids are per instance (ADR-0249).
  - `wip`: Figma calls it provisional.

`ModuleGrid` is tested in `lot21` (5 tests), mutation-checked on the contour and the seam.

### The segmented control beside a field (23 Dec.)

A collection's screen (module Collect) puts its search and « Liste | Carte » on one line, on the page
and on the map (Figma page 998:2, section 1040:10289, track A retained). The owner settled four
points on « Contrôle segmenté » (set 1029:34698, whose description carries them):

- **Equal widths by default.** Two modes read as two halves, each segment `flexBasis: 0`. The
  apportioned form of lot 13 becomes `segmentWidths="content"`, kept for the INA card, where in
  halves « Saisir le numéro » is cut.
- **Glyphs alone** (`labels={false}`, Figma `Mots`), beside a field on the same line. Each segment
  is as wide as the control is high, and the rail hugs its segments (`alignSelf: 'flex-start'`). The
  word stays the radio's name. Figma's description says « carré », but its frames are not square:
  56 × 50 on the page, 43 × 36 on the map. The code follows the frames — a segment's width is the
  control's height less its edge — and measures 121 × 56 and 97 × 44, as drawn.
- **`size`, the height of the field beside it**: `sm` 44 beside the map's search (rail 14, thumb
  11), `md` 48 alone (rail 14, thumb 10, unchanged), `lg` 56 beside a page's `SearchField` (rail 16,
  thumb 13). It is IconButton's ladder. 44 and 56 are concentric (thumb = rail − 3); 48 keeps the
  drawn original's 10, the owner's call. At 44 the touch still reaches 48 (`hitSlop` 6).
  **Amended by ADR-0266**: the map takes `lg` 56 like everything that floats on it, and `sm` is removed.
- **`surface="map"`**: the map controls' glass, as `MapButton` and the map's search — `bg.mapControl`
  (72 %), edge `border.mapEdge`, `elevation.mapGlass` — with a 5 % veil of ink over the rail so the
  white thumb stands off a glass that is itself white. Words and thumb are the ground's.
  - Figma draws the veil as a literal (`#101828` at 5 %, both modes); it becomes a native token,
    `bg.segmentRailMap`, gray-light/900 at 5 % in both modes, as `bg.segmentRailCamera` is.
  - React Native lays a border inside the box, so on the map a segment measured from the rail's outer
    box is placed 1 to the left: the thumb takes the measure less the edge.

Rendered in the catalogue, the geometry is Figma's to the pixel: 121 × 56 with segments 56 × 50, 97 ×
44 with segments 43 × 36 at 4, and 328 × 48 on the map with words, segments 158.5 × 40. `lot22` (12
tests, 531 in the kit) is mutation-checked on the basis, the radii, the edge, the glyph side, the
veil, the touch and the hug.

**Breaking for the app**: the INA entry screen must pass `segmentWidths="content"`, or its second
word is cut.

### A module's empty screen (23 Dec.)

On a collection's screen with nothing yet, the owner replaced the round tile with **the module's
drawing in black and white** — Collect's, the key `Survey` — above « Vous n’avez pas encore fait de
collecte » (Figma page 998:2, frame 1049:6039). The module says what will appear; the missing colour
says it is not there yet.

- **`ModuleIcon monochrome`.** Figma draws it as the colour drawing under a `Luminosity` blend: each
  colour becomes the grey of its blend luminosity, 0.3 R + 0.59 G + 0.11 B. On the phone there is no
  blend mode, so the drawing is drawn grey: the generator now writes every `fill` and `stroke` through
  an **ink**, `draw(uid, ink)`, identity for the drawing as drawn and `luminosity` for black and white.
  Collect's yellow lines become 196, its green checks 70, as in Figma's frame.
  - The two inks live in the generated registry, beside the drawings: they read only the drawings'
    own colours, never a theme's, so `ModuleIcon` holds no colour literal.
  - A colour the ink cannot read (a gradient, a short hex) is refused by the generator; all 13 × 2
    drawings come out without a hue (asserted).
- **`EmptyState module`** (screen, `kind="empty"` only): `ModuleIcon variant="illustration"`, 44,
  monochrome, decoration (the title says what is missing), in the tile's place. The other kinds keep
  the tile, whose glyph says *why* the screen is empty.
- **Dark is not drawn.** Taken literally, the luminosity keeps the green checks at 70 on a near-black
  ground, where they almost vanish and the yellow lines carry the drawing. Whether dark inverts the
  greys is the owner's call when he draws it.

`lot23` (5 tests, 536 in the kit), mutation-checked on the coefficients, the ink, the size, the
decoration and the kind.

## Costs

Every path moved, so every open branch conflicts — the move went in one commit with nothing else in
flight. CI installs React Native from phase 2 and runs a second test suite: longer. tolbi-os switches
from a copied token file to an installed package (an EAS secret for GitHub Packages). The release
check reads the version from `packages/web/package.json` now.

## Still open

- **The mobile catalogue's Vercel project** — a second project on the same repository, Root Directory
  `packages/native` (its `vercel.json` installs and builds from the root).
- **The app's icons are not quite the web's**: of tolbi-os's 52 hand-drawn Feather glyphs, 43 share a
  Lucide name, 7 carry an old name of an icon the set has (`alert-circle` → `circle-alert`, `home` →
  `house`…), and `grid`, `scan-frame` and `switch-horizontal` have no counterpart in the set — the owner
  chooses at the migration.

- **`Tag` and `Card`** — to draw in the mobile Figma before any code.
- **`EmptyState` screen's neutral tile on `bg.ground`** — Figma's « Rien encore » had a
  `bg/brand-subtle` disc; Figma was realigned on the code's neutral `IconTile xl` (`bg.neutral`), but
  on the grey 200 ground a grey 100 disc barely shows (comparison 1047:5952). The owner has not
  decided.
- **A module's monochrome drawing in dark** — see « A module's empty screen ».
- Whether `Logo` and the other generated artwork get a native renderer — on demand (`ModuleIcon` has one).
- The generated header of `native.js` still says « Generated by tokens/build.js »; it changes with the
  native kit, so phase 1's output stays byte-identical.
