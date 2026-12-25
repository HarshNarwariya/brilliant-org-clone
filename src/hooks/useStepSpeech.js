import { useEffect } from 'react'
import { normalizeStepSpeak } from '../lib/stepSpeak'

export function useStepSpeech(steps, currentStep, speak, stop) {
  useEffect(() => {
    const lines = normalizeStepSpeak(steps[currentStep]?.speak)
    if (!lines.length || typeof speak !== 'function') return

    let cancelled = false

    ;(async () => {
      for (const text of lines) {
        if (cancelled) return
        await speak(text)
        if (cancelled) return
      }
    })()

    return () => {
      cancelled = true
      stop?.()
    }
  }, [steps, currentStep, speak, stop])
}