import { getPathDataUrl, getPathsCatalogUrl } from '../lib/pathData'

/** Load a journey path and resolve its catalog title. */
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
  const match = (Array.isArray(catalog) ? catalog : []).find((p) => p?.id === pathId)

  return {
    steps,
    title: match?.title?.trim() || pathId,
  }
}

export function lastStepIndex(steps) {
  return Math.max(steps.length - 1, 0)
}

export function isLastStep(steps, stepIndex) {
  if (!steps.length) return false
  return steps[stepIndex]?.last_step === true || stepIndex >= lastStepIndex(steps)
}

export function widgetForStep(step, last) {
  if (!step?.widget) return null
  return {
    ...step.widget,
    config: {
      ...step.widget.config,
      ...(last ? { last_step: true } : {}),
    },
  }
}