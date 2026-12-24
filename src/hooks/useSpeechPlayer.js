import { useCallback, useEffect, useRef } from 'react'
import { fetchSpeechAudio, playSpeechBlob } from '../lib/elevenLabs'

export function useSpeechPlayer() {
  const audioRef = useRef(null)
  const abortRef = useRef(null)

  const stop = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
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
        await audio.play()
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Speech playback failed:', err)
        }
      }
    },
    [stop],
  )

  useEffect(() => stop, [stop])

  return { speak, stop }
}