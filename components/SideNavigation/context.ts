import type { InjectionKey, Ref } from 'vue'

export interface SideNavigationContext {
  /**
   * Registers an item and returns its index. Idempotent: a value that is
   * already registered keeps its slot, so a remount (v-if, reorder, hot
   * reload) does not grow the list and shift every index after it.
   *
   * The element registered is the item's **wrapper**, not its button. The
   * wrapper is what the indicator measures, and the button cannot be: it
   * anchors the collapsed tooltip, so it is `position: relative`, which would
   * make its own `offsetTop` read 0.
   *
   * `label` is a getter rather than a string so a renamed item renames the
   * panel it titles (ADR-0046) — the list reads it when it needs it, never a
   * copy taken at mount.
   */
  register(value: string, el: HTMLElement, label?: () => string | undefined): number
  /** Removes an item on unmount, so indices stay in step with the DOM. */
  unregister(value: string): void
  select(value: string): void
  isSelected(value: string): boolean
  /** Icon-only rail. The group owns it, like the selection and the ground. */
  collapsed: Ref<boolean>
  /**
   * What `aria-current` says on the selected item. `page` for a destination;
   * `true` for a rail item once a panel holds the destinations — the section
   * is the current one *of a set*, and the page is in the panel (ADR-0046).
   */
  current: Ref<'page' | 'true'>
  /**
   * How a rail item is drawn (ADR-0246): `icon` — the glyph alone, the name in
   * a tooltip; `stacked` — the glyph over its name, in a 72px cell. Only read
   * when `collapsed` (a rail); an expanded column is always a row.
   */
  layout: Ref<'icon' | 'stacked'>
  /**
   * Values whose rows are folded out of sight by a group (ADR-0248): the
   * pill fades rather than standing over the chevron, where a folded row's
   * box still measures. `owner` is the group's id, so two groups never clear
   * each other's.
   */
  conceal?(owner: string, values: string[]): void
}

/**
 * The folded part of a `SideNavGroup` (`#more`): its selectable rows add their
 * value here, so the group knows the selection is inside it.
 */
export interface SideNavMoreScope {
  add(value: string): void
  remove(value: string): void
}

export const SIDE_NAV_MORE_KEY: InjectionKey<SideNavMoreScope> =
  Symbol('ds-side-nav-more')

export const SIDE_NAVIGATION_KEY: InjectionKey<SideNavigationContext> =
  Symbol('ds-side-navigation')
