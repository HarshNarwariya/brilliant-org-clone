/**
 * Widget → frontend event contract (reference).
 *
 * Loaded widgets receive `onEvent` from `WidgetPanel` via `mount(container, props)`.
 * Widgets call `onEvent(eventName, payload)`.
 */

/** @type {const} */
export const WIDGET_EVENTS = {
  /** Spoken feedback (e.g. option copy or answer-specific line). */
  SPEAK: 'speak',
  /** User chose the correct answer. Host GSAP-flashes `.app-content` border green. */
  CORRECT_ANSWER: 'correct_answer',
  /** User chose a wrong answer. Host GSAP-flashes `.app-content` border red. */
  WRONG_ANSWER: 'wrong_answer',
  /** User finished the step correctly and chose to continue. Host advances lesson step. */
  NEXT_STEP: 'next_step',
  /** Award XP after a correct answer. Host animates header XP counter. */
  INCREASE_XP: 'increase_xp',
}

/**
 * @typedef {{ text?: string, id?: string }} WidgetSpeakPayload
 * @typedef {{ amount: number }} WidgetIncreaseXpPayload
 * @typedef {WidgetSpeakPayload | WidgetIncreaseXpPayload} WidgetEventPayload
 */

/** Duration of correct/wrong border feedback on `.app-content`. */
export const WIDGET_ANSWER_FEEDBACK_MS = 2000

/**
 * Event names the host accepts from widgets today.
 * @type {ReadonlyArray<typeof WIDGET_EVENTS[keyof typeof WIDGET_EVENTS]>}
 */
export const ACCEPTED_WIDGET_EVENTS = [
  WIDGET_EVENTS.SPEAK,
  WIDGET_EVENTS.CORRECT_ANSWER,
  WIDGET_EVENTS.WRONG_ANSWER,
  WIDGET_EVENTS.NEXT_STEP,
  WIDGET_EVENTS.INCREASE_XP,
]

/**
 * @param {string} event
 * @returns {event is typeof WIDGET_EVENTS[keyof typeof WIDGET_EVENTS]}
 */
export function isAcceptedWidgetEvent(event) {
  return ACCEPTED_WIDGET_EVENTS.includes(event)
}