import gsap from 'gsap'
import { prefersReducedMotion } from './prefersReducedMotion'
import { animateXpIncrease } from './xpAnimation'

const SIDEBAR_OFFSET = -48
const CONTENT_OFFSET = 48

export function animateLessonPanelsOut({ header, sidebar, content, onComplete }) {
  const targets = [header, sidebar, content].filter(Boolean)

  if (!targets.length || prefersReducedMotion()) {
    onComplete?.()
    return null
  }

  gsap.killTweensOf(targets)

  const tl = gsap.timeline({ onComplete })

  if (header) {
    tl.to(
      header,
      {
        opacity: 0,
        y: -16,
        duration: 0.2,
        ease: 'power2.in',
      },
      0,
    )
  }

  if (sidebar) {
    tl.to(
      sidebar,
      {
        opacity: 0,
        x: SIDEBAR_OFFSET,
        duration: 0.24,
        ease: 'power2.in',
      },
      0.02,
    )
  }

  if (content) {
    tl.to(
      content,
      {
        opacity: 0,
        x: CONTENT_OFFSET,
        duration: 0.24,
        ease: 'power2.in',
      },
      0.02,
    )
  }

  return tl
}

/**
 * @param {HTMLElement} root
 * @param {{ xp?: number, xpElement?: HTMLElement | null, onXpCountStart?: () => void }} [options]
 */
export function animateJourneyCompleteIn(root, options = {}) {
  if (!root || prefersReducedMotion()) return null

  const { xp = 0, xpElement = null, onXpCountStart } = options
  const title = root.querySelector('.journey-complete__title')
  const xpLabel = root.querySelector('.journey-complete__xp-label')
  const xpRow = root.querySelector('.journey-complete__xp-row')
  const btn = root.querySelector('.journey-complete__continue')
  const pieces = [title, xpLabel, xpRow, btn].filter(Boolean)

  gsap.killTweensOf([root, ...pieces, xpElement].filter(Boolean))
  gsap.set(root, { opacity: 0 })
  gsap.set(pieces, { opacity: 0, y: 18 })
  if (xpElement) {
    xpElement.textContent = '0'
  }

  const tl = gsap.timeline()

  tl.to(root, { opacity: 1, duration: 0.15, ease: 'power2.out' })

  if (title) {
    tl.to(
      title,
      {
        opacity: 1,
        y: 0,
        duration: 0.28,
        ease: 'power3.out',
      },
      0.04,
    )
  }

  if (xpLabel) {
    tl.to(
      xpLabel,
      {
        opacity: 1,
        y: 0,
        duration: 0.22,
        ease: 'power2.out',
      },
      0.1,
    )
  }

  const xpRevealAt = 0.14

  if (xpRow) {
    tl.to(
      xpRow,
      {
        opacity: 1,
        y: 0,
        duration: 0.24,
        ease: 'back.out(1.35)',
      },
      xpRevealAt,
    )
  }

  if (xpElement) {
    if (xp > 0) {
      tl.call(
        () => {
          onXpCountStart?.()
          animateXpIncrease(xpElement, 0, xp)
        },
        null,
        xpRevealAt,
      )
    } else {
      tl.call(() => {
        xpElement.textContent = '0'
      }, null, xpRevealAt)
    }
  }

  if (btn) {
    tl.to(
      btn,
      {
        opacity: 1,
        y: 0,
        duration: 0.22,
        ease: 'power2.out',
      },
      0.2,
    )
  }

  return tl
}