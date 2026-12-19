import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import { ModuleIcon } from '../ModuleIcon/ModuleIcon'
import type { ModuleName } from '../ModuleIcon/registry'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'

export interface ActivityRowProps {
  /** The module the object belongs to — its drawing leads the row. */
  module: ModuleName
  /** The object (« Enquête semis »). One line. */
  title: string
  /** When it moved (« 11:40 »), written by the product. */
  time: string
  /**
   * Who or what, in bold: a person's name (« Fatou »), or the figure a computation changed
   * (« 1,8 t/ha ») — never « Tolbi ».
   */
  subject: string
  /** The rest of the cause (« demande 2 corrections »). With `subject`, 30 signs at most, one line. */
  change: string
  /** The row opens the object. */
  onPress?: () => void
  testID?: string
  style?: StyleProp<ViewStyle>
}

const DRAWING = 36
const CHEVRON = 20
/** Figma lays the row at 70 with its content centred: 12 above and below the 46 of text. */
const HEIGHT = 70

/**
 * One thing that moved, in « Récemment » (Figma « Ligne d’objet » 11:196) — a list item of its own
 * anatomy: the module's drawing (36), the object in `labelLgStrong`, taking the line, with the time at its end
 * (`bodySm`, `text-subtlest`, on the title's baseline), and the cause on one line — « qui + verbe +
 * combien », the subject in `bodySmEmphasis` / `text-default`, the rest receding. The chevron says
 * the row opens the object; the whole row is the target.
 */
export function ActivityRow({ module, title, time, subject, change, onPress, testID, style }: ActivityRowProps) {
  const { colors, spacing, radius } = useTheme()
  const press = usePressVeil(!onPress)
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${title}, ${subject} ${change}, ${time}`}
      style={[
        {
          minHeight: HEIGHT,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingVertical: spacing.lg,
          paddingLeft: 14,
          paddingRight: spacing.md,
          borderRadius: radius.inner,
          backgroundColor: colors.bg.default,
        },
        style,
      ]}
    >
      <ModuleIcon module={module} variant="illustration" size={DRAWING} label={null} testID={id('module')} />
      <View style={{ flex: 1, gap: spacing.xxs }}>
        <View testID={id('title-line')} style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.md }}>
          <Text variant="labelLgStrong" color="strong" numberOfLines={1} style={{ flex: 1 }} testID={id('title')}>
            {title}
          </Text>
          <Text variant="bodySm" color="subtlest" testID={id('time')}>
            {time}
          </Text>
        </View>
        <Text variant="bodySm" color="subtlest" numberOfLines={1} testID={id('cause')}>
          <Text variant="bodySmEmphasis" color="default" testID={id('subject')}>
            {subject}
          </Text>{' '}
          {change}
        </Text>
      </View>
      <Icon name="chevron-right" size={CHEVRON} weight={1.5} color={colors.text.subtlest} testID={id('chevron')} />
      <PressVeil opacity={press.opacity} radius={radius.inner} testID={testID ? `${testID}-veil` : undefined} />
    </Pressable>
  )
}
