import type { Meta, StoryObj } from '@storybook/vue3'
import ReportSection from './ReportSection.vue'
import { StatGroup } from '../StatGroup'
import { StatTile } from '../StatTile'

const meta: Meta<typeof ReportSection> = {
  title: 'Structure/Report/Section',
  component: ReportSection,
  tags: ['wip'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Une section numérotée d’un `Report` (ADR-0089). **Le numéro vient d’un compteur CSS** : l’ordre ' +
          'du document le décide, personne ne le tape — et insérer une section au milieu renumérote le reste ' +
          'sans qu’on y touche, comme les champs numérotés de la DDS officielle.\n\n' +
          'Sur le papier, son titre **ne termine jamais une page** (`break-after: avoid`).\n\n' +
          'Le compteur est remis à zéro par `.ds-report` : hors d’un rapport, les sections continuent de ' +
          'compter depuis le début du document — c’est pourquoi la démonstration ci-dessous pose son propre ' +
          '`counter-reset`.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ReportSection>

/** Trois sections qui se numérotent toutes seules, dans l’ordre où elles sont écrites. */
export const Default: Story = {
  name: 'Elles se numérotent',
  render: () => ({
    components: { ReportSection },
    template: `
      <div style="counter-reset:ds-report-section;display:flex;flex-direction:column;gap:24px;max-width:640px;font:var(--ds-font-body-md);color:var(--ds-text-default)">
        <ReportSection title="Objet de la déclaration">
          <p style="margin:0">La présente déclaration couvre les lots de cacao de la campagne 2024-2025 mis sur le marché de l’Union européenne.</p>
        </ReportSection>
        <ReportSection title="Géolocalisation des parcelles">
          <p style="margin:0">Les 128 parcelles sont décrites par un polygone, sauf celles de moins de quatre hectares, décrites par un point.</p>
        </ReportSection>
        <ReportSection title="Évaluation du risque">
          <p style="margin:0">Aucun risque, ou un risque négligeable, n’a été identifié au terme de l’analyse satellitaire et documentaire.</p>
        </ReportSection>
      </div>
    `,
  }),
}

/**
 * ADR-0253 — **deux niveaux, numérotés seuls** : un `level` 2 compte dans le niveau 1 qui le précède (2, 2.1, 2.2, 3),
 * qu’il soit écrit dedans ou après lui. `summary` est le **résultat en une ou deux phrases** — le fait et son chiffre,
 * pas le mode d’emploi — à une place fixe : sous les tuiles (`#figures`), ou sous le titre sans elles. Sur papier, le
 * titre, les tuiles et la phrase forment un bloc qui ne se coupe pas : **un titre n’est jamais seul en bas de page**.
 */
export const Levels: Story = {
  name: 'Deux niveaux et un résultat',
  render: () => ({
    components: { ReportSection, StatGroup, StatTile },
    template: `
      <div style="counter-reset:ds-report-section;display:flex;flex-direction:column;gap:24px;max-width:640px;font:var(--ds-font-body-md);color:var(--ds-text-default)">
        <ReportSection title="Résultat" summary="Sur 2016 → 2026, l’indice de stock du projet a progressé de +0,0167 par an contre +0,0024 pour ses témoins.">
          <template #figures>
            <StatGroup>
              <StatTile label="Part créditable" value="86" unit="%" />
              <StatTile label="Crédits estimés" value="65 762" unit="tCO2e" />
              <StatTile label="Écart" value="15,8" unit="|Z|" />
            </StatGroup>
          </template>
        </ReportSection>
        <ReportSection title="Le benchmark">
          <p style="margin:0">Le performance benchmark compare le projet à quarante points de contrôle appariés.</p>
        </ReportSection>
        <ReportSection :level="2" title="Points du projet">
          <p style="margin:0">Quarante points tirés dans la zone du projet.</p>
        </ReportSection>
        <ReportSection :level="2" title="Points de contrôle">
          <p style="margin:0">Quarante points appariés sur cinq covariables.</p>
        </ReportSection>
        <ReportSection title="Annexes" />
      </div>
    `,
  }),
}
