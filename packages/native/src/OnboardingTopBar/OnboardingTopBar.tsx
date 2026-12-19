import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { useTheme } from '../theme/ThemeProvider'

export interface OnboardingTopBarProps {
  /**
   * Where the sign-up is, from 1. Absent: no bar — the place stays, so nothing moves between a
   * screen with a step and one without (« Continuez en tant que », full map or viewfinder).
   */
  step?: number
  /** How many steps the sign-up has: Numéro, Code SMS, Votre compte, Code PIN, GPS, Caméra, Organisation. */
  steps?: number
  /** Back one screen. Absent: no arrow, its place kept. */
  onBack?: () => void
  /** The ✕ — the product asks « Quitter l'inscription ? » before leaving. */
  onQuit: () => void
  /** While the screen waits (a code being checked): both controls greyed and off, the step kept. */
  waiting?: boolean
  backLabel?: string
  quitLabel?: string
  /** What the bar measures, read with « Étape 3 sur 7 ». */
  progressLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Haut d'onboarding » 340:4682: a 52 row, 4 above, 8 at the sides, 48 targets, a 6 bar. */
const ROW = 52
const TARGET = 48
const GLYPH = 24
const BAR = 6

/**
 * The top of the sign-up's screens (Figma « Haut d'onboarding » 340:4682) — HIG's navigation bar
 * with no title, Material 3's small top app bar reduced to its two actions and a linear progress.
 * « Retour » (`arrow-left`) and « Quitter » (`x`), glyphs 24 at 2.5 in round 48 targets with no
 * ground, in `text.default`; between them, a **continuous** bar — `bg.neutral` with the done part in
 * `bg.brandSolid` — one notch per step. Not `ProgressBar`, which is segmented: a sign-up is a
 * passage, not a count the user checks off, and Figma draws it whole.
 *
 * The fill is `step / steps` — the component's variants draw widths that do not match their own
 * description, and the description is the rule. Waiting keeps the step and turns both controls to
 * `text.disabled`, off. No ground: the bar sits on the screen's.
 */
export function OnboardingTopBar({
  step,
  steps = 7,
  onBack,
  onQuit,
  waiting = false,
  backLabel = 'Retour',
  quitLabel = 'Quitter',
  progressLabel = 'Inscription',
  testID,
  style,
}: OnboardingTopBarProps) {
  const { colors, spacing, radius } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const count = Math.max(1, Math.round(Number.isFinite(steps) ? steps : 1))
  const shown = step !== undefined && Number.isFinite(step)
  const at = shown ? Math.min(count, Math.max(0, Math.round(step))) : 0
  const ink = waiting ? colors.text.disabled : colors.text.default

  const target = (icon: IconName, label: string, onPress: (() => void) | undefined, part: string) =>
    onPress ? (
      <Pressable
        testID={id(part)}
        onPress={onPress}
        disabled={waiting}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: waiting }}
        style={{ width: TARGET, height: TARGET, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name={icon} size={GLYPH} weight={2.5} color={ink} />
      </Pressable>
    ) : (
      <View testID={id(part)} style={{ width: TARGET, height: TARGET }} />
    )

  return (
    <View
      testID={testID}
      style={[
        { flexDirection: 'row', alignItems: 'center', height: ROW, paddingTop: spacing.xs, paddingHorizontal: spacing.md },
        style,
      ]}
    >
      {target('arrow-left', backLabel, onBack, 'back')}
      <View
        testID={id('progress')}
        {...(shown
          ? {
              accessible: true,
              accessibilityRole: 'progressbar' as const,
              accessibilityLabel: progressLabel,
              accessibilityValue: { min: 0, max: count, now: at, text: `Étape ${at} sur ${count}` },
            }
          : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const })}
        style={{
          flex: 1,
          height: BAR,
          borderRadius: radius.pill,
          backgroundColor: colors.bg.neutral,
          overflow: 'hidden',
          opacity: shown ? 1 : 0,
        }}
      >
        <View
          testID={id('progress-done')}
          style={{ width: `${(at / count) * 100}%`, height: BAR, borderRadius: radius.pill, backgroundColor: colors.bg.brandSolid }}
        />
      </View>
      {target('x', quitLabel, onQuit, 'quit')}
    </View>
  )
}
