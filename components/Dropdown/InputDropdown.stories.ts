import type { Meta, StoryObj } from '@storybook/vue3'
import { ref } from 'vue'
import InputDropdown from './InputDropdown.vue'
import FormField from '../FormField/FormField.vue'
import type { InputDropdownOption } from './InputDropdown.vue'
import { flags } from '../Flag'

const teamMembers: InputDropdownOption[] = [
  { value: 'phoenix', label: 'Phoenix Baker',  supportingText: '@phoenix' },
  { value: 'olivia',  label: 'Olivia Rhye',    supportingText: '@olivia'  },
  { value: 'lana',    label: 'Lana Steiner',   supportingText: '@lana'    },
  { value: 'demi',    label: 'Demi Wilkinson', supportingText: '@demi'    },
  { value: 'candice', label: 'Candice Wu',     supportingText: '@candice' },
  { value: 'natali',  label: 'Natali Craig',   supportingText: '@natali'  },
  { value: 'drew',    label: 'Drew Cano',      supportingText: '@drew'    },
  { value: 'orlando', label: 'Orlando Diggs',  supportingText: '@orlando' },
]

const iconMembers: InputDropdownOption[] = teamMembers.map(m => ({ ...m, icon: 'user' as const }))

const dotMembers: InputDropdownOption[] = [
  { value: 'active',   label: 'Active',   supportingText: 'Online now',    dotColor: 'var(--ds-text-success)' },
  { value: 'away',     label: 'Away',     supportingText: 'Be right back', dotColor: 'var(--ds-text-warning)' },
  { value: 'offline',  label: 'Offline',  supportingText: 'Not available', dotColor: 'var(--ds-text-subtlest)'      },
  { value: 'busy',     label: 'Busy',     supportingText: 'Do not disturb',dotColor: 'var(--ds-text-error)'   },
]

const meta: Meta<typeof InputDropdown> = {
  title: 'Saisie/InputDropdown',
  component: InputDropdown,
  tags: ['stable'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'A form field-style select dropdown. Supports default, icon-leading, avatar-leading, dot-leading, and search types.',
      },
    },
  },
  argTypes: {
    type: {
      control: 'inline-radio',
      options: ['default', 'icon-leading', 'avatar-leading', 'dot-leading', 'search'],
      table: { category: 'Apparence', defaultValue: { summary: "'default'" } },
    },
    placeholder: {
      control: 'text',
      table: { category: 'Contenu', defaultValue: { summary: "'Select...'" } },
    },
    modelValue: {
      control: 'text',
      table: { category: 'État' },
    },
  },
  args: {
    type: 'default',
    placeholder: 'Select team member',
    options: teamMembers,
    modelValue: null,
  },
}

export default meta
type Story = StoryObj<typeof meta>

// ── Playground ───────────────────────────────────────────────────────

export const Playground: Story = {
  name: 'Playground',
  render: (args) => ({
    components: { InputDropdown, FormField },
    setup() {
      const value = ref(args.modelValue ?? null)
      return { args, value }
    },
    template: `
      <FormField label="Team member" hint="This is a hint text to help user." style="width: 320px;">
        <InputDropdown
          v-bind="args"
          v-model="value"
        />
      </FormField>
    `,
  }),
}

// ── All types ────────────────────────────────────────────────────────

export const AllTypes: Story = {
  name: 'All types',
  parameters: { layout: 'padded' },
  render: () => ({
    components: { InputDropdown, FormField },
    setup() {
      const defaultVal     = ref('olivia')
      const iconVal        = ref('olivia')
      const avatarVal      = ref('olivia')
      const dotVal         = ref('active')
      const searchVal      = ref('olivia')
      const teamMembers: InputDropdownOption[] = [
        { value: 'phoenix', label: 'Phoenix Baker',  supportingText: '@phoenix' },
        { value: 'olivia',  label: 'Olivia Rhye',    supportingText: '@olivia'  },
        { value: 'lana',    label: 'Lana Steiner',   supportingText: '@lana'    },
        { value: 'demi',    label: 'Demi Wilkinson', supportingText: '@demi'    },
        { value: 'candice', label: 'Candice Wu',     supportingText: '@candice' },
        { value: 'natali',  label: 'Natali Craig',   supportingText: '@natali'  },
        { value: 'drew',    label: 'Drew Cano',      supportingText: '@drew'    },
      ]
      const iconMembers: InputDropdownOption[]   = teamMembers.map(m => ({ ...m, icon: 'user' as const }))
      const dotMembers: InputDropdownOption[] = [
        { value: 'active',  label: 'Active',  supportingText: 'Online now',     dotColor: 'var(--ds-text-success)' },
        { value: 'away',    label: 'Away',    supportingText: 'Be right back',  dotColor: 'var(--ds-text-warning)' },
        { value: 'offline', label: 'Offline', supportingText: 'Not available',  dotColor: 'var(--ds-text-subtlest)'      },
      ]
      return { defaultVal, iconVal, avatarVal, dotVal, searchVal, teamMembers, iconMembers, dotMembers }
    },
    template: `
      <div style="display: flex; gap: 48px; align-items: flex-start; padding: 24px; flex-wrap: wrap;">
        <div style="width: 320px;">
          <FormField label="Default">
            <InputDropdown type="default" placeholder="Select team member" hint-text="This is a hint text to help user." :options="teamMembers" v-model="defaultVal" />
          </FormField>
        </div>
        <div style="width: 320px;">
          <FormField label="Icon leading">
            <InputDropdown type="icon-leading" placeholder="Select team member" hint-text="This is a hint text to help user." leading-icon="user" :options="iconMembers" v-model="iconVal" />
          </FormField>
        </div>
        <div style="width: 320px;">
          <FormField label="Avatar leading">
            <InputDropdown type="avatar-leading" placeholder="Select team member" hint-text="This is a hint text to help user." :options="teamMembers" v-model="avatarVal" />
          </FormField>
        </div>
        <div style="width: 320px;">
          <FormField label="Dot leading">
            <InputDropdown type="dot-leading" placeholder="Select status" hint-text="This is a hint text to help user." :options="dotMembers" v-model="dotVal" />
          </FormField>
        </div>
        <div style="width: 320px;">
          <FormField label="Search">
            <InputDropdown type="search" placeholder="Search team member" hint-text="This is a hint text to help user." :options="teamMembers" v-model="searchVal" />
          </FormField>
        </div>
      </div>
    `,
  }),
}

// ── Placeholder states ───────────────────────────────────────────────

export const Placeholder: Story = {
  name: 'Placeholder states',
  parameters: { layout: 'padded' },
  render: () => ({
    components: { InputDropdown, FormField },
    setup() {
      const teamMembers: InputDropdownOption[] = [
        { value: 'olivia', label: 'Olivia Rhye', supportingText: '@olivia' },
        { value: 'lana',   label: 'Lana Steiner', supportingText: '@lana'  },
      ]
      const iconMembers = teamMembers.map(m => ({ ...m, icon: 'user' as const }))
      const dotMembers: InputDropdownOption[] = [
        { value: 'active', label: 'Active', supportingText: 'Online now', dotColor: 'var(--ds-text-success)' },
      ]
      return { teamMembers, iconMembers, dotMembers }
    },
    template: `
      <div style="display: flex; gap: 32px; align-items: flex-start; padding: 24px; flex-wrap: wrap;">
        <div style="width: 320px;">
          <FormField label="Default">
            <InputDropdown type="default" placeholder="Select team member" :options="teamMembers" />
          </FormField>
        </div>
        <div style="width: 320px;">
          <FormField label="Icon leading">
            <InputDropdown type="icon-leading" placeholder="Select team member" leading-icon="user" :options="iconMembers" />
          </FormField>
        </div>
        <div style="width: 320px;">
          <FormField label="Avatar leading">
            <InputDropdown type="avatar-leading" placeholder="Select team member" :options="teamMembers" />
          </FormField>
        </div>
        <div style="width: 320px;">
          <FormField label="Dot leading">
            <InputDropdown type="dot-leading" placeholder="Select status" :options="dotMembers" />
          </FormField>
        </div>
        <div style="width: 320px;">
          <FormField label="Search">
            <InputDropdown type="search" placeholder="Search team member" :options="teamMembers" />
          </FormField>
        </div>
      </div>
    `,
  }),
}

// ── In a box that scrolls ────────────────────────────────────────────

const statuses: InputDropdownOption[] = [
  { value: 'all',       label: 'Tous' },
  { value: 'done',      label: 'Terminé' },
  { value: 'running',   label: 'En cours' },
  { value: 'failed',    label: 'Échoué' },
  { value: 'draft',     label: 'Brouillon' },
]

export const InAScrollingBox: Story = {
  name: 'Dans une boîte qui défile',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          'La liste est dans la couche supérieure, placée sur le champ (ADR-0078) : au bas du corps d\'un ' +
          'panneau latéral ou d\'une fenêtre, elle passe par-dessus au lieu d\'allonger son défilement, et ' +
          's\'ouvre au-dessus du champ quand la place manque en dessous. Dans une barre de filtres en ' +
          '`overflow`, elle n\'est plus coupée.',
      },
    },
  },
  render: () => ({
    components: { InputDropdown, FormField },
    setup: () => ({ statuses, a: ref(null), b: ref('all') }),
    template: `
      <div style="display: flex; gap: 32px; align-items: flex-start; flex-wrap: wrap;">
        <div data-box style="width: 360px; height: 280px; overflow: auto; border: 1px solid var(--ds-border-subtle); border-radius: 12px; padding: 16px; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px;">
          <p style="margin: 0; font: var(--ds-font-body-md); color: var(--ds-text-subtle);">Le corps d'un panneau latéral : il défile, et le dernier champ est en bas.</p>
          <div style="height: 120px; flex-shrink: 0; border-radius: 8px; background: var(--ds-bg-neutral-subtle);" />
          <FormField label="Statut">
            <InputDropdown placeholder="Choisir un statut" :options="statuses" v-model="a" />
          </FormField>
        </div>
        <div data-bar style="width: 360px; overflow-x: auto; display: flex; gap: 12px; padding: 4px; border-bottom: 1px solid var(--ds-border-subtle);">
          <div style="width: 160px; flex-shrink: 0;"><InputDropdown :options="statuses" v-model="b" /></div>
          <div style="width: 160px; flex-shrink: 0;"><InputDropdown placeholder="Norme" :options="statuses" /></div>
          <div style="width: 160px; flex-shrink: 0;"><InputDropdown placeholder="Année" :options="statuses" /></div>
        </div>
      </div>
    `,
  }),
}

/**
 * `sm` : un contrôle posé dans une barre — les lignes par page du pied de tableau (ADR-0080). Il épouse sa
 * valeur ; sa liste est au moins aussi large que lui, et **de sa taille** (ADR-0101) : une ligne fait la
 * hauteur du champ, 38 px en `label-lg` — elle faisait 46 px en 16 px, plus grande que ce qui l’ouvre.
 * `side="above"` : au pied d’un tableau, la liste préfère s’ouvrir au-dessus.
 */
export const Small: Story = {
  name: 'Taille sm',
  parameters: { layout: 'padded' },
  render: () => ({
    components: { InputDropdown },
    setup: () => ({ size: ref(10), sizes: [10, 20, 50, 100].map(n => ({ value: n, label: String(n) })) }),
    template: `
      <div style="display:flex; align-items:center; gap:var(--ds-spacing-md); font:var(--ds-font-body-md); color:var(--ds-text-subtle); padding-top:240px;">
        <span aria-hidden="true">Lignes par page</span>
        <InputDropdown size="sm" side="above" aria-label="Lignes par page" :options="sizes" v-model="size" />
      </div>
    `,
  }),
}

const COUNTRIES = [
  { value: 'SN', label: 'Sénégal', flag: 'SN' },
  { value: 'CI', label: 'Côte d’Ivoire', flag: 'CI' },
  { value: 'ML', label: 'Mali', flag: 'ML' },
  { value: 'BF', label: 'Burkina Faso', flag: 'BF' },
  { value: 'GH', label: 'Ghana', flag: 'GH' },
  { value: 'CM', label: 'Cameroun', flag: 'CM' },
  { value: 'FR', label: 'France', flag: 'FR' },
  { value: 'NL', label: 'Pays-Bas', flag: 'NL' },
  { value: 'BE', label: 'Belgique', flag: 'BE' },
  { value: 'DE', label: 'Allemagne', flag: 'DE' },
]

/* Every ISO 3166-1 country, named in French by the browser and sorted the French way. */
const regionNames = new Intl.DisplayNames(['fr'], { type: 'region' })
const ALL_COUNTRIES: InputDropdownOption[] = Object.keys(flags)
  .map(code => ({ value: code, label: regionNames.of(code) ?? code, flag: code }))
  .sort((a, b) => a.label.localeCompare(b.label, 'fr'))

/**
 * ADR-0095 — les 249 pays d’ISO 3166-1, avec drapeau **et** recherche (`searchable`). La recherche ignore accents
 * et casse (« cote » trouve « Côte d’Ivoire ») et place d’abord ce qui commence par la requête. Au clavier, sans
 * ouvrir : ↓ ou une lettre ouvrent la liste ; ↑ ↓, Début, Fin, Page ↑ ↓ la parcourent, Entrée choisit, Échap ferme
 * et rend le focus au champ. Les options ne sont pas des arrêts de tabulation.
 */
export const Countries: Story = {
  name: 'Pays — drapeau et recherche',
  render: () => ({
    components: { InputDropdown, FormField },
    setup: () => ({ value: ref<string | number | null>(null), ALL_COUNTRIES }),
    template: `
      <div style="width:360px">
        <FormField label="Pays" required>
          <InputDropdown v-model="value" type="flag-leading" searchable :options="ALL_COUNTRIES" placeholder="Choisissez le pays" />
        </FormField>
      </div>
    `,
  }),
}

/**
 * ADR-0259 — **une valeur que la liste n’a pas** (`creatable`) : on tape ; un acheteur connu se choisit comme d’habitude,
 * et une dernière ligne propose d’ajouter la saisie — `createLabel` en donne les mots. Elle disparaît quand une option
 * porte déjà exactement ce nom (accents et casse à part). La choisir émet `create` avec la saisie : le paquet ne crée
 * rien, le produit ajoute l’option à `options` et pose la valeur.
 */
export const Creatable: Story = {
  name: 'Ajouter une valeur absente',
  render: () => ({
    components: { InputDropdown, FormField },
    setup: () => {
      const buyers = ref<InputDropdownOption[]>([
        { value: 'sodefitex', label: 'SODEFITEX', supportingText: 'Tambacounda' },
        { value: 'sonacos', label: 'SONACOS', supportingText: 'Kaolack' },
        { value: 'copeol', label: 'Copeol', supportingText: 'Kaolack' },
        { value: 'coop-ndiaye', label: 'Coopérative de Ndiaye', supportingText: 'Saint-Louis' },
      ])
      const value = ref<string | number | null>(null)
      const add = (query: string) => {
        const id = `new-${buyers.value.length}`
        buyers.value = [...buyers.value, { value: id, label: query, supportingText: 'Nouvel acheteur' }]
        value.value = id
      }
      return { buyers, value, add, label: (q: string) => `Ajouter « ${q} » comme nouvel acheteur` }
    },
    template: `
      <div style="width:360px">
        <FormField label="Acheteur" required>
          <InputDropdown v-model="value" creatable :create-label="label" :options="buyers"
            placeholder="Choisissez un acheteur" search-placeholder="Rechercher un acheteur" @create="add" />
        </FormField>
      </div>
    `,
  }),
}

/**
 * ADR-0095 — sans recherche, le clavier suffit : une lettre va au premier pays qui commence par elle, la même
 * lettre encore passe au suivant, plusieurs lettres tapées vite forment un début de nom (« co » → Colombie).
 */
export const Typeahead: Story = {
  name: 'Saisie au clavier',
  render: () => ({
    components: { InputDropdown, FormField },
    setup: () => ({ value: ref<string | number | null>(null), ALL_COUNTRIES }),
    template: `
      <div style="width:360px">
        <FormField label="Pays d’activité">
          <InputDropdown v-model="value" type="flag-leading" :options="ALL_COUNTRIES" placeholder="Sélectionnez le pays" />
        </FormField>
      </div>
    `,
  }),
}

/** ADR-0085 — le drapeau du pays devant chaque option et devant la valeur (`type="flag-leading"`, `option.flag`). */
export const FlagLeading: Story = {
  name: 'Drapeau en tête',
  render: () => ({
    components: { InputDropdown, FormField },
    setup: () => ({ value: ref('SN'), COUNTRIES }),
    template: `
      <div style="width:320px">
        <FormField label="Pays d’origine">
          <InputDropdown v-model="value" type="flag-leading" :options="COUNTRIES" placeholder="Choisir un pays" />
        </FormField>
      </div>
    `,
  }),
}

const PRODUCTS = ['Cacao', 'Café', 'Hévéa', 'Palmier à huile', 'Soja', 'Bois', 'Bovins'].map(p => ({ value: p, label: p }))

/**
 * ADR-0085 — plusieurs choix (`multiple`, `v-model:values`) : les choix en étiquettes sur une ligne, le reste en
 * « +N » — le champ ne grandit pas. La liste mène chaque ligne d’une case et reste ouverte ; « Effacer » au pied.
 * Retour arrière sur le champ retire le dernier choix.
 */
export const Multiple: Story = {
  name: 'Plusieurs choix',
  render: () => ({
    components: { InputDropdown, FormField },
    setup: () => ({ values: ref(['Cacao', 'Café', 'Hévéa', 'Soja']), none: ref([]), countries: ref(['SN', 'CI']), PRODUCTS, COUNTRIES }),
    template: `
      <div style="display:flex; flex-direction:column; gap:var(--ds-spacing-2xl); width:320px">
        <FormField label="Produits">
          <InputDropdown multiple v-model:values="values" :options="PRODUCTS" placeholder="Choisir des produits" />
        </FormField>
        <FormField label="Produits — aucun choisi">
          <InputDropdown multiple v-model:values="none" :options="PRODUCTS" placeholder="Choisir des produits" />
        </FormField>
        <FormField label="Pays d’origine">
          <InputDropdown multiple type="flag-leading" v-model:values="countries" :options="COUNTRIES" placeholder="Choisir des pays" />
        </FormField>
      </div>
    `,
  }),
}

