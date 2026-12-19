import { useLayoutEffect, useRef, useState } from 'react'
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native'
import { curve } from '../internal/motion'
import { useFadedColor } from '../internal/useFadedColor'
import { SwapTransition } from '../SwapTransition/SwapTransition'
import { Icon } from '../Icon/Icon'
import { Text } from '../Text/Text'
import { useTheme, type Theme } from '../theme/ThemeProvider'

export type MeasurementCardState = 'calibrating' | 'verifying' | 'weakSignal' | 'done'

export interface MeasurementCardProps {
  state: MeasurementCardState
  /** How far the step has gone, 0 to 1 — the gauge behind the band's words. Ignored once `done`. */
  progress?: number
  /** The band's words. By default the state's: « Calibrage du GPS », « Vérification en cours », « Signal faible », « Vérification N terminée ». */
  label?: string
  /** Which verification just ended, for `done`'s default words. */
  verification?: number
  /** The three figures, written by the product (« 0:24 », « 9 m », « 1 / 4 »). `null` = not measured yet, written « — ». */
  time?: string | null
  accuracy?: string | null
  count?: string | null
  timeLabel?: string
  accuracyLabel?: string
  countLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Carte de mesure » 340:4561: a 40 band, its glyph 18 at 1.5. */
const BAND = 40
const GLYPH = 18

/** The band's ground, its gauge and its ink, state by state (Figma map/*). */
function bandOf(state: MeasurementCardState, colors: Theme['colors']) {
  switch (state) {
    case 'calibrating':
      return { ground: colors.bg.neutralSubtle, gauge: colors.bg.neutralStrong, ink: 'strong', icon: 'locate-fixed' } as const
    case 'verifying':
      return { ground: colors.bg.brandSubtle, gauge: colors.bg.mapGaugeBrand, ink: 'mapBand', icon: 'loader-circle' } as const
    case 'weakSignal':
      return { ground: colors.bg.warningSubtle, gauge: colors.bg.mapGaugeWarning, ink: 'mapBandWarning', icon: 'triangle-alert' } as const
    case 'done':
      return { ground: colors.bg.mapGaugeBrand, gauge: null, ink: 'mapBand', icon: 'circle-check' } as const
  }
}

function defaultLabel(state: MeasurementCardState, verification?: number) {
  switch (state) {
    case 'calibrating':
      return 'Calibrage du GPS'
    case 'verifying':
      return 'Vérification en cours'
    case 'weakSignal':
      return 'Signal faible'
    case 'done':
      return verification === undefined ? 'Vérification terminée' : `Vérification ${verification} terminée`
  }
}

/**
 * The card under the map while the phone's GPS is checked (Figma « Carte de mesure » 340:4561) — Material
 * 3's card with a linear progress indicator, HIG's progress view. Two parts in the map's reading glass,
 * corners `radius.block`:
 *
 * - **The band** (40) says the step, its glyph and words centred: calibrating (grey), verifying (green),
 *   weak signal (amber), done (the green filled). Behind the words a **gauge** fills from the start at
 *   `progress` — a step apart from the band, the words ≥ 4.5:1 over both.
 * - **The figures**: time, accuracy, verifications in three equal columns, the value in `metric2xl`
 *   over its name. Not measured yet = « — » in `text.subtlest`; while calibrating the accuracy is
 *   not yet worth reading, so it stays in `text.subtlest` too.
 *
 * In motion (ADR-0265): the gauge **glides** to each new `progress` over `process` on `easing.out`
 * (from wherever it stands, so updates that come quicker never jump); the band's ground turns over
 * `moderate` when the step changes, and its words hand over in place.
 *
 * The product counts the time and writes the figures; the card only lays them out. The band is a
 * progress bar for a reader and a live region, so a change of step is heard.
 */
export function MeasurementCard({
  state,
  progress = 0,
  label,
  verification,
  time = null,
  accuracy = null,
  count = null,
  timeLabel = 'Temps',
  accuracyLabel = 'Précision',
  countLabel = 'Vérification',
  testID,
  style,
}: MeasurementCardProps) {
  const { colors, elevation, radius, borderWidth, spacing, motion } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const band = bandOf(state, colors)
  const words = label ?? defaultLabel(state, verification)
  const filled = Math.min(1, Math.max(0, progress))
  const ground = useFadedColor(band.ground, motion.duration.moderate, motion.easing.default)
  const gauge = useGauge(filled, motion.duration.process, motion.easing.out)
  const figures = [
    { key: 'time', value: time, name: timeLabel, dim: false },
    { key: 'accuracy', value: accuracy, name: accuracyLabel, dim: state === 'calibrating' },
    { key: 'count', value: count, name: countLabel, dim: false },
  ]
  return (
    <View
      testID={testID}
      style={[
        {
          borderRadius: radius.block,
          backgroundColor: colors.bg.mapRead,
          borderWidth: borderWidth.default,
          borderColor: colors.border.mapEdge,
          boxShadow: elevation.mapGlass,
        },
        style,
      ]}
    >
      {/* The clip is its own layer: an overflow on the shadow's view would cut the shadow on iOS. */}
      <View testID={id('clip')} style={{ borderRadius: radius.block - borderWidth.default, overflow: 'hidden' }}>
        <Animated.View
          testID={id('band')}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={words}
          accessibilityValue={band.gauge ? { min: 0, max: 100, now: Math.round(filled * 100) } : undefined}
          accessibilityLiveRegion="polite"
          style={{
            height: BAND,
            paddingHorizontal: spacing.lg,
            backgroundColor: ground,
            justifyContent: 'center',
          }}
        >
          {band.gauge && (
            <Animated.View
              testID={id('gauge')}
              style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: gauge, backgroundColor: band.gauge }}
            />
          )}
          {/* Its own view: on the web an absolute gauge paints over a static <svg> sibling. The step's
              words hand over in place (ADR-0026); within a step they just change. */}
          <SwapTransition swapKey={state} testID={id('words')}>
            <View testID={id('content')} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm }}>
              <Icon name={band.icon} size={GLYPH} weight={1.5} color={colors.text[band.ink]} />
              <Text testID={id('label')} variant="labelLgStrong" color={band.ink} numberOfLines={1}>
                {words}
              </Text>
            </View>
          </SwapTransition>
        </Animated.View>
        <View
          testID={id('figures')}
          style={{
            flexDirection: 'row',
            paddingTop: spacing.xl - spacing.xxs,
            paddingBottom: spacing.xl,
            paddingHorizontal: spacing.md,
          }}
        >
          {figures.map((f) => (
            <View
              key={f.key}
              testID={id(f.key)}
              accessible
              accessibilityLabel={`${f.name} ${f.value ?? 'non mesuré'}`}
              style={{ flex: 1, alignItems: 'center', gap: spacing.xxs }}
            >
              <Text
                testID={id(`${f.key}-value`)}
                variant="metric2xl"
                color={f.value === null || f.dim ? 'subtlest' : 'strong'}
                numberOfLines={1}
                style={{ fontVariant: ['tabular-nums'] }}
              >
                {f.value ?? '—'}
              </Text>
              <Text variant="labelMd" color="subtle" numberOfLines={1}>
                {f.name}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}

/**
 * The gauge's width: the plain percentage at rest (what was there on mount, and what a test reads),
 * a glide from wherever it stands while it moves — the JS driver, a width is layout.
 */
function useGauge(filled: number, duration: number, easing: readonly number[]): `${number}%` | Animated.AnimatedInterpolation<string> {
  const value = useRef(new Animated.Value(filled)).current
  const target = useRef(filled)
  const [moving, setMoving] = useState(false)
  // Before paint, or the new width shows for one frame before the glide.
  useLayoutEffect(() => {
    if (filled === target.current) return
    target.current = filled
    setMoving(true)
    // Never stopped first: a timing started on a moving value starts where it stands.
    Animated.timing(value, { toValue: filled, duration, easing: curve(easing), useNativeDriver: false }).start(
      ({ finished }) => finished && setMoving(false),
    )
  }, [filled, value, duration, easing])
  if (!moving) return `${filled * 100}%` as const
  return value.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] })
}
