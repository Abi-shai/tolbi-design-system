import { StyleSheet, Text as RNText } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { ActionFooter, BottomSheet, BottomSheetHeader, SegmentedControl, ThemeProvider, TopAppBar, typography } from '..'

/** End of the app's step 2 (20 Dec.): what extends a form the kit already draws. */
const flat = (style: unknown) => (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
const OFF = { light: '#667085', dark: '#5c7066' } as const
const SUBTLE = { light: '#475467', dark: '#a0b1a8' } as const
const MODES = ['light', 'dark'] as const
const noop = () => {}
const options = [
  { value: 'scan', label: 'Scanner', disabled: true },
  { value: 'type', label: 'Saisir le numéro' },
] as const

describe('SegmentedControl — a segment that cannot be chosen', () => {
  it.each(MODES)('%s: greyed in text.disabled, announced unavailable, a touch does nothing', (mode) => {
    const onChange = jest.fn()
    render(
      <ThemeProvider mode={mode}>
        <SegmentedControl testID="s" options={options} value="type" onChange={onChange} />
      </ThemeProvider>,
    )
    const scan = screen.getByTestId('s-scan')
    expect(scan.props.accessibilityState).toMatchObject({ disabled: true, checked: false })
    expect(flat(screen.getByText('Scanner').props.style).color).toBe(OFF[mode])
    fireEvent.press(scan)
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByTestId('s-type').props.accessibilityState).toMatchObject({ disabled: false, checked: true })
  })

  it('on the camera there is no disabled ink: the segment fades to 40 %', () => {
    render(<SegmentedControl testID="s" surface="camera" options={options} value="type" onChange={noop} />)
    expect(flat(screen.getByTestId('s-scan-content').props.style).opacity).toBe(0.4)
    expect(flat(screen.getByTestId('s-type-content').props.style).opacity).toBe(1)
  })
})

describe('BottomSheet — the header\'s words are the app\'s', () => {
  it('passes the back arrow\'s and the handle\'s names to its header', () => {
    render(
      <BottomSheet visible title="Pays" onClose={noop} onBack={noop} backLabel="Back" handleLabel="Sheet handle" testID="b">
        <RNText>…</RNText>
      </BottomSheet>,
    )
    expect(screen.getByLabelText('Back')).toBeTruthy()
    expect(screen.getByLabelText('Sheet handle')).toBeTruthy()
  })
})

describe('ActionFooter — a second choice that destroys', () => {
  it('tone="danger" draws the second as danger-secondary; neutral by default; ignored on the first', () => {
    const { rerender } = render(
      <ActionFooter testID="f" action={{ label: 'Enregistrer le brouillon', onPress: noop, tone: 'danger' }} secondaryAction={{ label: 'Quitter sans enregistrer', onPress: noop, tone: 'danger' }} />,
    )
    const danger = flat(screen.getByTestId('f-secondary').props.style)
    const first = flat(screen.getByTestId('f-action').props.style)
    rerender(<ActionFooter testID="f" action={{ label: 'Enregistrer le brouillon', onPress: noop }} secondaryAction={{ label: 'Quitter sans enregistrer', onPress: noop }} />)
    const neutral = flat(screen.getByTestId('f-secondary').props.style)
    expect(danger.borderColor).not.toBe(neutral.borderColor)
    expect(flat(screen.getByTestId('f-action').props.style).backgroundColor).toBe(first.backgroundColor)
  })
})

describe('TopAppBar page — a long title takes two lines (track A)', () => {
  it('two lines, then cut; still the page\'s header', () => {
    render(<TopAppBar testID="t" variant="page" title="ID · Identité numérique agricole" onBack={noop} />)
    expect(screen.getByTestId('t-title').props).toMatchObject({ numberOfLines: 2, accessibilityRole: 'header' })
  })
})

describe('BottomSheetHeader description — the object under the title (track A)', () => {
  it.each(MODES)('%s: body-sm in text.subtle under the title; the title centred on the 48 controls; the line grows', (mode) => {
    render(
      <ThemeProvider mode={mode}>
        <BottomSheetHeader testID="h" title="Supprimer ce brouillon ?" description="Urée · Étape 1 sur 3" onClose={noop} />
      </ThemeProvider>,
    )
    expect(flat(screen.getByTestId('h-description').props.style)).toMatchObject({ ...typography.bodySm, color: SUBTLE[mode] })
    expect(flat(screen.getByTestId('h-line').props.style)).toMatchObject({ minHeight: 56, alignItems: 'flex-start' })
    expect(flat(screen.getByTestId('h-line').props.style).height).toBeUndefined()
    expect(flat(screen.getByTestId('h-heading').props.style)).toMatchObject({ paddingTop: 12, gap: 2 })
  })

  it('without one, the validated 56 line, centred, unchanged', () => {
    render(<BottomSheetHeader testID="h" title="Pays" onClose={noop} />)
    expect(flat(screen.getByTestId('h-line').props.style)).toMatchObject({ height: 56, alignItems: 'center' })
    expect(screen.queryByTestId('h-description')).toBeNull()
  })

  it('BottomSheet passes it to its header', () => {
    render(
      <BottomSheet visible title="Télécharger pour le terrain" description="Rendement Arachide Nord" onClose={noop} testID="b">
        <RNText>…</RNText>
      </BottomSheet>,
    )
    expect(screen.getByText('Rendement Arachide Nord')).toBeTruthy()
  })
})
