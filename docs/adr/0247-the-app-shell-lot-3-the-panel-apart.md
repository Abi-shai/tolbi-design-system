# ADR-0247 — The app's shell, lot 3: the panel apart from the rail, the toggle at its head

**Status**: accepted (the product's brief of 27 Nov. 2026, §§ 3–3 ter). Lot 3 of three, after ADR-0245 (tokens,
`IconButton lg`, the two icons, the bar, the tray's hover) and ADR-0246 (the stacked rail, the tray). Amends ADR-0046
(two levels in one column) and ADR-0047 (the bar's margins, the shell's mounting).

## Context

ADR-0046 built the second level **inside** `SideNavigation`: the rail and a 200px panel in one box, the toggle drawn in
the panel's title row while open and carried home to the rail's head by a FLIP when it closed. The app's shell wants a
different arrangement: the rail runs the window's **full height** on the left, the bar runs from the rail to the right
edge, and the panel opens **under the bar**, against the rail, pushing the page (Gmail's arrangement). Opening it must
not move the bar a pixel.

One box cannot hold that: a rail that passes beside the bar and a panel that sits under it are in two different rows of
the shell. etolbi rendered the panel with a **second** `SideNavigation`, teleported into a slot under the bar
(`#ia-panel-slot`), and hid what it did not want with CSS on the package's internal classes.

## Decision

### `SideNavPanel` — the second level as its own component (§ 3)

The product places it where it wants; `SideNavigation` keeps the rail.

- It is `SideNavList` — the same list and the same sliding pill — with its own selection (`v-model`) and
  `aria-current="page"`. It is a `<nav>` named by `ariaLabel` (« Pages » by default; the product says « Pages du
  module »), a second landmark beside the rail's.
- **240px** (`15rem`), a **size, not a ceiling** (ADR-0046's reason: a panel that hugged its labels would move the page
  on every module). The ground is **`bg-shell`**, the calmest of the three shell grounds (ADR-0245).
- Its rows are the expanded form, inset **6 / 8** (`spacing-sm` / `spacing-md`) with their 20px glyph. The row reads a
  private variant switch, `--side-nav-item-padding`, which falls back to `control-padding-sm` everywhere else (ADR-0010).
  The panel is padded `spacing-lg` / `spacing-md`.
- **No title**: the module's mark is in the bar, once. **No rule** against the rail: the step from `bg-shell-rail` to
  `bg-shell` is the edge.
- **Closed, it is gone**: no strip of glyphs, and no preview on hover (tried in the product and withdrawn as too much).
  Opening and closing is the **width travelling 0 ↔ 240** over `enter` / `easing-in-out`, ADR-0046's motion.
  - The contents keep the open width and hang on the right edge, so they slide out from under the rail as a drawer.
  - They fade in a `quick` later and leave at `exit` at once.
  - Closed, the panel is `visibility: hidden` (once the close has played) and `inert`.
- **When it opens is the product's** (§ 3 ter): a remembered preference, opened on Paramètres, and opened on entering a
  project of more than one page. The panel only makes `open` controllable, through `v-model:open` (default `true`).

`SideNavigation #panel` is unchanged, so existing uses keep working.

### `toggle="rail"` — the toggle fixed at the rail's head (§ 3 bis)

`toggle` becomes `boolean | 'rail'`. With `'rail'`:

- **The column is a rail, always.** It takes the collapsed form whatever `collapsed` says, because the pages live in the
  separated panel.
- **The toggle is fixed at the rail's head**, in the same place open or closed. ADR-0046's toggle jumped from the
  panel's title row to the rail's. Measured: (22, 12) in a 92px stacked rail, open, closed, on Accueil and through the
  whole gesture.
- It is an **`IconButton size="lg"`**: a 48px target, the 20px glyph never larger than the destinations' glyphs. It is
  centred on the rail's axis, which a 48px box needs in a 68px icon rail.
- **The glyph says the state**: `panel-left-close` while open, `panel-left-open` while closed. `aria-expanded` follows
  the state. `aria-controls` points to the panel.
  - The ghost's open veil (`aria-expanded="true"`, ADR-0216) is off at rest, for ADR-0227's reason: no menu stands open
    from the toggle, and the glyph already says the state.
  - Its hover takes the rail's hover (`--side-nav-hover`, `bg-shell` on a stacked rail), not `bg-hover`.
- **It commands the separated panel through `v-model:open`.** The product binds the same ref to both components.
- **`panelId` decides whether there is a panel**, by its presence (ADR-0053). It is the id of the `SideNavPanel`.
  - Absent (Accueil), the toggle stays in place, **disabled**, not hidden. A control that came and went would move the
    rail under the pointer.
  - A `#panel` with pages counts too, and `open` then drives it.
- **One rule under it**, the rail's only one: the cell's width (72 stacked, 36 icon) and `spacing-lg` on each side.
  Measured: toggle 12 → 60, rule at 72, first cell at 85.

### Measured

The story « Rail et panneau séparés » was measured at 1 280 × 700 and filmed at ×4:

- the rail is 92 × 640;
- the bar starts at x 92 in every frame;
- the panel is 92 → 332 when open and 0 wide when closed;
- the surface's left edge is `92 + panel width` in every frame, with 0 reversals both ways;
- the contents fade in after 200 of 240px.

## Consequences

- etolbi deletes its overrides in `layout/aside.vue` and `layout/header.vue`, the `#ia-panel-slot` teleport, and the
  `i-lucide-panel-left-*` icons. The rail is `SideNavigation toggle="rail" rail-layout="stacked" v-model:open
  :panel-id`, and the panel is `SideNavPanel v-model:open`, placed under the bar.
- **ADR-0046 is amended**: two levels no longer have to share a box. ADR-0046's FLIP and its toggle in the panel's title
  row stay for `#panel` with a boolean `toggle`.
- **ADR-0047 is amended**: the panel is no longer in the column. The bar starts after the rail and does not slide.
- The decision of 2 Nov. (« replié, le rail porte les pages du projet ») is withdrawn. Closed, the panel is gone, and
  the rail carries only the app's places.
- The pill can sit in each of the two lists at once: the rail says « where in the app », the panel « where in the
  module ».

## Still open

- **Mobile** (§ 8): the panel is hidden under `md`. The drawer (☰: rail and pages in one drawer) is not designed yet.
- The order of the modules in the rail is the product's call. The package only takes the list.
