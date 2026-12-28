export const APP_NAME = 'Brilliant Clone'

export function formatDocumentTitle(pageTitle) {
  const trimmed = String(pageTitle ?? '').trim()
  if (!trimmed) return APP_NAME
  return `${trimmed} · ${APP_NAME}`
}