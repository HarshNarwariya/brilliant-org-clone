/** Shared speech helpers: ids, line lists, spoken notification. */

export function nextId(seqRef, prefix = 'id') {
  const n = seqRef.current
  seqRef.current += 1
  return `${prefix}-${n}`
}

export function resolveId(providedId, seqRef, prefix = 'id') {
  const custom = String(providedId ?? '').trim()
  return custom || nextId(seqRef, prefix)
}

export function notifySpoken(id) {
  console.log('[spoken]', { id })
}

/** Turn a string or string[] into trimmed non-empty lines. */
export function toLines(value) {
  if (Array.isArray(value)) {
    return value.map((line) => String(line).trim()).filter(Boolean)
  }
  const text = String(value ?? '').trim()
  return text ? [text] : []
}

/** Widget `speak` payload → lines, plus an optional id when there is one line. */
export function widgetSpeakLines(payload) {
  const lines = Array.isArray(payload?.lines)
    ? toLines(payload.lines)
    : toLines(payload?.text)

  const id =
    lines.length === 1 ? String(payload?.id ?? '').trim() || undefined : undefined

  return { lines, id }
}