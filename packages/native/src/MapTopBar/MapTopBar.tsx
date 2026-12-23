import { View, type StyleProp, type ViewStyle } from 'react-native'
import type { IconName } from '../Icon/registry'
import { IconButton } from '../IconButton/IconButton'
import { SearchField, type SearchFieldProps } from '../SearchField/SearchField'
import { Text } from '../Text/Text'
import { useSafeInsets } from '../internal/useSafeInsets'
import { useTheme } from '../theme/ThemeProvider'

/** An action at one end of the bar: a glyph alone, named. */
export interface MapTopBarAction {
  icon: IconName
  /** Its name — a glyph alone says nothing to a screen reader (« Fermer », « Annuler la mesure »). */
  label: string
  onPress: () => void
}

interface Common {
  /** The action at the start (« Action à gauche »): leaving the map, cancelling a measurement. */
  leading?: MapTopBarAction
  /** The action at the end (« Action à droite »). */
  trailing?: MapTopBarAction
  /**
   * The status bar's height. Unset, the bar reads it from the app's `SafeAreaProvider`. The glass runs
   * under the system's status bar, which the kit does not draw: the product sets it to dark content.
   */
  topInset?: number
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** `Contenu=Titre` — the title centred, a description under it if given. */
export interface MapTopBarTitleProps extends Common {
  title: string
  /** A line under the title (« 12 collectes »). */
  description?: string
  search?: never
}

/** `Contenu=Recherche` — the map's search takes the room the actions leave. */
export interface MapTopBarSearchProps extends Common {
  search: Omit<SearchFieldProps, 'surface'>
  title?: never
  description?: never
}

/** `Contenu=Aucun` — the actions alone. */
export interface MapTopBarBareProps extends Common {
  title?: never
  description?: never
  search?: never
}

export type MapTopBarProps = MapTopBarTitleProps | MapTopBarSearchProps | MapTopBarBareProps

/** Figma « En-tête de carte » 767:5042: an action is `IconButton` standard 44, its slot 44. */
const SLOT = 44

/**
 * The bar over a map (Figma « En-tête de carte » 767:5042) — the web's `MapTopBar` in its vocabulary
 * (ADR-0256), Material 3's top app bar laid on a map. A band of the map controls' glass
 * (`bg.mapControl`, 72 %) with the `border.inset` rule at its foot and **no fade** — the glass and its
 * rule separate the map from the interface (Figma « Mode SIG en verre, au propre, sans fondu »,
 * 946:4423). Figma blurs what is under the glass (24); React Native has none without a native
 * module, and the glass reads without it.
 *
 * Its content is **derived from the props**: a `title` (centred, `labelLgStrong`, a `description`
 * under it in `bodySm` / `text.subtle`), a `search` (`SearchField surface="map"`, 56, 12 above and
 * below), or nothing — the actions alone. The actions are `IconButton` standard 44 at each end. With a
 * title or nothing, **an absent action keeps its place**, so the title stays centred; with a search,
 * the field runs to the edge instead.
 *
 * Only on a map. The glass is the map controls', so the words take `text.strong` — on the glass only
 * the strong text holds at the worst case (Figma's measurement).
 */
export function MapTopBar(props: MapTopBarProps) {
  const { leading, trailing, topInset, testID, style } = props
  const { colors, spacing, borderWidth } = useTheme()
  const safe = useSafeInsets()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const searching = props.search !== undefined

  const slot = (action: MapTopBarAction | undefined, part: string) =>
    action ? (
      <View testID={id(part)} style={{ width: SLOT, height: SLOT, alignItems: 'center', justifyContent: 'center' }}>
        <IconButton icon={action.icon} label={action.label} onPress={action.onPress} variant="standard" size="sm" testID={id(`${part}-button`)} />
      </View>
    ) : searching ? null : (
      // Its place kept: the title stays on the bar's centre line.
      <View testID={id(part)} style={{ width: SLOT, height: SLOT }} />
    )

  return (
    <View
      testID={testID}
      style={[
        {
          paddingTop: topInset ?? safe.top,
          backgroundColor: colors.bg.mapControl,
          borderBottomWidth: borderWidth.default,
          borderBottomColor: colors.border.inset,
        },
        style,
      ]}
    >
      <View
        testID={id('row')}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.lg,
          paddingHorizontal: spacing.xl,
          // Figma: 12 around the search, 4 around a title or the actions alone. The rule is inside the box.
          paddingTop: searching ? spacing.lg : spacing.xs,
          paddingBottom: (searching ? spacing.lg : spacing.xs) - borderWidth.default,
        }}
      >
        {slot(leading, 'leading')}
        <View testID={id('middle')} style={{ flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center' }}>
          {props.search ? (
            <SearchField {...props.search} surface="map" style={[{ alignSelf: 'stretch' }, props.search.style]} />
          ) : props.title ? (
            <View testID={id('titles')} style={{ alignSelf: 'stretch', paddingVertical: spacing.md + spacing.xxs, paddingHorizontal: spacing.xl, alignItems: 'center' }}>
              <Text testID={id('title')} variant="labelLgStrong" color="strong" numberOfLines={1} accessibilityRole="header" style={{ textAlign: 'center' }}>
                {props.title}
              </Text>
              {props.description ? (
                <Text testID={id('description')} variant="bodySm" color="subtle" numberOfLines={1} style={{ textAlign: 'center' }}>
                  {props.description}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
        {slot(trailing, 'trailing')}
      </View>
    </View>
  )
}
