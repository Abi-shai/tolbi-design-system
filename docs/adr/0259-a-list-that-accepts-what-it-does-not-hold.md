# ADR-0259 — A list that accepts what it does not hold

**Status**: accepted (the product's brief, 7 Dec. 2026: Financement › Enregistrer une vente › Acheteur). Amends ADR-0095.

## Context

The buyer of a sale is usually known, sometimes not. `searchable` only filtered the options the list held, so a new
buyer meant leaving the field. The product asked for `creatable`, `createLabel` and a `create` event.

Benchmarked on Mobbin (web, 20 screens): Melio, Height, HubSpot, Quicken, Contra, Acctual, Xero, Bonsai, Notion.

- **Where**: at the end of the list in five of eight (Melio, Height, HubSpot, Quicken, Contra), at the top in three
  (Acctual, Xero, Bonsai). Quicken pins it **under the scroll**, so it stays in sight however many results match.
- **What it says**: four of eight **repeat the query** — « Create "january" », « Add john smith as customer »,
  « Add security with "TSLA" name », « Invite 'Sam Lee' ». A generic « Add new vendor » leaves the user to check what
  will be added.
- **How it looks**: a `+` in six of eight; ruled off from the results (HubSpot, Contra, Quicken); in the **brand's ink**
  in three (Melio, HubSpot, Bonsai) — the one row that is an action among values.

## Decision

- **`creatable`** (implies `searchable`: there is nothing to add without a query), **`createLabel(query)`** (default
  `Ajouter « {query} »`), and **`create`** emitted with the query, trimmed. **The package creates nothing**: the product
  adds the option to `options` and sets the model. Single value: the list closes and the focus goes back to the field;
  several (`multiple`): the list stays open, its query emptied.
- **The row exists while a query is typed and no option is called exactly that** — accents and case aside, so
  « Sodefitex » is not added beside « SODEFITEX ». Partial matches stay above it and the first one stays active, so
  Enter still chooses a known buyer; with no match the row is the only one, active, and Enter adds. « Aucun résultat »
  is not said when there is something to do.
- **Its form is the benchmark's majority** (track B, drawn beside a first draft that cut the query and read as one more
  value): **last, pinned under the scroll**, ruled off from the results; a `+`; **the brand's ink** (an action,
  ADR-0009's interactive clause); **the query in the strong weight and never cut** — the label wraps, because what will
  be added is the one thing the user must read whole.
- It is `DropdownSelectItem` (ADR-0001), which gains a `#label` slot (its `label` the fallback) so the query can be set
  in the strong weight. Outside the scrolling list, it is still the listbox's last option: the listbox **owns** it
  (`aria-owns`), so `aria-activedescendant` and the arrows reach it like any other.
