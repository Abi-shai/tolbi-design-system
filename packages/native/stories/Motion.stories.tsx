import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import { BottomSheet, Button, Chip, ListItem, ModuleTile, SegmentedControl, Text, useTheme } from '../src'

const meta: Meta = {
  title: 'Foundations/Motion',
  tags: ['!autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Le mouvement du kit mobile (ADR-0265) : ce qui voyage prend un ressort, ce qui change garde une durée, et un appui prend toujours le même voile. Choisi sur pistes filmées (Figma 659:2, section 6).',
      },
    },
  },
}
export default meta

function Row({ name, value, note }: { name: string; value: string; note: string }) {
  const { spacing, colors, borderWidth } = useTheme()
  return (
    <View style={{ flexDirection: 'row', gap: spacing.xl, paddingVertical: spacing.md, borderBottomWidth: borderWidth.default, borderColor: colors.border.subtle }}>
      <Text variant="labelMdStrong" style={{ width: 160 }}>{name}</Text>
      <Text variant="labelMd" style={{ width: 200 }}>{value}</Text>
      <Text variant="bodySm" color="subtle" style={{ flex: 1 }}>{note}</Text>
    </View>
  )
}

/** The values, as the kit reads them from `useTheme().motion`. */
export const Values: StoryObj = {
  name: 'Valeurs',
  render: function Values() {
    const { motion, spacing } = useTheme()
    const ms = (k: keyof typeof motion.duration) => `${motion.duration[k]} ms`
    return (
      <View style={{ gap: spacing['3xl'], maxWidth: 760 }}>
        <View>
          <Text variant="headingSm">Ce qui voyage : un ressort</Text>
          <Row name="spring.fast" value={`raideur ${motion.spring.fast.stiffness} · amortissement ${motion.spring.fast.damping}`} note="Dans un contrôle : le curseur du segment. Sans rebond (ratio 0,9), posé en 200 ms environ." />
          <Row name="spring.default" value={`raideur ${motion.spring.default.stiffness} · amortissement ${motion.spring.default.damping}`} note="Sur une partie de l’écran : la feuille du bas qui monte, descend ou revient après un glisser. Posé en 300 ms environ." />
        </View>
        <View>
          <Text variant="headingSm">Ce qui change : une durée</Text>
          <Row name="instant" value={ms('instant')} note="Le voile qui arrive sous le doigt." />
          <Row name="quick" value={ms('quick')} note="Le voile qui s’en va, un fondu de défilement." />
          <Row name="enter / exit" value={`${ms('enter')} / ${ms('exit')}`} note="Ce qui entre, ce qui sort : la sortie est plus rapide." />
          <Row name="process" value={ms('process')} note="Le voile derrière une feuille qui monte." />
        </View>
      </View>
    )
  },
}

/** Change your mind mid-travel: the thumb turns round at the speed it had. Open the sheet, flick it shut. */
export const Springs: StoryObj = {
  name: 'Ressorts',
  render: function Springs() {
    const { spacing } = useTheme()
    const [mode, setMode] = useState<'scan' | 'type'>('scan')
    const [open, setOpen] = useState(false)
    return (
      <View style={{ gap: spacing['2xl'], width: 328 }}>
        <SegmentedControl
          options={[{ value: 'scan', label: 'Scanner', icon: 'scan-line' }, { value: 'type', label: 'Saisir le numéro', icon: 'pencil' }]}
          value={mode}
          onChange={setMode}
          accessibilityLabel="Mode d’identification"
        />
        <Button label="Ouvrir la feuille" onPress={() => setOpen(true)} />
        <BottomSheet visible={open} title="Affichage de la carte" onClose={() => setOpen(false)}>
          <ListItem title="Jour" end="radio" selected onPress={() => setOpen(false)} />
          <ListItem title="Satellite" end="radio" onPress={() => setOpen(false)} />
        </BottomSheet>
      </View>
    )
  },
}

/** Hold your finger: the veil comes in over `instant` and leaves over `quick`, the same on every element. */
export const Press: StoryObj = {
  name: 'Appui',
  render: function Press() {
    const { spacing } = useTheme()
    return (
      <View style={{ gap: spacing.xl, width: 328 }}>
        <ListItem title="Agent terrain" description="Visites, réponses et réceptions sur le terrain." end="chevron" onPress={() => {}} />
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Chip label="Passage 1" selected={false} onPress={() => {}} />
          <Chip label="Passage 2" selected onPress={() => {}} />
        </View>
        <ModuleTile module="Yield" onPress={() => {}} style={{ width: 108, flexGrow: 0 }} />
      </View>
    )
  },
}
