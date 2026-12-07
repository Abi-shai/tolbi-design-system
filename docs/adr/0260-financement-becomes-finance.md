# ADR-0260 — « Financement » becomes « Finance »

**Status**: accepted (the product's rename, 7 Dec. 2026). Amends ADR-0258.

## Context

The product renamed the module: it reads « Finance » everywhere (short name « Finance », display name « TOLBI Finance »).
The package still keyed the drawing as `Financement` — in `moduleNames`, `ModuleIcon`, `ModulesListItem.name` — so the
product would have written one name on screen and another in code.

## Decision

- **`Finance` is the key** of the same drawing, in both variants: `moduleNames` ends on `'Finance'`, the raw files are
  `finance.svg` with `<g id="Module=Finance">`, the generated art `finance.vue`. No vector changes; the centring is
  measured again (`--check` within ±0.5px).
- **`Financement` stays an alias for one version.** The generator takes `aliases` on a module and writes them into
  `illustrations` and `logos` (marked `@deprecated`) and into a new `moduleAliases` map, so `ModuleName` still accepts
  the old key and draws the same artwork. An alias is **not** in `moduleNames`: a catalogue lists each module once.
- **An alias is named by its new name**: `ModuleIcon`'s default accessible name resolves through `moduleAliases`, so
  `module="Financement"` announces « Finance » — the old key must not put the old word back in front of a reader.
- The alias goes in the next minor version after this one. The rail question (ADR-0258 §6) is moot for the new word:
  « Finance » holds in the stacked rail's cell (52.9px in `label-md-strong` for 56; « Financement » needed 86).
