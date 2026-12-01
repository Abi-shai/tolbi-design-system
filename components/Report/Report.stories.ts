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
import ReportBlock from './ReportBlock.vue'
import soubre from './fixtures/soubre-parcelles.json'
import boundsJson from './fixtures/basemap-bounds.json'
import cover from './fixtures/cover-soubre.jpg'
import basemapStatus from './fixtures/basemap-status.jpg'
import basemapMeasure from './fixtures/basemap-measure.jpg'
import { DetailRow } from '../DetailRow'
import { DetailList } from '../DetailList'
import { Table } from '../Table'
import { StatGroup } from '../StatGroup'
import { StatTile } from '../StatTile'
import { ChartFrame } from '../ChartFrame'
import { ChartLegend } from '../ChartLegend'
import { Callout } from '../Callout'
import { Badge } from '../Badge'
import { Icon } from '../Icon'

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
        <ReportSection chapter title="Les parcelles" summary="21 parcelles suivies sans écart, 6 en alerte, 1 dont la mesure est estimée.">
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

/* The template's data: the 28 demo parcels of Soubré (etolbi), and the Tolbi basemap
   rendered for their extent — what the product's server renders. */
const bounds = boundsJson as unknown as Record<'status' | 'measure', [number, number, number, number]>
const PARCELS = (soubre as { features: { properties: { statut: string; carbone: number }; geometry: { type: string; coordinates: unknown } }[] }).features
const byStatus = (s: string) => PARCELS.filter(f => f.properties.statut === s)
const STATUS_LAYERS = [
  { key: 'suivie', label: 'Suivie', features: byStatus('Suivie'), color: 'var(--ds-bg-brand-solid)', shape: 'zone', count: byStatus('Suivie').length },
  { key: 'qualite', label: 'Qualité', features: byStatus('Qualité'), color: 'var(--ds-chart-status-warning)', shape: 'zone', count: byStatus('Qualité').length },
  { key: 'alerte', label: 'En alerte', features: byStatus('En alerte'), color: 'var(--ds-chart-status-critical)', shape: 'ring', count: byStatus('En alerte').length },
]
const ALL_PARCELS = [{ key: 'parcelles', label: 'Parcelles', features: PARCELS, color: 'var(--ds-bg-brand-solid)', shape: 'zone' }]

const YEARS = ['2016', '2021', '2026', '2031', '2036']
const PM = [0.31, 0.33, 0.36, 0.38, 0.41, 0.46]
const PF = [0.46, 0.5, 0.53, 0.56, 0.58, 0.6]
const CT = [0.31, 0.31, 0.32, 0.32, 0.33, 0.34]
const line = (vs: number[], from = 0) =>
  vs.map((v, i) => `${i ? 'L' : 'M'}${(((from + i) / 10) * 600).toFixed(1)} ${(100 - ((v - 0.25) / 0.4) * 100).toFixed(1)}`).join('')

/**
 * ADR-0254 — **le gabarit complet**, tel qu’il a été validé page par page le 30 nov. : la couverture (la zone du projet
 * sur le fond Tolbi, le bas vert, le module, le titre, le projet, les repères), le sommaire en colonne verte, les
 * chapitres sous leur bandeau, les blocs de données sur leur pavé gris (légende au-dessus, source en italique
 * dessous), les chiffres clés mesurés, la carte et sa clé en cartouche, la mesure en couleurs et la saison sans image,
 * la note, l’équation, les annexes, les lignes à signer. Rien ne réagit. Imprimez-le : A4, la couverture, le sommaire
 * et les ouvertures de chapitre vont jusqu’aux bords, l’en-tête et le pied courent sur les autres pages, le logo
 * Tolbi signe chaque pied.
 */
export const Template: Story = {
  name: 'Le gabarit complet',
  render: () => ({
    components: {
      Report, ReportSection, ReportSignature, ReportCover, ReportToc, ReportFigure, ReportMap, ReportProse, ReportEquation,
      ReportAnnexes, ReportBlock, DetailList, Table, StatGroup, StatTile, ChartFrame, Callout, Icon,
    },
    setup: () => ({
      cover, bounds, basemapStatus, basemapMeasure, STATUS_LAYERS, ALL_PARCELS, YEARS,
      measured: line(PM), forecast: line(PF, 5), controls: line(CT),
      identity: [
        { label: 'Localisation', value: 'Soubré, région de la Nawa, Côte d’Ivoire' },
        { label: 'Activité', value: 'Cacao en agroforesterie' },
        { label: 'Période de suivi', value: '2021 → 2025' },
        { label: 'Parcelles', value: '28' },
        { label: 'Surface suivie', value: '385 ha' },
        { label: 'Indicateurs', value: 'Carbone, biomasse, hauteur de canopée, couvert arboré' },
        { label: 'Identifiant registre', value: null },
      ],
      stock: {
        columns: [
          { key: 'year', label: 'Année' },
          { key: 'stock', label: 'Stock (tCO2e)', numeric: true },
          { key: 'gap', label: 'Écart annuel (tCO2e)', numeric: true },
        ],
        rows: [
          { id: 1, year: '2021', stock: '10 842', gap: '—' },
          { id: 2, year: '2022', stock: '11 205', gap: '+363' },
          { id: 3, year: '2023', stock: '11 989', gap: '+784' },
          { id: 4, year: '2024', stock: '12 381', gap: '+392' },
          { id: 5, year: '2025', stock: '12 201', gap: '-180' },
        ],
      },
      alerts: {
        columns: [
          { key: 'severity', label: 'Sévérité' },
          { key: 'plot', label: 'Parcelle' },
          { key: 'area', label: 'Surface (ha)', numeric: true },
          { key: 'finding', label: 'Constat' },
        ],
        rows: [
          { id: 1, severity: 'Critique', plot: 'FPH-SBR-005', area: '17,3', finding: 'Couvert arboré −28 pts depuis 2024' },
          { id: 2, severity: 'Critique', plot: 'FPH-SBR-008', area: '18,1', finding: 'Défriche détectée en mars 2025' },
          { id: 3, severity: 'Attention', plot: 'FPH-SBR-012', area: '15,9', finding: 'Image nuageuse, mesure estimée' },
          { id: 4, severity: 'Attention', plot: 'FPH-SBR-014', area: '13,7', finding: 'Biomasse −5 %' },
        ],
      },
      isCurrent: (row: { year?: string }) => row.year === '2025',
      files: [
        { name: '01_parcelles.csv', description: 'Les 28 parcelles, leurs mesures par année', fingerprint: '9f2c41ab7e0d55c3' },
        { name: '02_parcelles.geojson', description: 'Contours des parcelles (WGS84)', fingerprint: '4be01d97a3c2f810' },
        { name: '03_parcelles.kml', description: 'Contours des parcelles (KML)', fingerprint: 'c07a5e2219bd4f66' },
        { name: '04_mesures_2021_2025.csv', description: 'Indice de stock, biomasse et couvert, par parcelle et par année', fingerprint: '1d8e6f03b29a7c54' },
        { name: '05_alertes_2025.csv', description: 'Les 6 alertes de la saison et leur constat', fingerprint: '77a0b2c9e41f0a6b' },
        { name: '06_methode_indicateurs.pdf', description: 'Note de méthode des indicateurs satellite', fingerprint: 'e41f0a6b9f2c41ab' },
      ],
      terms: [
        { symbol: 'PBₜ', meaning: 'le performance benchmark de l’année t ;' },
        { symbol: 'ΔSIc, ΔSIp', meaning: 'la progression annuelle de l’indice de stock des témoins et du projet.' },
      ],
    }),
    template: `
      <Report
        title="Rapport de suivi 2025"
        reference="TOS-DMRV-2025-26499"
        date="30 nov. 2026"
        module="Carbone"
      >
        <template #cover>
          <ReportCover
            subject="Soubré — suivi agroforesterie"
            :image="cover"
            :details="[{ label: 'Référence', value: 'TOS-DMRV-2025-26499' }, { label: 'Préparé pour', value: 'TOLBI OS' }, { label: 'Édité le', value: '30 nov. 2026' }]"
          />
        </template>

        <ReportToc />

        <ReportSection chapter title="Le projet" summary="28 parcelles de cacao en agroforesterie, 385 ha autour de Soubré, suivies par satellite depuis 2021.">
          <ReportBlock><DetailList :items="identity" /></ReportBlock>
          <ReportMap
            caption="Les 28 parcelles du projet, par statut"
            source="Source : TOLBI, suivi 2025. Fond de carte © TOLBI, © OpenStreetMap."
            key-title="Statut des parcelles"
            :layers="STATUS_LAYERS"
            :image="basemapStatus"
            :bounds="bounds.status"
          />
        </ReportSection>

        <ReportSection chapter title="Résultat" summary="Sur 2021 → 2025, l’indice de stock du projet a progressé de +0,0167 par an contre +0,0024 pour ses témoins.">
          <template #figures>
            <StatGroup note="Variations depuis 2024.">
              <StatTile label="Gain de carbone" value="+996" unit="tCO2e" delta="+3,2 %" trend="up" />
              <StatTile label="Stock 2025" value="12 201" unit="tCO2e" />
              <StatTile label="Parcelles en alerte" value="6" unit="sur 28" delta="+3" trend="up" polarity="lower-is-better" />
              <StatTile label="Biomasse 2025" caption="Non mesurée : nuages" />
            </StatGroup>
          </template>
          <ReportBlock caption="L’indice de stock, projet et témoins, 2016 → 2036" source="Source : TOLBI, suivi satellite 2016–2025 ; prévision au-delà de 2025.">
            <ChartFrame :y-ticks="['0,65', '0,55', '0,45', '0,35', '0,25']" :x-ticks="YEARS" :height="200"
              :columns="11" x-scale="point" :y-domain="[0.25, 0.65]" :forecast-from="5" :references="[{ value: 0.4, label: 'Seuil 0,40' }]">
              <svg viewBox="0 0 600 100" preserveAspectRatio="none" style="width:100%; height:100%; display:block; overflow:visible">
                <path :d="controls" fill="none" stroke="var(--ds-text-subtlest)" stroke-width="2" vector-effect="non-scaling-stroke" />
                <path :d="measured" fill="none" stroke="var(--ds-bg-brand-solid)" stroke-width="3" vector-effect="non-scaling-stroke" />
                <path :d="forecast" fill="none" stroke="var(--ds-bg-brand-solid)" stroke-width="3" stroke-dasharray="7 5" vector-effect="non-scaling-stroke" />
              </svg>
            </ChartFrame>
          </ReportBlock>
        </ReportSection>

        <ReportSection :level="2" title="Le stock, année par année" summary="Le stock a progressé chaque année jusqu’en 2024 ; 2025 marque un premier recul, porté par deux défriches.">
          <ReportBlock caption="Le stock de carbone du projet, par année" source="Source : TOLBI, suivi satellite 2021–2025.">
            <Table :columns="stock.columns" :rows="stock.rows" :highlight-row="isCurrent" :total-row="{ year: 'Total 2021 → 2025', gap: '+1 359' }" :framed="false" />
          </ReportBlock>
          <ReportBlock caption="Les parcelles en alerte, par sévérité">
            <Table :columns="alerts.columns" :rows="alerts.rows" :framed="false">
              <template #cell-severity="{ value }">
                <span :style="{ display: 'inline-flex', alignItems: 'center', gap: '6px', font: 'var(--ds-font-label-md-strong)', color: value === 'Critique' ? 'var(--ds-text-on-error-subtle)' : 'var(--ds-text-on-warning-subtle)' }">
                  <Icon :name="value === 'Critique' ? 'circle-alert' : 'triangle-alert'" :size="16" />{{ value }}
                </span>
              </template>
            </Table>
          </ReportBlock>
        </ReportSection>

        <ReportSection :level="2" title="Les remplacements de points de contrôle" summary="Aucun point de contrôle n’a été remplacé en 2025." />

        <ReportSection chapter title="Les parcelles" summary="Le carbone mesuré parcelle par parcelle ; la saison 2024 n’a pas d’image exploitable.">
          <ReportMap
            caption="Le carbone par parcelle, saison 2025"
            source="Source : TOLBI, suivi 2025. Fond de carte © TOLBI, © OpenStreetMap."
            :layers="ALL_PARCELS"
            :measure="{ property: 'carbone', min: 20, max: 42, label: 'Carbone (tCO2e/ha)' }"
            :image="basemapMeasure"
            :bounds="bounds.measure"
          />
          <ReportMap
            caption="Le carbone par parcelle, saison 2024"
            source="Source : TOLBI, suivi 2024. Fond de carte © TOLBI, © OpenStreetMap."
            :layers="ALL_PARCELS"
            unavailable="Sans mesure en 2024"
            unavailable-reason="Pas d’image : couverture nuageuse supérieure à 80 % sur la période."
            :image="basemapMeasure"
            :bounds="bounds.measure"
          />
        </ReportSection>

        <ReportSection chapter title="Méthode" summary="Comment le stock est estimé, comparé à ses témoins, et l’incertitude qui en est déduite.">
          <ReportSection :level="2" title="L’indice de stock">
            <ReportProse>
              <p>Le stock est estimé par parcelle à partir de quatre indicateurs satellite, puis comparé à quarante points de contrôle appariés sur cinq covariables (pente, altitude, distance aux routes, distance aux villages, couvert arboré de référence).</p>
              <p>Le performance benchmark mesure la part de la progression du projet qui dépasse celle de ses témoins :</p>
            </ReportProse>
            <ReportEquation label="A8" :terms="terms">PB<sub>t</sub> = 1 − ΔSI<sub>c</sub> / ΔSI<sub>p</sub></ReportEquation>
            <Callout tone="warning" text="Le stock est modélisé pour la seule culture détectée sur chaque parcelle ; les 3 parcelles en culture mixte sont exclues du calcul." />
          </ReportSection>

          <ReportSection :level="2" title="L’incertitude" summary="L’incertitude est la demi-largeur de l’intervalle de confiance à 90 % du stock, propagée de la parcelle au projet. Elle est déduite du crédit avant délivrance." />
        </ReportSection>

        <ReportAnnexes :files="files" summary="Six fichiers accompagnent ce rapport : les données, les géométries et la note de méthode." />

        <ReportSection chapter title="Attestation" summary="Les parties signataires attestent les informations de ce rapport.">
          <ReportSignature :signatories="[
            { party: 'Opérateur', onBehalfOf: 'Coopérative du bassin de la Nawa', date: '30 nov. 2026', name: 'Awa Diop, responsable conformité' },
            { party: 'Mandataire', onBehalfOf: 'Tolbi SAS' },
          ]">
            Ce rapport a été produit par TOLBI OS à partir des données satellitaires et déclaratives du projet. Les parties attestent l’exactitude des informations qu’elles ont fournies.
          </ReportSignature>
        </ReportSection>
      </Report>
    `,
  }),
}
