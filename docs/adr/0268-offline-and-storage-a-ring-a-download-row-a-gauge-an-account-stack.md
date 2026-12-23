# ADR-0268 — Offline and storage: a ring, a download row, a gauge, an account stack

**Status**: accepted (23 Dec. 2026; published in native 0.7.0, its open questions closed the same day). Brief 3 of « chantier B »: the pieces validated in the journeys
« ✅ 05 · Planifier le mode hors ligne » and « ✅ 06 · Paramètres » of the Figma mobile file
(`ovXOmDH79pH2j8ly1p7I9b`). They are drawn in the screens or marked « provisoire », and none existed in the native
kit. No token is added. Nothing is published without the owner.

## Decisions

### `ProgressRing` — one ring, one size

Figma draws a « progression circulaire » (set 734:6622, « Absent du DS (provisoire) ») and a « Jauge circulaire
100 % » (Stockage, 926:384). They are one thing, so there is one component (HIG « progress indicator », Material 3
« circular progress indicator »), with `state = 'pending' | 'progress' | 'done'` and `value` from 0 to 1.

- **`progress`**: a track of `bg.neutral`, 3 thick. Over it the arc in `text.brand` from twelve o'clock, clockwise,
  round-capped, and a stop of 8 (curve 1.5) in the middle. At 0 the arc is not drawn: a round cap would leave a dot.
- **`pending`**: the track's line alone, 2 thick, in `text.subtlest`.
- **`done`**: the whole ring in `text.brand` with Figma's check (2, round), and no stop.

**One size.** Figma draws the ring running at Ø24 in a 28 frame and finished at Ø21 in a 24 frame. The code keeps
the second for all three states: the box of a glyph (24), Ø21. The ring does not change size when it finishes, and
it sits in a case of 48 like any glyph.

**A measure, not a control.** The stop in the middle is iOS's sign of a download running. Figma gives the way to
stop to the row's « Supprimer du téléphone », and the ring is not a button. It is read as a progress bar with its
percentage. A new value travels from the one shown over `process` on `easing.out` (`ProgressBar`'s motion,
ADR-0265). Under reduced motion it is placed.

### No `smartphone-check`

The glyph « smartphone-check » (a phone 14 × 20 with a check, `text.success`) is the set's third state. It is not
coded. The validated row (763:17842, state « Sur le téléphone ») says « on the phone » with « Télécharger » off and
the bin, not with this glyph. Its 13 instances are on the exploration page « 🟡 12 », none on « ✅ 05 ». A glyph with
no validated screen is not added, here or in the Lucide manifest. If a screen needs it, it is drawn in a component,
as Lucide has none.

### `DownloadRow`, not `ListItem end="custom"`

The brief offered a slot at the end of `ListItem` or a new component. **A new component**, because `ListItem` is
**one target**: its whole row is the press, and its end is a mark (radio, check, chevron). This row holds one or two
buttons, and a pressable row around buttons is two targets in one. It also has a third line, the size, which
`ListItem` does not have. It keeps the list row's grammar so it sits in a `ListGroup`:
- ground `bg.default`, corners `radius.inner`;
- a body 12 / 16 with 12 between the head and the words;
- the actions after it, 12 from the right.

Figma (763:17842):
- **Head**: `icon` (24, `text.strong`), or `leading` (the module's drawing at 40 in the storage).
- **Title**: `labelLg` (Medium 16/24 — not strong, as drawn), `text.strong`, two lines.
- **Description**: `bodySm`, `text.subtle`, two lines, 2 under the title.
- **Size line**, 4 under them: what is on the phone in `labelMd` / `text.default`, then « /480 Mo » in `bodySm` /
  `text.subtle`. It is read « 0 sur 480 Mo ». Without `total` it is « — », read « Zone à choisir », the state's name.
- **Actions by `state`**:

| `state` | `variant="planning"` | `variant="storage"` |
|---|---|---|
| `available` | « Télécharger » | « Télécharger » |
| `downloading` | ring, « Supprimer du téléphone » (danger) | idem |
| `onDevice` | « Télécharger » off, the bin | the finished ring, the bin |

« Zone à choisir » is not a state: it is `available` without a `total`. The buttons are `IconButton` `md` (48),
standard, and the bin `tone="danger"`. Each is named with the row's title (« Supprimer du téléphone, Données
géospatiales »), so a list of them reads apart (the web's ADR-0072).

### `StorageGauge`

What is on the phone against what is left (763:17859, iOS Settings' storage bar). A card: `bg.default`,
`radius.surfaceLg` (16), 16 in, 12 apart. It holds:
- the figure;
- a bar 10 high of two parts 3 apart, `bg.brandSolid` then `bg.neutralStrong`;
- a legend: a dot of 10 in each part's colour, 8 to the word (`bodySm`), the amount at the end (`labelMd`), lines 6
  apart.

The product writes every figure; the gauge formats nothing. Each part is given as `{ amount, text }` — the amount
for the proportion, in any unit the two share. **A part that is not zero is never shorter than its height**, so
10 Ko of 480 Mo still shows as a dot, as Figma's 19 px does. A part at zero is not drawn. The bar is read as a
progress bar, the share on the phone in percent.

`label` (« Données téléchargées ») is optional: **Figma hides that layer** in the component, while the brief lists
it. The screen decides.

### `AvatarStack`

The person at 56 and, in front, their organisation at 40, overlapping by 12 and centred on one line, 84 wide
(926:487). Each wears an edge of `bg.default` **outside** its box: 3 on the 56, 2 on the 40, Figma's
« Surface = Bloc blanc », which has no hairline. `Avatar`'s own `ring` is drawn inside (2, in place of its hairline),
so on a 40 it would eat 4 px of the letters' room. The stack draws its edges itself rather than change a validated
`Avatar`. The edge follows the shape: round, or the square's quarter curve plus the edge.

## Departures, measured

- **The ring is Ø21 in all three states** (above).
- **The figure of `StorageGauge` is `headingMd`, 17/24**, where Figma draws SemiBold 18/26. The kit carries the
  roles the mobile draws, and 18/26 is none of them. The nearest role holds the line.
- **The organisation in the stack is drawn as a person** in Figma: round, two letters (« ID »), with the `Avatar`
  component. The kit's rule is that an organisation is a square with one letter (`Avatar shape="square"`, the
  Organisation component 242:9880), and one component per role. **The stack enforces it** (closed 23 Dec.): the
  organisation is always square and the person always round — `shape` is not in either's props, and a shape passed
  anyway changes nothing. The screen passes one letter.
- **The row's inner gaps vary in Figma** from state to state (4, 2, 6). The code keeps one rhythm: 2 between title
  and description, 4 above the size line, as « À télécharger » and « Sur le téléphone » draw it.
- **The unit's ink** is bound in Figma to an old variable, `Colors/Text/text-tertiary (600)`. Its value is
  `text.subtle`'s, and the code uses `text.subtle`, as the brief says.

## Verification

**`lot26.test.tsx`, 27 tests**, in both modes against Figma's resolved variables:
- the ring:
  - geometry, inks, the start at twelve (`rotate(−90)` as a matrix), half the circumference left at 50 %;
  - the stop, the pending line, the done ring and check;
  - nothing at 0;
  - the percentage, clamped;
- the row:
  - ground and paddings;
  - title (size, weight, ink, two lines) and description;
  - the size line and its spoken form, « — » read « Zone à choisir »;
  - every state's actions, the bin drawn as `IconButton tone="danger"` draws it, names with the title, the
    storage's ring;
- the gauge:
  - card, figure, bar, gap, proportions, dot floor, a zero part dropped, legend, percentage;
- the stack:
  - sizes, outside edges, no hairline, overlap, the square's edge curve.

**Mutation-checked**: 27 mutations across the four files, every one caught. The title in `labelLgStrong` survived
at first, so the weight is now asserted.

**The catalogue was rendered** in light and dark: `Feedback & chargement/ProgressRing › States`,
`Structure/DownloadRow › States` and `› Storage`, `Feedback & chargement/StorageGauge › Shares`,
`Identité & média/AvatarStack`.

## Closed (23 Dec. 2026)

- **The organisation's shape in the account stack**: a square, enforced (above).
- **The gauge's label**: absent by default, as Figma hides it in the screen; `label` stays for a screen that needs
  the line. Nothing renders, and nothing is reserved, without it.

## Left to the product

- As the brief says: the zoom-out stop (the outside veiled and a sharp knock) and the size
  that is recomputed with the zoom (journey 802:9027). These are behaviours of the map engine; the frame itself is
  ADR-0267's.
