import { toLines } from './speech'

/**
 * Get-help plans from journey JSON:
 *
 *   { type: "speak", lines: ["..."] }
 *
 *   { type: "widget_interaction", steps: [
 *       { speak: ["..."], events: [{ type: "highlight", ... }] }
 *     ] }
 *
 * A step may omit speak or events.
 */

const effectWaiters = new Map()

function commandKey(commandId) {
  return String(commandId ?? '').trim()
}

export function waitForEffect(commandId) {
  const id = commandKey(commandId)
  return new Promise((resolve) => {
    effectWaiters.set(id, resolve)
  })
}

export function completeEffect(commandId) {
  const id = commandKey(commandId)
  if (!id) return
  effectWaiters.get(id)?.()
  effectWaiters.delete(id)
}

/** Widget HELP payload → raw plan. */
export function readHelpPlan(payload) {
  if (!payload || typeof payload !== 'object') return payload ?? null
  return payload.get_help ?? payload.plan ?? payload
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

async function sayLines(say, lines) {
  for (const text of lines) {
    await say(text)
  }
}

async function runWidgetEvents(events, { dispatch, nextId }) {
  if (!dispatch || !events.length) return

  for (const event of events) {
    const id = nextId()
    const done = waitForEffect(id)
    try {
      await dispatch({ ...event, id })
      await done
    } catch (err) {
      completeEffect(id)
      throw err
    }
  }
}

/**
 * Run a parsed help plan in order.
 * Speak waits for TTS. Widget events wait for `effect_done`.
 */
export async function runGetHelp(plan, deps) {
  if (!plan) return

  if (plan.type === 'speak') {
    await sayLines(deps.say, plan.lines)
    return
  }

  if (plan.type !== 'widget_interaction') return

  for (const step of plan.steps) {
    await sayLines(deps.say, step.speak)
    await runWidgetEvents(step.events, deps)
  }
}

/**
 * Parse and run a HELP payload.
 * Optional `setHelpBusy` lets the widget disable Get help until the plan finishes.
 */
export async function runHelpSession(payload, deps) {
  const { setHelpBusy, ...runDeps } = deps
  setHelpBusy?.(true)
  try {
    await runGetHelp(parseGetHelp(readHelpPlan(payload)), runDeps)
  } finally {
    setHelpBusy?.(false)
  }
}
