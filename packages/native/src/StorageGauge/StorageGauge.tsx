import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

/** A share of the gauge: an amount for the proportion, and its words as the product writes them. */
export interface StorageGaugePart {
  /** Any unit, the same for both parts: only the proportion is drawn. */
  amount: number
  /** « 10 Ko », « 480 Mo ». */
  text: string
}

export interface StorageGaugeProps {
  /** Above the figure (« Données téléchargées »). Figma hides it; the screen decides. */
  label?: string
  /** The figure (« 128 Ko »). */
  total: string
  /** What is on the phone. */
  available: StorageGaugePart
  /** What is left to download. */
  remaining: StorageGaugePart
  availableLabel?: string
  remainingLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Jauge des données » 763:17859: the bar 10 high, its parts 3 apart, the legend's dots 10. */
const BAR = 10
const PART_GAP = 3
const DOT = 10

/**
 * What is on the phone against what is left (Figma « Jauge des données » 763:17859) — iOS Settings'
 * storage bar. A card (`bg.default`, `radius.surfaceLg`, 16 in, 12 apart): the figure in `headingMd`,
 * a bar of two parts — `bg.brandSolid` for what is on the phone, `bg.neutralStrong` for what is left —
 * then a legend, a dot of each part's colour, its word and its amount at the end.
 *
 * The parts take their **proportion** of the bar; a part that is not zero is never shorter than its
 * height (a dot), so 10 Ko of 480 Mo still shows; a part at zero is not drawn. The figures are the
 * product's: the gauge formats nothing. Read as a progress bar, the share on the phone in percent.
 */
export function StorageGauge({
  label,
  total,
  available,
  remaining,
  availableLabel = 'Disponible hors ligne',
  remainingLabel = 'Reste à télécharger',
  testID,
  style,
}: StorageGaugeProps) {
  const { colors, spacing, radius } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const a = Math.max(0, Number.isFinite(available.amount) ? available.amount : 0)
  const r = Math.max(0, Number.isFinite(remaining.amount) ? remaining.amount : 0)
  const percent = a + r > 0 ? Math.round((a / (a + r)) * 100) : 0
  const part = (amount: number, colour: string, key: string) => (
    <View
      testID={id(key)}
      style={{ flexGrow: amount, flexShrink: 1, flexBasis: 0, minWidth: BAR, height: BAR, borderRadius: radius.pill, backgroundColor: colour }}
    />
  )
  const row = (colour: string, word: string, value: string, key: string) => (
    <View testID={id(key)} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <View testID={id(`${key}-dot`)} style={{ width: DOT, height: DOT, borderRadius: radius.pill, backgroundColor: colour }} />
      <Text variant="bodySm" color="default" style={{ flex: 1 }}>
        {word}
      </Text>
      <Text testID={id(`${key}-value`)} variant="labelMd" color="default">
        {value}
      </Text>
    </View>
  )

  return (
    <View testID={testID} style={[{ backgroundColor: colors.bg.default, borderRadius: radius.surfaceLg, padding: spacing.xl, gap: spacing.lg }, style]}>
      <View style={{ gap: spacing.xxs }}>
        {label ? (
          <Text testID={id('label')} variant="bodySm" color="subtle">
            {label}
          </Text>
        ) : null}
        <Text testID={id('total')} variant="headingMd" color="default">
          {total}
        </Text>
      </View>
      <View
        testID={id('bar')}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={availableLabel}
        accessibilityValue={{ min: 0, max: 100, now: percent, text: `${percent} %` }}
        style={{ flexDirection: 'row', gap: PART_GAP, height: BAR }}
      >
        {a > 0 ? part(a, colors.bg.brandSolid, 'available-part') : null}
        {r > 0 || a === 0 ? part(r > 0 ? r : 1, colors.bg.neutralStrong, 'remaining-part') : null}
      </View>
      <View style={{ gap: spacing.sm }}>
        {row(colors.bg.brandSolid, availableLabel, available.text, 'available')}
        {row(colors.bg.neutralStrong, remainingLabel, remaining.text, 'remaining')}
      </View>
    </View>
  )
}
