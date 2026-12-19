# ADR-0265 — The phone's motion

**Status**: accepted (19 Dec. 2026). It extends ADR-0264 (the native kit) and keeps ADR-0002, 0021, 0023 and 0032 where
they still hold.

## Context

The native kit had **no motion guide**. Six of its 57 components animated, each on its own terms. Fifteen gave a
finger no answer at all. About twelve changed state in one frame.

The SaaS had one: eight durations named by intent, four curves, « the exit is faster than the entrance », and « a
mark confirms where a surface arrives ». The benchmark (Figma mobile file, page « 🔎 Benchmark · motion mobile »,
659:2) asked what holds on a phone. It compared M3 (read in the Compose / MDC source), Apple (HIG and SwiftUI),
Atlassian, Carbon, and the React Native libraries (Reanimated 4, `@gorhom/bottom-sheet`).

**What holds as is:**
- **The eight durations.** They fall on M3's ramp, 50–600. No source shortens a duration because the screen is
  small: the size of the change decides.
- **The exit is faster than the entrance.**
- **A mark is not a surface.**
- **« Less motion, never less content ».** This is Apple's rule. The libraries' default is the opposite: they cut
  the animation and skip the exits.

**What changes on a phone:** Apple (since iOS 17) and M3 animate what moves with **springs**. A spring follows a
finger and can be interrupted, which a fixed duration cannot.

Two questions had to be **seen moving** to be decided:
- springs or durations;
- what answers a press.

Both were filmed on a test bench driven by a virtual clock, so every track played the same scenario frame by frame,
with the kit's real components. The tracks are in section 6 of 659:2, in real time and at a quarter speed. The owner
took the recommendation on both.

## Decisions

### 1. What travels takes a spring; what changes keeps a duration

A thing whose **place** moves takes a spring: a segment's thumb, a sheet, later a switch's knob. A colour, an opacity
or a mark keeps the SaaS's durations and curves. This is M3's own split, `spatial` against `effects`.

The thumb filmed on track A (durations) shows why. When the user changes their mind mid-travel, a duration restarts
**from rest**, and its speed drops to zero in one frame. A spring turns round at the speed it had.

Two springs, M3's standard spatial ones. Both are written as a designer writes them and resolved for
`Animated.spring`:

| Token | Damping ratio / stiffness | `damping` (2ζ√k) | For |
| --- | --- | --- | --- |
| `motion.spring.fast` | 0.9 / 1400 | 67.35 | what travels inside a control (≈ 200 ms) |
| `motion.spring.default` | 0.9 / 700 | 47.62 | what travels across part of the screen (≈ 300 ms) |

- **No bounce.** Track C, M3 Expressive (0.6 / 800 and 0.8 / 380), visibly overshot. That reads as playful in a
  field app.
- The ratio is 0.9, not 1, so the spring settles sooner.
- A third spring (M3's `slow`, full screen) waits for a full-screen consumer.

The springs are **native only**, in `src/motion/spring.native.json`. `native.mjs` converts them with `toSpring()`,
which refuses anything but `{ dampingRatio, stiffness }`. The web has nothing that travels under a finger.

**Two details are easy to re-learn:**
- **A travel is never `stop()`ped before the next one on the same value.** Animated hands a running spring's
  velocity to the next spring, and a stopped spring hands on nothing. The jolt comes back, and a test measures it.
- **A drag let go passes its speed**, in units per **second**. `PanResponder`'s `vy` is per millisecond, hence
  `vy * 1000`. A sheet flicked shut leaves at the flick's pace; a sheet let go short of closing settles back from
  it.

`internal/motion.ts` carries this as `travel()`. A travel is at rest within half a pixel.

**Applied:**
- `SegmentedControl`'s thumb takes `spring.fast`.
- `BottomSheet` takes `spring.default`: rising, leaving, and settling back after a drag.
- The sheet's veil is an effect, so it keeps `process` / `easing.out` in and `enter` / `easing.in` out.
- The loops keep their periods: `Spinner`, and the wave in `PinDots`.
- `VerificationCode`'s shake keeps its duration. It is a signal, not a place.

### 2. A press takes one veil, the same everywhere

Three tracks were filmed:
- **A**, a veil;
- **B**, Android's ripple, imitated;
- **C**, a veil plus a press-in to 0.97.

The choice is **A**. It is the veil `IconButton` and the rows already used. B is Android's own and would imitate it on
iOS. C moves every row on every touch.

`internal/PressVeil` holds it:
- `usePressVeil(disabled)` gives a `Pressable` its `onPressIn` / `onPressOut`.
- `<PressVeil>` draws `bg.veilHover` over the element, clipped to its curve. With `outset` it covers the element's
  border, or reaches past a link's words without moving them.
- It comes in over **`instant`** (50 ms) and leaves over **`quick`** (100 ms). With a state switch, a tap too short
  to see would show nothing.
- It is an opacity on the native driver, so reduced motion keeps it as it is.
- It is never a name: `pointerEvents="none"`, hidden from the reader.

Applied to the fifteen components that gave no answer to a press, and to `ListItem`'s row (only its radio answered):
- **Rows and tiles:** `ActivityRow`, `ListItem`, `ModuleTile`, `BasemapTile` (on its picture).
- **Boxes you choose in:** `Chip`, `DropdownField`, `PhoneField`'s country.
- **Controls:** `MapButton`, `ShutterButton` (on its disc), `SegmentedControl`'s segments (never the chosen one,
  because touching it does nothing).
- **The band:** `Banner`.
- **Links:** `Callout`'s action, and the « Réessayer » of `LoadingIndicator` and `VerificationCode`.
- **Glyphs inside a field:** `TextField`'s action and `SearchField`'s clear.

**What is not veiled, on purpose:**
- **A box you type in.** `TextField`, `SearchField`, `TextArea` and `VerificationCode`'s cells already answer with
  their focus ring. This is ADR-0156's line on the phone: typed is not chosen.
- **What already has its pressed state:** `Button` and `IconButton` (validated), `KeypadKey`, and `AccountCard`'s
  « Changer ».

### 3. Reduced motion: nothing travels, nothing is lost

This is Apple's rule, written against the libraries' default (Reanimated and gorhom jump to the end and skip the
exits). Under « reduce motion »:
- **What arrives or leaves fades in place.** `BottomSheet` rises nowhere and fades with its veil. An exit still
  plays.
- **What only shows a selection is placed, not travelled.** `SegmentedControl`'s thumb is set under the chosen
  segment. A selection that jumps still says which one is on (ADR-0033).
- **An effect stays.** The veil is an opacity: it is the replacement, not what gets replaced.

A component asks for reduced motion itself (`useReducedMotion`). There is no `motion.css` on a phone.

### 4. No haptics, for now

The benchmark asked whether to double a selection (chip, segment, radio) with a `selection` vibration, and the
refused code with an error `notification`.

- It costs a dependency, `expo-haptics`.
- Apple's own rule is that haptics complement feedback and never replace it. The veil and the marks already give
  the feedback.

It is left out until a screen needs one. That decision belongs to the product, and goes in a later ADR.

## The catalogue

`Foundations/Motion` (after `Color` and `Typography`) has four stories:
- **Valeurs:** the two springs and the durations the kit reads.
- **Ressorts:** the real segment and sheet, to interrupt and to flick.
- **Appui:** real rows, chips and a tile to press.
- **Changements d’état** (lot 2): one button per change — the band, a chip, a radio, the bar and the steps, a field's
  error, the measuring card.

## Verification

- **Tokens:** `native-tokens.test.mjs` checks the two springs in `Animated.spring`'s terms (damping 67.35 / 47.62),
  checks that no spring reaches the CSS, and checks that `toSpring` refuses a missing ratio, a negative stiffness, a
  `mass` and a raw `damping`.
- **Kit:** `lot16.test.tsx`, 24 tests:
  - Each of the sixteen veiled entry points asks for `instant` in and `quick` out; fourteen of them are drawn in
    `bg.veilHover` in both modes.
  - The veil keeps to its element's curve and border.
  - Neither the chosen segment nor anything disabled is veiled.
  - The thumb travels on `spring.fast` and never on `enter`.
  - The sheet travels on `spring.default` while its veil keeps `process` / `enter`.
  - A spring sent back mid-travel keeps going forward for one frame. Stopped first, it would turn at once.
  - A drag passes its speed in units per second.
- **Mutation-checked:** the veil's `instant` → `quick` makes 16 tests fail; the thumb back on a timing makes 1 fail.

## Lot 2 — what changes keeps a duration

The web's transitions are ported where something on the phone changed state in one frame. Three primitives, exported
and in `Mouvement/` in the catalogue:

- **`MarkTransition`** (ADR-0023): a mark stamps in from `motion.scale.mark` (60 %) and fades in over `quick` /
  `easing.out`, and leaves over `exit` / `easing.in`. **What is there on mount does not stamp**: history does not
  replay. `appear` is for a component that knows the mark has just been earned. Under reduced motion it only fades.
- **`SwapTransition`** (ADR-0026): one thing hands over to another in the same place, an opacity over `quick`.
  - `sequence` (the default): out, then in. The two states rarely share a height.
  - `overlap`: the two cross in one box, for what must never be absent, such as a position on a map.
  - Nothing plays on the first render, and a swap from nothing does not wait for a leaver.
  - It is an effect, so reduced motion keeps it.
- **`RevealTransition`** (ADR-0032): what takes its place in the page opens its height over `ambient` /
  `easing.inOut`. The content follows one `enter` later, rising 6 over `considered`. Leaving, the content goes over
  `exit` while the height closes.
  - React Native has no `0fr → 1fr`. The content is measured out of flow inside the clip, the height is driven to
    it, and at rest it is in the flow again, so a content that grows is never cut.
  - Under reduced motion the space is taken at once and the content fades in place.

**Where they are applied:**

| Component | What changed in one frame | Now |
|---|---|---|
| `Chip` | the check | stamps when chosen after mount; unchosen it goes with the ground (the box changes shape, a lingering check would say the wrong thing) |
| `RadioButton` | the dot | stamps in, leaves over `exit` — the ring's box never changes. `PickerSheet`'s choice stamps during the sheet's exit |
| `ProgressBar` | a segment | fills from its start over `process` / `out`, the web bar's width transition; one value from the old count to the new; flat colours again at rest; under reduced motion the fill fades |
| `ProgressStep` | the marker | crosses in place (`overlap`), and a step just done stamps its check |
| `FormField` | the foot | opens its space over `quick` (ADR-0025: an error must not be late); the column's gap travels inside the clip; a hint turning into an error keeps the row |
| `LoadingIndicator`, `VerificationCode` | the 5 s / 15 s words | hand over in sequence; the spinner stays |
| `TopAppBar` | the band, the network | the ground turns over `moderate`; the network's words hand over, the band's height stepping while nothing is seen; the inner page's wifi crosses |
| `MeasurementCard` | the gauge, the band | the gauge glides to each new `progress` over `process` from wherever it stands; the ground turns over `moderate`; the step's words hand over |
| `LocationMarker` | the beam, the dot or arrow | crosses in place (`overlap`); the plate, which does not change, does not cross |
| `CodeCell` | the caret | blinks as the system caret: shown 500, gone 300, edges over `quick`. The 1 s is a period, not a duration (ADR-0039). Kept under reduced motion, as the system keeps it |

**Deliberately not done:**

- **No `SurfaceTransition`.** The kit's only floating surface is `BottomSheet`, which has its own spring. The port
  waits for a first consumer (ADR-0049's rule).
- **`Banner`, `Callout` and `EmptyState` do not animate their own arrival.** A component cannot tell a change from a
  screen opening. The product wraps what it shows and hides in `RevealTransition` or `SwapTransition`.
- **A text colour that turns** (a step's title, a chip's word) stays a cut. The ground or the mark beside it carries
  the change.

**What filming found** (catalogue built, sampled every frame):

- A colour or a width driven from `useEffect` shows its **new value for one frame** before travelling. The band went
  grey, then green, then faded to grey; the gauge showed its target, then its start.
- The change is now read before paint (`useLayoutEffect`) in `useFadedColor`, `ProgressBar` and the gauge. The same
  holds for `SwapTransition`'s `overlap`, whose arriver is in the tree on the render that brings it.
- Sampled after the fix:
  - the band turns over ~150 ms;
  - the check goes 0.6 → 1 over ~110 ms;
  - a segment fills over ~300 ms;
  - the field's foot opens and closes over ~100 ms;
  - the gauge glides from 107 to 215 px over ~300 ms.
  None of them jumps.

**Verification:** `lot17.test.tsx`, 20 tests, both ways: each change asks for its duration, and nothing plays on mount.
- **Mutation-checked:**
  - the mark without its scale makes 1 test fail;
  - the reveal's content without its `enter` offset makes 1 fail;
  - `overlap` played as `sequence` makes 3 fail;
  - the bar cut makes 1 fail;
  - the band cut makes 2 fail.
- **Existing tests:** five change their timing, because the 15 s words now arrive after the old ones leave (one
  `quick`, and a frame or two of the clock). `MeasurementCard`'s words now sit in their handover, still the band's
  last child.

## Still open

- **Screen transitions** are the product's navigator (React Navigation's native stack, the platform's own). The kit
  does not draw them.
- **`SurfaceTransition`** waits for a first floating surface other than the sheet.
