# ADR-0254 — A document, not a product

**Date:** 2026-11-30
**Extends:** ADR-0253 (the sixteen blocks), ADR-0089 (`Report`), ADR-0035 (`BrandPattern`), ADR-0005 (`ModuleIcon`)
**Source:** the owner's review of 0.193's first pass, the same day: « ce n'est pas censé être interactif — c'est un
document statique qu'une personne va télécharger », « ça voudrait vraiment ressembler à un document, pas à un produit »,
« utiliser des patterns de la brand ». Explored in session, page by page, on the real etolbi demo data (Soubré's 28
dMRV parcels) and the Tolbi basemap; a benchmark of 13 public reports (IEA, NBIM, UNEP, WRI, Copernicus, Verra, Sylvera…)
and a measured typography benchmark of 9 of them.
**Status:** Accepted

## The rule

A report is downloaded, printed, forwarded to a client or a funder: **nothing in it reacts** — no button (« Imprimer »
leaves the sheet: `printable` is off by default), no hover, no tooltip, no raised surface. **The brand opens it, the
paper carries the data**: the cover, the contents and each chapter's opening are the brand's; every page of data is
white, its blocks on a grey panel.

## What each block shows and holds — the contract

| Block | Shows | Holds | Rules |
|---|---|---|---|
| `ReportCover` | what the document is about | the zone's image, the module, title, project, landmarks | closed: module name alone as kicker; title = type + period, never the project, 3 lines; subtitle = the project's exact name; landmarks Référence · Préparé pour · Édité le (+ Méthode when the document falls under one) on a fixed 4-column grid; no logo, no status, no coordinates; without an image the green takes the page |
| `ReportToc` | where to find what | the chapters and their sub-sections, read from the sections | never written by hand; two levels; pages from a paginated render |
| `ReportSection chapter` | a chapter and its conclusion | numeral, title, 1–2 sentences of result | the fact and its figure, never a reading guide; a new page |
| `ReportSection level 2` | one subject of the chapter | numbered title (2.1), text, blocks | two levels at most; never alone at a page's foot |
| `DetailList` (in a `ReportBlock`) | what defines the project | label / value rows | what the cover does not say; « — » when empty; 2 columns past 8 rows |
| `StatGroup` + `StatTile` | the 2–6 numbers to keep | label, value, unit, change — or « non mesuré » and why | ≤ 4 a row, 5–6 in rows of 3; never an ellipsis; one measured size; the reference of the changes once, under the group; colour = the sense, arrow = the direction |
| `ReportMap` | where the parcels are and their state | GeoJSON layers, categories and counts | the Tolbi basemap (product-rendered, `image` + `bounds`); **the key under the map, on one line**; north top right and scale bottom right on white plates; never cut across pages; source |
| `ReportMap measure` | a value spread over the parcels | parcels filled by a measure, a continuous scale | the sequential ramp (ADR-0096); no image → outlines alone and the reason |
| `ChartFrame` (in a `ReportBlock`) | a change over time | 1–3 series, threshold, forecast | forecast dashed on a pale yellow ground; a missing year is a gap; names at the lines' ends |
| `Table` (in a `ReportBlock`) | values compared row by row | columns, rows, total | ≤ 7 columns, ≤ 200 rows, else an annex; empty = a sentence; severity = glyph + word; rows that are places open on their `ProjectGlyph` at 24 (`glyph`) |
| `Callout` | a limit of the data | one or two sentences | one per section at most; never a conclusion |
| `ReportProse` + `ReportEquation` | how it is computed | paragraphs, lists, numbered equations + « Où : » | equations on their panel, numbered on the right |
| `ReportAnnexes` | the files that go with the report | name, content, fingerprint | absent when there is no file |
| `ReportSignature` | who answers for it | a statement, 1–2 signatories | values on lines; an empty line is signed by hand |
| running head and foot | where one is in the document | title, reference, lockup, date, page n / N | none on the cover and the contents; the band replaces the head on a chapter's opening |

Every data block sits in a **`ReportBlock`** (new): a `bg-neutral-subtle` panel, its **caption above** — one sentence,
never « Figure n » or « Tableau n » — its **source below in italic**. **One spacing scale**, measured equal on every
page: block → block 24, title or text → what follows 16, sub-section → sub-section 48, chapter band → first block 32;
inside a panel 16, caption → content 12, content → source 8.

## Decisions, as validated (in order)

- **Cover**: the project's zone on the Tolbi basemap, the upper half (168mm), edge to edge, a **clean edge**, over the
  brand green; the module's drawing at 48 — the title's size — in **ink F** (its greens white: the tree's green is
  1.13:1 on the brand green; the yellow stays); the kicker in the brand's yellow (4.86:1). The basemap is **Tolbi's**
  (PMTiles, `jour/papier/crepuscule/soleil`), never another provider's: the package draws none, the product renders it.
- **Contents**: a 62mm green column (the mark, « Sommaire » in `display-md`, the kaleidoscope at 3 % at its foot), the
  chapters on the white: two-digit numeral, title, level 2s on one line, page.
- **Chapter**: the green band edge to edge, numeral `display-lg` in yellow, title `display-md`, result `body-lg`; on paper
  its own page type (`ds-report-chapter`, no top or side margin, the foot kept and pulled in to the text column).
- **Running texts**: head = title (cut to one line) and reference on a hairline; foot = **the Tolbi lockup**, a rule,
  « édité le {date} » and the folio « 03 / 09 »; 12px between the head's rule and its text, 24px from the foot's rule (amended below). A margin box prints no
  component: the lockup is one SVG composed from `Logo`'s files (`npm run report-mark`), the margin box's
  background, its wordmark on the date's baseline. The folio sets the current page SemiBold (« Tolbi Folio », below).
- **Typography**: two new roles, **`display-lg`** (48/56) and **`display-md`** (32/40), for a document's thresholds,
  never the product UI. Inside: sub-section `heading-xl` (24/32) with its number in the receding ink, text `body-md`,
  captions `label-md-strong`, cells and sources `body-sm`, **sources in italic**. Measured, edited reports run their
  body at 8–10.5 pt; ours stays on the 14px reading floor (ADR-0144) — a « large print » report, by choice.
- **Key figures**: a grey tile each, **label at the top whatever its length** (a short one leaves its room under it),
  figures level through the subgrid; one size for the group, measured — the largest of 32/24/20 at which every figure
  and its unit hold their line, then units under, then fewer columns; never an ellipsis; `StatGroup note` says once
  « Variations depuis 2024 ». Measured: four tiles with a unit land at 24px.
- **Map** (*the key's place amended below: under the map*): the key is a white card **in the corner with the fewest shapes** (counted from the drawn vertices); north and
  the scale take two others. **Measure**: parcels along `chart-sequential-1…5`, the key a continuous ramp. **No image**:
  the outlines alone in the receding ink, the message — cloud-off glyph, « Pas d'image pour la saison 2024 », the reason
  — in the key's place. Shapes are placed on the product's basemap in Web Mercator from its `bounds`.
- **Tables**: head on `bg-brand-subtle` with its exact ink, hairline rows, cells at 14, `highlightRow` (the current
  year) on `bg-accent-subtle`, the total under a 2px strong rule.
- **Note**: a 3px rule in the tone, the tone's tint, the glyph — a remark in the text, not a data block.
- **Equation**: on the grey panel, centred, « (Éq. A8) » on the right, « Où : » and the terms under it.
- **Annexes**: a chapter; one block, each file a row (glyph 32, name over content, 8-char fingerprint in mono).
- **Signature**: values standing on strong lines, labels under them, a taller line to sign; two columns, always level.
- **The kaleidoscope, quiet: 3 % ink everywhere** (cover, contents, bands) — 5 % read as noise behind the titles. On a
  chapter's band it is also **faded out under the words** (transparent to 45 % of the band's width), so the numeral,
  title and result stand on a plain green.
- **Charts**: on paper the forecast ground is `bg-accent-subtle` (a grey one vanished on the grey panel).

## Found by printing

- **Every page printed at 0.81**: the report's article was a flex column, and a flex container laid across pages of
  different widths (the cover's and a chapter's 210mm, the others' 170mm) was laid out at the widest. On paper it is
  block flow now. Found by removing blocks one at a time and measuring the cover's green in the PDF.
- A sub-section nested in a chapter took the chapter's yellow numeral: the band's rules are child selectors now.
- A chapter running onto a second page keeps its 20mm there (`box-decoration-break: clone`), the band pulling back up.
- The screen's 48px of air above a chapter printed too, a white strip over every band: on paper a chapter's top margin is 0.

- **The first integration (etolbi, 0.193.0)**, printed from the product's exported HTML (`renderReport`) by its
  Playwright, **Chromium 143**: the cover came out 81 % wide, its title thrown onto page 2 — page 1 laid out on
  `ds-report`'s 170 × 257mm area and painted on the cover's bare A4. The page type was named on the article, the
  cover's ancestor; it is now named on the article's **children** (`:where(.ds-report) > *`, zero specificity), so
  the cover is the first box of page 1 with no named ancestor. The same file printed right on Chromium 148 before
  the change; 143 still drops the contents' title and the first chapter's foot — **print with a current Chromium**.
- **A block that holds rows runs on**: a table or a list taller than what was left of the page went whole to the
  next one and left a chapter's band alone. A `ReportBlock` holding a `table`, `ul` or `ol` may break — a row never,
  the header repeats, the panel closes and reopens (`box-decoration-break: clone`), the caption stays with the first
  rows, the source with the last; and a section's lead never ends a page. A map, a chart, an equation stay whole.
- **A figure is never cut on paper**: `StatGroup` measures on screen, and an exported document keeps that measure
  whatever the paper's width or the font that had loaded — the product serialised before Poppins arrived, so the
  measure chose 32px on one line and the units were cut. On paper the unit may now go under its number (the rule's
  second step, tile by tile); the number never breaks. The product must still wait for `document.fonts.ready`
  before reading the document, or the group's size is chosen on the fallback font.

- **The kaleidoscope fades the same in every PDF reader**: its fade was a CSS `mask-image` over a tiling `<pattern>`,
  which prints as soft masks on a PDF pattern (47 in the template) — MuPDF drew it right, Poppler in patches, macOS's
  reader at the wrong scale, and constant-opacity strips left seams. `BrandPattern` gains **`fade`**
  (`{ toward, from, to }`): the pattern is then drawn **stamp by stamp**, each `<use>` in its own constant fill alpha
  along the fade, laid from the edge it grows toward (so a wider paper does not move the grid) over 1.5× the measured
  size. No mask, no tile: 0 soft masks, and the three readers draw the same picture. The three report grounds use it.
- **The folio says where one is**: « **04** / 09 », the current page SemiBold, the count Regular. A margin box takes one
  font, and Chrome drops a margin box whose counter uses an `@counter-style` of ours, so the weights come from the
  font: **« Tolbi Folio »** (`npm run folio-font`, Poppins' space, slash and digits, SIL OFL) draws digits SemiBold and
  a contextual alternate turns those after « / » Regular. A font used only in a margin box is never loaded before
  printing, so the report sets one hidden line in it (out of flow, it opens no page). 
- **The foot stands on one baseline**: the lockup was an image in the box's content, and text stands on an image's
  bottom edge — the mark's leaves reach below the wordmark, so the date stood under « Tolbi » (the owner, on the
  printed file). The lockup is now the margin box's **background**, placed so the wordmark's baseline (30/32 of its
  height) meets the date's (14.9px into a 14/20 line); the date and the folio are text alone, so all three share it.
  Measured on the PDF: the date and the folio on 804.0pt, the wordmark 0.3pt above — Chrome lays a background on a whole pixel.
- **A cover landmark stays in its column**: the reference takes the width it needs and never breaks; a longer value
  (« Indicateurs satellite ») goes to a second line instead of running past the rule.

- **A shorthand stands alone** (etolbi, 0.193.3): printed from the product, the folio stood ~1mm under the date, at
  **16px**. The product exports the report by reading every rule's `cssText`, and Chrome's CSSOM serialises a
  `font: var()` shorthand that a font longhand of the same block follows as pending-substitution longhands, **all
  empty** (`font-size: ;`) — the role is lost, the box falls back to the initial font. The folio (`font` + `font-family`)
  was one of **ten** rules emptied in the exported reports: the contents' numerals, the blocks' italic sources, the
  key's counts, `MetricValue`'s figure, unit and change, `StatGroup`'s note, the chart's ticks. **65 rules in 40
  components** had the shape; each longhand now goes in a second rule with the same selector (the cascade is
  unchanged), the folio takes the role's four axes one by one, and **`font-var-alone`** (new lint rule, fires on a
  longhand beside a `font: var()`, silent on the split form, mutation-checked) keeps it from coming back. Measured on a
  CSSOM export of the template: 0 empty longhands, the folio 10.5pt on the date's 804.0pt baseline.

- **A map has one grammar** (the owner, on the product's four reports; choices drawn side by side): the key went to
  the emptiest corner, so it moved from map to map — top left here, top right there — and sat on the basemap. It is now
  **under the map, on one line** (track C of three: top left, bottom left, under): always in the same place, never over
  a parcel. North stands top right and the scale bottom right, each on a **white plate** (90 %, a hairline), so what is
  written on a map reads on any basemap. `ReportFigure`'s scale follows; its « no image » card stays in the middle.
- **A map is never cut**: 0.193.1 let a block holding rows run across pages, and a map's key is a list — so a map ran
  over two pages (`zone`, `bl-soubre-suivi`). A block holding a map, a figure or a chart stays whole; one that does not
  fit goes to the next page whole (the template's 2024 map: 9 pages → 10).
- **A value that is absent is hatched** (track C of three: the message on the key's line, a card over a veiled map,
  the hatch): with no image for a season the parcels are **hatched** — the maps' own sign for « no value » — and the
  key's line names the hatch, its reason after it (« Sans mesure en 2024 · Pas d'image : couverture nuageuse… »). A
  veiled map read as loading; a message under bare outlines said nothing on the map itself. The hatch is a plain SVG
  tiling pattern (no mask, no group effect), per instance (`useId`).
- **The table's head has no rule under it**: a hairline under the brand tint read as a break; the tint is the edge.
  On paper a heading **wraps** instead of ending in « … ».
- **A row that is a place shows it**: `TableColumn.glyph` (`(row) => { kind, status, seed }`) opens the cell on the
  product's `ProjectGlyph` at **24** (track A of three: 24 bare, 32 bare, 32 on a plate) — the row keeps its height, a
  128-row table its length.

- **The foot breathes** (the owner, on the printed file — three insets drawn, B chosen): putting the lockup in the
  background (0.193.3) left it **7px** under the rule. The foot now stands **24px** under it (`spacing-3xl`; the head
  keeps 12), the lockup 15px clear. The separator **belongs to the date**: it spans the date's capitals with 2px over
  and under (it was centred on the lockup, so it stood above the words), and has **12px** of air on each side (7.5 and
  8 before). Measured on the template: date and folio on 811.5pt, « Tolbi » 0.2pt above, the separator 11.8px over the
  baseline and 2.0 under.

Verified with Playwright's `page.pdf()` and PyMuPDF: the template prints on 9 A4 pages, the cover, contents and chapter
openings edge to edge, the lockup in every other foot; 41 stories render without a console error.

## Still open

- The contents' page numbers wait for a paginated render (ADR-0253).
- A chapter's continuation page has no running head (its page type has none).
- `bg-paper` (the cream of track C) was drawn, then not kept: no token.
