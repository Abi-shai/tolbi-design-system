import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '../theme/ThemeProvider'
import { Text } from '../Text/Text'
import { Button } from '../Button/Button'
import { IconTile } from '../IconTile/IconTile'
import type { IconName } from '../Icon/registry'
import { ModuleIcon } from '../ModuleIcon/ModuleIcon'
import type { ModuleName } from '../ModuleIcon/registry'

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
        /**
         * Why the block is empty. It picks the tile's glyph only (`search`, `wifi-off`, `circle-check`):
         * a block's tile is neutral (`IconTile lg` says « what », never « how is it going »).
         */
        kind?: EmptyStateKind
        /** The glyph of `empty` — what the block holds (`user` for producers, `clock` for a history); `list-checks` by default. */
        icon?: IconName
        /**
         * `false` when the block is already a card (a history with « Voir tout » at its foot): no white
         * ground, no curve — one card, not a card in a card. Its insides do not move.
         */
        framed?: boolean
        /** `map` when the block sits on a map: the map's glass edge and shadows, as `Callout`'s. */
        surface?: 'page' | 'map'
        module?: never
        action?: never
      }
    | {
        /** A whole screen: a tile, a title, a sentence, centred. */
        variant?: 'screen'
        kind?: EmptyStateKind
        framed?: never
        surface?: never
        /** The glyph of `empty` (the others carry their own). */
        icon?: IconName
        /**
         * `empty` only: the module's drawing in black and white instead of the tile — a module's screen
         * that holds nothing yet (« Vous n’avez pas encore fait de collecte » under Collect's drawing,
         * Figma 1049:6039). 44, decoration: the title says what is missing. Takes `icon`'s place.
         */
        module?: ModuleName
        /** Not for `done`: there is nothing to do. */
        action?: EmptyStateAction
      }
  )

/** The module's drawing on an empty screen, as Figma draws it (1049:6039). */
const MODULE_SIGN = 44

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
 * the page, in the block's title or below it. `kind` picks the tile's glyph as on a screen — a
 * search with no result in a titled block is `kind="noResults"` — but the tile stays neutral.
 * `framed={false}` drops the white card when the block already is one; `surface="map"` gives it the
 * map's glass edge and shadows, as `Callout`'s.
 *
 * `screen` — a round tile, a title, a sentence, centred; the action depends on `kind`. The title and
 * the sentence are the product's. In a module's screen with nothing yet, `module` puts the module's
 * drawing there instead, in black and white (owner, 23 Dec.): the module says what will appear, the
 * missing colour says it is not there yet.
 */
export function EmptyState(props: EmptyStateProps) {
  const { title, description, testID, style } = props
  const { colors, spacing, radius, borderWidth, elevation } = useTheme()

  if (props.variant === 'block') {
    const blockKind = props.kind ?? 'empty'
    const framed = props.framed !== false
    const onMap = framed && props.surface === 'map'
    // A React Native border eats into the box; Figma strokes inside it.
    const edge = onMap ? borderWidth.default : 0
    return (
      <View
        testID={testID}
        style={[
          {
            alignItems: 'center',
            backgroundColor: framed ? colors.bg.default : undefined,
            borderRadius: framed ? radius.block : undefined,
            paddingVertical: spacing['3xl'] - edge,
            paddingHorizontal: spacing.xl - edge,
            gap: spacing.lg,
          },
          onMap ? { borderWidth: edge, borderColor: colors.border.mapEdge, boxShadow: elevation.mapGlass } : null,
          style,
        ]}
      >
        {/* In a block the tile is neutral: `done` keeps its glyph without its green (`IconTile lg`). */}
        <IconTile
          size="lg"
          icon={blockKind === 'empty' ? (props.icon ?? 'list-checks') : KIND_GLYPH[blockKind]}
          testID={testID ? `${testID}-tile` : undefined}
        />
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
    ) : kind === 'empty' && props.module ? (
      <ModuleIcon module={props.module} variant="illustration" size={MODULE_SIGN} monochrome label={null} testID={testID ? `${testID}-module` : undefined} />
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
