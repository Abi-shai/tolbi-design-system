# ADR-0263 — A tile says what its term means

**Status**: accepted (TOQ-1060, the dMRV panel's « Données satellite » tiles, 8 Dec. 2026). Amends ADR-0131.

## Decision

- **`StatTile help?: string`**, the same as `PanelBlock` / `SectionCard`. It adds a `HelpIcon` right of the label, inside
  the tile's head. The icon's title is the label and its `supporting-text` is the help. It is focusable and opens on
  hover and on keyboard focus (the existing `HelpIcon`, ADR-0099's anchored `Tooltip`).
- **On the label's first line**, whatever the label wraps to: a box one `label-md` line tall (`1lh`) with the 16px glyph
  centred in it. Measured: the glyph's centre sits on the first line's centre for a label of one line and of two.
- The label keeps its two-line cut and its tooltip when cut (ADR-0131). The help goes before the `tag` badge.
- Without `help` nothing changes. **On paper there is no icon** (ADR-0254: nothing waits for a pointer there).
