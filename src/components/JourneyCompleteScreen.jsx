import { Sparkles } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { animateJourneyCompleteIn } from '../lib/journeyCompleteAnimation'
import './JourneyCompleteScreen.css'

export default function JourneyCompleteScreen({ xp = 0, onContinue }) {
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const tl = animateJourneyCompleteIn(root)
    return () => {
      tl?.kill()
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className="journey-complete"
      role="dialog"
      aria-labelledby="journey-complete-title"
    >
      <div className="journey-complete__body">
        <h1 id="journey-complete-title" className="journey-complete__title">
          Concept complete!
        </h1>
        <p className="journey-complete__xp-label">Total XP</p>
        <p className="journey-complete__xp-row">
          <span className="journey-complete__xp-value">{xp}</span>
          <span className="journey-complete__xp-badge" aria-hidden>
            <Sparkles size={18} strokeWidth={2} />
          </span>
        </p>
      </div>
      <button type="button" className="journey-complete__continue" onClick={onContinue}>
        Continue
      </button>
    </div>
  )
}