import type { InjectionKey, Ref } from 'vue'

/** What the panel tells what it holds. */
export interface TolbiAiPanelContext {
  open: Ref<boolean>
  expanded: Ref<boolean>
  /**
   * The panel's surface, for a question that belongs to the panel — a
   * `Dialog`'s `within` (ADR-0075): drawn inside it, the page left as it is.
   */
  layer: Ref<HTMLElement | undefined>
  /**
   * The thread is coming back from the live conversation (ADR-0255): from
   * `live` turning false until the swap has entered. What was said there is laid
   * in the thread as it comes back, and arrives, though the thread mounts with it.
   */
  returning: Ref<boolean>
}

export const TOLBI_AI_PANEL: InjectionKey<TolbiAiPanelContext> = Symbol('TolbiAiPanel')

/**
 * What the thread tells what it holds: `settled` turns true once the thread has
 * mounted, so a child mounted after it is an arrival and one mounted with it
 * was already there — a reopened conversation does not replay (ADR-0062).
 * `arrive` stages an arrival's words (ADR-0255): what arrives together resolves
 * in one cascade, in reading order; the promise settles once they all have.
 */
export interface TolbiAiThreadContext {
  settled: Ref<boolean>
  arrive: (el: HTMLElement) => Promise<void>
}

export const TOLBI_AI_THREAD: InjectionKey<TolbiAiThreadContext> = Symbol('TolbiAiThread')
