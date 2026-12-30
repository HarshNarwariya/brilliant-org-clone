import { getPathDataUrl, getPathsCatalogUrl } from '../lib/pathData'

/** Load journey steps and display title from widget-host. */
export async function fetchLesson(pathId, signal) {
  const [data, catalog] = await Promise.all([
    fetch(getPathDataUrl(pathId), { signal }).then((res) => {
      if (!res.ok) throw new Error(`Failed to load path "${pathId}"`)
      return res.json()
    }),
    fetch(getPathsCatalogUrl(), { signal }).then((res) =>
      res.ok ? res.json() : [],
    ),
  ])

  const steps = Array.isArray(data) ? data : []
  const entries = Array.isArray(catalog) ? catalog : []
  const match = entries.find((p) => p?.id === pathId)
  const title = match?.title?.trim() || pathId

  return { steps, title }
}

export function maxStepIndex(steps) {
  return Math.max(steps.length - 1, 0)
}

export function isJourneyLast(steps, stepIndex) {
  const last = maxStepIndex(steps)
  return steps[stepIndex]?.last_step === true || (steps.length > 0 && stepIndex >= last)
}

export function shouldFinishJourney(steps, stepIndex) {
  const last = maxStepIndex(steps)
  const step = steps[stepIndex]
  return step?.last_step === true || stepIndex >= last
}

export function widgetForStep(step, journeyLast) {
  if (!step?.widget) return null
  return {
    ...step.widget,
    config: {
      ...step.widget.config,
      ...(journeyLast ? { last_step: true } : {}),
    },
  }
}