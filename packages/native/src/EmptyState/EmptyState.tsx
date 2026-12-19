import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { Text } from '../Text/Text'
import { Button } from '../Button/Button'
import { IconTile } from '../IconTile/IconTile'
import type { IconName } from '../Icon/registry'

/**
 * Why the screen is empty — Figma's « Cas ». It picks the tile's tone and glyph and the action's
 * weight: nothing yet (create — primary), all done (no action), no result (undo the search —
 * secondary), offline (« Réessayer » — secondary, and say the work is kept on the phone).
 */
export type EmptyStateKind = 'empty' | 'done' | 'noResults' | 'offline'

export interface EmptyStateAction {
  label: string
  onPress: () => void
  /** A glyph before the words: `plus` to create, `refresh-cw` to retry (Figma). */
  icon?: IconName
}

interface Common {
  title: string
  description?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

export type EmptyStateProps = Common &
  (
    | {
        /** In a block that keeps its title: the screen's recipe at the block's size, no action. */
        variant: 'block'
        kind?: never
        /** What the block holds (`user` for producers, `clock` for a history); `list-checks` by default. */
        icon?: IconName
        action?: never
      }
    | {
        /** A whole screen: a tile, a title, a sentence, centred. */
        variant?: 'screen'
        kind?: EmptyStateKind
        /** The glyph of `empty` (the others carry their own). */
        icon?: IconName
        /** Not for `done`: there is nothing to do. */
        action?: EmptyStateAction
      }
  )

const KIND_GLYPH: Record<Exclude<EmptyStateKind, 'empty'>, IconName> = {
  done: 'circle-check',
  noResults: 'search',
  offline: 'wifi-off',
}

/**
 * What a place says when it holds nothing (Figma « État vide » 43:424; Mobbin, 36 screens, 3 Dec.)
 * — the web's `EmptyState`, HIG's « content unavailable ».
 *
 * `block` — in a block that keeps its title: the screen at the block's size (benchmark of 19 Dec.,
 * 27 screens, track A — Revolut Business draws one card for both). The block's white card
 * (`radius.block`), a `lg` tile naming what the block holds, what is missing, then what will appear
 * here (« Une visite commencée et laissée apparaîtra ici. »), centred. No action: it is already on
 * the page, in the block's title or below it.
 *
 * `screen` — a round tile, a title, a sentence, centred; the action depends on `kind`. The title and
 * the sentence are the product's.
 */
export function EmptyState(props: EmptyStateProps) {
  const { title, description, testID, style } = props
  const { colors, spacing, radius } = useTheme()

  if (props.variant === 'block') {
    return (
      <View
        testID={testID}
        style={[
          {
            alignItems: 'center',
            backgroundColor: colors.bg.default,
            borderRadius: radius.block,
            paddingVertical: spacing['3xl'],
            paddingHorizontal: spacing.xl,
            gap: spacing.lg,
          },
          style,
        ]}
      >
        <IconTile size="lg" icon={props.icon ?? 'list-checks'} testID={testID ? `${testID}-tile` : undefined} />
        <View style={{ alignSelf: 'stretch', gap: spacing.xs }}>
          <Text variant="labelLgStrong" color="strong" style={{ textAlign: 'center' }} testID={testID ? `${testID}-title` : undefined}>
            {title}
          </Text>
          {description ? (
            <Text variant="bodySm" color="subtle" style={{ textAlign: 'center' }} testID={testID ? `${testID}-description` : undefined}>
              {description}
            </Text>
          ) : null}
        </View>
      </View>
    )
  }

  const kind = props.kind ?? 'empty'
  const action = kind === 'done' ? undefined : props.action
  const tile =
    kind === 'done' ? (
      <IconTile size="xl" tone="success" testID={testID ? `${testID}-tile` : undefined} />
    ) : (
      <IconTile size="xl" icon={kind === 'empty' ? (props.icon ?? 'list-checks') : KIND_GLYPH[kind]} testID={testID ? `${testID}-tile` : undefined} />
    )

  return (
    <View
      testID={testID}
      style={[{ alignItems: 'center', paddingVertical: spacing['4xl'], paddingHorizontal: spacing['5xl'], gap: spacing.lg }, style]}
    >
      {tile}
      <Text variant="headingMd" color="strong" accessibilityRole="header" style={{ textAlign: 'center' }} testID={testID ? `${testID}-title` : undefined}>
        {title}
      </Text>
      {description ? (
        <Text variant="bodyMd" color="subtle" style={{ textAlign: 'center' }} testID={testID ? `${testID}-description` : undefined}>
          {description}
        </Text>
      ) : null}
      {action ? (
        <View style={{ paddingTop: spacing.sm }}>
          <Button
            variant={kind === 'empty' ? 'primary' : 'secondary'}
            size="md"
            label={action.label}
            icon={action.icon}
            onPress={action.onPress}
            testID={testID ? `${testID}-action` : undefined}
          />
        </View>
      ) : null}
    </View>
  )
}
