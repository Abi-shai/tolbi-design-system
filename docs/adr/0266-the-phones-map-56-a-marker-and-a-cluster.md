# ADR-0266 — The phone's map: 56 for what floats, a marker and a group

**Status**: accepted (23 Dec. 2026; published in native 0.7.0, its open questions closed the same day). It amends ADR-0264 on two points: `MapButton`'s 44, and `SegmentedControl`'s
`sm`. Decided by the owner on the Figma mobile file, page « 🟡 18 · Module Collect » (998:2).

## Context

The Collect module puts the agent's collections on a map. Three questions were drawn there:
- **the controls' size**: bench 1072:10515, render 1074:10865 « A′ · tout à 56 »;
- **how one object stands on the map**: bench 1063:9542 and 1069:10515, tracks 1064:9544, then A″ « pastille »
  after iOS Weather (1077:10933);
- **how a group stands**: A′, anatomy 1068:10628.

The kit had a 44 map button, a segmented control drawn 44 on the map, and no object marker. `MeasurementMarker` and
`LocationMarker` mark a measurement and the user's position. Neither marks a thing the user made.

## Decisions

### Everything that floats on the map is 56

The bench's median is **44**, but what stands out in it goes up to 56. On the phone, 56 is already a single number:
- the main button;
- the fields and `SearchField`;
- `IconButton lg`.

So:
- **`MapButton`** is a 56 disc. It reads `control.height.lg` rather than repeating a number, with its glyph at 24
  and weight 2.
- Two stacked buttons stand **12** apart (`spacing.lg`).
- The stack's bottom sits **24** (`spacing.3xl`) above the footer's main button. The screen places it; the button
  does not.
- **`SegmentedControl`** on the map takes `lg` (56, rail 16, thumb 13, a segment 55 wide inside the glass's edge).
- **`sm` is removed.** Its only consumer was the map. An export nobody uses is the `blur-*` ramp again (ADR-0015).
  `SegmentedControlSize` is `'md' | 'lg'`.
- **The map's search** is `SearchField`, at 56, with no lower variant for the map.
- **The TopAppBar does not change.**

### `MapMarker` — one object (A″)

The name follows MapKit's annotation and Google Maps' marker.

**Anatomy at 1×:**
- A coloured **disc of 28** carries a **glyph of 16** at weight 2, in the fill's exact on-colour.
- It sits in a **plate of 34** (`bg.default`) — 3 of edge — with a small rounded tip.
- The plate path is the owner's, kept as is in a 34 × 39.6 box.
- A **ground dot of 6** (`bg.default`) sits 4 under the tip.
- The box is 34 × 49.

**The place is the ground dot's centre, not the tip.** It is (17, 46) of 34 × 49. That point is exported as
`MAP_MARKER_ANCHOR`, so the product hands the map a fraction, not a guess.

**No outline.** The owner refused a dark hairline, so shadows alone detach the marker:
- `elevation.mapPin` on the plate: `0 1 3` 16 % + `0 4 12` 20 %, ink gray-900;
- `elevation.mapPinGround` on the dot: `0 1 3` 20 % + `0 2 6` 14 %.

Both are the same in both modes: they lift off a basemap, not off the interface.

**Status picks the colour and the glyph** (ADR-0006):
- `sent`: `bg.brandSolid` + `check`;
- `toFix`: `bg.errorSolid` + `pencil`.

**`selected` grows everything by 1.3, around the place**, the plate's shadow included (Figma scales the effect;
the ground dot's stays).
- The anchor fraction does not move, so the dot stays where it was.
- The `code` (« COL-0007 ») is written in a white pill **10 under the dot's centre**: padding 2 / 8, `labelSmStrong`,
  `text.strong`, lifted by the plate's own shadow.
- The pill sits out of the box's flow, so its arrival does not move the anchor.
- The code is written **only** while selected.

**`variant="dot"`** is the object from far away, outside a group:
- a 10 dot in the status colour;
- edged 2 outside in `border.mapMarkerEdge` (white in both modes), so 14 drawn;
- `elevation.mapDot` (`0 1 3` 25 %).

**Interaction and name:**
- With `onPress`, the marker is a button, reports `selected`, takes the kit's press veil (ADR-0265) on its plate,
  and is touched 48.
- Without `onPress`, it is a named image, and the map library's own touch handles it.
- `label` is required, written by the product (« COL-0007, à corriger »).

### `MapCluster` — a group (A′)

The name follows MapKit's cluster annotation and Google's marker clustering. It is also the web's word (ADR-0190):
the vocabulary is shared, the component is not (ADR-0256).

**Anatomy:**
- A disc in `bg.default`: **40** under 10 objects, **48** under 100, **56** from there.
- A halo at **1.24 ×** (`bg.mapClusterHalo`, the ground at 55 %).
- `elevation.mapMarker` (`0 2 6` 22 % at 40), **scaled with the disc**.
- The figure is `headingSm` scaled with the disc: 15 / 18 / 21, which is 0.38 × the disc. From 100 it reads
  « 99+ ».
- The figure does not follow the reader's text size, because it is drawn to its disc. The label carries it.

**A ring of proportions** sits inside the edge:
- 0.19 × the radius thick, 3.8 at 40;
- `bg.brandSolid` for the sent share, `bg.errorSolid` for the share to fix;
- from the top, clockwise, the red last;
- the two arcs 0.12 rad apart.

The arcs' ends are tested against Figma's `arcData` to 0.01. The ring says the mix at a glance. The **`label`**
says it in words: « 6 collectes, dont 1 à corriger ». The product writes it, since the objects are the product's.

The anchor is the centre. `mapClusterSide(count)` gives the side.

### Tokens

**Colour:**
- `bg.mapClusterHalo`: light white 55 %, dark gray-forest/900 55 %. The dark value is derived (the ground at
  55 %) because Figma draws the group in light only.

**Elevation** (native only, the same in both modes):
- `mapPin`;
- `mapPinGround`;
- `mapDot`.

## Departures, measured

- **The plate's shadow is cast by its circle.** React Native shadows a box, not a path. The tip (5.6 high) casts
  none; next to the circle's long shadow the difference does not read on the render.
- **The selected glyph is weight 2.5.** Figma scales its stroke with the pin (2 → 2.6); 2.5 is the kit's nearest
  weight (ADR-0264's absolute strokes).
- **The section and the components disagreed**, and the components win as the later drawing. Section A″ left the
  chosen plate's shadow unscaled and gave the code `0 2 6` 22 %. The components (« Repère de carte » 1081:5224) scale
  the plate's shadow by 1.3 and give the code the plate's shadow, which is also what the brief said.

## Verification

**`lot24.test.tsx`, 28 tests,** run in both modes against Figma's values:
- the plate path;
- disc, glyph and dot positions;
- ×1.3 to 44.2 × 63.7;
- the code at 69.8, the chosen plate's shadow × 1.3, the code lifted like the plate;
- the anchor fraction, selected or not;
- the far dot;
- sizes 40 / 48 / 56 by count;
- figures 15 / 18 / 21 and « 99+ »;
- the halo at 49.6;
- the shadow scaled to `0 2.8 8.4` at 56;
- both arcs against Figma's angles;
- full rings;
- names and 48 targets.

`lot11`, `lot18` and `lot22` moved to 56.

**Mutation-checked.** Each of these mutations made the tests fail:
- 1.3 → 1.2;
- the pencil → check;
- `mapPin` → `mapMarker`;
- the anchor → the box's bottom;
- the code's gap 10 → 8;
- the chosen plate's shadow left unscaled;
- the code's shadow back to `mapMarker`;
- the arcs' gap 0.12 → 0;
- the halo 1.24 → 1.2;
- 48 → 44;
- `MapButton` 24 → 22 and `lg` → `md`;
- the segmented control back to 44.

**The catalogue was rendered** in light and dark: `Données/MapMarker`, `Données/MapCluster`, `Actions/MapButton`,
`Saisie/SegmentedControl › On the map`.

## Closed (23 Dec. 2026)

- **Dark: accepted as it is.** Plate, dot, code and group take `bg.default`, so they darken with the mode, as
  `MapButton`'s glass does. Figma draws them in light only; a marker that stayed white on a dark map would be the one
  object that ignores the mode. The status colours and the far dot's white edge do not move.
- **Selection grows, it does not cut.** Choosing a pin grows it from its size to ×1.3 over `enter` on `easing.out`,
  around its place (`transformOrigin` on the ground dot's centre, so the point on the map never moves); the code fades
  in over the same duration. Deselected, it shrinks back the same way and the code leaves at once — what leaves does
  not wait. Under reduced motion the size is placed and the code still fades (ADR-0265: what changes size is placed,
  what arrives fades). A duration, not a spring: nothing travels, the pin says « this one ». Tested on the timings and
  the origin, nine mutations caught.
- **The Figma components** — « Repère de carte » 1081:5224, « Groupe de carte » 1081:5243, « Point lointain »
  1081:5248 — were read after the first push. They match the code: the boxes, the ×1.3, the 48 group's halo of
  59.52 and its shadow `0 2.4 7.2`, and the code at 69.8. The two shadows above were the only gaps. The selected
  component's box is 80 × 95.7 because it holds the code; the code keeps its box at 44.2 × 63.7 and the code out of
  flow, so the anchor is one fraction.
