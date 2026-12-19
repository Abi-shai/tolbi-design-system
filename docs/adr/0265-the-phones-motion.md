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

`Foundations/Motion` (after `Color` and `Typography`) has three stories:
- **Valeurs:** the two springs and the durations the kit reads.
- **Ressorts:** the real segment and sheet, to interrupt and to flick.
- **Appui:** real rows, chips and a tile to press.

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

## Still open

- **Lot 2, the reusable transitions.** Port `SurfaceTransition`, `MarkTransition` and `SwapTransition` (ADR-0021,
  0023, 0026), then apply them to the components that change state in one frame:
  - `Chip`'s check;
  - `RadioButton`'s dot;
  - `ProgressBar`'s segment and `ProgressStep`;
  - `FormField`'s error;
  - `LoadingIndicator`'s 5 s / 15 s;
  - `TopAppBar`'s offline band;
  - `MeasurementCard`;
  - `LocationMarker`;
  - `CodeCell`'s caret, which does not blink;
  - the arrival of `Banner`, `Callout` and `EmptyState`;
  - `PickerSheet`'s close.
- **Screen transitions** are the product's navigator (React Navigation's native stack, the platform's own). The kit
  does not draw them.
