import gsap from 'gsap'

/**
 * @param {HTMLElement | null} element
 * @param {number} fromValue
 * @param {number} toValue
 */
export function animateXpIncrease(element, fromValue, toValue) {
  if (!element || toValue <= fromValue) return

  gsap.killTweensOf(element)

  const counter = { value: fromValue }

  gsap.fromTo(
    element,
    { scale: 1.2, color: '#d8ff7a' },
    {
      scale: 1,
      color: '#f5f6f8',
      duration: 0.55,
      ease: 'back.out(2.2)',
    },
  )

  gsap.to(counter, {
    value: toValue,
    duration: 0.65,
    ease: 'power2.out',
    onUpdate: () => {
      element.textContent = String(Math.round(counter.value))
    },
  })
}