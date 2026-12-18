import { StyleSheet, processColor } from 'react-native'
import { render, screen } from '@testing-library/react-native'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Icon, Text, ThemeProvider, colors, icons, typography, useTheme, type Theme } from '..'

const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>

describe('ThemeProvider', () => {
  function Probe({ onTheme }: { onTheme: (t: Theme) => void }) {
    onTheme(useTheme())
    return null
  }

  it('is the light theme outside a provider, so a component renders on its own', () => {
    let seen: Theme | undefined
    render(<Probe onTheme={(t) => (seen = t)} />)
    expect(seen?.mode).toBe('light')
    expect(seen?.colors).toBe(colors.light)
  })

  it('takes its mode from the product, and the dark colours differ', () => {
    let seen: Theme | undefined
    render(<ThemeProvider mode="dark"><Probe onTheme={(t) => (seen = t)} /></ThemeProvider>)
    expect(seen?.mode).toBe('dark')
    expect(seen?.colors).toBe(colors.dark)
    expect(seen?.colors.text.default).not.toBe(colors.light.text.default)
  })
})

describe('Text', () => {
  it('sets body-md on the mobile scale by default, in text.default', () => {
    render(<Text>Bonjour</Text>)
    const style = flat(screen.getByText('Bonjour').props.style)
    expect(style.fontSize).toBe(15)
    expect(style.fontFamily).toBe('Poppins_400Regular')
    expect(style.fontWeight).toBeUndefined()
    expect(style.color).toBe(colors.light.text.default)
  })

  it('takes a variant and a text colour, in the current mode', () => {
    render(<ThemeProvider mode="dark"><Text variant="headingXl" color="subtle">Titre</Text></ThemeProvider>)
    const style = flat(screen.getByText('Titre').props.style)
    expect(style).toMatchObject(typography.headingXl)
    expect(style.color).toBe(colors.dark.text.subtle)
  })

  it('lets a style override the role, last', () => {
    render(<Text style={{ textAlign: 'center' }}>Centré</Text>)
    expect(flat(screen.getByText('Centré').props.style).textAlign).toBe('center')
  })
})

describe('Icon', () => {
  it('is decorative unless named', () => {
    render(<Icon name="house" testID="icon" />)
    const svg = screen.getByTestId('icon', { includeHiddenElements: true })
    expect(svg.props.accessible).toBe(false)
    expect(screen.queryByRole('image')).toBeNull()
  })

  it('is an image with a name when it has a label', () => {
    render(<Icon name="house" label="Accueil" />)
    expect(screen.getByRole('image', { name: 'Accueil' })).toBeTruthy()
  })

  /** The stroke the glyph is drawn with, as react-native-svg hands it to the native side. */
  const strokeOf = (tree: unknown): unknown => {
    const node = tree as { props?: { strokeWidth?: number; stroke?: { payload: unknown } }; children?: unknown[] }
    if (node?.props?.strokeWidth !== undefined) return node.props.stroke?.payload
    for (const child of node?.children ?? []) {
      const found = strokeOf(child)
      if (found !== undefined) return found
    }
    return undefined
  }

  it('draws at its size, in text.default unless told otherwise', () => {
    render(<Icon name="house" size={20} testID="icon" />)
    const svg = screen.getByTestId('icon', { includeHiddenElements: true })
    expect(svg.props.width).toBe(20)
    expect(strokeOf(screen.toJSON())).toBe(processColor(colors.light.text.default))
  })

  it('takes an ink, and gives it to the shapes Lucide fills with currentColor', () => {
    const ink = colors.light.text.brand
    render(<Icon name="palette" color={ink} />)
    const json = screen.toJSON()
    expect(strokeOf(json)).toBe(processColor(ink))
    expect(JSON.stringify(json)).toContain(`"fill":{"type":0,"payload":${String(processColor(ink))}}`)
  })

  /** The stroke width in grid units, and what it measures on screen at the icon's size. */
  const widthOf = (tree: unknown): number | undefined => {
    const node = tree as { props?: { strokeWidth?: number }; children?: unknown[] }
    if (node?.props?.strokeWidth !== undefined) return node.props.strokeWidth
    for (const child of node?.children ?? []) {
      const found = widthOf(child)
      if (found !== undefined) return found
    }
    return undefined
  }
  const onScreen = (size: number, weight?: 1.5 | 2 | 2.5) => {
    render(<Icon name="circle-check" size={size} weight={weight} />)
    const px = ((widthOf(screen.toJSON()) ?? 0) * size) / 24
    screen.unmount()
    return px
  }

  it('draws an absolute stroke — the same px at every size, as the mobile Figma does', () => {
    for (const size of [14, 16, 20, 24, 32]) expect(onScreen(size)).toBeCloseTo(2)
    expect(onScreen(14, 1.5)).toBeCloseTo(1.5)
    expect(onScreen(18, 2.5)).toBeCloseTo(2.5)
  })

  it('carries exactly the manifest the web kit uses', () => {
    const manifest = readFileSync(join(__dirname, '../../../tokens/icons.manifest.txt'), 'utf8')
      .split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).sort()
    expect(Object.keys(icons).sort()).toEqual(manifest)
  })
})
