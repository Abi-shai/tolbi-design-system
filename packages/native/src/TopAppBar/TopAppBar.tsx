import { Animated, Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { Avatar, type AvatarHue } from '../Avatar/Avatar'
import { Icon } from '../Icon/Icon'
import { IconButton } from '../IconButton/IconButton'
import { ProgressBar } from '../ProgressBar/ProgressBar'
import { Text } from '../Text/Text'
import { useSafeInsets } from '../internal/useSafeInsets'
import { useFadedColor } from '../internal/useFadedColor'
import { SwapTransition } from '../SwapTransition/SwapTransition'
import { useTheme } from '../theme/ThemeProvider'

/** The organisation the user works for, on the home header. */
export interface TopAppBarOrganisation {
  name: string
  /** ONE letter, its distinctive word's (« Coopérative de Thiès » → T). */
  initial: string
  /** Its hue, from its id — never from its name. */
  hue?: AvatarHue
}

interface Common {
  /** The network decides the band: green online, grey offline — the state reads before a word does. */
  offline?: boolean
  /**
   * The status bar's height. Unset, the band reads it from the app's `SafeAreaProvider` (the safe
   * area's top) — set it only to force another value. The band runs under the system's status bar,
   * which the kit does not draw: the product sets it to light content.
   */
  topInset?: number
  onlineLabel?: string
  offlineLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

export interface TopAppBarHomeProps extends Common {
  variant: 'home'
  organisation: TopAppBarOrganisation
  /** The organisation opens the switcher. */
  onOrganisationPress?: () => void
  onSettingsPress?: () => void
  settingsLabel?: string
  /** Under « Pas connecté à internet » on the home page: what the user can still do. */
  offlineHint?: string
}

export interface TopAppBarPageProps extends Common {
  variant: 'page'
  title: string
  /** A line under the title (« Question 3 sur 8 »). */
  description?: string
  /** A sequence's progress, under the row, full width. */
  progress?: { steps: number; done: number; label?: string }
  onBack?: () => void
  backLabel?: string
  /**
   * Where the network is said. `line` (default): « Connecté à internet » under the row, as on the
   * home page. `icon`: the wifi alone at the row's end — for the inner pages, where the band gives
   * its height back to the content (Figma « En-tête », 517:17345 / 518:17657).
   */
  network?: 'line' | 'icon'
  /** The ✕ at the row's end, after the network: leaves the whole flow. Its presence draws it. */
  onClose?: () => void
  closeLabel?: string
}

export interface TopAppBarFlowProps extends Omit<Common, 'offline' | 'onlineLabel' | 'offlineLabel'> {
  /**
   * A full-screen passage with steps — the sign-up first (Figma « Haut d'onboarding » 340:4682): no
   * band, no title, no network; « Retour », the progress, « Quitter ».
   */
  variant: 'flow'
  /**
   * The passage's progress, between the two controls — the kit's segmented `ProgressBar`, one
   * segment per step (the sign-up: Numéro, Code SMS, Votre compte, Code PIN, GPS, Caméra,
   * Organisation). Absent: no bar, its place kept, so nothing moves between a screen with a step and
   * one without.
   */
  progress?: { steps: number; done: number; label?: string }
  /** Back one screen. Absent: no arrow, its place kept. */
  onBack?: () => void
  backLabel?: string
  /** The ✕: leaves the passage — the product asks first (« Quitter l'inscription ? »). Absent: its place kept. */
  onClose?: () => void
  closeLabel?: string
  /** While the screen waits (a code being checked): both controls greyed and off, the progress kept. */
  waiting?: boolean
}

export type TopAppBarProps = TopAppBarHomeProps | TopAppBarPageProps | TopAppBarFlowProps

/** Figma « En-tête » 12:307: the organisation 56, the network's box 44; glyphs 24 at 2.5, the network's 20. */
const HOME_CONTROL = 56
const BACK = 44
const GLYPH = 24
const NETWORK_GLYPH = 20
/** Figma « Haut d'onboarding » 340:4682: a 52 row, 4 above, 8 at the sides; an absent control keeps its 48. */
const FLOW_ROW = 52
const FLOW_TARGET = 48

/**
 * The app's header — Material 3's « top app bar », HIG's navigation bar (Figma « En-tête » 12:307).
 * A band that runs under the status bar, `bg.header` (the brand's solid green) online and
 * `bg.headerOffline` (grey) offline, its words in `text.onBrandSolid` and its controls on a 14 %
 * white (`bg.headerControl`, 24 % under the finger). Its glyph controls are the kit's `IconButton`
 * (`tonal`: settings `lg`, back and ✕ `sm`, `standard` `md` in `flow`), never a redrawn one.
 *
 * Two forms. `home`: the organisation — its tile (which takes its white ring on the band), its name in
 * `labelXlStrong`, a chevron that opens the switcher — and the settings; **no bell**, the notifications
 * live behind the settings (the owner, 20 Dec.), so the organisation keeps its name. `page`: the back button, the
 * title in `headingXl` (two lines at most, then cut — track A of 20 Dec.), an optional description in
 * `bodyMd` `text.onHeaderSubtle`, an optional progress (`ProgressBar` `header`). **The bar carries no
 * action** (track B of 20 Dec.): it says where one is; what one can do — « Ouvrir TOLBI xAI » — lives
 * in the page, as the web took Tolbi AI out of its bar (ADR-0070). Under both, the network's line: online, the wifi and « Connectée
 * à internet »; offline, the wifi-off in the subtle ink and « Pas connecté à internet », with the
 * reassurance on the home page.
 *
 * Margins 16; 4 above the row, 12 under it, 12 under the progress, 12 under the network line — 16
 * on an offline page, as Figma draws it. 12 between the back (or the organisation) and the text.
 *
 * Leaving the home page for an inner page, the band shrinks (`network="icon"`, Figma 517:17345 /
 * 518:17657): no network line, the wifi — or the wifi-off in the subtle ink — sits at the row's end
 * in a 44 box with no ground (it is a state, not a control), then the optional ✕ (`onClose`) on the
 * same 14 % ground as the back. The band is the row alone under the status bar: 60.
 *
 * `flow` is the third form, for a full-screen passage with steps — the sign-up first: **no band**
 * (the bar sits on the screen's ground, under the status bar all the same), « Retour » and
 * « Quitter » as `IconButton`s `standard` (round 48, no ground, `text.strong`), and between
 * them the kit's **segmented** `ProgressBar`. A 52 row, 4 above, 8 at the sides. Waiting keeps the
 * progress and greys and disables both controls (`text.disabled`). It replaces `OnboardingTopBar`:
 * one bar, three forms (HIG's navigation bar, Material 3's top app bar), and one progress for the kit.
 */
export function TopAppBar(props: TopAppBarProps) {
  if (props.variant === 'flow') return <FlowBar {...props} />
  return <BandBar {...props} />
}

function FlowBar({ progress, onBack, backLabel = 'Retour', onClose, closeLabel = 'Quitter', waiting = false, topInset, testID, style }: TopAppBarFlowProps) {
  const safe = useSafeInsets()
  const { spacing } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const target = (icon: 'arrow-left' | 'x', label: string, onPress: (() => void) | undefined, part: string) =>
    onPress ? (
      <IconButton testID={id(part)} icon={icon} label={label} onPress={onPress} disabled={waiting} />
    ) : (
      <View testID={id(part)} style={{ width: FLOW_TARGET, height: FLOW_TARGET }} />
    )

  return (
    <View testID={testID} style={[{ paddingTop: topInset ?? safe.top }, style]}>
      <View
        testID={id('row')}
        style={{ flexDirection: 'row', alignItems: 'center', height: FLOW_ROW, paddingTop: spacing.xs, paddingHorizontal: spacing.md }}
      >
        {target('arrow-left', backLabel, onBack, 'back')}
        <View testID={id('progress')} style={{ flex: 1 }}>
          {progress ? <ProgressBar steps={progress.steps} done={progress.done} accessibilityLabel={progress.label} testID={id('progress-bar')} /> : null}
        </View>
        {target('x', closeLabel, onClose, 'close')}
      </View>
    </View>
  )
}

function BandBar(props: TopAppBarHomeProps | TopAppBarPageProps) {
  const safe = useSafeInsets()
  // Both in the masculine: it is the phone that is connected (the owner, 20 Dec.).
  const { offline = false, topInset = safe.top, onlineLabel = 'Connecté à internet', offlineLabel = 'Pas connecté à internet', testID, style } = props
  const { colors, spacing, control, typography, motion } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  // The band turns when the network changes, over `moderate` (ADR-0265) — the state reads before a word does.
  const band = useFadedColor(offline ? colors.bg.headerOffline : colors.bg.header, motion.duration.moderate, motion.easing.default)
  const ink = colors.text.onBrandSolid
  const control14 = { backgroundColor: colors.bg.headerControl, alignItems: 'center', justifyContent: 'center' } as const
  const hint = props.variant === 'home' && offline ? (props.offlineHint ?? 'Vous pouvez continuer à travailler') : undefined
  const networkIcon = props.variant === 'page' && props.network === 'icon'
  const networkLabel = offline ? offlineLabel : onlineLabel
  const networkInk = offline ? colors.text.onHeaderSubtle : ink

  return (
    <Animated.View testID={testID} style={[{ backgroundColor: band, paddingTop: topInset }, style]}>
      <View
        testID={id('row')}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingTop: spacing.xs, paddingBottom: spacing.lg, paddingHorizontal: spacing.xl }}
      >
        {props.variant === 'home' ? (
          <>
            <Pressable
              testID={id('organisation')}
              onPress={props.onOrganisationPress}
              accessibilityRole="button"
              accessibilityLabel={props.organisation.name}
              style={({ pressed }) => [
                control14,
                pressed ? { backgroundColor: colors.bg.headerControlHover } : null,
                {
                  flex: 1,
                  flexDirection: 'row',
                  justifyContent: 'flex-start',
                  gap: spacing.lg,
                  height: HOME_CONTROL,
                  // Figma's 14: a 48 control's curve, kept on the 56 tile so the band's two controls match.
                  borderRadius: control.radius.md,
                  paddingLeft: spacing.md,
                  paddingRight: spacing.lg,
                },
              ]}
            >
              <Avatar initials={props.organisation.initial} hue={props.organisation.hue ?? 'blue'} shape="square" size={40} ring testID={id('avatar')} />
              <Text variant="labelXlStrong" numberOfLines={1} style={{ flex: 1, color: ink }} testID={id('name')}>
                {props.organisation.name}
              </Text>
              <Icon name="chevron-down" size={GLYPH} weight={2.5} color={ink} />
            </Pressable>
            <IconButton
              testID={id('settings')}
              variant="tonal"
              size="lg"
              icon="settings"
              label={props.settingsLabel ?? 'Paramètres'}
              onPress={props.onSettingsPress}
            />
          </>
        ) : (
          <>
            <IconButton
              testID={id('back')}
              variant="tonal"
              size="sm"
              icon="arrow-left"
              label={props.backLabel ?? 'Retour'}
              onPress={props.onBack}
            />
            <View style={{ flex: 1 }}>
              {/* A long title takes two lines, then is cut (track A of 20 Dec.: « ID · Identité numérique agricole »). */}
              <Text variant="headingXl" numberOfLines={2} accessibilityRole="header" style={{ color: ink }} testID={id('title')}>
                {props.title}
              </Text>
              {props.description ? (
                <Text variant="bodyMd" color="onHeaderSubtle" testID={id('description')}>
                  {props.description}
                </Text>
              ) : null}
            </View>
            {networkIcon ? (
              <View
                testID={id('network')}
                accessible
                accessibilityRole="image"
                accessibilityLabel={networkLabel}
                accessibilityLiveRegion="polite"
                style={{ width: BACK, height: BACK, alignItems: 'center', justifyContent: 'center' }}
              >
                <SwapTransition swapKey={offline ? 'off' : 'on'} mode="overlap">
                  <Icon name={offline ? 'wifi-off' : 'wifi'} size={GLYPH} weight={2.5} color={networkInk} testID={id('network-glyph')} />
                </SwapTransition>
              </View>
            ) : null}
            {props.onClose ? (
              <IconButton
                testID={id('close')}
                variant="tonal"
                size="sm"
                icon="x"
                label={props.closeLabel ?? 'Fermer'}
                onPress={props.onClose}
              />
            ) : null}
          </>
        )}
      </View>
      {props.variant === 'page' && props.progress ? (
        <View testID={id('progress')} style={{ paddingHorizontal: spacing.xl, paddingBottom: spacing.lg }}>
          <ProgressBar surface="header" steps={props.progress.steps} done={props.progress.done} accessibilityLabel={props.progress.label} />
        </View>
      ) : null}
      {networkIcon ? null : (
        <View
          testID={id('network')}
          accessibilityLiveRegion="polite"
          style={{
            flexDirection: 'row',
            alignItems: hint ? 'flex-start' : 'center',
            gap: spacing.md,
            paddingHorizontal: spacing.xl,
            paddingBottom: offline && props.variant === 'page' ? spacing.xl : spacing.lg,
          }}
        >
          {/* The words hand over when the network changes (ADR-0026); the band's height steps while
              nothing is seen, between the two. */}
          <SwapTransition swapKey={offline ? 'off' : 'on'} style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: hint ? 'flex-start' : 'center', gap: spacing.md }}>
              {/* With two lines, the glyph sits on the first: a 24 box, the line's height. */}
              <View style={{ height: typography.labelLgStrong.lineHeight, justifyContent: 'center' }}>
                <Icon name={offline ? 'wifi-off' : 'wifi'} size={NETWORK_GLYPH} weight={2.5} color={networkInk} testID={id('network-glyph')} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="labelLgStrong" style={{ color: ink }} testID={id('network-label')}>
                  {networkLabel}
                </Text>
                {hint ? (
                  <Text variant="bodySm" color="onHeaderSubtle" testID={id('network-hint')}>
                    {hint}
                  </Text>
                ) : null}
              </View>
            </View>
          </SwapTransition>
        </View>
      )}
    </Animated.View>
  )
}
