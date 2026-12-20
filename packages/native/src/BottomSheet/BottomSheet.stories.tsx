import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { View } from 'react-native'
import { BottomSheet, type BottomSheetProps } from './BottomSheet'
import { Button } from '../Button/Button'
import { ListGroup } from '../ListGroup/ListGroup'
import { ListItem } from '../ListItem/ListItem'
import { useTheme } from '../theme/ThemeProvider'

const meta: Meta<typeof BottomSheet> = {
  title: 'Superposition/BottomSheet',
  component: BottomSheet,
  // wip (ADR-0093): drawn in Figma (Feuille du bas, 188:1146) and coded here; no screen of the app uses it yet.
  tags: ['wip'],
  parameters: {
    docs: {
      description: {
        component:
          'La feuille du bas : attachée en bas, coins hauts de 24, sur le gris des pages, sous un voile gris 900 à 40 %. ' +
          'Trois sorties — le ✕, le retour du système, le glissé vers le bas — et pas le voile. Hauteur du contenu, ou ' +
          'haute (52 sous le haut de l’écran). Pied d’actions fixe avec le fondu quand le contenu passe dessous. Sans ' +
          'dépendance : Modal, Animated, PanResponder.',
      },
    },
  },
}
export default meta

type Story = StoryObj<typeof BottomSheet>

const PROFILES = ['Agent terrain', 'Producteur', 'Membre', 'Gestionnaire', 'Superviseur', 'Plateforme web']

function Demo(props: Omit<BottomSheetProps, 'visible' | 'onClose' | 'children'> & { rows?: number; visit?: boolean }) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(true)
  const [chosen, setChosen] = useState('Producteur')
  return (
    <View style={{ width: 360, height: 760, backgroundColor: colors.bg.ground, justifyContent: 'center', alignItems: 'center' }}>
      <Button label="Ouvrir la feuille" onPress={() => setOpen(true)} />
      <BottomSheet {...props} visible={open} onClose={() => setOpen(false)}>
        {props.visit ? (
          <ListGroup>
            <ListItem title="Nouvelle visite" description="Question 3 sur 8" />
          </ListGroup>
        ) : <ListGroup>
          {PROFILES.slice(0, props.rows ?? 3).map((t) => (
            <ListItem key={t} title={t} end="radio" selected={t === chosen} onPress={() => setChosen(t)} />
          ))}
        </ListGroup>}
      </BottomSheet>
    </View>
  )
}

/** Hauteur du contenu, sans pied : un toucher suffit. */
export const Content: Story = { render: () => <Demo title="Choisir un profil" /> }

/** Un bouton qui confirme. */
export const OneAction: Story = {
  render: () => <Demo title="Choisir un profil" footer={{ action: { label: 'Continuer', onPress: () => {} } }} />,
}

/** Haute : le contenu défile sous le fondu, le pied reste. */
export const Tall: Story = {
  render: () => <Demo title="Choisir un profil" height="tall" rows={6} footer={{ action: { label: 'Continuer', onPress: () => {} } }} />,
}

/** Une destruction : danger plein, puis « Annuler ». */
export const TwoActions: Story = {
  render: () => (
    <Demo
      title="Supprimer la visite"
      footer={{ emphasis: 'danger', action: { label: 'Supprimer la visite', onPress: () => {} }, secondaryAction: { label: 'Annuler', onPress: () => {} } }}
      visit
    />
  ),
}

/**
 * Ce que l'app a demandé (20 déc.) : l'objet nommé sous le titre (`description`), et un second choix
 * qui détruit (`tone: 'danger'`) ; le ✕ garde la saisie.
 */
export const Described: Story = {
  render: () => (
    <Demo
      title="Garder cette réception ?"
      description="Urée · Étape 1 sur 3"
      footer={{
        action: { label: 'Enregistrer le brouillon', onPress: () => {} },
        secondaryAction: { label: 'Quitter sans enregistrer', onPress: () => {}, tone: 'danger' },
      }}
    />
  ),
}
