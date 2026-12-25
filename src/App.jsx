import { useCallback, useEffect, useRef, useState } from 'react'
import ChatPanel from './components/ChatPanel'
import Header from './components/Header'
import WidgetPanel from './components/WidgetPanel'
import { useSpeechPlayer } from './hooks/useSpeechPlayer'
import { useStepSpeech } from './hooks/useStepSpeech'
import { playWidgetAnswerFeedback, stopWidgetAnswerFeedback } from './lib/widgetAnswerFeedback'
import { normalizeStepSpeak } from './lib/stepSpeak'
import { WIDGET_EVENTS } from './lib/widgetEvents'
import './App.css'

function App() {
  const [steps, setSteps] = useState([])
  const [currentStep, setCurrentStep] = useState(0)
  const [stepDirection, setStepDirection] = useState(0)
  const [chatMessages, setChatMessages] = useState([])
  const [xp, setXp] = useState(0)
  const chatMessageSeqRef = useRef(0)
  const appContentRef = useRef(null)

  const { speak, stop: stopSpeech } = useSpeechPlayer()

  useEffect(() => {
    fetch('/poc-data.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load lesson data')
        return res.json()
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : []
        setSteps(list)
        setCurrentStep(0)
        setStepDirection(0)
        setChatMessages([])
        setXp(0)
        chatMessageSeqRef.current = 0
      })
      .catch((err) => {
        console.error(err)
        setSteps([])
      })
  }, [])

  const totalSteps = steps.length
  const maxStepIndex = Math.max(totalSteps - 1, 0)

  useEffect(() => {
    const lines = normalizeStepSpeak(steps[currentStep]?.speak)
    if (!lines.length) return

    setChatMessages((prev) => [
      ...prev,
      ...lines.map((text) => {
        const id = `tutor-step-${chatMessageSeqRef.current}`
        chatMessageSeqRef.current += 1
        return { id, role: 'tutor', text }
      }),
    ])
  }, [currentStep, steps])

  useStepSpeech(steps, currentStep, speak, stopSpeech)

  useEffect(() => {
    return () => stopWidgetAnswerFeedback(appContentRef.current)
  }, [])

  const currentWidget = steps[currentStep]?.widget ?? null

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
        setStepDirection(1)
        setCurrentStep((s) => Math.min(maxStepIndex, s + 1))
        return
      }

      if (event !== WIDGET_EVENTS.SPEAK) {
        console.log('[widget event]', event, payload)
        return
      }

      const text = payload?.text?.trim()
      if (!text) return

      const id = `widget-speak-${chatMessageSeqRef.current}`
      chatMessageSeqRef.current += 1

      setChatMessages((prev) => [
        ...prev,
        {
          id,
          role: 'tutor',
          text,
        },
      ])

      speak(text)
    },
    [speak, triggerWidgetAnswerFeedback, maxStepIndex],
  )

  function goToPreviousStep() {
    setStepDirection(-1)
    setCurrentStep((s) => Math.max(0, s - 1))
  }

  function goToNextStep() {
    setStepDirection(1)
    setCurrentStep((s) => Math.min(maxStepIndex, s + 1))
  }

  return (
    <div className="app">
      <Header
        currentStep={currentStep}
        totalSteps={Math.max(totalSteps, 1)}
        xp={xp}
        onClose={() => {}}
        onPrevious={goToPreviousStep}
        onNext={goToNextStep}
      />
      <main className="app-main">
        <div className="app-main-panel">
          <aside className="app-sidebar" aria-label="Chat">
            <ChatPanel messages={chatMessages} />
          </aside>
          <div ref={appContentRef} className="app-content" aria-label="Lesson widget">
            <WidgetPanel
              widget={currentWidget}
              stepDirection={stepDirection}
              stepIndex={currentStep}
              hasNextStep={currentStep < maxStepIndex}
              onWidgetEvent={handleWidgetEvent}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default App