/** Host-side speech lifecycle (widget → host speak → host spoken). */

/** @type {const} */
export const HOST_SPEECH_EVENTS = {
  /** Fired after TTS for a speak line has finished. */
  SPOKEN: 'spoken',
}

/**
 * @param {string | undefined | null} providedId
 * @param {{ current: number }} seqRef
 */
export function resolveSpeakLineId(providedId, seqRef) {
  const custom = String(providedId ?? '').trim()
  if (custom) return custom
  const id = `speak-${seqRef.current}`
  seqRef.current += 1
  return id
}

/**
 * @param {typeof HOST_SPEECH_EVENTS[keyof typeof HOST_SPEECH_EVENTS]} event
 * @param {{ id: string }} payload
 */
export function emitHostSpeechEvent(event, payload) {
  if (event === HOST_SPEECH_EVENTS.SPOKEN) {
    console.log('[spoken]', payload)
    return
  }
  console.log('[host speech event]', event, payload)
}