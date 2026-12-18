import { Platform } from 'react-native'

/**
 * `useNativeDriver` for an `Animated.loop`. On the phone the native driver runs the loop. On the
 * web there is no native module: Animated falls back to JS for a *timing*, but `Animated.loop`
 * still hands the repetition to the native side (`_startNativeLoop`), which is absent — so the
 * loop plays **once** and stops. Measured in the catalogue: the PIN wave and the button spinner
 * froze after one period. A loop asks for the native driver only where one exists.
 */
export const loopDriver = Platform.OS !== 'web'
