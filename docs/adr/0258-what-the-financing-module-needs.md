# ADR-0258 — What the financing module needs from the package

**Status**: accepted (the product's brief of 6 Dec. 2026, « Retour au paquet — module Financement »). Amends ADR-0005,
ADR-0080, ADR-0136.

## Context

The product's financing module (formerly « Crédit producteur ») hand-made five pieces the package did not have. The
reference drawings are in the product's Figma file (`9PNQ9zvmwLFprfkzK0UDNy`, page « Écrans à jour (composants) »,
section « 0 · Composants » `91:2`). Each piece was read there before it was coded.

## Decision

### 1. `ModuleIcon` « Financement »

- `Financement` joins `ModuleName`, in both variants (`logo` and `illustration`), the thirteenth module.
- **The drawing is the product's, not the brand file's**: three solid yellow coins with 0.8 of air between them and a
  sprout with a 2-wide stem and two leaves in a V from one node, the right leaf over the
  stem. **No sign at the top right** (the variant with an arrow, `logo-financement-fleche.svg`, was not kept).
- Its two raw files in `scripts/module-art-raw/` wrap that drawing in `<g id="Module=Financement">` so the generator reads
  it like the brand exports; the logo keeps the tile, the illustration drops it. No vector is changed.
- The illustration is centred on its ink like the others (ADR-0216): `npm run module-art:centre`, then `--check`, every
  drawing within ±0.5px.

### 2. `TableToolbar` — what a list is searched and sifted with

- Above a `Table`, **outside it**. The `spacing-lg` gap is the product's layout, not the toolbar's.
- A search field (`InputField type="search"`, `search` glyph) of **20rem**, a size that gives on a narrow screen
  (floored at 12rem); « Filtrer » (`Button secondary-gray`, `filter`, emits `filter`; `filterLabel: null` removes it);
  and an optional action **pushed to the end** (`#action`).
- `v-model:search`, `searchPlaceholder`, `searchLabel` (the field's name for a reader), `size` `sm | md` (`md` by default,
  the product's drawing; `sm` is ADR-0108's 38px filter bar).
- **Filter styles are not decided.** Chips will go in `#filters`, after « Filtrer », the bar keeping its height. Hence
  `wip` (ADR-0093): the catalogue has not finished deciding its form.
- Filed as a piece of the table, `Données/Table/Toolbar`.

### 3. `AmountBreakdown` — « Résultat de calcul »

- A figure a form computes, and how: `MetricValue size="lg"` with its label, then the calculation's lines in `DetailRow`,
  in a `Card variant="sunk"` (ADR-0001: the three are rendered, not redrawn).
- Props: `label`, `value`, `unit`, `rows: { label, value }[]`. **The product formats every amount** (spaces, « − », the
  unit); the component writes them as given.
- Each line sits on a rule, the first one under the figure (the drawing, `158:7839`). The rules take `border-subtle`, not
  `DetailRow`'s `border-subtlest`, which is the sunk ground itself in dark (ADR-0148). The amounts are tabular and do not
  wrap.
- It sits right under the fields that compute it. **The same figure stays in the foot** (`Dialog summary`). Anything still
  owed goes in a `Callout tone="warning"` under it, **not in it**.

### 4. `InputField unit` — a fixed unit at the end of the box

- « F », « kg », « ha », « L », « t »: **text, not a control**. The product had drawn it as `options` with a single option,
  which drew a list where there was nothing to choose.
- It is read with the field: its id joins `aria-describedby`, after the field's own description.
- It takes `text-subtle`, the ink of what is written beside the value — **information, not a hint**, so not the
  placeholder's ink. `body-lg` at `md`, `body-md` at `sm`, like the leading text. A press on it focuses the field (the
  box's own rule, ADR-0155).
- One owner of the box's end: with `options`, the list says the unit and `unit` is ignored.

### 5. The table's lead cell — avatar, name, meta

- **`TableColumn.avatar`** — a function of the row returning `{ src?, initials?, icon? }`. The cell opens on an `Avatar` at
  **40** (a photo, else initials, else a glyph of what the row is, ADR-0091), before the name in `body-md`, the meta in
  `secondary` under it (ADR-0136), both cut with « … ». Decorative: the name says who.
- It is `glyph`'s place (ADR-0254) for rows that are people or things one deals with — a producer, a cooperative — and
  shares its internal cell. `glyph` wins on a column that has both.
- The product's `credit/lead-cell.vue` (6 files) becomes a column option.

### 6. « Financement » in the rail stays cut

The label needs 94px where the stacked rail's cell gives 56 (52 in a tray); at 12px it would still need 81, so a smaller
size is no answer, and it would break ADR-0144's 14px floor. Three forms were drawn side by side: **A** the label cut, as
the rail does today; **B** two lines with hyphenation, the cell growing; **C** a shorter word (« Crédit »). **The owner
kept A**: the rail's cells keep one geometry, the module keeps its name, and « Financ… » is read with its drawing
(« Carbone » is cut the same way, 62px).

## Still open

- `TableToolbar`'s filter chips.

## Amended (7 Dec. 2026) — the lead cell takes the ARR and dMRV line

The product's reference in production (`arr/name-cell`) is one line for a glyph and an avatar alike, and the package's
cell is now that line, so ARR's local cell and the financing module's can go:

- **the mark at 40**: the avatar already was; `glyph` goes 24 → 40 **on screen**. On paper it stays **24** — ADR-0254's
  choice A, a printed 128-row table keeping its length;
- `spacing-lg` between the mark and the text (unchanged);
- **the name in `body-md-emphasis`, `text-strong`** (was `body-md`, `text-default`) — the name of a row that opens on a
  mark is what the row is, and reads first;
- the `secondary` line in `body-sm` / `text-subtle` (unchanged), **`spacing-xxs` under the name** (was flush).

A cell without a mark is untouched (ADR-0136: no gap, `body-md`).

## Amended (7 Dec. 2026) — the top coin loses its rim

The owner redrew the mark (Figma `9PNQ9zvmwLFprfkzK0UDNy`, « A4-sans » `156:25`): the green rim on the top coin is gone,
« plus épuré ». The raw files now carry that drawing as exported, on its 96 grid halved by a `scale(0.5)` group — no
vector redrawn. Centred again, `--check` within ±0.5px.

## Amended (7 Dec. 2026) — `hand-coins`

« Paie des producteurs » (the campaign's navigation and the page's empty state) takes Lucide's `hand-coins`: a sum handed
to someone. Added to `scripts/icons.manifest.txt` and generated like the others (`currentColor`, Lucide's stroke), so it
keeps its ink in `Tabs`, `EmptyState` and `Button`. 206 icons. At 16 it is the densest of its row (`clipboard-list`,
`package`, `truck`) — five shapes where they have two or three — and still reads; 20 is where it is comfortable.

## Amended (7 Dec. 2026) — compact keeps the name's weight; the key becomes `Finance`

- In `density="compact"` the lead cell's name lost its emphasis: the compact size rule came after the lead cell's at equal
  specificity. It now takes **`body-sm-emphasis`**, as the total row does at that density.
- The module is renamed « Finance » — ADR-0260; `Financement` stays an alias for one version.
