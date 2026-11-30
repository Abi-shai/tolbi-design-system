import type { Meta, StoryObj } from '@storybook/vue3'
import Report from './Report.vue'
import ReportSection from './ReportSection.vue'
import ReportSignature from './ReportSignature.vue'
import ReportCover from './ReportCover.vue'
import ReportToc from './ReportToc.vue'
import ReportFigure from './ReportFigure.vue'
import ReportMap from './ReportMap.vue'
import ReportProse from './ReportProse.vue'
import ReportEquation from './ReportEquation.vue'
import ReportAnnexes from './ReportAnnexes.vue'
import { REPORT_STATUS } from './context'
import { DetailRow } from '../DetailRow'
import { DetailList } from '../DetailList'
import { Table } from '../Table'
import { StatGroup } from '../StatGroup'
import { StatTile } from '../StatTile'
import { ChartFrame } from '../ChartFrame'
import { ChartLegend } from '../ChartLegend'
import { Callout } from '../Callout'
import { Badge } from '../Badge'

const meta: Meta<typeof Report> = {
  title: 'Structure/Report',
  component: Report,
  tags: ['wip'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Un document qui s’imprime (ADR-0089, piste A) — la DDS d’abord, puis les rapports dMRV, Scan, Baseline. Sobre, comme ' +
          'le document officiel : une ligne d’en-tête (la marque, le statut), le titre et sa référence, des sections qui se ' +
          'numérotent seules (`ReportSection`), les `DetailRow`, `Table` et figures du produit, la déclaration et sa signature ' +
          '(`ReportSignature`, annexe II). Sur papier : A4, marges de 20 mm, en-tête courant dès la page 2 et pied « Page n sur ' +
          'N » (Chrome 131+), un titre jamais seul en bas de page, une ligne jamais coupée. À l’écran : la feuille sur le fond ' +
          'gris et « Imprimer » au-dessus, que le papier ne montre pas.\n\n' +
          '**ADR-0253 — les 16 blocs des rapports** : le statut vient d’une **liste fermée** (`provisional`, `final`, ' +
          '`submitted`, `validated`, `rejected`) qui fixe le mot et le ton ; l’en-tête courant tient **une ligne** (le titre ' +
          'se coupe, la référence reste) ; au-delà de 6 pages une couverture (`#cover`, `ReportCover`) prend la place de ' +
          'l’en-tête ; `ReportToc` lit les sections ; et **dans un rapport chaque bloc prend sa forme imprimée** — `Table`, ' +
          '`ChartFrame`, `Callout` — sans qu’on le lui dise.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

const PRODUCTS = {
  columns: [
    { key: 'code', label: 'Code SH' },
    { key: 'label', label: 'Description' },
    { key: 'qty', label: 'Quantité', align: 'right' },
    { key: 'area', label: 'Surface', align: 'right' },
  ],
  rows: [
    { id: 1, code: '1801', label: 'Cacao en fèves, brut', qty: '12 400 kg', area: '10,7 ha' },
    { id: 2, code: '1806 10', label: 'Poudre de cacao sucrée', qty: '2 100 kg', area: '—' },
    { id: 3, code: '0901 11', label: 'Café non torréfié', qty: '8 000 kg', area: '6,2 ha' },
  ],
}

/* A field seen from above, for the story only. */
const MAP = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 60"><rect width="160" height="60" fill="#6d8a4f"/><path d="M0 40 L60 20 L160 35 L160 60 L0 60Z" fill="#8fa35c"/><path d="M40 12 L90 6 L110 28 L60 34Z" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 2"/></svg>')

export const Dds: Story = {
  name: 'La déclaration de diligence raisonnée',
  render: () => ({
    components: { Report, ReportSection, ReportSignature, DetailRow, Table },
    setup: () => ({ PRODUCTS, MAP }),
    template: `
      <Report
        title="Déclaration de diligence raisonnée"
        reference="DDR-SN-2026-0142"
        date="27 oct. 2026"
        status="submitted"
        status-label="Déposée"
        footer="Tolbi · généré le 27 oct. 2026 à 10:42"
      >
        <template #summary>
          <dl style="margin:0">
            <DetailRow label="Opérateur" value="Coopérative agricole de Kaolack" />
            <DetailRow label="Pays" value="Sénégal" />
            <DetailRow label="Identifiants" value="TVA SN 0042198 · EORI SN0042198A" mono />
            <DetailRow label="Activité" value="Exportation" />
          </dl>
        </template>
        <ReportSection title="Les produits">
          <Table :columns="PRODUCTS.columns" :rows="PRODUCTS.rows" />
        </ReportSection>
        <ReportSection title="Les parcelles">
          <figure style="margin:0; display:flex; flex-direction:column; gap:var(--ds-spacing-sm)">
            <img :src="MAP" alt="Trois parcelles tracées à Kaolack" style="width:100%; aspect-ratio:8/3; object-fit:cover; border-radius:var(--ds-radius-inner)" />
            <figcaption style="font:var(--ds-font-body-sm); color:var(--ds-text-subtle)">Figure 1 — 3 parcelles, 16,9 ha, à Kaolack. Géolocalisation complète en annexe (GeoJSON).</figcaption>
          </figure>
        </ReportSection>
        <ReportSection title="L’évaluation du risque">
          <dl style="margin:0">
            <DetailRow label="Déforestation après le 31/12/2020" value="Aucune détectée (Sentinel-2)" />
            <DetailRow label="Légalité" value="Titres fonciers vérifiés" />
            <DetailRow label="Risque" value="Négligeable" />
          </dl>
        </ReportSection>
        <ReportSection title="Déclaration">
          <ReportSignature on-behalf-of="Coopérative agricole de Kaolack" date="27 oct. 2026" name="Awa Diop, responsable conformité">
            En soumettant cette déclaration de diligence raisonnée, l’opérateur confirme que la diligence raisonnée a été exercée
            conformément au règlement (UE) 2023/1115 et qu’aucun risque, ou seulement un risque négligeable, n’a été constaté.
          </ReportSignature>
        </ReportSection>
      </Report>
    `,
  }),
}

/** ADR-0253 — les cinq statuts : le mot fixe le ton, jamais l’appelant. */
export const Statuses: Story = {
  name: 'Les statuts',
  render: () => ({
    components: { Badge },
    setup: () => ({ REPORT_STATUS }),
    template: `
      <div style="display:flex; gap:var(--ds-spacing-md); padding:var(--ds-spacing-3xl)">
        <Badge v-for="(s, key) in REPORT_STATUS" :key="key" :label="s.label" :tone="s.tone" size="md" />
      </div>
    `,
  }),
}

/* Parcels for the template: quadrilaterals around Soubré, seeded. */
function parcels(n: number, seed: number) {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  return Array.from({ length: n }, () => {
    const lon = -6.6 + (rnd() - 0.5) * 0.1
    const lat = 5.78 + (rnd() - 0.5) * 0.05
    const w = 0.002 + rnd() * 0.004
    const h = 0.0015 + rnd() * 0.003
    return { geometry: { type: 'Polygon', coordinates: [[[lon, lat], [lon + w, lat], [lon + w, lat - h], [lon, lat - h], [lon, lat]]] } }
  })
}

const MEASURED = [11.2, 11.6, 11.99, 12.38, 12.2]
const line = (vs: (number | null)[]) => {
  let d = ''
  let open = false
  vs.forEach((v, i) => {
    if (v === null) { open = false; return }
    d += `${open ? 'L' : 'M'}${((i / (vs.length - 1)) * 600).toFixed(1)} ${(100 - ((v - 10.8) / 2) * 100).toFixed(1)}`
    open = true
  })
  return d
}

/**
 * ADR-0253 — **le gabarit complet**, un bloc de chaque : la couverture (au-delà de 6 pages), le sommaire lu depuis les
 * sections, la fiche d’identité (`DetailList`, « — » pour une valeur absente), les tuiles et leur phrase de résultat,
 * une sous-section, une courbe avec seuil, un tableau avec son total et son vrai signe moins, une note, la carte des
 * parcelles, le texte de méthode et ses équations, les annexes, deux signataires. Imprimez-le : l’en-tête courant d’un
 * titre long tient sur une ligne, l’en-tête des tableaux se répète, aucun titre ne reste seul en bas de page.
 */
export const Template: Story = {
  name: 'Le gabarit complet',
  render: () => ({
    components: {
      Report, ReportSection, ReportSignature, ReportCover, ReportToc, ReportFigure, ReportMap, ReportProse, ReportEquation,
      ReportAnnexes, DetailList, Table, StatGroup, StatTile, ChartFrame, ChartLegend, Callout,
    },
    setup: () => ({
      identity: [
        { label: 'Projet', value: 'Soubré — suivi agroforesterie' },
        { label: 'Préparé pour', value: 'TOLBI OS' },
        { label: 'Période', value: '2016 → 2026' },
        { label: 'Parcelles', value: '28 parcelles · 385 ha' },
        { label: 'Project ID', value: null },
      ],
      stock: {
        columns: [
          { key: 'year', label: 'Année' },
          { key: 'stock', label: 'Stock (tCO2e)', numeric: true },
          { key: 'gap', label: 'Écart', numeric: true },
        ],
        rows: [
          { id: 1, year: '2023', stock: '11 989', gap: '+392' },
          { id: 2, year: '2024', stock: '12 381', gap: '+392' },
          { id: 3, year: '2025', stock: '12 201', gap: '-180' },
        ],
      },
      alerts: {
        columns: [{ key: 'plot', label: 'Parcelle' }, { key: 'finding', label: 'Constat' }],
      },
      many: {
        columns: [{ key: 'plot', label: 'Parcelle' }, { key: 'area', label: 'Surface (ha)', numeric: true }, { key: 'cover', label: 'Couvert (%)', numeric: true }],
        rows: Array.from({ length: 60 }, (_, i) => ({ id: i, plot: `FPH-SBR-${String(i + 1).padStart(3, '0')}`, area: (0.6 + ((i * 37) % 23) / 10).toFixed(1).replace('.', ','), cover: String(40 + ((i * 13) % 45)) })),
      },
      layers: [
        { key: 'followed', label: 'Suivie', features: parcels(21, 3), color: 'var(--ds-chart-sequential-4)', shape: 'zone', count: 21 },
        { key: 'quality', label: 'Qualité', features: parcels(1, 7), color: 'var(--ds-chart-status-warning)', shape: 'zone', count: 1 },
        { key: 'alert', label: 'En alerte', features: parcels(6, 11), color: 'var(--ds-chart-status-critical)', shape: 'ring', count: 6 },
      ],
      files: [
        { name: '01_project_plots.csv', description: 'Les 40 points du projet', fingerprint: '9f2c41ab7e0d55c3' },
        { name: '01_project_plots.geojson', description: 'Contours (WGS84)', fingerprint: '4be01d97a3c2f810' },
        { name: 'project_area.kml', description: 'Périmètre (KML)', fingerprint: 'c07a5e2219bd4f66' },
      ],
      GREEN: 'var(--ds-chart-sequential-4)',
      measured: line(MEASURED),
    }),
    template: `
      <Report
        title="Monitoring Report 2016 → 2026, période de vérification n° 2 — Soubré, suivi agroforesterie sur 1 000 ha"
        reference="TOS-ARR-2026-78963"
        date="30 nov. 2026"
        status="provisional"
        footer="TOLBI OS · édité le 30 nov. 2026 à 10:40 UTC"
      >
        <template #cover>
          <ReportCover
            kicker="ARR · Dynamic baseline · VM0047"
            module="Carbone"
            title="Monitoring Report 2016 → 2026, période de vérification n° 2"
            subject="Soubré — suivi agroforesterie, 1 000 ha"
            :details="[{ label: 'Référence', value: 'TOS-ARR-2026-78963' }, { label: 'Préparé pour', value: 'TOLBI OS' }, { label: 'Édité le', value: '30 nov. 2026' }]"
          />
        </template>

        <ReportToc />

        <ReportSection title="Le projet">
          <DetailList :items="identity" />
        </ReportSection>

        <ReportSection title="Résultat" summary="Sur 2016 → 2026, l’indice de stock du projet a progressé de +0,0167 par an contre +0,0024 pour ses témoins.">
          <template #figures>
            <StatGroup>
              <StatTile label="Gain de carbone" value="+996" unit="tCO2e" delta="+3,2 %" trend="up" />
              <StatTile label="Parcelles en alerte" value="6/28" delta="+3" trend="up" polarity="lower-is-better" />
              <StatTile label="Émissions du projet" value="−12" unit="%" delta="−12 %" trend="down" polarity="lower-is-better" />
              <StatTile label="Biomasse 2025" unit="t/ha" caption="Non mesurée : nuages sur la saison" />
            </StatGroup>
          </template>
          <ChartFrame title="Stock de carbone" :y-ticks="['12 800', '11 800', '10 800']" :x-ticks="['2021', '2023', '2025']" :height="160"
            :y-domain="[10.8, 12.8]" :references="[{ value: 11.5, label: 'Seuil 11 500' }]">
            <template #legend><ChartLegend :items="[{ key: 's', label: 'Stock', color: GREEN }, { key: 't', label: 'Seuil', color: 'var(--ds-chart-threshold)', shape: 'dashed' }]" /></template>
            <svg viewBox="0 0 600 100" preserveAspectRatio="none" style="width:100%; height:100%; display:block">
              <path :d="measured" fill="none" :stroke="GREEN" stroke-width="2" vector-effect="non-scaling-stroke" />
            </svg>
          </ChartFrame>
          <Table :columns="stock.columns" :rows="stock.rows" :total-row="{ stock: '36 571', gap: '+604' }" />
          <Callout tone="warning" dismissible text="Modélisé uniquement pour la culture détectée ; les autres parcelles sont exclues." />
        </ReportSection>

        <ReportSection :level="2" title="Les alertes">
          <Table :columns="alerts.columns" :rows="[]" empty-text="Aucune alerte en 2025." />
        </ReportSection>

        <ReportSection :level="2" title="Les parcelles une à une">
          <Table :columns="many.columns" :rows="many.rows" density="compact" />
        </ReportSection>

        <ReportSection title="Les parcelles">
          <ReportMap :layers="layers" caption="Les 28 parcelles suivies, par statut, saison 2025." />
        </ReportSection>

        <ReportSection title="Méthode">
          <ReportProse>
            <p>Les points de contrôle sont appariés aux points du projet sur cinq covariables ; la qualité de l’appariement est vérifiée par la différence moyenne standardisée.</p>
            <ReportEquation label="A8">PB<sub>t</sub> = 1 − ΔSI<sub>c</sub> / ΔSI<sub>p</sub></ReportEquation>
          </ReportProse>
        </ReportSection>

        <ReportAnnexes :files="files" />

        <ReportSection title="Attestation">
          <ReportSignature :signatories="[
            { party: 'Opérateur', onBehalfOf: 'Coopérative de Soubré', date: '30 nov. 2026', name: 'Awa Diop, responsable conformité' },
            { party: 'Mandataire', onBehalfOf: 'Tolbi SAS' },
          ]">
            Ce rapport a été généré par TOLBI OS à partir des données satellitaires et déclaratives du projet.
          </ReportSignature>
        </ReportSection>
      </Report>
    `,
  }),
}
