# ADR-0248 — The rail's places are fixed; a selection in « Plus » unfolds it

**Status**: accepted (product feedback on 0.187.0, 27 Nov. 2026). Amends ADR-0246 (`SideNavGroup #more`).

## Context

ADR-0246 told the product to choose which modules go in `#more`, « keeping the current module in place among the
visible ones so nothing jumps ». Applied as written, it did the opposite. The current module moved up out of `#more`
into the visible part. Going from one hidden module to another then **changed the name and the glyph under a pill that
did not move**, and the user thought one module had overwritten another. A navigation item needs **a fixed place**.

What stopped the product from leaving the module where it was: the folded part is `inert`, so a selection inside it
was invisible and the pill had nowhere to go. The product worked around it with a `watch` on the current module that
opened `v-model:expanded`.

## Decision

1. **Places never move.** The group's order is the one the product supplies, and the group reorders nothing. A row in
   `#more` stays in `#more`, even when it is selected.
2. **A selection in `#more` unfolds the group**, so the pill has somewhere to land.
   - The group has to know which rows are its folded ones. A `provide` reaches everything under the component that
     calls it, so the group cannot tell its `#more` rows from its visible ones by itself. An internal boundary,
     `SideNavMore`, provides a scope there, and every selectable row in `#more` registers its value with it.
   - The group watches **which** of those values is selected. On each new selection there it sets `expanded` to
     `true`, which emits `update:expanded`. `v-model:expanded` is unchanged and the product can still force the state.
3. **The automatic unfold never refolds and never insists.** It fires on a *new* selection only. Folded by hand while
   the selection is inside, the group stays folded.
   - **The pill fades** with the part that closes, over the fold's own `process` / `easing-in-out`. Without this, the
     folded row's box still measured, and the pill stood over the chevron. The list's context gains
     `conceal(owner, values)`, and a selected value concealed by a group sets the indicator's opacity to 0.
   - **The chevron carries a 6px dot** at its glyph's corner, in `bg-brand-solid`, plus a description
     (`aria-describedby`, `currentHint`, « Contient la page courante »).
     - Brand, because the current place is brand (ADR-0050), and the dot is where the pill went.
     - The dot is never drawn while unfolded, so it never turns with the glyph.
     - `SideNavItem` gains `marked` and `describedby` to carry them.
4. **Unfolded by default** (the owner, during this change): `v-model:expanded` defaults to `true`. Arriving in the
   product, the user sees every module, without opening anything to learn it exists. With a fixed order this costs
   nothing: when room runs short, only the unfolded part scrolls (ADR-0246).

### What filming found

**The pill did not follow the unfolded part's scroll.** With selections now *meant* to sit in `#more`, the case ADR-0246
accepted as rare became ordinary. Clicking « Redd+ » low in the scroller scrolled it into view, and the pill stayed
124px below it.

`useSlidingIndicator` now follows any scroller **between** the item and its container:
- the offset subtracts that scroller's scroll;
- the indicator is clipped to the scroller's box (`clip-path: inset(…)`), so it never stands over what the scroller
  hides — measured `inset(48px 0 0)` with half a row scrolled out;
- a scroll re-measures with `transition: none`, so the pill rides the content instead of chasing it.

A scroller outside the container (a Tabs strip that scrolls as a whole) is not affected. After the fix, the pill and
the row were at 406 / 406.

**The fold swelled the box 4px before closing it.** The gap above the chevron was a `margin-bottom` that travelled
beside `grid-template-rows`, and in a rail short of room the freed margin let the box grow before the grid shrank it:
132 → 136 → 0, one reversal. The gap is now cancelled on the part (`margin-bottom: −md`, constant) and given back
inside it, as padding on the **scroller's child**. A padded grid item cannot shrink below its own padding: put on the
scroller, it left the folded part 8px tall. This is ADR-0060's rule — the gap inside the row, or it snaps.

Measured at ×4: 0 reversals both ways for height and pill opacity, folded tray 332px (unchanged), chevron unmoved.

## Consequences

- etolbi deletes its `watch` that opened `v-model:expanded`, and no longer reorders the modules around the current
  one: the rail's order is its list, as given.
- A product that remembers a folded state still gets it. `v-model:expanded` wins on arrival, and only a new selection
  in `#more` unfolds the group.
- Tabs, ButtonGroup, MapTimeline and StepDots share the indicator; with no scroller between their items and their
  container, nothing changes for them (their plays pass).
