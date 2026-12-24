import { useEffect, useRef } from 'react'
import { fetchSpeechAudio, playSpeechBlob } from '../lib/elevenLabs'

export function useStepSpeech(steps, currentStep) {
  const audioRef = useRef(null)

  useEffect(() => {
    const text = steps[currentStep]?.speak
    if (!text?.trim()) return

    const abort = new AbortController()

    ;(async () => {
      try {
        audioRef.current?.pause()
        audioRef.current = null

        const blob = await fetchSpeechAudio(text, { signal: abort.signal })
        if (abort.signal.aborted) return

        const audio = playSpeechBlob(blob)
        audioRef.current = audio
        await audio.play()
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Speech playback failed:', err)
        }
      }
    })()

    return () => {
      abort.abort()
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [steps, currentStep])
}