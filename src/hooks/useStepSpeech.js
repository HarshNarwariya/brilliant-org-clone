import { useEffect } from 'react'

export function useStepSpeech(steps, currentStep, speak) {
  useEffect(() => {
    const text = steps[currentStep]?.speak
    if (!text?.trim() || typeof speak !== 'function') return
    speak(text)
  }, [steps, currentStep, speak])
}