import type { AvatarHue } from './Avatar.vue'

/** The hues in their fixed order — the index the hash lands on. Do not reorder. */
export const avatarHues: readonly AvatarHue[] = ['blue', 'indigo', 'purple', 'pink', 'orange', 'blue-light', 'blue-gray']

/**
 * A stable hue for a person or an organisation (ADR-0262): the same key always
 * gives the same hue, here and in the product. The key is the identifier, else
 * the e-mail. `hash = (hash × 31 + char code) >>> 0`, then modulo 7.
 */
export function avatarHue(key: string): AvatarHue {
  let hash = 0
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  return avatarHues[hash % avatarHues.length]
}
