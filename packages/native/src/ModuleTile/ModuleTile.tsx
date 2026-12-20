import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { IconBadge, iconBadgeLabel, type IconBadgeKind } from '../IconBadge/IconBadge'
import { ModuleIcon } from '../ModuleIcon/ModuleIcon'
import type { ModuleName } from '../ModuleIcon/registry'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'
import { PressVeil, usePressVeil } from '../internal/PressVeil'

export interface ModuleTileSignal {
  kind: IconBadgeKind
  count?: number
}

export interface ModuleTileProps {
  module: ModuleName
  /** The name written under the drawing — the module's by default. */
  label?: string
  /**
   * The **one** thing the module has to say: the product passes the gravest (Échec › À corriger ›
   * Nouveau / Nouveauté). `failed` is the only one that tints the tile.
   */
  signal?: ModuleTileSignal
  onPress?: () => void
  testID?: string
  style?: StyleProp<ViewStyle>
}

const DRAWING = 44
const HEIGHT = 104
/** The disc sits on the drawing's top-right corner: its left edge 14 in from the drawing's right, its top 8 above the drawing (Figma 62, 8 on a 44 at 32, 16). */
const DISC_INSET = 14
const DISC_RISE = 8

/**
 * A module in the home page's grid (Figma « Tuile de module » 11:195) — a grid item, its drawing (44,
 * `illustration`: the tile is its surface) and its name in `headingSm`, 8 apart, laid on the tile's
 * foot 16 up. 104 high; its width is the column's. Corners of 6: the grid (`ModuleGrid`) rounds its outer corners,
 * as `ListGroup` does for rows. The composition never changes — what the module has to say is one
 * `IconBadge` on the drawing's corner, and `failed` alone tints the tile (`bg.errorSubtle`).
 *
 * One element to a screen reader: « Yield, 2 nouveaux ».
 */
export function ModuleTile({ module, label, signal, onPress, testID, style }: ModuleTileProps) {
  const { colors, spacing, radius, borderWidth } = useTheme()
  const press = usePressVeil(!onPress)
  const name = label ?? module
  const failed = signal?.kind === 'failed'
  const wide = signal?.kind === 'new'
  const ring = borderWidth.strong
  const said = signal ? `${name}, ${iconBadgeLabel(signal)}` : name

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={said}
      style={[
        {
          height: HEIGHT,
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: spacing.md,
          paddingBottom: spacing.xl,
          borderRadius: radius.inner,
          backgroundColor: failed ? colors.bg.errorSubtle : colors.bg.default,
        },
        style,
      ]}
    >
      <View style={{ width: DRAWING, height: DRAWING }}>
        <ModuleIcon module={module} variant="illustration" size={DRAWING} label={null} />
        {signal ? (
          <View
            testID={testID ? `${testID}-badge` : undefined}
            pointerEvents="none"
            // A word is wider than the drawing: it centres on it; a disc hangs on its corner.
            style={
              wide
                ? { position: 'absolute', top: -DISC_RISE - ring, left: -DRAWING, right: -DRAWING, alignItems: 'center' }
                : { position: 'absolute', top: -DISC_RISE - ring, left: DRAWING - DISC_INSET - ring }
            }
          >
            <IconBadge kind={signal.kind} count={signal.count} />
          </View>
        ) : null}
      </View>
      <Text variant="headingSm" color="strong" numberOfLines={1} testID={testID ? `${testID}-name` : undefined}>
        {name}
      </Text>
      <PressVeil opacity={press.opacity} radius={radius.inner} testID={testID ? `${testID}-veil` : undefined} />
    </Pressable>
  )
}
