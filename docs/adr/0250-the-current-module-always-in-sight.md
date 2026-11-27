# ADR-0250 — The current module is always in sight

**Status**: accepted (product feedback on 0.188.1, 27 Nov. 2026). Amends ADR-0248.

## Context

The product still coded four behaviours around `SideNavGroup variant="tray"` + `#more`, all about one rule: **the user
always sees the current module.**

- Folded, a current module kept in `#more` vanished, leaving only ADR-0248's dot.
- On a short screen, the unfolded part could leave the current module under its bottom edge, pill included.
- The pill stayed clipped after unfolding. `useSlidingIndicator` re-measures on a selection change, a scroll or a
  resize of the list. Unfolding changes none of these: the list holds the rail's full height. So the clip computed
  while folded (`inset(0 0 287px)`) stayed, and the pill stayed invisible.

## Decision

1. **Folded, the current row is drawn a second time**, after the visible rows and just above the chevron. It takes no
   row's place, and the pill sits on it. Unfolded, the copy goes and the row is back at its place in the order.
   ADR-0248's dot and `currentHint` have nothing left to say and are dropped (`currentHint` is deprecated, ignored).
   - **How**: the group renders the matching `#more` vnode again (`cloneVNode`), outside `SideNavMore`'s scope, so it
     joins no fold.
   - **The list now accepts two elements for one value.** It keeps them in registration order and measures the last
     one; `unregister(value, el)` hands the value back to the element before it. Before this, the copy unmounting
     would have unregistered the original too.
   - **The copy waits for the fold to finish.** Drawn at once, it appeared below the part that was still closing, then
     rose with the chevron while the pill jumped 42px down to it and back up — a reversal. Now the pill leaves with
     the row it sits on (clipped by the closing part, like the row), and the copy and the pill then stand above the
     chevron together. Under reduced motion there is no transition to wait for, so the copy appears at once.
   - The ADR-0248 `conceal` machinery is removed: no folded selection is hidden any more.
2. **Entering a module of `#more` reopens the group.** This was already ADR-0248's rule: every *new* selection there
   unfolds the group, and a hand-made fold holds only while the selection stays put. The product's `watch` duplicated
   it.
3. **The unfolded part scrolls to the selection** — only that part, never the page. This happens on mount, when the fold
   ends, and on a new selection inside the part while it is unfolded.
   - The row is placed clear of the edge's fade where the scroll allows it: a row under the fade is in sight but half
     washed out.
   - **Its edges fade while there is more beyond them**: a 24px mask, `Scrollbar mask`'s form and size, read off the
     scroll position. Without it, Data left by the top edge with no sign.
   - `Scrollbar` itself is not used, because its thumb would stand in a 76px tray whose bar ADR-0246 hid.
4. **The pill follows the fold frame by frame.** The list's context gains `measure(instant)`.
   - The group drives it every animation frame for the fold's `process` duration, then once more at `transitionend`.
   - Each frame the pill takes the moving row and its clip, without a transition, so it rides the layout instead of
     chasing it.

### Measured

Filmed at ×4:
- **Fold**: the pill sits on the row (0px apart) while the row is clipped away (64 → 0 visible), then on the copy
  above the chevron.
- **Unfold**: the pill is revealed with the row (visible height −26 → 64), with no residual clip.

Both directions: 0 reversals.

**Scroll**: Forest is brought to 408 (scroll 46, clear of the top fade), and Carbone to the end (scroll 220, bottom fade
off).

## Consequences

etolbi deletes `foldedCurrent`, its two `watch`es and `onFoldTransitionEnd` in `layout/aside.vue`.
