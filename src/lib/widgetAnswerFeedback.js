import gsap from 'gsap'
import { playCorrectAnswerSound } from './playCorrectAnswerSound'
import { playWrongAnswerSound } from './playWrongAnswerSound'
import { WIDGET_ANSWER_FEEDBACK_MS } from './widgetEvents'

const APP_CONTENT_REST = {
  borderColor: 'rgba(184, 241, 53, 0.2)',
  boxShadow:
    '0 0 0 1px rgba(184, 241, 53, 0.06), 0 0 20px rgba(184, 241, 53, 0.1), 0 0 48px rgba(184, 241, 53, 0.05), inset 0 0 24px rgba(184, 241, 53, 0.03)',
}

const FLASH_CORRECT = {
  borderColor: 'rgba(126, 224, 138, 0.95)',
  boxShadow:
    '0 0 0 1px rgba(100, 210, 120, 0.55), 0 0 24px rgba(72, 200, 96, 0.5), 0 0 56px rgba(48, 160, 72, 0.28), inset 0 0 36px rgba(64, 190, 88, 0.14)',
}

const FLASH_WRONG = {
  borderColor: 'rgba(240, 120, 120, 0.95)',
  boxShadow:
    '0 0 0 1px rgba(230, 100, 100, 0.55), 0 0 24px rgba(210, 72, 72, 0.5), 0 0 56px rgba(170, 48, 48, 0.28), inset 0 0 36px rgba(200, 64, 64, 0.14)',
}

/**
 * @param {HTMLElement | null} element `.app-content`
 * @param {'correct' | 'wrong'} variant
 */
export function playWidgetAnswerFeedback(element, variant) {
  if (variant === 'correct') {
    playCorrectAnswerSound()
  } else if (variant === 'wrong') {
    playWrongAnswerSound()
  }

  if (!element) return

  gsap.killTweensOf(element)

  const from = variant === 'correct' ? FLASH_CORRECT : FLASH_WRONG

  gsap.fromTo(element, from, {
    ...APP_CONTENT_REST,
    duration: WIDGET_ANSWER_FEEDBACK_MS / 1000,
    ease: 'power2.out',
  })
}

export function stopWidgetAnswerFeedback(element) {
  if (!element) return
  gsap.killTweensOf(element)
  gsap.set(element, APP_CONTENT_REST)
}