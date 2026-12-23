import type { ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/registry'
import { IconButton } from '../IconButton/IconButton'
import { ProgressRing } from '../ProgressRing/ProgressRing'
import { Text } from '../Text/Text'
import { useTheme } from '../theme/ThemeProvider'

/** `available` can be downloaded · `downloading` is on its way · `onDevice` is on the phone. */
export type DownloadRowState = 'available' | 'downloading' | 'onDevice'
/** `planning` — choosing what to take offline · `storage` — Paramètres › Stockage. */
export type DownloadRowVariant = 'planning' | 'storage'

export interface DownloadRowProps {
  title: string
  /** What the row takes with it (« Parcelles, images satellitaires, données agronomiques »). Two lines at most. */
  description?: string
  /** A glyph at the head, 24 in `text.strong`. */
  icon?: IconName
  /** Anything else at the head — a module's drawing at 40 in the storage. Outweighs `icon`. */
  leading?: ReactNode
  state: DownloadRowState
  /** How far, 0 to 1, while `downloading`. */
  progress?: number
  /** What is already on the phone, as the product writes it (« 0 », « 480 »). */
  downloaded?: string
  /**
   * The whole, as the product writes it (« 480 Mo »). Absent, the size is not known yet — a zone is
   * still to be chosen — and the line says « — ».
   */
  total?: string
  /** Read in place of « — » (Figma's state, « Zone à choisir »). */
  sizePendingLabel?: string
  variant?: DownloadRowVariant
  onDownload?: () => void
  onDelete?: () => void
  downloadLabel?: string
  deleteLabel?: string
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Ligne à télécharger » 763:17842: an action's case is 48, the head's glyph 24. */
const CASE = 48
const HEAD_GLYPH = 24

/**
 * A thing to take offline (Figma « Ligne à télécharger » 763:17842, and Paramètres › Stockage
 * 926:376): the list row's grammar — a head, a title in `labelLg` / `text.strong` and a description,
 * two lines each — with **a size line** and **its actions at the end**, one or two cases of 48.
 *
 * Not a `ListItem`: a list row is one target, and this one holds buttons. The size line gives what is
 * on the phone in `labelMd` / `text.default`, then « /480 Mo » in `bodySm` / `text.subtle`; without a
 * `total` it is « — ». The actions follow `state`:
 * - `available` — « Télécharger »;
 * - `downloading` — the `ProgressRing`, then « Supprimer du téléphone » in the danger tone;
 * - `onDevice` — « Télécharger » off, then « Supprimer du téléphone»; in the storage (`variant`), the
 *   finished ring in place of the dead button.
 *
 * Each button is named with the row's title, so a list of them reads apart.
 */
export function DownloadRow({
  title,
  description,
  icon,
  leading,
  state,
  progress,
  downloaded,
  total,
  sizePendingLabel = 'Zone à choisir',
  variant = 'planning',
  onDownload,
  onDelete,
  downloadLabel = 'Télécharger',
  deleteLabel = 'Supprimer du téléphone',
  testID,
  style,
}: DownloadRowProps) {
  const { colors, spacing, radius } = useTheme()
  const id = (part: string) => (testID ? `${testID}-${part}` : undefined)
  const named = (label: string) => `${label}, ${title}`
  const ringCase = (ringState: 'progress' | 'done', part: string) => (
    <View testID={id(part)} style={{ width: CASE, height: CASE, alignItems: 'center', justifyContent: 'center' }}>
      <ProgressRing state={ringState} value={progress} accessibilityLabel={title} testID={id(`${part}-ring`)} />
    </View>
  )
  const download = (disabled: boolean) => (
    <IconButton icon="download" label={named(downloadLabel)} onPress={onDownload ?? (() => {})} size="md" disabled={disabled} testID={id('download')} />
  )
  const remove = (
    <IconButton icon="trash-2" label={named(deleteLabel)} onPress={onDelete ?? (() => {})} size="md" tone="danger" testID={id('delete')} />
  )

  return (
    <View
      testID={testID}
      style={[{ flexDirection: 'row', alignItems: 'center', paddingRight: spacing.lg, borderRadius: radius.inner, backgroundColor: colors.bg.default }, style]}
    >
      <View
        testID={id('body')}
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.lg, paddingHorizontal: spacing.xl }}
      >
        {leading ?? (icon ? <Icon name={icon} size={HEAD_GLYPH} weight={2} color={colors.text.strong} testID={id('icon')} /> : null)}
        <View style={{ flex: 1, gap: spacing.xs }}>
          <View testID={id('texts')} style={{ gap: spacing.xxs }}>
            <Text testID={id('title')} variant="labelLg" color="strong" numberOfLines={2}>
              {title}
            </Text>
            {description ? (
              <Text testID={id('description')} variant="bodySm" color="subtle" numberOfLines={2}>
                {description}
              </Text>
            ) : null}
          </View>
          {total ? (
            <Text testID={id('size')} variant="labelMd" color="default" accessibilityLabel={`${downloaded ?? '0'} sur ${total}`}>
              {downloaded ?? '0'}
              <Text testID={id('total')} variant="bodySm" color="subtle">
                /{total}
              </Text>
            </Text>
          ) : (
            <Text testID={id('size')} variant="labelMd" color="default" accessibilityLabel={sizePendingLabel}>
              —
            </Text>
          )}
        </View>
      </View>
      {state === 'available' ? download(false) : null}
      {state === 'downloading' ? ringCase('progress', 'progress') : null}
      {state === 'onDevice' ? (variant === 'storage' ? ringCase('done', 'done') : download(true)) : null}
      {state !== 'available' ? remove : null}
    </View>
  )
}
