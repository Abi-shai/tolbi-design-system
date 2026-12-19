import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import { Text, type TextColor } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'
import { useMounted } from '../internal/useMounted'
import { MarkTransition } from '../MarkTransition/MarkTransition'
import { SwapTransition } from '../SwapTransition/SwapTransition'

/** Where the step stands: the marker says it, never a word in the text. */
export type ProgressStepState = 'done' | 'current' | 'upcoming'

export interface ProgressStepProps {
  state: ProgressStepState
  /** The step's place, from 1 — drawn in the marker while it is not done. */
  index: number
  title: string
  /** Why the step exists — the same before and after it is done (« Pour savoir si vos photos de terrain seront nettes. »). */
  description?: string
  /** The thread's last step: no wire under the marker, no space under the text. */
  last?: boolean
  /** The state as a screen reader says it. */
  stateLabels?: Record<ProgressStepState, string>
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Étape du fil » 340:4792: a 32 marker, a 2 wire, a 1.5 ring for what is to come. */
const MARKER = 32
const WIRE = 2
const RING = 1.5
const CHECK = 18
/** The text drops 4 to sit on the marker's centre; 28 under it reach the next marker. */
const TEXT_TOP = 4
const TEXT_BOTTOM = 28

const TITLE: Record<ProgressStepState, TextColor> = { done: 'strong', current: 'brand', upcoming: 'subtle' }
const STATE_LABELS: Record<ProgressStepState, string> = { done: 'Fait', current: 'En cours', upcoming: 'À venir' }

/**
 * One step of a vertical thread — a step of the web's `ProgressSteps`, Material 2's vertical
 * stepper (Figma « Étape du fil » 340:4792, track B of 11 Dec.). The marker carries the state:
 * - `current` — a full green disc and a white figure, the strongest mark: the present weighs;
 * - `done` — a white disc and a green check: the past steps back;
 * - `upcoming` — a grey ring of 1.5 and a grey figure.
 * On the grey ground a pale tint would vanish (1.0:1), so none is used.
 *
 * The title takes `text-brand` on the current step wherever it stands, `text-strong` once done,
 * `text-subtle` to come; the description says **why** the step exists, the same before and after —
 * no « Terminé », no duration, no result (decided 11 Dec.). Steps stack with no gap: the wire under
 * each marker runs to the next one. To a screen reader a step is one element — its place, its
 * title, its state, then the description.
 *
 * A step that changes state after mount hands its marker over in place, and a step just done
 * **stamps** its check (ADR-0265).
 */
export function ProgressStep({ state, index, title, description, last = false, stateLabels = STATE_LABELS, testID, style }: ProgressStepProps) {
  const { colors, spacing, radius } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const mounted = useMounted()

  const marker: ViewStyle =
    state === 'done'
      ? { backgroundColor: colors.bg.default }
      : state === 'current'
        ? { backgroundColor: colors.bg.brandSolid }
        : { borderWidth: RING, borderColor: colors.border.default }

  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={`${index}. ${title}, ${stateLabels[state]}${description ? `. ${description}` : ''}`}
      style={[{ flexDirection: 'row', gap: spacing.lg }, style]}
    >
      <View style={{ width: MARKER, alignItems: 'center' }}>
        {/* The marker carries the state, so a change of state hands one marker to the next in its own
            box (ADR-0026, `overlap`: a step is never without its marker); a step done after mount
            stamps its check (ADR-0023). */}
        <SwapTransition swapKey={state} mode="overlap">
          <View
            testID={id('marker')}
            style={[{ width: MARKER, height: MARKER, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' }, marker]}
          >
            {state === 'done' ? (
              <MarkTransition show appear={mounted.current}>
                <Icon name="check" size={CHECK} weight={2.5} color={colors.text.brand} />
              </MarkTransition>
            ) : (
              <Text variant="labelMdStrong" color={state === 'current' ? 'onBrandSolid' : 'subtle'} testID={id('index')}>
                {index}
              </Text>
            )}
          </View>
        </SwapTransition>
        {last ? null : <View testID={id('wire')} style={{ flex: 1, width: WIRE, backgroundColor: colors.border.default }} />}
      </View>
      <View testID={id('text')} style={{ flex: 1, gap: spacing.xxs, paddingTop: TEXT_TOP, paddingBottom: last ? 0 : TEXT_BOTTOM }}>
        <Text variant="labelLgStrong" color={TITLE[state]} testID={id('title')}>
          {title}
        </Text>
        {description ? (
          <Text variant="bodyMd" color="subtle" testID={id('description')}>
            {description}
          </Text>
        ) : null}
      </View>
    </View>
  )
}
