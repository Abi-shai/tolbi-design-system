import type { Meta, StoryObj } from '@storybook/vue3'
import StatTile from './StatTile.vue'

const meta: Meta<typeof StatTile> = {
  title: 'Données/StatTile',
  tags: ['stable'],
  component: StatTile,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Tuile de statistique. Compose `Card` et `MetricValue` plutôt que de redessiner une surface ' +
          '(ADR-0001) : **aucune prop ici ne peut changer le rayon**, puisque « six tuiles, quatre rayons » ' +
          'est le défaut que ce composant supprime.',
      },
    },
  },
  argTypes: {
    label: { control: 'text', table: { category: 'Contenu', type: { summary: 'string' } } },
    value: { control: 'text', description: '`null` ou absente : **non mesurée** — « — », lu `absentLabel` (ADR-0253).', table: { category: 'Contenu', type: { summary: 'string | null' } } },
    unit:  { control: 'text', table: { category: 'Contenu', type: { summary: 'string' } } },
    delta: { control: 'text', table: { category: 'Contenu', type: { summary: 'string' } } },
    trend: { control: 'inline-radio', options: ['up', 'down', 'flat'], description: 'La direction : la flèche.', table: { category: 'Contenu', defaultValue: { summary: "'flat'" } } },
    polarity: { control: 'inline-radio', options: ['higher-is-better', 'lower-is-better', 'neutral'], description: 'Le sens : la couleur (ADR-0253).', table: { category: 'Contenu', defaultValue: { summary: "'higher-is-better'" } } },
    tag:   { control: 'text', description: 'Qualificatif court à côté de l\'étiquette — `Mesuré`, `Estimé`.', table: { category: 'Contenu', type: { summary: 'string' } } },
    tagTone: { control: 'text', table: { category: 'Apparence', type: { summary: 'BadgeTone' }, defaultValue: { summary: "'neutral'" } } },
    loading: { control: 'boolean', table: { category: 'État', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } } },
  },
  args: { label: 'Rendement moyen', value: '4,82', unit: 't/ha', delta: '+12 %', trend: 'up', tag: 'Mesuré', loading: false },
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: args => ({
    components: { StatTile },
    setup: () => ({ args }),
    template: `<div style="max-width:20rem"><StatTile v-bind="args" /></div>`,
  }),
}

export const Row: Story = {
  name: 'Rangée de tuiles',
  parameters: { docs: { description: { story: 'Toutes les tuiles partagent le rayon de `Card` — c\'est le point.' } } },
  render: () => ({
    components: { StatTile },
    template: `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:1rem">
        <StatTile label="Surface suivie" value="1 248" unit="ha" tag="Déclaré" />
        <StatTile label="Rendement moyen" value="4,82" unit="t/ha" delta="+12 %" trend="up" tag="Mesuré" tag-color="success" />
        <StatTile label="Écart au modèle" value="3,4" unit="%" delta="−0,8 pt" trend="down" tag="Estimé" tag-color="warning" />
        <StatTile label="Parcelles actives" value="86" />
      </div>
    `,
  }),
}

/**
 * ADR-0095 — sept tuiles en ligne (~152 px chacune, la page de synthèse EUDR) : le libellé tient sur **deux lignes**
 * avant d’être coupé, et le chiffre descend au pied de la tuile — une tuile dont le libellé passe à la ligne garde
 * son chiffre sur la même ligne que ses voisines.
 */
export const SevenInARow: Story = {
  name: 'Sept en ligne',
  render: () => ({
    components: { StatTile },
    template: `
      <div style="width:1112px; display:grid; grid-template-columns:repeat(7, 1fr); gap:var(--ds-spacing-md)">
        <StatTile label="Polygones" value="22 652" />
        <StatTile label="Polygones éligibles" value="21 980" />
        <StatTile label="Polygones non éligibles" value="672" />
        <StatTile label="Surfaces éligibles (ha)" value="48 210" />
        <StatTile label="Surfaces non éligibles (ha)" value="1 304" />
        <StatTile label="Producteurs" value="9 412" />
        <StatTile label="Chevauchements à arbitrer entre parcelles voisines" value="37" />
      </div>
    `,
  }),
}

/** ADR-0097 — `caption` : ce contre quoi le chiffre se mesure, juste dessous. Le chiffre reste court. */
export const WithCaption: Story = {
  name: 'Avec contexte',
  render: () => ({
    components: { StatTile },
    template: `
      <div style="width:460px;display:grid;grid-template-columns:1fr 1fr;gap:var(--ds-spacing-md)">
        <StatTile label="Jeux complets" value="39" caption="sur 40 · seuil 30" />
        <StatTile label="|Z|, projet face aux points de contrôle" value="15,8" caption="seuil 1,96" />
      </div>
    `,
  }),
}

/**
 * ADR-0263 — **`help`** : ce que veut dire le terme du libellé, un `HelpIcon` à droite du libellé, sur sa première ligne,
 * nommé par le libellé — le `help` de `PanelBlock` / `SectionCard`. Il s’ouvre au survol et au focus clavier. Le libellé
 * garde ses deux lignes et sa bulle de troncature. Rien sur papier. Les tuiles « Données satellite » du panneau dMRV.
 */
export const WithHelp: Story = {
  name: 'Avec aide',
  render: () => ({
    components: { StatTile },
    template: `
      <div style="width:460px;display:grid;grid-template-columns:1fr 1fr;gap:var(--ds-spacing-md)">
        <StatTile label="Couverture nuageuse" value="12" unit="%" caption="sur la dernière image"
          help="Part de la zone masquée par les nuages sur l’image Sentinel-2 la plus récente." />
        <StatTile label="Indice de végétation moyen sur les parcelles suivies" value="0,62" caption="NDVI"
          help="Moyenne du NDVI sur les parcelles suivies, de −1 à 1 : plus il est haut, plus la végétation est dense." />
      </div>
    `,
  }),
}

export const Loading: Story = {
  name: 'Chargement',
  args: { loading: true },
  render: args => ({
    components: { StatTile },
    setup: () => ({ args }),
    template: `<div style="max-width:20rem"><StatTile v-bind="args" /></div>`,
  }),
}

/**
 * ADR-0253 — **la flèche dit la direction, la couleur dit le sens**. Jusqu’à la 0.186, la couleur suivait la direction :
 * « Parcelles en alerte ↑ » s’imprimait en vert. `polarity` dit quel sens est bon.
 */
export const Polarity: Story = {
  name: 'Le sens d’une variation',
  render: () => ({
    components: { StatTile },
    template: `
      <div style="width:880px;display:grid;grid-template-columns:repeat(4, 1fr);gap:var(--ds-spacing-md)">
        <StatTile label="Gain de carbone" value="+996" unit="tCO2e" delta="+3,2 %" trend="up" />
        <StatTile label="Parcelles en alerte" value="6/28" delta="+3" trend="up" polarity="lower-is-better" />
        <StatTile label="Émissions du projet" value="−12" unit="%" delta="−12 %" trend="down" polarity="lower-is-better" />
        <StatTile label="Parcelles suivies" value="28" delta="+4" trend="up" polarity="neutral" />
      </div>
    `,
  }),
}

/**
 * ADR-0253 — **non mesurée** : `value` absente ou `null`. « — » dans la typo du chiffre, à l’encre qui s’efface, l’unité
 * et la variation retirées, lu « non mesuré » ; la raison va dans `caption`. Ni un zéro, ni un squelette (un squelette
 * promet des secondes, ADR-0105).
 */
export const NoValue: Story = {
  name: 'Non mesurée',
  render: () => ({
    components: { StatTile },
    template: `
      <div style="width:460px;display:grid;grid-template-columns:1fr 1fr;gap:var(--ds-spacing-md)">
        <StatTile label="Biomasse 2025" unit="t/ha" delta="+2 %" trend="up" caption="Non mesurée : couverture nuageuse sur la saison" />
        <StatTile label="Production totale" value="1 360" unit="t" tag="Estimé" tag-tone="warning" caption="Estimée depuis le rendement modélisé" />
      </div>
    `,
  }),
}
