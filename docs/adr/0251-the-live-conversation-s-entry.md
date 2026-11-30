# ADR-0251 — The live conversation's entry in the composer, and four icons

**Status**: accepted (product request, 30 Nov. 2026). Brings into the package what an unpublished local fork carried
(`0.176.0-live.1`, and before it `0.140.2-live.1`); etolbi's `design` branch is already wired to it.

## Context

etolbi receives Tolbi xAI's live voice conversation. The screen of the live conversation is the product's. Only its
**entry** belongs to the composer — the place the user asks for it — and the icons the screen draws.

## Decision

### `TolbiAiComposer`: `live`, `liveLabel`, `@live`

- **`live`** (`false` by default) shows the entry. It is **opt-in**, like `voice` (ADR-0073), for the same reason:
  a control that opens nothing is worse than none. The product sets it when it has a live conversation to open.
- The composer **only says the user asked**: a press emits `live`, with no payload. Opening, the screen and its states
  are the product's.
- **`liveLabel`** (« Parler en direct avec Tolbi AI » by default) is the control's accessible name **and** its tooltip.
- **Drawing**: `IconButton icon="audio-lines" variant="subtle" size="xs"`, **left of the microphone**, in the actions'
  row. ADR-0067 holds: nothing moves as the user types.
- It uses the microphone's wrapper (`.ds-tolbi-ai-composer__live`: `position: relative; display: inline-flex`), and
  its tooltip on hover and keyboard focus (`useDelayedTooltip`, ADR-0073's `:focus-visible` rule).
- **Disabled while an answer is coming** (`status === 'pending'`), like the microphone: nothing new can start.
- **Grey like the microphone, no brand ink.** In the fork's first try, a green wave among grey tools read as a control
  already switched on. The green stays send's (ADR-0061, amended).
- Without `live`, nothing changes.

### Four icons (ADR-0004)

| Icon | Use |
|---|---|
| `audio-lines` | the wave, the live conversation's entry |
| `mic-off` | the microphone cut during the live conversation |
| `captions` | the subtitles |
| `keyboard` | « Écrire plutôt » |

They are added to `scripts/icons.manifest.txt` and regenerated (201 → 205).

### Measured

In the `Direct` story:
- the entry is 32 × 32 at x 269, with the microphone at 305, so 4px apart, the microphone's own gap to send;
- both are `rgb(71, 84, 103)` (`text-subtle`);
- the tooltip reads « Parler en direct avec Tolbi AI ».

While an answer is coming, both controls are disabled and take the same half `text-disabled` (ADR-0118). Without
`live`, the microphone keeps its place.

## Consequences

etolbi's `:live` / `:live-label` / `@live`, `Icon name="captions" | "keyboard"` and `IconButton icon="mic-off"` resolve
against a published version.
