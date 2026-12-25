/** @returns {string[]} */
export function normalizeStepSpeak(speak) {
  if (Array.isArray(speak)) {
    return speak.map((line) => String(line).trim()).filter(Boolean)
  }
  if (typeof speak === 'string') {
    const trimmed = speak.trim()
    return trimmed ? [trimmed] : []
  }
  return []
}