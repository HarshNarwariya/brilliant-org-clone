import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSpeechPlayer } from '../hooks/useSpeechPlayer'
import { prefersReducedMotion } from '../lib/prefersReducedMotion'
import { playNextStepSound } from '../lib/playNextStepSound'
import { WIDGET_EVENTS } from '../lib/widgetEvents'
import {
  fetchLesson,
  isJourneyLast,
  maxStepIndex,
  shouldFinishJourney,
  widgetForStep,
} from './lessonModel'
import {
  linesFromStepSpeak,
  linesFromWidgetSpeak,
  nextSpeakId,
} from './speech'

/**
 * One hook = one lesson session (path, step, chat, XP, widgets, speech).
 */
export function useLesson(pathId, { onAnswerFeedback } = {}) {
  const [steps, setSteps] = useState([])
  const [stepIndex, setStepIndex] = useState(0)
  const [stepDirection, setStepDirection] = useState(0)
  const [chat, setChat] = useState([])
  const [xp, setXp] = useState(0)
  const [title, setTitle] = useState('')
  const [phase, setPhase] = useState('lesson')

  const speakSeq = useRef(0)
  const stepsRef = useRef(steps)
  const feedbackRef = useRef(onAnswerFeedback)
  const { speak, stop: stopSpeech } = useSpeechPlayer()

  stepsRef.current = steps
  feedbackRef.current = onAnswerFeedback

  useEffect(() => {
    if (!pathId) {
      setSteps([])
      setTitle('')
      return undefined
    }

    const ac = new AbortController()

    fetchLesson(pathId, ac.signal)
      .then(({ steps: loaded, title: loadedTitle }) => {
        setSteps(loaded)
        setTitle(loadedTitle)
        setStepIndex(0)
        setStepDirection(0)
        setChat([])
        setXp(0)
        setPhase('lesson')
        speakSeq.current = 0
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error(err)
        setSteps([])
        setTitle(pathId)
      })

    return () => ac.abort()
  }, [pathId])

  const addTutorLine = useCallback((text, providedId) => {
    const id = providedId ?? nextSpeakId(undefined, speakSeq)
    setChat((prev) => [...prev, { id, role: 'tutor', text }])
    return id
  }, [])

  // Step narration when the learner lands on a step
  useEffect(() => {
    const lines = linesFromStepSpeak(steps[stepIndex]?.speak)
    if (!lines.length) return undefined

    let cancelled = false

    ;(async () => {
      for (const text of lines) {
        if (cancelled) return
        const id = addTutorLine(text)
        await speak({ text, id })
      }
    })()

    return () => {
      cancelled = true
      stopSpeech()
    }
  }, [steps, stepIndex, speak, stopSpeech, addTutorLine])

  const lastIndex = maxStepIndex(steps)
  const journeyLast = isJourneyLast(steps, stepIndex)

  const widget = useMemo(
    () => widgetForStep(steps[stepIndex], journeyLast),
    [steps, stepIndex, journeyLast],
  )

  const handleWidgetEvent = useCallback(
    (event, payload) => {
      switch (event) {
        case WIDGET_EVENTS.INCREASE_XP: {
          const amount = Number(payload?.amount)
          if (Number.isFinite(amount) && amount > 0) {
            setXp((n) => n + amount)
          }
          break
        }
        case WIDGET_EVENTS.CORRECT_ANSWER:
          feedbackRef.current?.('correct')
          break
        case WIDGET_EVENTS.WRONG_ANSWER:
          feedbackRef.current?.('wrong')
          break
        case WIDGET_EVENTS.NEXT_STEP:
          playNextStepSound()
          setStepDirection(1)
          setStepIndex((i) => {
            const currentSteps = stepsRef.current
            if (shouldFinishJourney(currentSteps, i)) {
              stopSpeech()
              setPhase(prefersReducedMotion() ? 'complete' : 'exiting')
              return i
            }
            return i + 1
          })
          break
        case WIDGET_EVENTS.SPEAK:
          void (async () => {
            const { lines, id: sharedId } = linesFromWidgetSpeak(payload)
            for (const text of lines) {
              const id = nextSpeakId(sharedId, speakSeq)
              addTutorLine(text, id)
              await speak({ text, id })
            }
          })()
          break
        default:
          console.log('[widget event]', event, payload)
      }
    },
    [speak, stopSpeech, addTutorLine],
  )

  const goPrevious = useCallback(() => {
    setStepDirection(-1)
    setStepIndex((i) => Math.max(0, i - 1))
  }, [])

  const goNext = useCallback(() => {
    setStepDirection(1)
    setStepIndex((i) => Math.min(lastIndex, i + 1))
  }, [lastIndex])

  return {
    title,
    steps,
    stepIndex,
    stepDirection,
    stepCount: steps.length,
    lastIndex,
    journeyLast,
    widget,
    chat,
    xp,
    phase,
    setPhase,
    stopSpeech,
    handleWidgetEvent,
    goPrevious,
    goNext,
  }
}