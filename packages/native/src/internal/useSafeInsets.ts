import { createContext, useContext } from 'react'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'

export interface SafeInsets {
  top: number
  bottom: number
}

/**
 * What a surface inside the kit has already paid for. `BottomSheet` pads its own foot by the system
 * bar, so what it holds (its `ActionFooter`) must not pay it a second time.
 */
export const SafeInsetsTaken = createContext<Partial<SafeInsets>>({})

/**
 * The phone's safe area, read from the app's `SafeAreaProvider` (Expo installs one; React
 * Navigation and Expo Router render it). Without a provider — Storybook on the web, a test — it is
 * 0, never a throw: the components still draw, they only stop reserving the system's bars.
 */
export function useSafeInsets(): SafeInsets {
  const insets = useContext(SafeAreaInsetsContext)
  const taken = useContext(SafeInsetsTaken)
  return {
    top: taken.top !== undefined ? 0 : (insets?.top ?? 0),
    bottom: taken.bottom !== undefined ? 0 : (insets?.bottom ?? 0),
  }
}
