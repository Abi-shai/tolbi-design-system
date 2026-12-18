import { addons } from '@storybook/manager-api'
import theme from '../../web/.storybook/theme'

// The web catalogue's chrome, so the two read as one system; only the title changes.
addons.setConfig({ theme: { ...theme, brandTitle: 'Tolbi Mobile Design System' } })
