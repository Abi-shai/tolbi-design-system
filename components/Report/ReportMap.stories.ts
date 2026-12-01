import type { Meta, StoryObj } from '@storybook/vue3'
import ReportMap from './ReportMap.vue'
import type { ReportMapFeature } from './ReportMap.vue'
import soubre from './fixtures/soubre-parcelles.json'
import boundsJson from './fixtures/basemap-bounds.json'
import basemapStatus from './fixtures/basemap-status.jpg'
import basemapMeasure from './fixtures/basemap-measure.jpg'

const meta: Meta<typeof ReportMap> = {
  title: 'Structure/Report/Map',
  component: ReportMap,
  tags: ['wip'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'La carte d’un rapport (ADR-0253, ADR-0254) — une figure qui s’imprime, pas une carte qu’on manipule. **Remontée du ' +
          'produit** (`report-doc-map.vue` d’etolbi) : les couches en SVG cadrées sur leur étendue, **une échelle ' +
          'toujours**, la légende **chiffrée** sous la carte (`ChartLegend`), la légende numérotée de `ReportFigure`, ' +
          'qu’elle rend.\n\n' +
          '**Pas de fond de carte** : le papier n’a pas de tuiles, le fond est plat, la géolocalisation complète est en ' +
          'annexe. **Au-delà de 500 formes, les contours deviennent des points.** Sans aucune géométrie, le cadre le dit.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ReportMap>

/* Parcels for the stories: small quadrilaterals around Soubré, seeded so every render draws the same. */
function parcels(n: number, seed = 1, spread = 0.05): ReportMapFeature[] {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  return Array.from({ length: n }, () => {
    const lon = -6.6 + (rnd() - 0.5) * spread * 2
    const lat = 5.78 + (rnd() - 0.5) * spread
    const w = 0.002 + rnd() * 0.004
    const h = 0.0015 + rnd() * 0.003
    const t = (rnd() - 0.5) * 0.002
    return { geometry: { type: 'Polygon', coordinates: [[[lon, lat], [lon + w, lat + t], [lon + w + t, lat - h], [lon + t, lat - h - t], [lon, lat]]] } }
  })
}

const STATUS = {
  followed: 'var(--ds-chart-sequential-4)',
  quality: 'var(--ds-chart-status-warning)',
  alert: 'var(--ds-chart-status-critical)',
}

/** 28 parcelles, trois catégories, comptées dans la légende. */
export const Default: Story = {
  name: '28 parcelles, 3 catégories',
  render: () => ({
    components: { ReportMap },
    setup: () => ({
      layers: [
        { key: 'followed', label: 'Suivie', features: parcels(21, 3), color: STATUS.followed, shape: 'zone', count: 21 },
        { key: 'quality', label: 'Qualité', features: parcels(1, 7), color: STATUS.quality, shape: 'zone', count: 1 },
        { key: 'alert', label: 'En alerte', features: parcels(6, 11), color: STATUS.alert, shape: 'ring', count: 6 },
      ],
    }),
    template: `<div style="max-width:42rem"><ReportMap :layers="layers" caption="Les 28 parcelles suivies, par statut, saison 2025." /></div>`,
  }),
}

/** Une seule parcelle : le cadre se resserre sur elle, l’échelle passe en mètres. */
export const One: Story = {
  name: 'Une parcelle',
  render: () => ({
    components: { ReportMap },
    setup: () => ({ layers: [{ key: 'eligible', label: 'Éligible', features: parcels(1, 5), color: STATUS.followed, shape: 'zone', count: 1 }] }),
    template: `<div style="max-width:42rem"><ReportMap :layers="layers" caption="La parcelle éligible." /></div>`,
  }),
}

/** 2 000 parcelles : au-delà de 500 formes, des points — des contours imprimés à cette densité font une tache. */
export const Many: Story = {
  name: '2 000 parcelles : des points',
  render: () => ({
    components: { ReportMap },
    setup: () => ({
      layers: [
        { key: 'eligible', label: 'Éligible', features: parcels(1812, 2, 0.4), color: STATUS.followed, shape: 'zone', count: 1812 },
        { key: 'recent', label: 'Forêt récente', features: parcels(120, 9, 0.4), color: STATUS.quality, shape: 'zone', count: 120 },
        { key: 'invalid', label: 'Contour invalide', features: parcels(68, 13, 0.4), color: STATUS.alert, shape: 'ring', count: 68 },
      ],
    }),
    template: `<div style="max-width:42rem"><ReportMap :layers="layers" caption="Les 2 000 parcelles recensées, par éligibilité." /></div>`,
  }),
}

/** Aucune géométrie : le cadre le dit, jamais une figure vide. */
export const NoGeometry: Story = {
  name: 'Aucune géométrie',
  render: () => ({
    components: { ReportMap },
    setup: () => ({ layers: [{ key: 'p', label: 'Parcelles', features: [{ geometry: null }], color: STATUS.followed, shape: 'zone' }] }),
    template: `<div style="max-width:42rem"><ReportMap :layers="layers" caption="Les parcelles du projet." /></div>`,
  }),
}

const PARCELS = (soubre as { features: ReportMapFeature[] }).features
const bounds = boundsJson as unknown as Record<'status' | 'measure', [number, number, number, number]>
const byStatus = (s: string) => PARCELS.filter(f => f.properties?.statut === s)

/** ADR-0254 — sur le fond Tolbi (rendu par le produit pour l’étendue) : la clé sous la carte, sur une ligne ; le nord et l’échelle sur leur plaque. */
export const OnBasemap: Story = {
  name: 'Sur le fond Tolbi',
  render: () => ({
    components: { ReportMap },
    setup: () => ({
      basemapStatus, bounds,
      layers: [
        { key: 's', label: 'Suivie', features: byStatus('Suivie'), color: 'var(--ds-bg-brand-solid)', shape: 'zone', count: byStatus('Suivie').length },
        { key: 'q', label: 'Qualité', features: byStatus('Qualité'), color: 'var(--ds-chart-status-warning)', shape: 'zone', count: byStatus('Qualité').length },
        { key: 'a', label: 'En alerte', features: byStatus('En alerte'), color: 'var(--ds-chart-status-critical)', shape: 'ring', count: byStatus('En alerte').length },
      ],
    }),
    template: `<div style="max-width:42rem"><ReportMap caption="Les 28 parcelles du projet, par statut" source="Source : TOLBI, suivi 2025. Fond de carte © TOLBI, © OpenStreetMap." key-title="Statut des parcelles" :layers="layers" :image="basemapStatus" :bounds="bounds.status" /></div>`,
  }),
}

/** ADR-0254 — une mesure : les parcelles le long de la rampe séquentielle, la clé devient l’échelle continue. */
export const Measure: Story = {
  name: 'Une mesure',
  render: () => ({
    components: { ReportMap },
    setup: () => ({ basemapMeasure, bounds, layers: [{ key: 'p', label: 'Parcelles', features: PARCELS, color: 'var(--ds-bg-brand-solid)', shape: 'zone' }] }),
    template: `<div style="max-width:42rem"><ReportMap caption="Le carbone par parcelle, saison 2025" source="Source : TOLBI, suivi 2025." :layers="layers" :measure="{ property: 'carbone', min: 20, max: 42, label: 'Carbone (tCO2e/ha)' }" :image="basemapMeasure" :bounds="bounds.measure" /></div>`,
  }),
}

/** ADR-0254 — pas d’image : les parcelles hachurées (le signe des cartes pour une valeur absente), et la hachure nommée sur la ligne de la clé, sa raison après elle. */
export const Unavailable: Story = {
  name: 'Sans mesure pour la saison',
  render: () => ({
    components: { ReportMap },
    setup: () => ({ basemapMeasure, bounds, layers: [{ key: 'p', label: 'Parcelles', features: PARCELS, color: 'var(--ds-bg-brand-solid)', shape: 'zone' }] }),
    template: `<div style="max-width:42rem"><ReportMap caption="Le carbone par parcelle, saison 2024" source="Source : TOLBI, suivi 2024. Fond de carte © TOLBI, © OpenStreetMap." :layers="layers" unavailable="Sans mesure en 2024" unavailable-reason="Pas d’image : couverture nuageuse supérieure à 80 % sur la période." :image="basemapMeasure" :bounds="bounds.measure" /></div>`,
  }),
}
