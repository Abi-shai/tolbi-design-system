import type { Meta, StoryObj } from '@storybook/vue3'
import { computed, ref } from 'vue'
import Dropdown from './Dropdown.vue'
import DropdownItem from './DropdownItem.vue'
import DropdownSearch from './DropdownSearch.vue'
import { avatarHue } from '../Avatar/avatarHue'

const meta: Meta<typeof DropdownSearch> = {
  title: 'Superposition/Dropdown/Search',
  component: DropdownSearch,
  tags: ['stable'],
  parameters: {
    docs: {
      description: {
        component:
          'La ligne de recherche d’une liste (ADR-0262) — celle de l’`InputDropdown` (ADR-0095), donnée au `#header` d’un ' +
          '`Dropdown` : sans cadre, `spacing-md` × `spacing-lg`, la loupe en `text-subtle`, `body-md`, un filet ' +
          '`border-subtle` dessous, hors du défilement. `v-model` porte la saisie ; le filtrage est celui de l’appelant. ' +
          'Les attributs vont au champ (un combobox y pose ses `aria-*`).',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

/** « Changer d’organisation » : la recherche à partir de 7 organisations, au-dessus des lignes qu’elle filtre. */
export const InADropdown: Story = {
  name: 'Dans un menu',
  parameters: { layout: 'padded' },
  render: () => ({
    components: { Dropdown, DropdownItem, DropdownSearch },
    setup() {
      const open = ref(true)
      const query = ref('')
      const orgs = ['Coopérative Benkadi', 'SODEFITEX', 'SONACOS', 'Copeol', 'Union de Kaffrine', 'GIE Ndiaye', 'Tolbi Démo', 'Coop de Nioro']
        .map((name, i) => ({ id: `org_${i}`, name, initials: name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() }))
      const shown = computed(() => orgs.filter(o => o.name.toLowerCase().includes(query.value.trim().toLowerCase())))
      return { open, query, shown, avatarHue }
    },
    template: `
      <div style="height: 460px; padding: 16px;">
        <Dropdown trigger="button" v-model:open="open" button-label="Changer d’organisation" align="start" role="dialog" label="Organisations">
          <template #header>
            <DropdownSearch v-model="query" placeholder="Rechercher une organisation" />
          </template>
          <DropdownItem v-for="o in shown" :key="o.id" as="button" :label="o.name" :selected="o.id === 'org_0'"
            :avatar-initials="o.initials" :avatar-hue="avatarHue(o.id)" avatar-shape="square" />
        </Dropdown>
      </div>
    `,
  }),
}
