import gsap from 'gsap'
import { Sparkles } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { animateJourneyCompleteIn } from '../lib/journeyCompleteAnimation'
import { playCoinUpdatingSound } from '../lib/playCoinUpdatingSound'
import { prefersReducedMotion } from '../lib/prefersReducedMotion'
import './JourneyCompleteScreen.css'

export default function JourneyCompleteScreen({ xp = 0, onContinue }) {
  const rootRef = useRef(null)
  const xpValueRef = useRef(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    const xpEl = xpValueRef.current
    if (!root || !xpEl) return undefined

    if (prefersReducedMotion()) {
      xpEl.textContent = String(xp)
      gsap.set(root, { opacity: 1 })
      return undefined
    }

    const tl = animateJourneyCompleteIn(root, {
      xp,
      xpElement: xpEl,
      onXpCountStart: playCoinUpdatingSound,
    })

    return () => {
      tl?.kill()
      gsap.killTweensOf(xpEl)
    }
  }, [xp])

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
          <span ref={xpValueRef} className="journey-complete__xp-value">
            0
          </span>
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