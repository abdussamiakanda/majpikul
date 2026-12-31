/** Helpers for the multi-line boxes in the content files. All accept an empty value. */
export const lines = (text) => (text ?? '').split('\n').map((line) => line.trim()).filter(Boolean)
export const paragraphs = (text) => (text ?? '').split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean)

/** Replace {name} in a sentence with a value. */
export const fill = (text, values) => (text ?? '').replace(/\{(\w+)\}/g, (whole, name) => values[name] ?? whole)
