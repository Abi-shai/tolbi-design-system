import { View, type StyleProp, type ViewStyle } from 'react-native'
import { ProfileIllustration } from '../ProfileIllustration/ProfileIllustration'
import type { ProfileName } from '../ProfileIllustration/registry'
import { useTheme } from '../theme/ThemeProvider'

export type ProfileThumbnailShape = 'square' | 'round'

export interface ProfileThumbnailProps {
  profile: ProfileName
  /** `square` (corners 12) in a list of profiles; `round` where it stands for the person. */
  shape?: ProfileThumbnailShape
  /** The accessible name, the profile's by default; `null` when the profile is written beside it. */
  label?: string | null
  testID?: string
  style?: StyleProp<ViewStyle>
}

/** Figma « Vignette de profil » 245:4001: 88, the illustration at 124 moved −18 / −18 and cut. */
const SIDE = 88
const DRAWING = 124
const OFFSET = (SIDE - DRAWING) / 2

/**
 * A profile's illustration cropped to a thumbnail (Figma « Vignette de profil » 245:4001): the
 * drawing at 124 in an 88 frame, moved by −18 on both axes so the person fills it. Corners 12
 * (`radius.surface`), the component's — the illustration's own note says 16, the component draws 12
 * and the component wins; `round` is the pill override Figma's instances use.
 */
export function ProfileThumbnail({ profile, shape = 'square', label, testID, style }: ProfileThumbnailProps) {
  const { radius } = useTheme()
  return (
    <View
      testID={testID}
      style={[{ width: SIDE, height: SIDE, borderRadius: shape === 'round' ? radius.pill : radius.surface, overflow: 'hidden' }, style]}
    >
      <ProfileIllustration
        profile={profile}
        size={DRAWING}
        label={label}
        testID={testID ? `${testID}-illustration` : undefined}
        style={{ position: 'absolute', left: OFFSET, top: OFFSET }}
      />
    </View>
  )
}
