import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { View } from 'react-native'
import {
  BottomSheet,
  Button,
  Chip,
  DropdownField,
  FormField,
  ListItem,
  MeasurementCard,
  ModuleTile,
  ProgressBar,
  ProgressStep,
  SegmentedControl,
  Text,
  TopAppBar,
  useTheme,
} from '../src'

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

/**
 * What changes keeps a duration (ADR-0265, lot 2): a mark stamps, words hand over, a foot opens its
 * space, a band turns, a gauge glides. Each button changes one state.
 */
export const Changes: StoryObj = {
  name: 'Changements d’état',
  render: function Changes() {
    const { spacing } = useTheme()
    const [passage, setPassage] = useState(1)
    const [done, setDone] = useState(2)
    const [crop, setCrop] = useState<string | undefined>()
    const [offline, setOffline] = useState(false)
    const [step, setStep] = useState(0)
    const STATES = ['calibrating', 'verifying', 'weakSignal', 'done'] as const
    return (
      <View style={{ gap: spacing['3xl'], width: 360 }}>
        <TopAppBar variant="home" organisation={{ name: 'Coopérative de Thiès', initial: 'T' }} offline={offline} />
        <Button variant="secondary" size="sm" label={offline ? 'Reconnecter' : 'Couper le réseau'} onPress={() => setOffline((v) => !v)} />
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          {[1, 2].map((n) => (
            <Chip key={n} label={`Passage ${n}`} selected={passage === n} onPress={() => setPassage(n)} />
          ))}
        </View>
        <ListItem title="Satellite" end="radio" selected={passage === 2} onPress={() => setPassage(passage === 2 ? 1 : 2)} />
        <View style={{ gap: spacing.lg }}>
          <ProgressBar steps={5} done={done} />
          <View>
            <ProgressStep state={done > 2 ? 'done' : 'current'} index={1} title="GPS" description="Pour savoir avec quelle précision vous délimiterez vos parcelles." />
            <ProgressStep state={done > 2 ? 'current' : 'upcoming'} index={2} title="Caméra" description="Pour savoir si vos photos de terrain seront nettes." last />
          </View>
          <Button variant="secondary" size="sm" label={done > 2 ? 'Revenir' : 'Étape suivante'} onPress={() => setDone((d) => (d > 2 ? 2 : 3))} />
        </View>
        <FormField label="Culture" error={crop ? undefined : 'Choisissez une valeur pour continuer.'}>
          <DropdownField icon="sprout" value={crop} onPress={() => setCrop(crop ? undefined : 'Arachide')} />
        </FormField>
        <MeasurementCard state={STATES[step]} progress={[0.3, 0.6, 0.8, 1][step]} verification={1} time="0:09" accuracy="9 m" count="1 / 4" />
        <Button variant="secondary" size="sm" label="Étape de mesure suivante" onPress={() => setStep((s) => (s + 1) % STATES.length)} />
      </View>
    )
  },
}
