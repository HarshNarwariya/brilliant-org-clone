import { useEffect, useRef } from 'react'
import { normalizeStepSpeak } from '../lib/stepSpeak'

/**
 * Plays each step speak line in order: show in chat, speak, wait until done, then next.
 */
export function useStepSpeech(steps, currentStep, speak, stop, onLine) {
  const onLineRef = useRef(onLine)
  onLineRef.current = onLine

  useEffect(() => {
    const lines = normalizeStepSpeak(steps[currentStep]?.speak)
    if (!lines.length || typeof speak !== 'function') return

    let cancelled = false

    ;(async () => {
      for (const text of lines) {
        if (cancelled) return
        const id = onLineRef.current?.(text)
        await speak({ text, id })
        if (cancelled) return
      }
    })()

    return () => {
      cancelled = true
      stop?.()
    }
  }, [steps, currentStep, speak, stop])
}