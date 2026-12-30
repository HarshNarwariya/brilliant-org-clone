import { useCallback, useEffect, useRef } from 'react'
import {
  emitHostSpeechEvent,
  HOST_SPEECH_EVENTS,
  resolveSpeakLineId,
} from '../lib/hostSpeechEvents'
import { fetchSpeechAudio, playSpeechBlob } from '../lib/speechAudio'

/**
 * @param {string | { text?: string, id?: string }} input
 */
function readSpeakInput(input) {
  if (typeof input === 'string') {
    return { text: input.trim(), id: undefined }
  }
  return {
    text: String(input?.text ?? '').trim(),
    id: input?.id,
  }
}

export function useSpeechPlayer() {
  const audioRef = useRef(null)
  const abortRef = useRef(null)
  const playRejectRef = useRef(null)
  const speakSeqRef = useRef(0)

  const stop = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    playRejectRef.current?.(new DOMException('Aborted', 'AbortError'))
    playRejectRef.current = null
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
  }, [])

  const speak = useCallback(
    async (input) => {
      const { text, id: providedId } = readSpeakInput(input)
      if (!text) return undefined

      const id = resolveSpeakLineId(providedId, speakSeqRef)

      stop()

      const abort = new AbortController()
      abortRef.current = abort

      try {
        const blob = await fetchSpeechAudio(text, { signal: abort.signal })
        if (abort.signal.aborted) return undefined

        const audio = playSpeechBlob(blob)
        audioRef.current = audio

        await new Promise((resolve, reject) => {
          const settle = (fn) => {
            playRejectRef.current = null
            fn()
          }

          playRejectRef.current = reject

          const onDone = () => settle(resolve)
          const onFail = () =>
            settle(() => reject(new Error('Speech playback failed')))

          audio.addEventListener('ended', onDone, { once: true })
          audio.addEventListener('error', onFail, { once: true })
          audio.play().catch((err) => settle(() => reject(err)))
        })

        if (abort.signal.aborted) return undefined

        emitHostSpeechEvent(HOST_SPEECH_EVENTS.SPOKEN, { id })
        return id
      } catch (err) {
        if (err.name === 'AbortError') return undefined
        console.error('Speech playback failed:', err)
        return undefined
      }
    },
    [stop],
  )

  useEffect(() => stop, [stop])

  return { speak, stop }
}