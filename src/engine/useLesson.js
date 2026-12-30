import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSpeechPlayer } from '../hooks/useSpeechPlayer'
import { prefersReducedMotion } from '../lib/prefersReducedMotion'
import { playNextStepSound } from '../lib/playNextStepSound'
import { WIDGET_EVENTS } from '../lib/widgetEvents'
import { completeEffect, parseGetHelp, runGetHelp } from './help'
import {
  fetchLesson,
  isLastStep,
  lastStepIndex,
  widgetForStep,
} from './lessonModel'
import { nextId, resolveId, toLines, widgetSpeakLines } from './speech'

/**
 * Lesson session: load path, play step speech, handle widget events, run get-help.
 */
export function useLesson(pathId, { onAnswerFeedback } = {}) {
  const [steps, setSteps] = useState([])
  const [stepIndex, setStepIndex] = useState(0)
  const [stepDirection, setStepDirection] = useState(0)
  const [chat, setChat] = useState([])
  const [xp, setXp] = useState(0)
  const [title, setTitle] = useState('')
  const [phase, setPhase] = useState('lesson')

  const idSeq = useRef(0)
  const stepsRef = useRef(steps)
  const feedbackRef = useRef(onAnswerFeedback)
  const dispatchRef = useRef(null)
  const { speak, stop: stopSpeech } = useSpeechPlayer()

  stepsRef.current = steps
  feedbackRef.current = onAnswerFeedback

  const bindWidgetDispatch = useCallback((dispatch) => {
    dispatchRef.current = dispatch
  }, [])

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
        idSeq.current = 0
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error(err)
        setSteps([])
        setTitle(pathId)
      })

    return () => ac.abort()
  }, [pathId])

  const say = useCallback(
    async (text, providedId) => {
      const id = resolveId(providedId, idSeq, 'speak')
      setChat((prev) => [...prev, { id, role: 'tutor', text }])
      await speak({ text, id })
    },
    [speak],
  )

  const playHelp = useCallback(
    async (rawPlan) => {
      await runGetHelp(parseGetHelp(rawPlan), {
        say,
        dispatch: (event) => dispatchRef.current?.(event),
        nextId: () => nextId(idSeq, 'cmd'),
      })
    },
    [say],
  )

  useEffect(() => {
    const lines = toLines(steps[stepIndex]?.speak)
    if (!lines.length) return undefined

    let cancelled = false

    ;(async () => {
      for (const text of lines) {
        if (cancelled) return
        await say(text)
      }
    })()

    return () => {
      cancelled = true
      stopSpeech()
    }
  }, [steps, stepIndex, say, stopSpeech])

  const lastIndex = lastStepIndex(steps)
  const journeyLast = isLastStep(steps, stepIndex)

  const widget = useMemo(
    () => widgetForStep(steps[stepIndex], journeyLast),
    [steps, stepIndex, journeyLast],
  )

  const handleWidgetEvent = useCallback(
    (event, payload) => {
      switch (event) {
        case WIDGET_EVENTS.INCREASE_XP: {
          const amount = Number(payload?.amount)
          if (Number.isFinite(amount) && amount > 0) setXp((n) => n + amount)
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
            if (isLastStep(stepsRef.current, i)) {
              stopSpeech()
              setPhase(prefersReducedMotion() ? 'complete' : 'exiting')
              return i
            }
            return i + 1
          })
          break
        case WIDGET_EVENTS.SPEAK:
          void (async () => {
            const { lines, id } = widgetSpeakLines(payload)
            for (const text of lines) await say(text, id)
          })()
          break
        case WIDGET_EVENTS.HELP:
          void playHelp(payload?.get_help ?? payload?.plan)
          break
        case WIDGET_EVENTS.EFFECT_DONE:
          completeEffect(payload?.id)
          break
        default:
          console.log('[widget event]', event, payload)
      }
    },
    [say, stopSpeech, playHelp],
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
    bindWidgetDispatch,
    goPrevious,
    goNext,
  }
}