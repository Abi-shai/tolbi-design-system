import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { Button, type ButtonSize, type ButtonVariant } from './Button'
import { Text } from '../Text/Text'
import { icons, type IconName } from '../Icon/registry'

const variants: ButtonVariant[] = ['primary', 'secondary', 'text', 'danger-secondary', 'danger']
const sizes: ButtonSize[] = ['lg', 'md', 'sm']

const meta: Meta<typeof Button> = {
  title: 'Actions/Button',
  component: Button,
  // wip (ADR-0093): drawn in Figma (Bouton, 10:248) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'Le bouton mobile — HIG « Buttons », Material 3 « Buttons ». **Un seul `primary` par écran.** ' +
          '`lg` 56 en pied d’écran, pleine largeur ; `md` 48 dans une carte ; `sm` 36 dessiné, touché sur 48, ' +
          'dans une ligne ou une bande. `text` va ailleurs, toujours avec son chevron. ' +
          '`danger` (aplat rouge) confirme, ou « Annuler » pendant une mesure ; `danger-secondary` (teinte + filet) ' +
          'pour une action destructrice qui ne confirme pas. En chargement, la largeur tient et le nom reste.',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    icon: { control: 'select', options: [undefined, ...(Object.keys(icons) as IconName[])] },
  },
  args: { label: 'Nouvelle visite', variant: 'primary', size: 'md', icon: 'plus' },
}
export default meta

type Story = StoryObj<typeof Button>

export const Playground: Story = {}

/** Le composant Figma, ligne pour ligne : chaque style dans ses tailles, au repos, désactivé, en chargement. */
export const Matrix: Story = {
  render: (args) => (
    <View style={{ gap: 24 }}>
      {variants.map((variant) => (
        <View key={variant} style={{ gap: 8 }}>
          <Text variant="labelMdStrong" color="subtle">{variant}</Text>
          {(variant === 'danger' ? (['lg'] as ButtonSize[]) : variant === 'text' ? (['md', 'sm'] as ButtonSize[]) : sizes).map((size) => (
            <View key={size} style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
              <Button {...args} variant={variant} size={size} />
              <Button {...args} variant={variant} size={size} disabled />
              <Button {...args} variant={variant} size={size} loading />
            </View>
          ))}
        </View>
      ))}
    </View>
  ),
}

/** En pied d’écran : `lg`, pleine largeur. */
export const FullWidth: Story = {
  args: { size: 'lg', fullWidth: true },
  render: (args) => (
    <View style={{ width: 328, gap: 12 }}>
      <Button {...args} />
      <Button {...args} variant="secondary" label="Plus tard" icon={undefined} />
    </View>
  ),
}
