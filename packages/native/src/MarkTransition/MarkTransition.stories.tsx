import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { MarkTransition } from './MarkTransition'
import { Icon } from '../Icon/Icon'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof MarkTransition> = {
  title: 'Mouvement/MarkTransition',
  component: MarkTransition,
  // wip (ADR-0093): ported in ADR-0265 lot 2; no screen of the app has used it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Une marque qui confirme — une coche, la pastille d’un bouton radio, une étape terminée — « tamponne » : ' +
          'elle part de 60 % et apparaît en fondu sur `quick`, puis s’en va sur `exit`. Plus petite et plus rapide ' +
          'qu’une surface : une marque confirme, une surface arrive. Ce qui est là à l’ouverture ne tamponne pas.',
      },
    },
  },
}
export default meta

/** Touch the row: the check stamps in, and leaves. */
export const Coche: StoryObj<typeof MarkTransition> = {
  render: function Coche() {
    const { colors, spacing, control } = useTheme()
    const [on, setOn] = useState(false)
    return (
      <Pressable
        onPress={() => setOn((v) => !v)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, height: control.height.md, paddingHorizontal: spacing.lg, backgroundColor: colors.bg.default, borderRadius: control.radius.md, alignSelf: 'flex-start' }}
      >
        <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
          <MarkTransition show={on}>
            <Icon name="check" size={20} weight={2.5} color={colors.text.brand} />
          </MarkTransition>
        </View>
        <Text variant="labelLg">Passage 1</Text>
      </Pressable>
    )
  },
}
