import type { ReactElement } from 'react'
import { StyleSheet, Text as RNText } from 'react-native'
import { render, screen } from '@testing-library/react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ActionFooter, BottomSheet, ThemeProvider, TopAppBar } from '..'

/**
 * The phone decides the system bars, not the screen: the components read the app's
 * `SafeAreaProvider` themselves, and a prop only forces another value.
 */
const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>
const style = (id: string) => flat(screen.getByTestId(id, { includeHiddenElements: true }).props.style)
const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, right: 0, bottom: 34, left: 0 } }
const onPhone = (el: ReactElement) =>
  render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <ThemeProvider mode="light">{el}</ThemeProvider>
    </SafeAreaProvider>,
  )
const go = { label: 'Continuer', onPress: () => {} }

describe('the safe area', () => {
  it("TopAppBar runs under the status bar by the safe area's top", () => {
    onPhone(<TopAppBar testID="t" variant="page" title="Orchestration" onBack={() => {}} />)
    expect(style('t')).toMatchObject({ paddingTop: 47 })
  })

  it('a topInset forces another value', () => {
    onPhone(<TopAppBar testID="t" variant="page" title="Orchestration" topInset={20} />)
    expect(style('t')).toMatchObject({ paddingTop: 20 })
  })

  it('without a provider (the catalogue, a test) it is 0, never a throw', () => {
    render(<ThemeProvider mode="light"><TopAppBar testID="t" variant="page" title="Orchestration" /></ThemeProvider>)
    expect(style('t')).toMatchObject({ paddingTop: 0 })
    render(<ThemeProvider mode="light"><ActionFooter testID="f" action={go} /></ThemeProvider>)
    expect(style('f')).toMatchObject({ paddingBottom: 26 })
  })

  it("ActionFooter on a page: Figma's 26, plus the home bar", () => {
    onPhone(<ActionFooter testID="f" action={go} />)
    expect(style('f')).toMatchObject({ paddingBottom: 26 + 34 })
  })

  it('BottomSheet pays the home bar once: the sheet does, its footer does not', () => {
    onPhone(
      <BottomSheet testID="s" visible onClose={() => {}} title="Supprimer" footer={{ action: go }}>
        <ActionFooter testID="inner" action={go} />
      </BottomSheet>,
    )
    expect(style('s')).toMatchObject({ paddingBottom: 34 })
    expect(style('s-footer')).toMatchObject({ paddingBottom: 26 })
    expect(style('inner')).toMatchObject({ paddingBottom: 26 })
  })

  it('a bottomInset forces another value', () => {
    onPhone(<BottomSheet testID="s" visible onClose={() => {}} title="Filtrer" bottomInset={0}><RNText>Contenu</RNText></BottomSheet>)
    expect(style('s')).toMatchObject({ paddingBottom: 0 })
  })
})
