import { ChevronLeft, ChevronRight, Sparkles, X, Zap } from 'lucide-react'
import { forwardRef, useEffect, useRef } from 'react'
import { animateXpIncrease } from '../lib/xpAnimation'
import './Header.css'

const Header = forwardRef(function Header({
  currentStep = 0,
  totalSteps = 1,
  xp = 0,
  onClose,
  onPrevious,
  onNext,
}, ref) {
  const safeTotal = Math.max(totalSteps, 1)
  const progress = ((currentStep + 1) / safeTotal) * 100
  const canGoBack = currentStep > 0
  const canGoForward = currentStep < safeTotal - 1
  const xpValueRef = useRef(null)
  const prevXpRef = useRef(xp)

  useEffect(() => {
    const el = xpValueRef.current
    const prev = prevXpRef.current

    if (xp > prev && el) {
      animateXpIncrease(el, prev, xp)
    } else if (el) {
      el.textContent = String(xp)
    }

    prevXpRef.current = xp
  }, [xp])

  return (
    <header ref={ref} className="app-header">
      <button type="button" className="header-icon-btn" aria-label="Close" onClick={onClose}>
        <X size={22} strokeWidth={2} />
      </button>

      <div className="header-stepper-shell">
        <div
          className="header-stepper"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={safeTotal}
          aria-valuenow={currentStep + 1}
        >
          <button
            type="button"
            className="header-icon-btn header-stepper-arrow"
            aria-label="Previous step"
            disabled={!canGoBack}
            onClick={onPrevious}
          >
            <ChevronLeft size={22} strokeWidth={2} />
          </button>

          <div className="stepper-track">
            <div className="stepper-fill" style={{ width: `${progress}%` }} />
          </div>

          <button
            type="button"
            className="header-icon-btn header-stepper-arrow"
            aria-label="Next step"
            disabled={!canGoForward}
            onClick={onNext}
          >
            <ChevronRight size={22} strokeWidth={2} />
          </button>
        </div>
      </div>

      <div className="header-stats">
        <span ref={xpValueRef} className="header-stars-value">
          {xp}
        </span>
        <Sparkles className="header-star-icon" size={20} strokeWidth={2} />
        <Zap className="header-streak-icon" size={20} strokeWidth={2} />
      </div>
    </header>
  )
})

export default Header