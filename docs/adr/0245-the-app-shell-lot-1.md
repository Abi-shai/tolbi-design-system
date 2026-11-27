# ADR-0245 — The app's shell, lot 1: tokens, toggle, bar, tray hover

**Status**: accepted (the product's brief « la coquille de l'app : rail, panneau, barre », exploration of 27 Nov. 2026,
validated screen by screen with the design). This is lot 1 of three. Lot 2 is the rail (stacked items, the modules'
tray, the fold); lot 3 is the panel separated from the rail and its toggle.

Amends ADR-0234 (the tray's hover) and makes ADR-0049 obsolete for the bar.

## Context

The product drew a new information architecture for the app's shell:

- **the rail** says where one is in the app (Accueil, the modules, Paramètres);
- **the panel** says where one is in the module;
- **the bar** says what one is looking at, and never moves.

All of it runs in etolbi today by going round the package: CSS on internal classes, a teleport, two `SideNavigation`s
and icons outside the registry. Lot 1 takes the pieces that stand alone.

## Decision

### Three shell grounds (§ 4)

The shell has three surfaces, from the most marked to the calmest: the rail, then the panel (with the ground round the
page and the bar), then the white page. Grey was retained over slate, sage, stone and dark. What matters is the order
and the step, set on the package's ramp:

| Token | Light | Dark | OKLCH L (light) |
|---|---|---|---|
| `bg-shell` — the panel, the ground round the page, the bar; the rail's hover | gray-light 100 | gray-forest 800 | 0.966 |
| `bg-shell-rail` — the rail; a hover inside its tray | gray-light 200 | gray-forest 700 | 0.943 |
| `bg-shell-tray` — the modules' tray in the rail | **gray-light 250** | gray-forest 600 | 0.910 |

- The prototype's values (0.97 / 0.935 / 0.90) fall on 100 and 200 and between 200 and 300. Using 300 for the tray
  would have doubled its step, so **gray-light 250** (`#DEE1E7`) is minted: halfway between 200 and 300 in linear
  light.
- In dark, each layer rises (ADR-0029): 800 / 700 / 600 over the page's 900.
- All three are admitted under the *ground* clause (ADR-0009).

### The toggle's pieces (§ 3 bis)

- **`IconButton size="lg"`**: a 48px target, the glyph still 20. The toggle takes the rail's cell size, and its mark is
  never larger than the tabs' glyphs.
- **`panel-left-close` and `panel-left-open`** join the icon registry (`scripts/icons.manifest.txt`, `npm run icons`):
  the glyph says the panel's state. etolbi took them from Lucide outside the registry, against ADR-0004.

### `HorizontalNavigation` (§ 5)

- **`showHome`, `showSettings`, `showModules`** (all `true` by default, backward compatible). With the rail, the bar
  carries neither the way home, nor the gear, nor the modules' grid: Accueil and Paramètres are in the rail, and modules
  change through the rail only. etolbi hid them with `:nth-of-type`, which is fragile.
- **The mark is already inert**: it is a plain element, with no chevron and no hover. Nothing to change.
- **The mark follows the place**: a module's page shows the module's mark, and any other page shows the Tolbi mark,
  which is `module` absent, as before.
- **ADR-0049's « outside the app » bar is obsolete**: Paramètres lives in the rail. `lockup` and `homeIcon` are
  **deprecated** (still honoured). They will go once no product passes them.
- Measured (« Avec le rail de l'app »): the module mark, then the trail 12px after it; no way-out button, no gear, no
  grid.

### One hover on a tray and off one (§ 6)

`Tray` hands down `--on-tray-hover: bg-neutral-subtle-hover` (gray-light 100) and `--on-tray-hover-strong: bg-neutral`.
ADR-0234's `bg-neutral-hover` (200) / `bg-neutral-strong` (300) read too dark on the tray's white surface. Now the same
components (`ProjectList`, `ActionList`, `ArticleCard`, `ModulesList`'s page) hover the same light grey on a tray or off
one. `bg-neutral-subtle` (gray 50) was set aside: almost invisible on white, it loses the signal « clickable ».

`bg-neutral-hover` stays: it is the modules panel's ground (ADR-0244).

## Measured

| What | Value |
|---|---|
| `IconButton` boxes | xs / sm / md / lg = 32 / 36 / 40 / **48**, glyph 16 / 20 / 20 / **20** |
| Shell tokens | 100 / 200 / 250 light; 800 / 700 / 600 dark — `npm run lint` passes dark parity |
| `HorizontalNavigation` with the three flags off | home, settings and modules absent, trail at x 68 after the mark |

Plays: `HorizontalNavigation`, `IconButton`, `Tray`, `ProjectList`, `ActionList`, `ArticleList` / `ArticleCard`,
`ModulesList`, `Door` and Foundations.

## Still to come (lots 2 and 3)

- `SideNavItem` stacked, and icon-only inside a stacked rail;
- `SideNavGroup` as a tray, and as a fold with N items visible;
- the panel separable from the rail (`SideNavPanel`, `v-model:open`);
- the toggle fixed at the rail's head, disabled with no panel, with its rule under it.

## Consequences

In etolbi:

- `layout/header.vue` passes `:show-home="false" :show-settings="false" :show-modules="false"` and drops its
  `:nth-of-type` rules;
- it no longer passes `lockup: false` / `home-icon="arrow-left"` for Paramètres;
- the `i-lucide-panel-left-*` icons become the package's `panel-left-open` / `panel-left-close`;
- the shell can paint its grounds with `--ds-bg-shell`, `--ds-bg-shell-rail` and `--ds-bg-shell-tray` until lots 2 and
  3 carry them.
