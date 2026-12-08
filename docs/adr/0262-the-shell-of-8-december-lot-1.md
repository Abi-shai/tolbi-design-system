# ADR-0262 — The product's shell of 8 December, lot 1

**Status**: accepted (eTolbi's feedback on 0.189.0, 8 Dec. 2026). Amends ADR-0091, ADR-0095, ADR-0246, ADR-0247.

The product listed seven points, each a workaround it carries today. This lot takes the four whose form was already
decided (points 1, 4, 6, 7). The tray menu with titled sections, the account menu that uses it (points 2, 3) and the
module drawings' left margin (point 5) need drawing first.

## 1. `Avatar` — a hue per person, a square for an organisation

Without a photo everyone was the same grey, which is `bg-shell`'s own (1.00:1 in the bar), and a list of agents told
no one apart. The product decided (Figma « Avatar sans photo », track C) what it already did for organisations.

- **`hue?: AvatarHue`** — seven display hues, no brand green: `blue`, `indigo`, `purple`, `pink`, `orange`, `blue-light`,
  `blue-gray`. **`avatarHue(key)`** is exported, so the package and the product land on the same hue. The key is the
  identifier, else the e-mail. `hash = (hash × 31 + char code) >>> 0`, modulo 7, in that order.
- **The ink is 800, not 700.** The recipe said ground 200, ink 700, and its own success condition was 4.5:1. Measured,
  700 on 200 fails for four hues: blue 4.18, orange 4.20, pink 4.38, blue-light 4.41. Ground 200 stays (it is what reads
  on `bg-shell`, where 50 is 1.00–1.05:1), and the ink takes **step 800**. Seven primitives are minted, the display
  palette's own 800s (Untitled UI). All seven hues clear **5.69:1** at the least.
- **In dark**, ADR-0029's tint rule applies: the hue's `dark-border` ground with its 200 ink, **7.45:1** at the least.
  The 200 grounds lit the dark page.
- Without `hue` the grey stays: it is the state of someone not there yet (an invitation pending, with the silhouette).
  The hue tints initials, glyph and silhouette; a photo hides it.
- **`shape: 'circle' | 'square'`** — `square` for an organisation, at `radius-control` at every size. The photo and the
  hairline follow the curve.
- `DropdownItem`, `DropdownSelectItem` and `InputDropdownOption` pass `avatarHue` / `avatarShape` through, and
  `InputDropdownOption` gains `avatarInitials`.
- Measured in `contrast.test.mjs` from the component's own stylesheet, both modes. Mutation-checked: blue back to 700
  fails the build.

## 4. `SideNavigation` — the shell of 1–8 December

- **`toggle="shell"`** — the rail's form (as `"rail"`), with nothing drawn at its head. The shell places
  **`SideNavToggle`** where it wants: above the panel's column, in the bar. It is the rail's control as a piece:
  `panel-left-close` / `-open`, `aria-expanded`, `aria-controls`, `v-model:open` shared with `SideNavPanel`. It is square
  `ghost` `md`, disabled rather than hidden without `panelId` (ADR-0247), and without the open veil (ADR-0227).
- **The stacked rail's colours**: ground `bg-shell-tray`, hover `bg-shell-rail`, everywhere on the rail. ADR-0246 had
  `bg-shell-rail` / `bg-shell`.
- **`SideNavGroup variant="bordered"`** — the tray's geometry with no ground, a `border-default` contour drawn inside (a
  border would widen a rail written as cell + insets) and a `bg-shell-rail` hover. On the new rail ground the filled
  `tray` is the ground itself, so `bordered` takes its place; the stories moved to it.
- **`SideNavPanel`'s side inset is `spacing-xl`** (16, was 8): the rows' edge falls under the bar's mark.

## 6. `Scrollbar` — a nested Scrollbar's fades

The state rules (`--at-start`, `--at-end`, `--mask`, `--fade-long`, `--horizontal`) reached the parts with a descendant
combinator. A nested `Scrollbar` shares the scope id, so an outer one with nothing to scroll (at its start and end at
once, like a `Dropdown`'s panel) turned the inner one's fades off. Every such rule now uses `>`, so a Scrollbar reaches
its own parts only.

## 7. `DropdownSearch` — the search line, given out

`InputDropdown`'s search line (ADR-0095) becomes a piece for a `Dropdown`'s `#header`. It has no box, `spacing-md` ×
`spacing-lg`, the glyph in `text-subtle`, `body-md`, and a `border-subtle` hairline under it. The value is `v-model`;
the filtering is the caller's. Attributes fall to the field, so a combobox wires its `aria-*` there.
**`InputDropdown` renders it** (ADR-0001), and its keyboard is unchanged: the focus is in the field, and the arrows, Enter
and `create` work as before.

## Still open (lot 2)

- **Point 2**: `Dropdown surface="tray"` as a menu with titled sections, an identity line and a secondary view with a way
  back.
- **Point 3**: `HorizontalNavigation`'s `#user-menu` on that surface.
- **Point 5**: the module drawings' left margin. ADR-0216 centred them on their ink, and the request is to set them
  against the box's edge. The two pull apart, so this needs drawing.
