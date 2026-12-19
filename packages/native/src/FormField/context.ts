import { createContext, useContext } from 'react'

export interface FormFieldContext {
  /** The visible label, which also names the control for a screen reader (no `for` on a phone). */
  label?: string
  /** The sentence under the box — or the error in its place: what the reader hears after the name. */
  description?: string
  /** A field is invalid because it has something to say, never because a flag was set (ADR-0008). */
  invalid: boolean
  disabled: boolean
  /** A control with a limit hands its count to the field, which writes it at the foot's end. */
  setCounter: (text: string | null) => void
}

export const FormFieldCtx = createContext<FormFieldContext | null>(null)

/** The field around a control, or `null` — a control still works on its own (ADR-0008). */
export function useFormField(): FormFieldContext | null {
  return useContext(FormFieldCtx)
}
