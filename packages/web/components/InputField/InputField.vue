<script setup lang="ts">

// Les attributs non déclarés vont au CONTRÔLE, pas à la racine. Sans cela, un
// `autocomplete`, un `min`/`max`, un `readonly`, un `maxlength` ou un
// `inputmode` posé par l'appelant atterrit sur la div englobante, où il ne fait
// rien — silencieusement. Un champ de mot de passe sans `autocomplete` casse
// les gestionnaires de mots de passe, un champ nombre sans bornes accepte
// n'importe quoi : ce sont des régressions invisibles à la relecture.
defineOptions({ inheritAttrs: false })
import { computed, provide, ref, useId } from 'vue'
import { Icon } from '../Icon'
import { HelpIcon } from '../HelpIcon'
import InputDropdown, { type InputDropdownOption } from '../Dropdown/InputDropdown.vue'
import { FORM_FIELD_KEY, useFormField, type FormFieldContext } from '../FormField/context'

export type InputFieldSize = 'sm' | 'md'

interface Props {
  modelValue?:   string | number
  size?:         InputFieldSize
  placeholder?:  string
  /** Renders inside the box, so it stays the control's business — not FormField's. */
  helpTooltip?:  string
  type?:         'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search' | 'time'
  /** Standalone use only. Inside a FormField, the wrapper's `error` decides. */
  destructive?:  boolean
  disabled?:     boolean
  /** Standalone use only. Inside a FormField, the wrapper's `required` decides. */
  required?:     boolean
  /** Standalone use only. Inside a FormField, set the id on the wrapper. */
  id?:           string
  /**
   * A list at the end of the box — « TVA ⌄ », « SI ⌄ » (ADR-0081): what kind
   * of value this is, chosen with it. The package's list, in the same box: one
   * border, one ring, the error and the disabled state are the box's.
   */
  options?:      InputDropdownOption[]
  /** The chosen option's value (`v-model:option`). Absent, the list shows its name. */
  option?:       string | number | null
  /** The list's name — « Type d'identifiant », « Unité ». Read with its value. */
  optionLabel?:  string
  /**
   * A fixed unit at the end of the box — « F », « kg », « ha », « L », « t »
   * (ADR-0258): text, not a control, read with the field. One owner of the
   * box's end: with `options`, the list says the unit and `unit` is ignored.
   */
  unit?:         string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue:  '',
  size:        'md',
  type:        'text',
  destructive: false,
  disabled:    false,
  required:    false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  'update:option':     [value: string | number | null]
}>()

// Un `<input>` rend toujours une chaîne, `type="number"` compris. Un contrôle
// qui annonce `type="number"` doit donc rendre un nombre lui-même, sinon chaque
// appelant reconvertit — et celui qui oublie valide une chaîne contre un schéma
// numérique, avec une erreur qui parle du type au lieu de la saisie.
// Champ vidé : la chaîne vide survit telle quelle, parce que 0 n'est pas
// « rien » et que NaN ne se valide pas.
function read(el: HTMLInputElement): string | number {
  if (props.type !== 'number') return el.value
  const n = Number.parseFloat(el.value)
  return Number.isNaN(n) ? el.value : n
}

const uid   = useId()
const field = useFormField()

// The wrapper wins where it has an opinion, so `for` and aria-describedby always
// resolve. Each falls back to the prop when the control is used on its own.
const inputId     = computed(() => field?.id.value ?? props.id ?? `input-${uid}`)
const isInvalid   = computed(() => field?.invalid.value ?? props.destructive)
const isRequired  = computed(() => field?.required.value ?? props.required)
const isDisabled  = computed(() => (field?.disabled.value ?? false) || props.disabled)
const unitId      = `input-unit-${uid}`
/* The unit is part of what the field asks for: read after the field's own description. */
const describedBy = computed(() => {
  const ids = [field?.describedBy.value, props.unit && !props.options?.length ? unitId : undefined].filter(Boolean)
  return ids.length ? ids.join(' ') : undefined
})

/*
  An error is announced once per field, and the glyph lives on the message — which
  is the only place every control can carry one. So the in-box icon steps aside as
  soon as the wrapper is showing the message, and stays for standalone use, where
  it is the only non-chromatic signal there is.
*/
const wrapperShowsError = computed(() => Boolean(field?.invalid.value && field?.describedBy.value))

const iconSize = computed(() => props.size === 'sm' ? 16 : 20)

/* The list at the end hangs from the box, not from its word. */
const wrapperEl = ref<HTMLElement | null>(null)

/*
  The box is the field (ADR-0155, amended by ADR-0156): a press on its padding
  or a glyph lands in the control instead of on nothing. A control of its own
  in the box (a button, a list, a segment) keeps its press.
*/
function onBoxPress(e: MouseEvent) {
  const t = e.target as Element | null
  if (!t || isDisabled.value || t.closest('input, textarea, select, button, a, [tabindex], [contenteditable]')) return
  const control = (e.currentTarget as HTMLElement).querySelector<HTMLElement>('.ds-input-field__input')
  if (!control) return
  e.preventDefault()
  control.focus()
}

/* What rides inside the box is the box's, not the FormField's: the field's id,
   message and state belong to the input, and a list at its end taking them
   too would put one id on two controls. */
provide(FORM_FIELD_KEY, null as unknown as FormFieldContext)
</script>

<template>
  <div class="ds-input-field" :class="`ds-input-field--${size}`">

    <!-- Input wrapper. Label and message live on FormField — see ADR-0008. -->
    <div
      ref="wrapperEl"
      class="ds-input-field__wrapper"
      @mousedown="onBoxPress"
      :class="{
        'ds-input-field__wrapper--destructive': isInvalid,
        'ds-input-field__wrapper--disabled':    isDisabled,
      }"
    >
      <!-- Content : leading + input (gap-8px entre eux) -->
      <div class="ds-input-field__content">
        <!-- Leading icon -->
        <span v-if="$slots['icon-leading']" class="ds-input-field__icon" aria-hidden="true">
          <slot name="icon-leading" />
        </span>

        <!--
          A control at the start — PhoneField's prefix. Unlike the two slots
          around it, not hidden: a control a reader cannot see still takes the
          focus.
        -->
        <span v-if="$slots.leading" class="ds-input-field__leading">
          <slot name="leading" />
        </span>

        <!-- Leading text (ex: "$", "https://") -->
        <span v-if="$slots['leading-text']" class="ds-input-field__leading-text" aria-hidden="true">
          <slot name="leading-text" />
        </span>

        <!--
          A control that is not one `<input>` — `DatePicker`'s segments
          (ADR-0152): the box, its ring, its error and its trailing slot stay
          this component's; what is typed is the slot's, ids and all.
        -->
        <slot v-if="$slots.control" name="control" />
        <!-- Native input -->
        <input
          v-else
          v-bind="$attrs"
          :id="inputId"
          class="ds-input-field__input"
          :type="type"
          :value="modelValue"
          :placeholder="placeholder"
          :disabled="isDisabled"
          :required="isRequired"
          :aria-invalid="isInvalid || undefined"
          :aria-describedby="describedBy"
          @input="emit('update:modelValue', read($event.target as HTMLInputElement))"
        />
      </div>

      <!-- Trailing : slot custom > error-icon > help-icon -->
      <!--
        NOT aria-hidden: this slot takes arbitrary content, including interactive
        controls such as a password reveal toggle. A caller passing purely
        decorative content sets aria-hidden on it themselves. The error and help
        icons below are separate branches and stay hidden.
      -->
      <span v-if="$slots.trailing" class="ds-input-field__icon">
        <slot name="trailing" />
      </span>
      <Icon
        v-else-if="isInvalid && !wrapperShowsError"
        name="circle-alert"
        :size="iconSize"
        class="ds-input-field__error-icon"
        aria-hidden="true"
      />
      <HelpIcon
        v-else-if="helpTooltip"
        :title="helpTooltip"
        placement="top-arrow"
      />

      <!-- A fixed unit: plain text, read with the field through its id. -->
      <span v-if="unit && !options?.length" :id="unitId" class="ds-input-field__unit">{{ unit }}</span>

      <!-- Last: what kind of value this is ends the box (Untitled UI, shadcn). -->
      <InputDropdown
        v-if="options?.length"
        chrome="none"
        :options="options"
        :model-value="option ?? null"
        :placeholder="optionLabel"
        :aria-label="optionLabel"
        :disabled="isDisabled"
        :anchor="wrapperEl"
        @update:model-value="emit('update:option', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
/* ── Shell ────────────────────────────────────────────────────────── */
.ds-input-field {
  display: flex;
  flex-direction: column;
  gap: var(--ds-spacing-sm);
  width: 100%;
}

/* ── Wrapper (input box) ──────────────────────────────────────────── */
.ds-input-field__wrapper {
  display: flex;
  align-items: center;
  gap: var(--ds-spacing-md);   /* 8px entre content et trailing */
  width: 100%;
  /* The relief recipe on map glass (ADR-0174). */
  background: var(--on-glass-field-bg, var(--ds-bg-default));
  border: var(--ds-border-width-default) solid var(--on-glass-field-border, var(--ds-border-default));
  border-radius: var(--ds-radius-control);
  box-shadow: var(--on-glass-field-shadow, var(--ds-elevation-control));
  box-sizing: border-box;
  transition: border-color var(--ds-motion-duration-moderate) var(--ds-motion-easing-default), box-shadow var(--ds-motion-duration-instant) var(--ds-motion-easing-default);
  padding: var(--ds-control-padding-md); /* md */
  /* The cursor says what the press does: here, typing (ADR-0156). */
  cursor: text;
}

/* sm is 38px, as InputDropdown sm and ButtonGroup sm beside it in a bar
   (ADR-0101): the sm padding *and* the 14/20 type — at 16/24 it stood 42. */
.ds-input-field--sm .ds-input-field__wrapper {
  padding: var(--ds-control-padding-sm);
}

.ds-input-field--sm .ds-input-field__input,
.ds-input-field--sm .ds-input-field__leading-text {
  font: var(--ds-font-body-md);
}

/* ── Content (leading icon + input) ──────────────────────────────── */
.ds-input-field__content {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  gap: var(--ds-spacing-md);   /* 8px entre icon-leading et input */
}

/* Focused — via :focus-within sur le wrapper */
.ds-input-field__wrapper:focus-within {
  border-color: var(--ds-border-brand);
  box-shadow: var(--ds-focus-ring-brand-shadow-xs);
  outline: none;
}

/* Destructive */
.ds-input-field__wrapper--destructive {
  border-color: var(--ds-border-error);
}

.ds-input-field__wrapper--destructive:focus-within {
  border-color: var(--ds-border-error);
  box-shadow: var(--ds-focus-ring-error-shadow-xs);
}

/* Disabled */
.ds-input-field__wrapper--disabled {
  background: var(--ds-bg-default);
  border-color: var(--ds-border-default);
  box-shadow: none;
  cursor: not-allowed;
}

/* ── Input native ─────────────────────────────────────────────────── */
.ds-input-field__input {
  flex: 1 0 0;
  min-width: 0;
  padding: 0;           /* reset browser default */
  margin: 0;
  border: none;
  outline: none;
  appearance: none;
  -webkit-appearance: none;
  background: transparent;
  font: var(--ds-font-body-lg);
  color: var(--ds-text-strong);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: text;
}

/* The browser's own clear button is drawn in its own blue, off every ink of
   the system; Escape still clears a search (ADR-0081). */
.ds-input-field__input::-webkit-search-cancel-button,
.ds-input-field__input::-webkit-search-decoration {
  -webkit-appearance: none;
  appearance: none;
}

.ds-input-field__input::placeholder {
  color: var(--ds-text-placeholder);
}

.ds-input-field__input:disabled {
  color: var(--ds-text-disabled);
  cursor: not-allowed;
}

/* ── Icons ────────────────────────────────────────────────────────── */
.ds-input-field__icon {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  color: var(--ds-text-placeholder);
}

.ds-input-field__error-icon {
  flex-shrink: 0;
  color: var(--ds-text-error);
}

/* ── Leading control (PhoneField's prefix) ─────────────────────────── */
.ds-input-field__leading {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

/* ── Leading text (ex: "$", "https://") ───────────────────────────── */
.ds-input-field__unit {
  font: var(--ds-font-body-lg);
}

/* The unit says what the number counts, in the ink of what is written beside the
   value, never the placeholder's: it is information, not a hint (ADR-0258). */
.ds-input-field__unit {
  flex-shrink: 0;
  color: var(--ds-text-subtle);
  white-space: nowrap;
  cursor: text;
}

.ds-input-field--sm .ds-input-field__unit {
  font: var(--ds-font-body-md);
}

.ds-input-field__leading-text {  font: var(--ds-font-body-lg);
  color: var(--ds-text-placeholder);
  white-space: nowrap;
  flex-shrink: 0;
}

</style>
