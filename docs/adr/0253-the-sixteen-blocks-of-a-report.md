# ADR-0253 — The sixteen blocks of a report

**Date:** 2026-11-30
**Extends:** ADR-0089 (`Report`), ADR-0105 (« — »), ADR-0006 (chrome, no engine), ADR-0001
**Source:** etolbi, « Rapports — les 16 blocs et leurs variations » — every block of the 141 pages of the downloadable
reports (ARR, zone, dMRV, Yield, DDS, PD Verra) with its variations, on package 0.186; the product wants one template,
and each block systematised in the package first. The specimens are the drawing.
**Status:** Accepted

## Corrected

- **`MetricValue` / `StatTile` take `polarity`** (`higher-is-better` default, `lower-is-better`, `neutral`). The
  arrow says the **direction**, the colour the **sense**: « parcelles en alerte ↑ » printed green, « émissions ↓ »
  red. No verdict takes `text-subtle` (not `subtlest`, 3.13:1 in dark). **Not measured** is `value` absent or
  `null`: « — » in the figure's type and the receding ink, unit and change dropped, read `absentLabel`
  (« non mesuré »); the reason goes in `caption`.
- **`Report.status` is a closed list** — `provisional` (warning), `final`, `submitted` (neutral), `validated`
  (success), `rejected` (error): the word picks the tone. `statusLabel` changes the word only (« Déposée »,
  English); `statusTone` is deprecated, read only for a string outside the list. **The running head holds one
  line**: Chrome's margin boxes wrap and honour no ellipsis, so the title is cut in JS, measured in the box's type
  against 170mm less the date — the reference stays whole.
- **Inside a `Report` every block takes its printed form** — `Table`, `ChartFrame`, `Callout` read the report through
  `provide`/`inject` and their `print` prop defaults to it (presence decides, ADR-0028).
- **`Table`**: `totalRow` (+ `totalLabel`) in a `<tfoot>` — a stronger rule and the strong weight, printed **once**
  (a footer group repeats on every page); a `numeric` column writes **U+2212** before a digit (the plus's width);
  printed, an empty table is **one sentence**, no header over nothing. **The header did not repeat** on paper: the
  grid frame, the scroller and the clip each kept the table in one fragment — they step aside in print. Measured:
  the 60-row table's header on pages 4, 5, 6 and 7.
- **`ChartFrame`** stays chrome: `references` (a dashed line at a value of `yDomain`, its label at the end), the
  **zero rule** when the axis crosses zero, `forecastFrom` (a lighter ground and « Prévu » from that column), and the
  printed form (no hover). A dashed forecast series and **`null` as a gap** are the engine's — stated, with the
  engines' flags; the frame's markers already skip `null`.
- **`ReportSection`**: `level: 1 | 2` (2.1 counts inside the level 1 before it, nested or sibling — a counter
  reset reaches the following siblings), `summary` at a fixed place (under `#figures`, else under the title), and
  **a title never alone at a page's foot**: on paper the title, figures and summary are one unbreakable block, in
  block flow (a break rule inside a flex column is the browser's to drop).
- **`Callout print`**: no close, no actions, tint kept, never cut. **`ReportSignature signatories`**: several
  parties side by side, two to a row, under one statement.

## Created

- **`ReportCover`** — in `Report`'s new `#cover` (which replaces the head), a page of its own: status (the
  report's), module mark + kicker, title (3 lines), subject, three landmarks at the foot. No full ground.
- **`ReportToc`** — read from the sections (registered with the report, ordered by the DOM), two levels. **Page
  numbers need a paginated render** — Chrome has no `target-counter()` — so `pages` comes from the product's server.
- **`DetailList`** — `DetailRow`s in their `<dl>`, « — » for an empty value, **two columns past eight rows**
  (down then across, one under 30rem of its own width).
- **`ReportFigure`** — full width, ratio kept, « Figure n — » counted by the report, a value `scale`, `#legend`; a
  missing or failed image is said in its frame.
- **`ReportMap`** — lifted from etolbi's `report-doc-map.vue`, rendering `ReportFigure`: SVG layers framed on their
  extent, a scale always, the key with counts, no basemap; **past 500 shapes, points**; no geometry is said.
  GeoJSON's shapes typed here: the package depends on nothing.
- **`ReportProse`** + **`ReportEquation`** — a body that prints (orphans/widows 3, declared bullets); an equation
  centred, numbered on the right, counted or the method's own `label`.
- **`ReportAnnexes`** — a numbered section holding a `Table`: format glyph read from the extension, name,
  content, the hash's first 8 characters. **No files, no section.**

Verified with Playwright's `page.pdf()` and PyMuPDF on « Le gabarit complet »: 8 pages; page 1 the cover, without
running head; page 2 on, « Monitoring Report 2016 → 2026, période de vérifica… · TOS-ARR-2026-78963 » on one line;
`−180` is U+2212; the polarity colours computed (`+3` alerts red, `−12 %` emissions green, neutral grey).

## Still open

- The page numbers of the table of contents wait for the product's paginated PDF.
- A table past 7 columns in portrait, or 200 rows, goes to an annex (CSV) or landscape: the product's rule, not
  drawn here.
