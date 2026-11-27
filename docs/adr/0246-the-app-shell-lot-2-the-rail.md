# ADR-0246 — The app's shell, lot 2: the rail

**Status**: accepted (the product's brief of 27 Nov. 2026, §§ 1–2 bis). Lot 2 of three, after ADR-0245 (tokens, toggle,
bar, tray hover). Lot 3 is the panel separated from the rail and its toggle.

## Context

The app's rail carries Accueil, the modules and Paramètres, the modules by name. Neither of `SideNavItem`'s two forms
fits: the row (glyph and name inline) is too wide, and the icon alone loses the name. etolbi drew the rail with CSS on
the package's internal classes. The product validated the measures after three rounds.

## Decision

### A third form, `stacked` (§ 1)

`SideNavigation railLayout="stacked"` (`icon` by default) draws the rail's items in **the same family**: the same
control, the same pill, the same states.

- **The glyph over its name**, centred, in a **72px cell** (`--side-nav-stacked-cell`, 4.5rem): `spacing-md` around and
  `spacing-xs` between, for **72 × 64**. Cells are `spacing-md` apart. The whole cell is the control, and the pill
  covers it.
- **One glyph box of 24.** A package icon draws at 20 in it; a `ModuleIcon` passed in the default slot is held to 24.
  Measured, a module's ink at 24 is 15–16px, against the house's ~15px at 20: one visible size, as the brief asked,
  without a third size vocabulary (ADR-0043).
- **The name** is `label-md-strong` (14/20, 600 at rest as when chosen, like the other forms), on one line, cut at the
  cell's 56px.
- **No tooltip** while the name shows.
- **The rail is 92px**: the cell, a tray's `spacing-xxs` either side, and `spacing-md` beside it.
- **The rail's ground is `bg-shell-rail`** (ADR-0245). A hover on it is **one step lighter**, `bg-shell` (the panel's
  grey), not `bg-hover`: that one is almost white and read as a second selection beside the white pill. The step is
  handed down through `--side-nav-hover`.
- **`#footer`** puts items at the rail's foot (Paramètres), in the same list, so the pill can travel there. The room left
  pushes them down.

### Icon-only inside a stacked rail (§ 1 bis)

`SideNavItem labelVisible: false` keeps the 72px cell (40 high) and shows the glyph alone, the name in a tooltip and in
the control's name. It is used for Paramètres and « Plus de modules ». With the name shown, « Paramètres » (84px) broke
the cell or became « Para… », and a width exception would break the system.

### The modules' tray (§ 2)

`SideNavGroup variant="tray"`.

- **A ground, not a line**: `bg-shell-tray`, one step more marked than the rail, no border, `radius-surface`,
  `spacing-xxs` in, `spacing-xl` from what precedes it. Of 11 systems and 14 products none borders a group in a rail,
  and Discord and Ant Design set it on a ground. Three variants were tried in the product (a lighter ground, a border,
  both): the darker ground without a line puts the group forward and best lifts the white pill.
- **The title is for a reader only**: visually hidden, still the group's name.
- **A hover inside takes the rail's grey** (`--side-nav-hover: bg-shell-rail`).
- **The pill slides into the tray.** The tray is a background, never a positioned box: the pill is measured from the
  list above, and a positioned group would restart the offsets (the group's existing rule).

### The fold, « Plus de modules » (§ 2 bis)

- **`#more`** holds the items past the visible ones. **Amended by ADR-0248**: places are fixed; a selection in `#more`
  unfolds the group, which also starts unfolded. (It said: the first four, plus the current module if it lies further —
  which moved the current module and read as one module overwriting another.)
- **A chevron, last in the tray**, unfolds them downwards (`v-model:expanded`):
  - the height opens `0fr → 1fr` over `process` on `easing-in-out`, the gap above the chevron travelling with it;
  - the chevron **turns** ▾ → ▴ on the same curve;
  - its name is « Plus de modules » / « Moins de modules » (`moreLabel` / `lessLabel`), with `aria-expanded` and
    `aria-controls`.
- **When height runs short, only the unfolded part scrolls**, its bar hidden. A scroller round the whole list clips its
  sides, and the tooltips with them — the bug the product met.
- **Folded, the part is inert**, and hidden once closed.
- **The chevron is a `SideNavItem selectable: false`**: a control that registers with no list and carries no selection.
  It is not a second drawing of the cell (ADR-0001).

## Measured

At 600 × 640, « Rail empilé »:

| What | Value |
|---|---|
| Rail | 92 × 640, `rgb(234, 236, 240)` (`bg-shell-rail`) |
| Cells | 72 × 64 at x 10 |
| Tray | 76 wide, `rgb(222, 225, 231)` (`bg-shell-tray`), 332 high folded (four cells and the chevron) |
| Pill | 72 × 64 on the chosen module, inside the tray |
| Name | `600 14px / 20px` |
| Glyph boxes | icon 20, `ModuleIcon` 24 |
| Paramètres | 72 × 40 at the foot (y 588) |
| Unfolded | 132px shown of 352, scrolling inside; the foot stays |

Plays: every `SideNavigation`, `SideNavItem`, `SideNavGroup` and `WorkspaceSelector` story passes. The existing forms
(the row, the icon rail, two levels) are unchanged.

## Consequences

In etolbi, the rail becomes:

```html
<SideNavigation collapsed rail-layout="stacked" :toggle="false">
  …Accueil…
  <SideNavGroup variant="tray">
    …modules…
    <template #more>…the rest…</template>
  </SideNavGroup>
  <template #footer>…Paramètres with :label-visible="false"…</template>
</SideNavigation>
```

The CSS on internal classes in `layout/aside.vue` falls away. The panel and the toggle stay the product's until lot 3.
