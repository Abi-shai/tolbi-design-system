# ADR-0267 — The map's chrome: a top bar, a download frame, three surfaces

**Status**: accepted (23 Dec. 2026; published in native 0.7.0, its open questions closed the same day). Brief 2 of « chantier B »: what the Figma mobile file
(`ovXOmDH79pH2j8ly1p7I9b`, page « 🧩 Composants » 8:246) holds as validated and the native kit did not have.
Nothing is published without the owner.

## Context

The GIS screens of the agent's app (planning, offline download, Collect's map) are drawn with five pieces the kit
lacked:
- the bar over a map, « En-tête de carte » (set 767:5042, `Contenu = Titre | Recherche | Aucun`), deployed on 21
  screens;
- « Cadre de téléchargement » (959:11294), the window of what will be taken offline (track C of 799:7422: the size
  follows the zoom);
- the map surfaces of three existing components: « Recherche » `Surface=Carte` (154:607), « Pied d’actions »
  `Surface=Carte` (12:325) and « Fondu de défilement » `Surface=Carte` (27:267).

## Decisions

### `MapTopBar` — the glass, its rule, no fade

The name is the web's (ADR-0216): the vocabulary is shared (ADR-0256), and on both sides it means the bar that
replaces the app's own over a map. Material 3 calls it a top app bar; this one is laid on a map.

**The brief and the component disagreed, and the component wins.** The brief said « sans fond, fondu en bas
seulement (`bg/map-control` → `bg/map-control-fade`) » and asked to read the component itself. Read, every variant
and every deployed instance (859:28678, 1077:10982, 772:2521…) shows:
- a fill of `bg/map-control` (the controls' glass, 72 %);
- a 1px rule at its foot, inside: `border/inset`;
- a background blur of 24;
- a « Fondu du haut » child, **hidden**.

Note 946:4425, « Mode SIG en verre · au propre, sans fondu », says why: « Aucun fondu, ni en haut ni en bas : le
verre et son filet suffisent ». So the bar is `bg.mapControl` with a `border.inset` rule and no gradient. It
reaches up under the status bar, read from the safe area (`topInset` overrides it, as on `TopAppBar`).

Its content is **derived from the props**, not a `variant`:
- `title` — centred, `labelLgStrong` / `text.strong`, cut on one line (« Recensement produ… », as in 1077:10982),
  with an optional `description` in `bodySm` / `text.subtle` (« 12 collectes »). Row 4 / 16, 12 apart, the titles
  padded 10 / 16: 52, or 72 with a description, as Figma.
- `search` — the map's `SearchField` (`surface="map"`), 12 above and below. It is 56 here, not Figma's 44: brief 1
  put everything that floats on the map at 56 (ADR-0266). The bar is 80 under the status bar.
- nothing — the actions alone.

`leading` / `trailing` are `IconButton` standard 44 in a 44 slot, each named. **Around a title or nothing, an absent
action keeps its place**, so the title stays on the bar's centre line. With a search, the field runs to the edge
instead, as in 859:28678.

### `MapDownloadFrame` — what will be taken offline

A window on the map, Apple Maps' « Download map » frame. The map moves under it; it is fixed.
- **The outside is veiled**: `bg.mapFrameVeil`, the glass at 56 %. It is four rectangles round the window plus four
  corner pieces outside the window's curve of 12, reaching 2 000 past it. A single picture with a hole would cost a
  screen-sized layer for a flat colour.
- **The edge**: `border.mapFrame` (accent/400, Tolbi's yellow, in both modes), 2 inside, over `border.mapFrameCasing`
  5 inside. The ink casing is what keeps the yellow readable on a plan, at night and on imagery.
- **The handles**: Figma's top-left vector (26 along each side, curve 12), mirrored to the four corners. Yellow 4
  over a casing of 7, round caps, centred on the edge.
- It takes **no touch** and **says nothing** to a screen reader. The size to download is said beside it, in words,
  by the screen; it is not part of the frame.

The product places it: 16 from the screen's edges, under the bar. The size estimate following the zoom (track C) is
the screen's arithmetic, not the frame's.

### Three surfaces, one rule

- **`SearchField surface="map"`**: the reading glass `bg.mapRead` (90 %), its edge `border.mapEdge`, the
  `elevation.mapGlass` shadow, at 56. Focused, the field's own contour comes back over the glass, so focus reads the
  same as on a page.
- **`ActionFooter surface="map"`**: the controls' glass `bg.mapControl`, no rule. Its fade starts from the same glass.
- **`ScrollFade surface="map"`**: from the controls' glass at 72 % to nothing; 64 at the end, 24 at the start.

### No `bg.mapControlFade` token

Figma's `bg/map-control-fade` is the glass at 0 %. It is not a token, for `bg.ground`'s reason (ADR-0264, batch 2):
react-native-svg keeps a stop's `stopOpacity` and **drops its colour's alpha**, so an `rgba(…, 0)` stop paints solid.
`ScrollFade` splits the glass into an opaque colour and an alpha (`internal/splitAlpha`). The alpha goes into
`stopOpacity`, 0.72 → 0.

### Three tokens added, native only

In `color/semantic.native.json` / `.dark.json`:

| Figma | Native | Light | Dark |
|---|---|---|---|
| `map/frame-veil` | `bg.mapFrameVeil` | white 56 % | gray-forest/900 56 % |
| `map/frame` | `border.mapFrame` | accent/400 | accent/400 |
| `map/frame-casing` | `border.mapFrameCasing` | gray-light/950 50 % | black 60 % |

### `map/band-done` is already `bg.mapGaugeBrand`

Figma's `map/band-done` is brand/200 in light and **brand/600 in dark**, the values of `map/gauge-brand`. The kit's
`bg.mapGaugeBrand` is brand.200 / brand.600, so its dark value is right and the two Figma names stay one token here.

## Departures, measured

- **No blur.** Figma blurs under the bar and the footer (24), the search (20) and outside the frame (8). React
  Native has no backdrop blur without a native module. The glass reads without it, and the veil alone carries the
  frame's outside — **the veil without its blur is still to validate**.
- **The search is 56**, where Figma's « Recherche » `Surface=Carte` is 44 (ADR-0266).
- **The footer's fade is 64**, the kit's long fade (ADR-0264), where Figma's map footer draws 40. The deployed screens
  have it off anyway.
- **`elevation.mapGlass` in dark** is the kit's existing value (rim 10 %, shadow `#080c0a` 60 / 25 %). Figma's
  `map/glass-rim` and `map/glass-shadow` say 6 % and black 45 %. This is outside this brief and left as it is.

## Verification

**`lot25.test.tsx`, 27 tests**, in both modes against Figma's values:
- the bar: the glass, the rule, no gradient, the row's paddings (4 / 3 and 12 / 11, the rule inside), the titles'
  10 / 16, the title's role, single line, centred and allowed to shrink, the description, the 44 slots, a kept slot
  and a given-up one, the search at 56;
- the search on the map: reading glass, edge and shadow; focused, the page's contour;
- the footer's glass and its fade's alpha;
- both fades' stops, as an opaque colour and an alpha;
- the frame: the veil's four rectangles and four corners, casing and edge (positions, widths, radii, inks), the eight
  handle strokes, no touch and no reading.

`native-tokens.test.mjs` asserts the three tokens, the absence of `mapControlFade`, and `mapGaugeBrand` against
brand/200 / brand/600.

**Mutation-checked.** Each of these made the tests fail:
- the bar's glass → `mapRead`, its rule → `border.default`;
- an absent slot dropped around a title;
- the search's 12 → 8;
- the titles' 10 → 8;
- the middle not allowed to shrink;
- a left-aligned title;
- the search's glass → `mapControl`, the focus contour kept white;
- the footer's glass → `mapRead`;
- the fade's stops reversed;
- the casing 5 → 4, the handles' casing 7 → 6;
- the corner's sweep flipped;
- butt caps;
- the veil → `mapControl`;
- the frame taking touches;
- `map/frame` → accent/300 in the source.

**The catalogue was rendered** in light and dark: `Navigation/MapTopBar › Contents`,
`Données/MapDownloadFrame › On the map`, and `On the map` for `ScrollFade`, `SearchField` and `ActionFooter`. The
frame was compared with the deployed screen 802:9597.

## Closed (23 Dec. 2026)

- **The veil without blur: accepted.** The kit has no native blur module and takes none for one frame; the 56 % veil
  and the frame's casing already separate inside from outside over imagery. A device check over real imagery remains
  the product's verification, not a decision.
- **The network on the map's bar is a trailing action.** In 1077:10982 the `wifi-off` is an `IconButton` Standard 44
  in the « Action à droite » slot — the same instance as any action, not `TopAppBar`'s network line. So `MapTopBar`
  takes no network prop: the product passes the glyph as `trailing`, and it names it as `TopAppBar` does (« Pas connecté à internet »). A second way to
  say the network would be two owners for one fact.
- **The status bar's content** (dark over the light glass) is the product's: the kit draws no status bar.
- **`mapGlass` in dark differs from Figma's**: the code wins (it is the kit's derivation, tested per mode).
