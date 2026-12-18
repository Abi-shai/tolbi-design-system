import { Text as RNText, type TextProps as RNTextProps } from 'react-native'
import type { TypographyRole, NativeColors } from '../tokens/native.js'
import { useTheme } from '../theme/ThemeProvider'

export type TextColor = keyof NativeColors['text']

export interface TextProps extends RNTextProps {
  /**
   * A typography role on the mobile scale (ADR-0256 §4) — family, size, line height and tracking
   * in one choice, the native form of ADR-0011's one declaration. The weight is the font file.
   * Not `role`: React Native spends that name on accessibility.
   */
  variant?: TypographyRole
  /** A `text` colour of the current mode. */
  color?: TextColor
}

/**
 * Text set in a role. The system's font size still scales it (`allowFontScaling`), which is the
 * `sp` / Dynamic Type behaviour the mobile scale was written for.
 */
export function Text({ variant = 'bodyMd', color = 'default', style, ...rest }: TextProps) {
  const theme = useTheme()
  return <RNText {...rest} style={[theme.typography[variant], { color: theme.colors.text[color] }, style]} />
}
