import { createContext, useContext } from 'react'

/**
 * Whether what is drawn here sits on a tinted ground (a chosen row) rather than the white of a
 * block. An identity reads it to take its ring of white by itself — Figma's « Fond teinté ou
 * sombre » surface — so a product never has to know the row it put the avatar in was chosen.
 */
export const TintedSurface = createContext(false)

export const useTintedSurface = () => useContext(TintedSurface)
