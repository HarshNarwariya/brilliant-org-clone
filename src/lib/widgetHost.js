export const DEFAULT_WIDGET_HOST = 'http://127.0.0.1:5050'

export function getWidgetHostOrigin() {
  const configured = import.meta.env.VITE_WIDGET_HOST
  if (typeof configured === 'string' && configured.trim()) {
    return configured.trim().replace(/\/$/, '')
  }
  return DEFAULT_WIDGET_HOST
}

/** Paths from paths.json may be absolute URLs or paths under the widget host (e.g. images/foo.png). */
export function resolveWidgetHostAssetUrl(pathOrUrl) {
  const value = String(pathOrUrl ?? '').trim()
  if (!value) return ''
  if (/^https?:\/\//i.test(value)) return value
  const path = value.replace(/^\//, '')
  return `${getWidgetHostOrigin()}/${path}`
}