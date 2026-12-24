import { useEffect, useState } from 'react'
import Header from './components/Header'

function App() {
  const [totalSteps, setTotalSteps] = useState(1)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    fetch('/poc-data.json')
      .then((res) => res.json())
      .then((data) => {
        const count = Array.isArray(data) ? data.length : 1
        setTotalSteps(count)
        setCurrentStep((step) => Math.min(step, count - 1))
      })
      .catch(() => setTotalSteps(1))
  }, [])

  return (
    <div className="app">
      <Header
        currentStep={currentStep}
        totalSteps={totalSteps}
        stars={30}
        onClose={() => {}}
        onPrevious={() => setCurrentStep((s) => Math.max(0, s - 1))}
        onNext={() => setCurrentStep((s) => Math.min(totalSteps - 1, s + 1))}
      />
      <main className="app-main" />
    </div>
  )
}

export default App