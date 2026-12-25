export const DEFAULT_WIDGET_HOST = 'http://127.0.0.1:5050'

export function getWidgetHostOrigin() {
  const configured = import.meta.env.VITE_WIDGET_HOST
  if (typeof configured === 'string' && configured.trim()) {
    return configured.trim().replace(/\/$/, '')
  }
  return DEFAULT_WIDGET_HOST
}