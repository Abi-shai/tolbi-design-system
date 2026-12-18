import type { StorybookConfig } from '@storybook/react-native-web-vite'

/**
 * The mobile catalogue (ADR-0264 §4): React Native components rendered through
 * react-native-web, so the catalogue opens in a browser beside the web one. What the
 * web renders wrongly — Android font files, `boxShadow`, Dynamic Type — is the Expo
 * app's job, later.
 */
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.tsx', '../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-essentials'],
  framework: {
    name: '@storybook/react-native-web-vite',
    options: {},
  },
  core: { disableTelemetry: true },
}

export default config
