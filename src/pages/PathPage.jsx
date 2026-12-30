import gsap from 'gsap'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ChatPanel from '../components/ChatPanel'
import Header from '../components/Header'
import JourneyCompleteScreen from '../components/JourneyCompleteScreen'
import QuitConfirmDialog from '../components/QuitConfirmDialog'
import WidgetPanel from '../components/WidgetPanel'
import { useSpeechPlayer } from '../hooks/useSpeechPlayer'
import { useStepSpeech } from '../hooks/useStepSpeech'
import { playNextStepSound } from '../lib/playNextStepSound'
import { playWidgetAnswerFeedback, stopWidgetAnswerFeedback } from '../lib/widgetAnswerFeedback'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { animateLessonPanelsOut } from '../lib/journeyCompleteAnimation'
import { getPathDataUrl, getPathsCatalogUrl } from '../lib/pathData'
import { prefersReducedMotion } from '../lib/prefersReducedMotion'
import { resolveSpeakLineId } from '../lib/hostSpeechEvents'
import { WIDGET_EVENTS } from '../lib/widgetEvents'
import '../App.css'

export default function PathPage() {
  const navigate = useNavigate()
  const { pathId } = useParams()
  const [quitConfirmOpen, setQuitConfirmOpen] = useState(false)
  const [steps, setSteps] = useState([])
  const [currentStep, setCurrentStep] = useState(0)
  const [stepDirection, setStepDirection] = useState(0)
  const [chatMessages, setChatMessages] = useState([])
  const [xp, setXp] = useState(0)
  const [pathTitle, setPathTitle] = useState('')
  const [completePhase, setCompletePhase] = useState('lesson')
  const chatMessageSeqRef = useRef(0)
  const appContentRef = useRef(null)
  const sidebarRef = useRef(null)
  const headerRef = useRef(null)
  const completeTransitionRef = useRef(null)

  const { speak, stop: stopSpeech } = useSpeechPlayer()

  useDocumentTitle(pathTitle || pathId)

  useEffect(() => {
    if (!pathId) {
      setSteps([])
      setPathTitle('')
      return undefined
    }

    const controller = new AbortController()
    const { signal } = controller

    Promise.all([
      fetch(getPathDataUrl(pathId), { signal }).then((res) => {
        if (!res.ok) throw new Error(`Failed to load path "${pathId}"`)
        return res.json()
      }),
      fetch(getPathsCatalogUrl(), { signal }).then((res) => {
        if (!res.ok) return []
        return res.json()
      }),
    ])
      .then(([data, catalog]) => {
        const list = Array.isArray(data) ? data : []
        setSteps(list)
        setCurrentStep(0)
        setStepDirection(0)
        setChatMessages([])
        setXp(0)
        setCompletePhase('lesson')
        chatMessageSeqRef.current = 0

        const entries = Array.isArray(catalog) ? catalog : []
        const match = entries.find((p) => p?.id === pathId)
        setPathTitle(match?.title?.trim() || pathId)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error(err)
        setSteps([])
        setPathTitle(pathId)
      })

    return () => controller.abort()
  }, [pathId])

  const totalSteps = steps.length
  const maxStepIndex = Math.max(totalSteps - 1, 0)

  const appendTutorMessage = useCallback((text) => {
    const id = resolveSpeakLineId(undefined, chatMessageSeqRef)
    setChatMessages((prev) => [...prev, { id, role: 'tutor', text }])
    return id
  }, [])

  useStepSpeech(steps, currentStep, speak, stopSpeech, appendTutorMessage)

  useEffect(() => {
    return () => stopWidgetAnswerFeedback(appContentRef.current)
  }, [])

  useLayoutEffect(() => {
    if (completePhase !== 'exiting') return undefined

    completeTransitionRef.current?.kill()

    const tl = animateLessonPanelsOut({
      header: headerRef.current,
      sidebar: sidebarRef.current,
      content: appContentRef.current,
      onComplete: () => setCompletePhase('complete'),
    })

    completeTransitionRef.current = tl

    return () => {
      completeTransitionRef.current?.kill()
      completeTransitionRef.current = null
    }
  }, [completePhase])

  useEffect(() => {
    return () => {
      completeTransitionRef.current?.kill()
      gsap.killTweensOf([
        headerRef.current,
        sidebarRef.current,
        appContentRef.current,
      ])
    }
  }, [])

  const isLastJourneyStep =
    steps[currentStep]?.last_step === true ||
    (totalSteps > 0 && currentStep >= maxStepIndex)

  const currentWidget = useMemo(() => {
    const step = steps[currentStep]
    if (!step?.widget) return null
    return {
      ...step.widget,
      config: {
        ...step.widget.config,
        ...(isLastJourneyStep ? { last_step: true } : {}),
      },
    }
  }, [steps, currentStep, isLastJourneyStep])

  const triggerWidgetAnswerFeedback = useCallback((variant) => {
    playWidgetAnswerFeedback(appContentRef.current, variant)
  }, [])

  const handleWidgetEvent = useCallback(
    (event, payload) => {
      if (event === WIDGET_EVENTS.INCREASE_XP) {
        const amount = Number(payload?.amount)
        if (Number.isFinite(amount) && amount > 0) {
          setXp((prev) => prev + amount)
        }
        return
      }

      if (event === WIDGET_EVENTS.CORRECT_ANSWER) {
        triggerWidgetAnswerFeedback('correct')
        return
      }

      if (event === WIDGET_EVENTS.WRONG_ANSWER) {
        triggerWidgetAnswerFeedback('wrong')
        return
      }

      if (event === WIDGET_EVENTS.NEXT_STEP) {
        playNextStepSound()
        setStepDirection(1)
        setCurrentStep((s) => {
          const atEnd =
            steps[s]?.last_step === true || s >= maxStepIndex
          if (atEnd) {
            stopSpeech()
            setCompletePhase(prefersReducedMotion() ? 'complete' : 'exiting')
            return s
          }
          return s + 1
        })
        return
      }

      if (event !== WIDGET_EVENTS.SPEAK) {
        console.log('[widget event]', event, payload)
        return
      }

      const lines = Array.isArray(payload?.lines)
        ? payload.lines.map((line) => String(line).trim()).filter(Boolean)
        : payload?.text?.trim()
          ? [payload.text.trim()]
          : []

      if (!lines.length) return

      void (async () => {
        for (const text of lines) {
          const id = resolveSpeakLineId(
            lines.length === 1 ? payload?.id : undefined,
            chatMessageSeqRef,
          )

          setChatMessages((prev) => [
            ...prev,
            {
              id,
              role: 'tutor',
              text,
            },
          ])

          await speak({ text, id })
        }
      })()
    },
    [speak, stopSpeech, triggerWidgetAnswerFeedback, maxStepIndex, steps],
  )

  function goToPreviousStep() {
    setStepDirection(-1)
    setCurrentStep((s) => Math.max(0, s - 1))
  }

  function goToNextStep() {
    setStepDirection(1)
    setCurrentStep((s) => Math.min(maxStepIndex, s + 1))
  }

  function finishJourney() {
    stopSpeech()
    playNextStepSound()
    navigate('/')
  }

  const showLessonChrome = completePhase !== 'complete'

  return (
    <div className="app">
      {completePhase === 'complete' ? (
        <JourneyCompleteScreen xp={xp} onContinue={finishJourney} />
      ) : null}
      <QuitConfirmDialog
        open={quitConfirmOpen}
        onCancel={() => setQuitConfirmOpen(false)}
        onQuit={() => {
          stopSpeech()
          setQuitConfirmOpen(false)
          navigate('/')
        }}
      />
      {showLessonChrome ? (
        <Header
          ref={headerRef}
          currentStep={currentStep}
          totalSteps={Math.max(totalSteps, 1)}
          xp={xp}
          onClose={() => setQuitConfirmOpen(true)}
          onPrevious={goToPreviousStep}
          onNext={goToNextStep}
        />
      ) : null}
      {showLessonChrome ? (
        <main
          className={[
            'app-main',
            completePhase === 'exiting' ? 'app-main--journey-exiting' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <div className="app-main-panel">
            <aside ref={sidebarRef} className="app-sidebar" aria-label="Chat">
              <ChatPanel messages={chatMessages} />
            </aside>
            <div ref={appContentRef} className="app-content" aria-label="Lesson widget">
              <WidgetPanel
                widget={currentWidget}
                stepDirection={stepDirection}
                stepIndex={currentStep}
                hasNextStep={!isLastJourneyStep && currentStep < maxStepIndex}
                onWidgetEvent={handleWidgetEvent}
              />
            </div>
          </div>
        </main>
      ) : null}
    </div>
  )
}