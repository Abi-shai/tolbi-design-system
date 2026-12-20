import { StyleSheet, Text as RNText } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { ActionFooter, BottomSheet, SegmentedControl, ThemeProvider } from '..'

/** End of the app's step 2 (20 Dec.): what extends a form the kit already draws. */
const flat = (style: unknown) => (StyleSheet.flatten(style as never) ?? {}) as Record<string, unknown>
const OFF = { light: '#667085', dark: '#5c7066' } as const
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
