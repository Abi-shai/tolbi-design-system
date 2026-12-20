import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Animated,
  Modal,
  PanResponder,
  ScrollView,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native'
import { ActionFooter, type ActionFooterProps } from '../ActionFooter/ActionFooter'
import { BottomSheetHeader, type BottomSheetHeaderAction } from '../BottomSheetHeader/BottomSheetHeader'
import { useReducedMotion } from '../internal/useReducedMotion'
import { curve, nativeDriver, travel } from '../internal/motion'
import { SafeInsetsTaken, useSafeInsets } from '../internal/useSafeInsets'
import { useTheme } from '../theme/ThemeProvider'

/**
 * `content` — the sheet takes the height of what it shows (up to `tall`); `tall` — it rises to 52 from
 * the top of the screen at once, the content scrolls and the footer stays. A long list with a search
 * is `tall` from the start.
 */
export type BottomSheetHeight = 'content' | 'tall'

export interface BottomSheetProps {
  visible: boolean
  /** The three ways out — the ✕, the system's back, a drag down — all call it; the product hides the sheet. */
  onClose: () => void
  title: string
  /** White cards and `ListGroup`s, laid 16 from the edges, 12 apart. */
  children: ReactNode
  height?: BottomSheetHeight
  /**
   * The actions, `ActionFooter`'s own. None when a touch is enough (a choice that applies, a long
   * list, a menu); one to confirm; two for a destruction (danger + Annuler) or a warning.
   */
  footer?: Omit<ActionFooterProps, 'fade'>
  /** Level 2: back one level, the ✕ still closes everything. */
  onBack?: () => void
  action?: BottomSheetHeaderAction
  closeLabel?: string
  /** The object the title is about, under it in the header (« Urée · Étape 1 sur 3 »). */
  description?: string
  /** The back arrow's name, passed to the header (« Retour » by default) — for the app's i18n. */
  backLabel?: string
  /** The handle's name, passed to the header (« Poignée de la feuille » by default) — for the app's i18n. */
  handleLabel?: string
  /** Off only on a sheet that must not be dragged away: no handle, no drag. */
  draggable?: boolean
  /**
   * The system bar's height — the only part of the sheet the phone decides. Unset, read from the app's
   * `SafeAreaProvider` (the safe area's bottom); set it only to force another value.
   */
  bottomInset?: number
  testID?: string
}

/** Figma: a tall sheet stops 52 from the top of the screen, which stays in view. */
const TOP_GAP = 52
/** The foot's 26 (`ActionFooter`'s): the content takes it when there is no footer. */
const FOOT = 26
/** A drag past a quarter of the sheet, or a flick, closes it. */
const CLOSE_FRACTION = 0.25
/** The sheet pads its own foot by the system bar: what it holds does not pay it again. */
const TAKEN = { bottom: 0 }
const CLOSE_VELOCITY = 1

/**
 * **The** bottom sheet (Figma « Feuille du bas » 188:1146, validated 10 Dec.) — Material 3's bottom
 * sheet, HIG's sheet. Attached to the bottom, top corners `radius.sheet` (24), on `bg.ground` (the
 * pages' grey) over a `bg.scrim` veil (gray 900 at 40 %). Three pieces, all reused:
 * `BottomSheetHeader`, the content, `ActionFooter`.
 *
 * Built on React Native alone — `Modal`, `Animated`, `PanResponder` — so the kit takes no
 * dependency. The system's back reaches the sheet through `Modal`'s `onRequestClose` (what a
 * library sheet needs a `BackHandler` for), so it closes the sheet and never the screen behind.
 * The drag is the header's (handle and title line); the content scrolls. The veil does not close the
 * sheet — Figma names three ways out, and it is not one of them.
 *
 * The sheet **travels on a spring** (`motion.spring.default`, ADR-0265): it rises, leaves, and
 * settles back after a drag on the same spring, and a drag let go hands it the finger's speed — so
 * a flick closes it at the flick's pace, and a sheet sent back mid-travel turns round without a
 * jolt. The veil behind it is an effect and keeps its durations — in over `process` on
 * `easing.out`, out over `enter` on `easing.in`, the exit faster (ADR-0021). Under reduced motion
 * nothing travels: the sheet fades in place with the veil.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  height = 'content',
  footer,
  onBack,
  action,
  closeLabel,
  backLabel,
  handleLabel,
  description,
  draggable = true,
  bottomInset,
  testID,
}: BottomSheetProps) {
  const { colors, spacing, radius, motion } = useTheme()
  const safe = useSafeInsets()
  const foot = bottomInset ?? safe.bottom
  const { height: screen } = useWindowDimensions()
  const reduced = useReducedMotion()
  const maxHeight = screen - TOP_GAP
  const [mounted, setMounted] = useState(visible)
  const [sheetHeight, setSheetHeight] = useState(0)
  const [more, setMore] = useState(false)
  const slide = useRef(new Animated.Value(screen)).current
  const fade = useRef(new Animated.Value(0)).current
  const scroll = useRef({ y: 0, viewport: 0, content: 0 })
  // The finger's speed when a drag closed the sheet (px/s), handed to the spring that takes it away.
  const flung = useRef(0)
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)

  useEffect(() => {
    if (visible) setMounted(true)
  }, [visible])

  // In once the sheet has a height to slide from; out from wherever it is (a drag included).
  useEffect(() => {
    if (!mounted) return
    if (visible && sheetHeight === 0) return
    // The veil is an effect and keeps its durations; the sheet travels, so it takes a spring
    // (ADR-0265). Under reduced motion nothing travels: the sheet fades in place with the veil.
    const [duration, ease] = visible ? [motion.duration.process, motion.easing.out] : [motion.duration.enter, motion.easing.in]
    if (reduced) slide.setValue(0)
    const run = Animated.parallel([
      Animated.timing(fade, { toValue: visible ? 1 : 0, duration, easing: curve(ease), useNativeDriver: nativeDriver }),
      ...(reduced ? [] : [travel(slide, visible ? 0 : sheetHeight || screen, motion.spring.default, { useNativeDriver: nativeDriver, velocity: visible ? 0 : flung.current })]),
    ])
    flung.current = 0
    // Not stopped when `visible` turns: the next travel starts from the running one, speed and all.
    run.start(({ finished }) => {
      if (finished && !visible) setMounted(false)
    })
  }, [visible, mounted, sheetHeight, reduced, fade, slide, screen, motion])

  useEffect(() => () => {
    fade.stopAnimation()
    slide.stopAnimation()
  }, [fade, slide])

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => draggable && g.dy > 4 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderMove: (_, g) => slide.setValue(Math.max(0, g.dy)),
        onPanResponderRelease: (_, g) => {
          if (g.dy > sheetHeight * CLOSE_FRACTION || g.vy > CLOSE_VELOCITY) {
            flung.current = Math.max(0, g.vy * 1000)
            onClose()
          }
          // Let go short of closing: it settles back on the same spring, at the finger's speed.
          else travel(slide, 0, motion.spring.default, { useNativeDriver: nativeDriver, velocity: g.vy * 1000 }).start()
        },
      }),
    [draggable, sheetHeight, onClose, slide, motion],
  )

  const measure = () => {
    const { y, viewport, content } = scroll.current
    setMore(content - (y + viewport) > 1)
  }
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scroll.current.y = e.nativeEvent.contentOffset.y
    measure()
  }

  if (!mounted) return null

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={onClose} testID={id('modal')}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View
          testID={id('scrim')}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.bg.scrim, opacity: fade }}
        />
        <Animated.View
          testID={testID}
          accessibilityViewIsModal
          onLayout={(e: LayoutChangeEvent) => setSheetHeight(e.nativeEvent.layout.height)}
          style={{
            backgroundColor: colors.bg.ground,
            borderTopLeftRadius: radius.sheet,
            borderTopRightRadius: radius.sheet,
            maxHeight,
            height: height === 'tall' ? maxHeight : undefined,
            paddingBottom: foot,
            opacity: reduced ? fade : 1,
            transform: [{ translateY: slide }],
          }}
        >
          <BottomSheetHeader
            title={title}
            description={description}
            onClose={onClose}
            closeLabel={closeLabel}
            backLabel={backLabel}
            handleLabel={handleLabel}
            onBack={onBack}
            action={action}
            handle={draggable}
            panHandlers={draggable ? pan.panHandlers : undefined}
            testID={id('header')}
          />
          <ScrollView
            testID={id('content')}
            style={{ flexGrow: height === 'tall' ? 1 : 0, flexShrink: 1 }}
            contentContainerStyle={{ gap: spacing.lg, paddingTop: spacing.xs, paddingHorizontal: spacing.xl, paddingBottom: footer ? spacing.md : FOOT }}
            onScroll={onScroll}
            scrollEventThrottle={16}
            onLayout={(e) => {
              scroll.current.viewport = e.nativeEvent.layout.height
              measure()
            }}
            onContentSizeChange={(_, h) => {
              scroll.current.content = h
              measure()
            }}
            keyboardShouldPersistTaps="handled"
          >
            <SafeInsetsTaken.Provider value={TAKEN}>{children}</SafeInsetsTaken.Provider>
          </ScrollView>
          {footer ? (
            <SafeInsetsTaken.Provider value={TAKEN}>
              <ActionFooter {...footer} fade={more} testID={id('footer')} />
            </SafeInsetsTaken.Provider>
          ) : null}
        </Animated.View>
      </View>
    </Modal>
  )
}
