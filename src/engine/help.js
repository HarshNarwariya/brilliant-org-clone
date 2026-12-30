import { toLines } from './speech'

/**
 * Get help plans from journey JSON:
 *
 *   { type: "speak", lines: ["..."] }
 *
 *   { type: "widget_interaction", steps: [
 *       { speak: ["..."], events: [{ type: "highlight", ... }] }
 *     ] }
 *
 * A step may omit speak or events.
 */

const waiters = new Map()

export function waitForEffect(commandId) {
  return new Promise((resolve) => {
    waiters.set(commandId, resolve)
  })
}

export function completeEffect(commandId) {
  const id = String(commandId ?? '').trim()
  if (!id) return
  waiters.get(id)?.()
  waiters.delete(id)
}

export function parseGetHelp(raw) {
  if (!raw || typeof raw !== 'object') return null

  const type = String(raw.type ?? '').trim()

  if (type === 'speak') {
    return { type: 'speak', lines: toLines(raw.lines ?? raw.speak) }
  }

  if (type === 'widget_interaction') {
    const steps = (Array.isArray(raw.steps) ? raw.steps : []).map((step) => ({
      speak: toLines(step?.speak),
      events: Array.isArray(step?.events)
        ? step.events.filter((ev) => ev && typeof ev === 'object')
        : [],
    }))
    return steps.length ? { type: 'widget_interaction', steps } : null
  }

  return null
}

/**
 * Run a help plan in order.
 * Speak waits for TTS. Widget events wait for `effect_done`.
 */
export async function runGetHelp(plan, { say, dispatch, nextId }) {
  if (!plan) return

  async function sayLines(lines) {
    for (const text of lines) {
      await say(text)
    }
  }

  if (plan.type === 'speak') {
    await sayLines(plan.lines)
    return
  }

  if (plan.type !== 'widget_interaction') return

  for (const step of plan.steps) {
    await sayLines(step.speak)

    if (!dispatch) continue

    for (const event of step.events) {
      const id = nextId()
      const done = waitForEffect(id)
      await dispatch({ ...event, id })
      await done
    }
  }
}