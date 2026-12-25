import { getWidgetHostOrigin } from './widgetHost'

export const DEFAULT_WIDGET_VERSION = '1.0.0'

export function getWidgetCdnBase() {
  const configured = import.meta.env.VITE_WIDGET_CDN_BASE
  if (typeof configured === 'string' && configured.trim()) {
    return configured.trim().replace(/\/$/, '')
  }
  return `${getWidgetHostOrigin()}/widgets`
}

export function widgetIdToSlug(widgetId) {
  return widgetId
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/_/g, '-')
    .toLowerCase()
}

export function getWidgetAssetBase(widgetId, version = DEFAULT_WIDGET_VERSION) {
  const slug = widgetIdToSlug(widgetId)
  return `${getWidgetCdnBase()}/${slug}/${version}`
}