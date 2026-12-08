import type { Meta, StoryObj } from '@storybook/vue3'
import Avatar from './Avatar.vue'
import { avatarHue, avatarHues } from './avatarHue'
import AvatarDocs from './Avatar.mdx'
import StoryGrid from '../../stories/StoryGrid.vue'

const meta: Meta<typeof Avatar> = {
  title: 'Identité & média/Avatar',
  component: Avatar,
  tags: ['stable', 'primitive'],
  parameters: {
    layout: 'centered',
    docs: { page: AvatarDocs },
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'],
      table: { category: 'Apparence', defaultValue: { summary: "'md'" } },
    },
    src: {
      control: 'text',
      table: { category: 'Contenu' },
    },
    initials: {
      control: 'text',
      table: { category: 'Contenu' },
    },
    icon: {
      control: 'text',
      table: { category: 'Contenu' },
    },
    ring: {
      control: 'boolean',
      table: { category: 'Apparence', defaultValue: { summary: 'false' } },
    },
    alt: {
      control: 'text',
      table: { category: 'Accessibilité' },
    },
    status: {
      control: 'select',
      options: [undefined, 'online', 'company', 'verified'],
      table: { category: 'Statut', defaultValue: { summary: 'undefined' } },
    },
    companySrc: {
      control: 'text',
      table: { category: 'Statut' },
    },
  },
  args: {
    size: 'md',
    initials: 'OR',
  },
}

export default meta
type Story = StoryObj<typeof meta>

// ── Types de contenu ─────────────────────────────────────────────────

export const Initials: Story = {
  name: 'Initiales',
  args: { initials: 'OR' },
}

export const WithImage: Story = {
  name: 'Avec photo',
  args: {
    src: 'https://i.pravatar.cc/150?img=47',
    alt: 'Phoenix Baker',
    initials: undefined,
  },
}

export const Placeholder: Story = {
  name: 'Placeholder',
  args: { initials: undefined, src: undefined },
}

// ── Statuts ──────────────────────────────────────────────────────────

export const Online: Story = {
  name: 'Online indicator',
  args: {
    src: 'https://i.pravatar.cc/150?img=47',
    status: 'online',
  },
}

export const WithCompany: Story = {
  name: 'Company badge',
  args: {
    src: 'https://i.pravatar.cc/150?img=47',
    status: 'company',
    companySrc: 'https://i.pravatar.cc/32?img=10',
  },
}

export const Verified: Story = {
  name: 'Verified',
  args: {
    src: 'https://i.pravatar.cc/150?img=47',
    status: 'verified',
  },
}

// ── Toutes les tailles ───────────────────────────────────────────────

export const AllSizes: Story = {
  name: 'All sizes',
  parameters: { layout: 'padded' },
  render: () => ({
    components: { StoryGrid },
    setup: () => ({
      items: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'].map(size => ({ component: Avatar, props: { size, initials: 'OR' } })),
    }),
    template: `<StoryGrid :items="items" gap="var(--ds-space-4)" align="flex-end" wrap="nowrap" />`,
  }),
}

export const AllSizesWithImage: Story = {
  name: 'All sizes — avec photo',
  parameters: { layout: 'padded' },
  render: () => ({
    components: { StoryGrid },
    setup: () => ({
      items: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'].map(size => ({
        component: Avatar,
        props: { size, src: 'https://i.pravatar.cc/150?img=47' },
      })),
    }),
    template: `<StoryGrid :items="items" gap="var(--ds-space-4)" align="flex-end" wrap="nowrap" />`,
  }),
}

export const AllStatuses: Story = {
  name: 'All statuses',
  parameters: { layout: 'padded' },
  render: () => ({
    components: { Avatar },
    template: `
      <div style="display:flex; gap:24px; align-items:center;">
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
          <Avatar size="md" src="https://i.pravatar.cc/150?img=47" />
          <span style="font-size:11px;color:#666">Aucun</span>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
          <Avatar size="md" src="https://i.pravatar.cc/150?img=47" status="online" />
          <span style="font-size:11px;color:#666">Online</span>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
          <Avatar size="md" src="https://i.pravatar.cc/150?img=47" status="company" company-src="https://i.pravatar.cc/32?img=10" />
          <span style="font-size:11px;color:#666">Company</span>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
          <Avatar size="md" src="https://i.pravatar.cc/150?img=47" status="verified" />
          <span style="font-size:11px;color:#666">Verified</span>
        </div>
      </div>
    `,
  }),
}

/** Une icône en contenu, quand l’avatar ne représente pas une personne : une parcelle prend `land-plot` (ADR-0091). */
export const WithIcon: Story = {
  name: 'Icône',
  args: { icon: 'land-plot', size: 'lg' },
}

/** `3xl` (112 px, glyphe 48) : la taille de l’en-tête d’une fiche. L’anneau `bg-default` de 4 px la détache de la bande. */
export const Header: Story = {
  name: 'En-tête de fiche',
  parameters: { layout: 'fullscreen' },
  render: () => ({
    components: { Avatar },
    template: `
      <div style="padding-bottom:24px">
        <div style="height:120px;background:var(--ds-bg-brand-subtle)"></div>
        <div style="padding:0 24px;margin-top:-56px;display:flex;align-items:flex-end;gap:16px">
          <Avatar icon="land-plot" size="3xl" ring />
          <div style="padding-bottom:8px">
            <div style="font:var(--ds-font-heading-md);color:var(--ds-text-strong)">Parcelle 62590-014</div>
            <div style="font:var(--ds-font-body-sm);color:var(--ds-text-subtle)">Soubré · 3,42 ha · cacao</div>
          </div>
        </div>
      </div>
    `,
  }),
}

/** Le glyphe suit le diamètre : le plus grand cran d’`Icon` qui tient dans la moitié de la boîte. */
export const IconSizes: Story = {
  name: 'Icône — toutes les tailles',
  render: () => ({
    components: { Avatar },
    template: `
      <div style="display:flex;align-items:flex-end;gap:16px">
        <Avatar icon="land-plot" size="xs" />
        <Avatar icon="land-plot" size="sm" />
        <Avatar icon="land-plot" size="md" />
        <Avatar icon="land-plot" size="lg" />
        <Avatar icon="land-plot" size="xl" />
        <Avatar icon="land-plot" size="2xl" />
        <Avatar icon="land-plot" size="3xl" />
      </div>
    `,
  }),
}

/**
 * ADR-0262 — **une teinte par personne** (`hue`), tirée d'une clé stable par `avatarHue(clé)` : fond 200, encre 800
 * (≥ 5,69:1) ; en sombre, le fond `dark-border` et l'encre 200 (≥ 7,45:1). **Le carré** (`shape="square"`, rayon control)
 * pour une organisation. Sans `hue`, le gris reste : quelqu'un qui n'est pas encore là (une invitation en attente).
 */
export const Hues: Story = {
  name: 'Teintes et organisations',
  render: () => ({
    components: { Avatar },
    setup: () => {
      const people = [
        { key: 'u_1042', initials: 'AN' }, { key: 'u_2210', initials: 'MT' }, { key: 'fatou.sow@coop.sn', initials: 'FS' },
        { key: 'u_0007', initials: 'IB' }, { key: 'u_9931', initials: 'KD' }, { key: 'u_3141', initials: 'AD' },
      ].map(p => ({ ...p, hue: avatarHue(p.key) }))
      const orgs = [{ key: 'org_sodefitex', initials: 'SO' }, { key: 'org_benkadi', initials: 'CB' }, { key: 'org_tolbi', initials: 'TO' }]
        .map(o => ({ ...o, hue: avatarHue(o.key) }))
      return { people, orgs, avatarHues }
    },
    template: `
      <div style="display:flex;flex-direction:column;gap:16px">
        <div v-for="theme in ['light', 'dark']" :key="theme" :data-theme="theme"
          style="display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:12px;background:var(--ds-bg-shell)">
          <div style="display:flex;gap:8px;align-items:center">
            <Avatar v-for="h in avatarHues" :key="h" :hue="h" :initials="h.slice(0, 2).toUpperCase()" />
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <Avatar v-for="p in people" :key="p.key" :hue="p.hue" :initials="p.initials" />
            <Avatar />
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <Avatar v-for="o in orgs" :key="o.key" :hue="o.hue" :initials="o.initials" shape="square" />
            <Avatar :hue="orgs[0].hue" icon="building-2" shape="square" />
          </div>
        </div>
      </div>
    `,
  }),
}
