/** Speech ids and lines shared by step narration, widgets, and TTS. */

export function nextSpeakId(providedId, seqRef) {
  const custom = String(providedId ?? '').trim()
  if (custom) return custom
  const id = `speak-${seqRef.current}`
  seqRef.current += 1
  return id
}

export function notifySpoken(id) {
  console.log('[spoken]', { id })
}

/** @returns {string[]} */
export function linesFromStepSpeak(speak) {
  if (Array.isArray(speak)) {
    return speak.map((line) => String(line).trim()).filter(Boolean)
  }
  if (typeof speak === 'string') {
    const trimmed = speak.trim()
    return trimmed ? [trimmed] : []
  }
  return []
}

/** @returns {{ lines: string[], id?: string }} */
export function linesFromWidgetSpeak(payload) {
  const lines = Array.isArray(payload?.lines)
    ? payload.lines.map((line) => String(line).trim()).filter(Boolean)
    : payload?.text?.trim()
      ? [payload.text.trim()]
      : []

  const id =
    lines.length === 1 ? String(payload?.id ?? '').trim() || undefined : undefined

  return { lines, id }
}