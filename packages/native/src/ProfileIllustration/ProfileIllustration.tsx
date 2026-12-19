import { useId } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import Svg from 'react-native-svg'
import { profileIllustrations, type ProfileName } from './registry'

export interface ProfileIllustrationProps {
  profile: ProfileName
  /** The drawing's side. Its grid is 512; the mobile draws it at 124 (in a thumbnail) and 52. */
  size?: number
  /**
   * The accessible name, the profile's by default. `null` where the profile is written beside it
   * (« Qui êtes-vous ? »'s rows): the drawing is then decoration.
   */
  label?: string | null
  testID?: string
  style?: StyleProp<ViewStyle>
}

/**
 * A profile's illustration — Figma « Illustration de profil » 131:107, « soleil et champ »: a
 * silhouette under a large sun on a cream ground (`accent/50`), flat inks of the brand. The four
 * variants are generated from the raw exports (`npm run profile-art`), never redrawn.
 *
 * It is a picture, not a theme surface: its inks do not follow the mode, like a photo.
 *
 * Ids are the instance's (ADR-0249) — two profiles on one screen must not share a clip.
 */
export function ProfileIllustration({ profile, size = 124, label, testID, style }: ProfileIllustrationProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const art = profileIllustrations[profile]
  const spoken = label === undefined ? profile : label
  const a11y = spoken
    ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: spoken }
    : { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const }

  return (
    <View testID={testID} {...a11y} style={[{ width: size, height: size }, style]}>
      {art ? (
        <Svg width={size} height={size} viewBox={art.viewBox} fill="none">
          {art.draw(uid)}
        </Svg>
      ) : null}
    </View>
  )
}
