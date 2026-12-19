import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import { ModuleIcon } from '../ModuleIcon/ModuleIcon'
import type { ModuleName } from '../ModuleIcon/registry'
import { ProgressBar } from '../ProgressBar/ProgressBar'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

export interface ResumeCardProps {
  module: ModuleName
  /** What was started (« Enquête arachide 2026 »). */
  title: string
  /** How many steps the visit has, and how many are done — « 3 sur 8 » is written from them. */
  steps: number
  done: number
  onResume: () => void
  statusLabel?: string
  resumeLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

const DRAWING = 36

/**
 * A visit started and left — « Continuer une visite » (Figma « Carte « En cours » » 12:326), a card:
 * the status (`Badge` warning, « En cours »), the module's drawing (36) beside the title in
 * `labelXlStrong` and where it stopped (« 3 sur 8 », `bodySm` `text-subtle`), the steps as a
 * `ProgressBar`, and « Reprendre » — a **secondary** `Button md`, full width: the screen's one
 * primary stays « Nouvelle visite » at its foot. White, corners of 20 (`radius.block`), 14 / 16 /
 * 16 / 16 inside, 10 between. Several are leafed through one at a time — the carousel is the
 * product's; the card takes the width it is given.
 */
export function ResumeCard({
  module,
  title,
  steps,
  done,
  onResume,
  statusLabel = 'En cours',
  resumeLabel = 'Reprendre',
  testID,
  style,
}: ResumeCardProps) {
  const { colors, spacing, radius } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const where = `${Math.min(done, steps)} sur ${steps}`
  return (
    <View
      testID={testID}
      style={[
        {
          gap: 10,
          paddingTop: 14,
          paddingHorizontal: spacing.xl,
          paddingBottom: spacing.xl,
          borderRadius: radius.block,
          backgroundColor: colors.bg.default,
        },
        style,
      ]}
    >
      <Badge tone="warning" size="sm" label={statusLabel} testID={id('status')} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <ModuleIcon module={module} variant="illustration" size={DRAWING} label={null} testID={id('module')} />
        <View style={{ flex: 1 }}>
          <Text variant="labelXlStrong" color="strong" numberOfLines={1} testID={id('title')}>
            {title}
          </Text>
          <Text variant="bodySm" color="subtle" testID={id('where')}>
            {where}
          </Text>
        </View>
      </View>
      <ProgressBar steps={steps} done={done} accessibilityLabel={`${title}, ${where}`} testID={id('progress')} />
      <Button variant="secondary" size="md" icon="plus" label={resumeLabel} onPress={onResume} fullWidth testID={id('resume')} />
    </View>
  )
}
