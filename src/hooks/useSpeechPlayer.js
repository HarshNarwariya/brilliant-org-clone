import { useCallback, useEffect, useRef } from 'react'
import { fetchSpeechAudio, playSpeechBlob } from '../lib/speechAudio'

export function useSpeechPlayer() {
  const audioRef = useRef(null)
  const abortRef = useRef(null)
  const playRejectRef = useRef(null)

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
    async (text) => {
      const trimmed = text?.trim()
      if (!trimmed) return

      stop()

      const abort = new AbortController()
      abortRef.current = abort

      try {
        const blob = await fetchSpeechAudio(trimmed, { signal: abort.signal })
        if (abort.signal.aborted) return

        const audio = playSpeechBlob(blob)
        audioRef.current = audio

        await new Promise((resolve, reject) => {
          const settle = (fn) => {
            playRejectRef.current = null
            fn()
          }

          playRejectRef.current = reject

          const onDone = () => settle(resolve)
          const onFail = () => settle(() => reject(new Error('Speech playback failed')))

          audio.addEventListener('ended', onDone, { once: true })
          audio.addEventListener('error', onFail, { once: true })
          audio.play().catch((err) => settle(() => reject(err)))
        })
      } catch (err) {
        if (err.name === 'AbortError') return
        console.error('Speech playback failed:', err)
      }
    },
    [stop],
  )

  useEffect(() => stop, [stop])

  return { speak, stop }
}