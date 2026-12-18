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
  sizes and stroke. React Native has no `currentColor`, so an entry is a function of the ink, and the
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
| 3 | **Batch 1 — primitives**: `Button`, `Badge`, `Tag`, `Avatar`, `Card`, `ProgressBar` | name table and Figma audit validated, stories, tests; tolbi-os imports them and deletes its copies |
| 4 | **Batch 2 — feedback**: `EmptyState`, `LoadingState`, `ErrorState`, `InfoBox`, `Toast` | idem |
| 5 | **Batch 3 — input**: `TextField`, `SearchField`, `SegmentedControl`, `ProgressSteps` | idem |
| 6 | **Batch 4 — structure and overlay**: `ListRow`, `StatTile`, `OverlayHeader`, `BottomSheet`, `SheetHeader` | idem |
| 7 | **Mobile-only components from Figma** absent from the code (PIN, SMS, measurement card, organisation) | one ADR each |
| 8 | Expo catalogue app | runs on the emulator |

The names in the table are the app's today; each batch's table decides the shipped ones.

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

- Whether `ModuleIcon`, `Logo` and the other generated artwork get a native renderer — on demand.
- The generated header of `native.js` still says « Generated by tokens/build.js »; it changes with the
  native kit, so phase 1's output stays byte-identical.
