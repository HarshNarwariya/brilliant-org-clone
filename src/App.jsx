import { useEffect, useMemo, useState } from 'react'
import ChatPanel from './components/ChatPanel'
import Header from './components/Header'
import WidgetPanel from './components/WidgetPanel'
import { useStepSpeech } from './hooks/useStepSpeech'
import './App.css'

function App() {
  const [steps, setSteps] = useState([])
  const [currentStep, setCurrentStep] = useState(0)
  const [stepDirection, setStepDirection] = useState(0)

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
      })
      .catch((err) => {
        console.error(err)
        setSteps([])
      })
  }, [])

  const totalSteps = steps.length
  const maxStepIndex = Math.max(totalSteps - 1, 0)

  const chatMessages = useMemo(
    () =>
      steps.slice(0, currentStep + 1).map((step, index) => ({
        id: `tutor-step-${index}`,
        role: 'tutor',
        text: step.speak,
      })),
    [steps, currentStep],
  )

  useStepSpeech(steps, currentStep)

  const currentWidget = steps[currentStep]?.widget ?? null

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
        stars={30}
        onClose={() => {}}
        onPrevious={goToPreviousStep}
        onNext={goToNextStep}
      />
      <main className="app-main">
        <div className="app-main-panel">
          <aside className="app-sidebar" aria-label="Chat">
            <ChatPanel messages={chatMessages} />
          </aside>
          <div className="app-content" aria-label="Lesson widget">
            <WidgetPanel
              widget={currentWidget}
              stepDirection={stepDirection}
              stepIndex={currentStep}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default App