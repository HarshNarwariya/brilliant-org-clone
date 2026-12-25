import { getWidgetHostOrigin } from './widgetHost'

function getPathsApiBase() {
  const configuredBase = import.meta.env.VITE_PATHS_API_BASE
  if (typeof configuredBase === 'string' && configuredBase.trim()) {
    return configuredBase.trim().replace(/\/$/, '')
  }
  return `${getWidgetHostOrigin()}/paths`
}

export function getPathsCatalogUrl() {
  return getPathsApiBase()
}

export function getPathDataUrl(pathId) {
  const id = String(pathId ?? '').trim()
  if (!id) {
    throw new Error('Path id is required')
  }

  return `${getPathsApiBase()}/${encodeURIComponent(id)}`
}