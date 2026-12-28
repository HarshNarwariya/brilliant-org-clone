import gsap from 'gsap'
import { prefersReducedMotion } from './prefersReducedMotion'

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

export function animateJourneyCompleteIn(root) {
  if (!root || prefersReducedMotion()) return null

  const title = root.querySelector('.journey-complete__title')
  const xpLabel = root.querySelector('.journey-complete__xp-label')
  const xpRow = root.querySelector('.journey-complete__xp-row')
  const btn = root.querySelector('.journey-complete__continue')
  const pieces = [title, xpLabel, xpRow, btn].filter(Boolean)

  gsap.killTweensOf([root, ...pieces])
  gsap.set(root, { opacity: 0 })
  gsap.set(pieces, { opacity: 0, y: 18 })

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

  if (xpRow) {
    tl.to(
      xpRow,
      {
        opacity: 1,
        y: 0,
        duration: 0.24,
        ease: 'back.out(1.35)',
      },
      0.14,
    )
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