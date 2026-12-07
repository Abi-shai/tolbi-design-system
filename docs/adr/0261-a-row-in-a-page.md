# ADR-0261 — A row laid in a page

**Status**: accepted (the product's brief, 7 Dec. 2026: Finance › Vue d'ensemble › « À traiter »). Amends ADR-0143.

## Context

« À traiter » is a list of findings in a full page, one clickable `OptionCard density="row"` each (no icon, a severity
badge, a click to the tab), under cards titled in `label-lg-strong`. Neither existing size fitted:

- `row` sets its title in `label-md-strong` (14) — smaller than the card titles beside it (16);
- the default density, clickable and without a sentence, is a **card that leads** (ADR-0159): `label-xl-strong` (18)
  in the brand's ink — louder than the cards, and coloured where the severity badge already carries the colour. None of
  the products the team surveyed (Xero, Deel, Vanta, Searchable) colours the text of a finding.

The product worked around it with a scoped rule (`label-lg-strong`, `text-strong`, `min-height: 3rem`).

## Decision

- **`size: 'sm' | 'md'`**, read with `density="row"` only. `sm` (default) is ADR-0143's 40px panel row, unchanged.
  **`md` is 48px with the title in `label-lg-strong`** — the page's card-title size: a row beside them is neither smaller
  than they are nor louder. Its tile grows to 32 and its glyphs (icon, chevron) to 20, one rung with it.
- **A row's title stays `text-strong`.** It already did — ADR-0159 excludes a row from the brand — and `md` keeps it:
  the colour of a finding is its badge's. No prop to switch the brand off, because a row never had it on.
- **No media, equal insets.** A row's start was `spacing-sm` to bring the tile's glyph in line; without a tile it was a
  lopsided gap. A row with no media now starts at `spacing-lg`, its end's inset — in both sizes.

## Amended (7 Dec. 2026) — the regular weight

At `label-lg-strong` every finding weighed as much as the card titles above it and took the page's hierarchy. The
products surveyed (Xero « Tasks », Vanta, Searchable) write a finding in the regular weight; the severity is the badge's.
**`md`'s title is `body-md`** (16/24, 400) — the cards' size, not their weight. `label-lg`, the first reading of « regular »,
is medium (500): drawn side by side with `body-md`, the owner chose the regular weight. No weight prop: one row, one weight.
