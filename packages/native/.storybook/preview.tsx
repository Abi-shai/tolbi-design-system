import type { Preview } from '@storybook/react'
import { useEffect } from 'react'
import { View } from 'react-native'
import { ThemeProvider, useTheme } from '../src'
import './fonts'

/** The story's ground: the theme's own `bg.default`, so dark mode is the product's dark mode. */
function Ground({ children }: { children: React.ReactNode }) {
  const theme = useTheme()
  // The page behind the story too, or a short story in dark mode sits on a white page.
  useEffect(() => {
    document.body.style.backgroundColor = theme.colors.bg.default
  }, [theme])
  return <View style={{ backgroundColor: theme.colors.bg.default, padding: theme.spacing.xl, minHeight: '100%' }}>{children}</View>
}

const preview: Preview = {
  // ADR-0093: every component gets a Docs page; a piece with nothing to document opts out.
  tags: ['autodocs'],

  globalTypes: {
    theme: {
      description: 'Colour mode',
      defaultValue: 'light',
      toolbar: {
        title: 'Mode',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },

  decorators: [
    (Story, context) => (
      <ThemeProvider mode={context.globals.theme === 'dark' ? 'dark' : 'light'}>
        <Ground><Story /></Ground>
      </ThemeProvider>
    ),
  ],

  parameters: {
    layout: 'fullscreen',
    options: {
      // Inline, as in the web catalogue: Storybook reads it statically (ADR-0007, ADR-0093).
      storySort: {
        order: [
          'Foundations', ['Color', 'Typography', 'Motion'],
          'Actions',
          'Données',
          'Étiquettes',
          'Feedback & chargement',
          'Identité & média',
          'Mouvement',
          'Navigation',
          'Saisie',
          'Structure',
          'Superposition',
        ],
      },
    },
  },
}

export default preview
