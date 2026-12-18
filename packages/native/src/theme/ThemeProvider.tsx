import { createContext, useContext, useMemo, type ReactNode } from 'react'
import {
  borderWidth,
  colors,
  control,
  controlPadding,
  display,
  elevation,
  fontFiles,
  motion,
  radius,
  spacing,
  typography,
  zIndex,
  type ColorMode,
  type NativeColors,
  type NativeElevation,
} from '../tokens/native.js'

/**
 * Everything a component reads, for one mode. The colours and elevation change with the mode;
 * the rest is the same in both and is carried here so a component has one place to look.
 */
export interface Theme {
  readonly mode: ColorMode
  readonly colors: NativeColors
  readonly elevation: NativeElevation
  readonly typography: typeof typography
  readonly fontFiles: typeof fontFiles
  readonly spacing: typeof spacing
  readonly radius: typeof radius
  readonly borderWidth: typeof borderWidth
  readonly controlPadding: typeof controlPadding
  /** The mobile control scale — height and curve per size (ADR-0264). */
  readonly control: typeof control
  /** The categorical hues, for a categorical value only (ADR-0010). */
  readonly display: typeof display
  readonly zIndex: typeof zIndex
  readonly motion: typeof motion
}

export function createTheme(mode: ColorMode): Theme {
  return {
    mode,
    colors: colors[mode],
    elevation: elevation[mode],
    typography,
    fontFiles,
    spacing,
    radius,
    borderWidth,
    controlPadding,
    control,
    display,
    zIndex,
    motion,
  }
}

const light = createTheme('light')
const ThemeContext = createContext<Theme | null>(null)

export interface ThemeProviderProps {
  /**
   * The product's choice, never the OS's (ADR-0029): read `useColorScheme()` in the app if the
   * app wants to follow the system, and pass the result here.
   */
  mode?: ColorMode
  children?: ReactNode
}

export function ThemeProvider({ mode = 'light', children }: ThemeProviderProps) {
  const theme = useMemo(() => createTheme(mode), [mode])
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
}

/**
 * The current theme. Outside a `ThemeProvider` it is the light one, so a component still renders
 * on its own — a story, a test, a screen that has not wrapped itself yet (ADR-0008's rule).
 */
export function useTheme(): Theme {
  return useContext(ThemeContext) ?? light
}
