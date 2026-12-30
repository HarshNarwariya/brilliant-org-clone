import gsap from 'gsap'
import { prefersReducedMotion } from './prefersReducedMotion'

export const CHAT_SIDEBAR_WIDTH_PX = 420

/**
 * @param {{
 *   collapsing: boolean
 *   shell: HTMLElement | null
 *   fullPanel: HTMLElement | null
 *   dock: HTMLElement | null
 *   onComplete?: () => void
 * }} opts
 */
export function animateChatSidebar({ collapsing, shell, fullPanel, dock, onComplete }) {
  const targets = [shell, dock, fullPanel].filter(Boolean)

  if (!shell || prefersReducedMotion()) {
    if (shell) {
      gsap.set(shell, collapsing ? { flexBasis: 0, maxWidth: 0, width: 0 } : {
        flexBasis: CHAT_SIDEBAR_WIDTH_PX,
        maxWidth: CHAT_SIDEBAR_WIDTH_PX,
        width: CHAT_SIDEBAR_WIDTH_PX,
        opacity: 1,
      })
    }
    if (dock) {
      gsap.set(dock, {
        opacity: collapsing ? 1 : 0,
        pointerEvents: collapsing ? 'auto' : 'none',
      })
    }
    onComplete?.()
    return null
  }

  gsap.killTweensOf(targets)

  const messages = fullPanel?.querySelector('.chat-messages-viewport')
  const composer = fullPanel?.querySelector('.chat-composer')
  const preview = dock?.querySelector('.chat-dock__preview')

  if (collapsing) {
    const tl = gsap.timeline({ onComplete })

    if (messages) {
      tl.to(messages, { opacity: 0, y: -12, duration: 0.22, ease: 'power2.in' })
    }
    if (composer) {
      tl.to(composer, { opacity: 0, duration: 0.16 }, '<0.04')
    }
    tl.to(
      shell,
      {
        flexBasis: 0,
        maxWidth: 0,
        width: 0,
        opacity: 0,
        duration: 0.34,
        ease: 'power2.inOut',
      },
      '-=0.06',
    )

    if (dock) {
      tl.set(dock, { pointerEvents: 'auto' }, '-=0.08')
      tl.fromTo(
        dock,
        { opacity: 0, y: 18, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: 'power2.out' },
        '-=0.2',
      )
      if (preview) {
        tl.fromTo(
          preview,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' },
          '-=0.26',
        )
      }
    }

    return tl
  }

  const tl = gsap.timeline({ onComplete })

  if (dock) {
    tl.to(dock, {
      opacity: 0,
      y: 12,
      scale: 0.97,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => gsap.set(dock, { pointerEvents: 'none' }),
    })
  }

  tl.set(shell, { opacity: 1 })
  tl.fromTo(
    shell,
    { flexBasis: 0, maxWidth: 0, width: 0 },
    {
      flexBasis: CHAT_SIDEBAR_WIDTH_PX,
      maxWidth: CHAT_SIDEBAR_WIDTH_PX,
      width: CHAT_SIDEBAR_WIDTH_PX,
      duration: 0.36,
      ease: 'power2.inOut',
    },
  )

  if (messages) {
    tl.fromTo(
      messages,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
      '-=0.14',
    )
  }
  if (composer) {
    tl.fromTo(composer, { opacity: 0 }, { opacity: 1, duration: 0.24 }, '-=0.22')
  }

  return tl
}