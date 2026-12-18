/**
 * On a phone `useFonts` registers each file under its own name — `Poppins_600SemiBold` — and a
 * variant names the file (ADR-0256 §4). A browser knows none of those names, so the catalogue
 * declares them, from the same @expo-google-fonts files the app loads.
 */
import regular from '@expo-google-fonts/poppins/400Regular/Poppins_400Regular.ttf?url'
import medium from '@expo-google-fonts/poppins/500Medium/Poppins_500Medium.ttf?url'
import semibold from '@expo-google-fonts/poppins/600SemiBold/Poppins_600SemiBold.ttf?url'
import mono from '@expo-google-fonts/jetbrains-mono/400Regular/JetBrainsMono_400Regular.ttf?url'

const files: Record<string, string> = {
  Poppins_400Regular: regular,
  Poppins_500Medium: medium,
  Poppins_600SemiBold: semibold,
  JetBrainsMono_400Regular: mono,
}

if (typeof document !== 'undefined') {
  const style = document.createElement('style')
  style.textContent = Object.entries(files)
    .map(([family, url]) => `@font-face { font-family: '${family}'; src: url('${url}') format('truetype'); font-display: block; }`)
    .join('\n')
  document.head.append(style)
}
