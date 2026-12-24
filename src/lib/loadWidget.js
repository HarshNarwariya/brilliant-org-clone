import { getWidgetAssetBase } from './widgetManifest'

const loadedStylesheets = new Set()

function loadStylesheet(href) {
  if (loadedStylesheets.has(href)) return Promise.resolve()
  loadedStylesheets.add(href)

  return new Promise((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.onload = () => resolve()
    link.onerror = () => reject(new Error(`Failed to load widget CSS: ${href}`))
    document.head.appendChild(link)
  })
}

/**
 * Loads a versioned widget from the CDN (proxied to /widgets in dev).
 * Example:
 *   /widgets/single-select-text/1.0.0/widget.js
 *   /widgets/single-select-text/1.0.0/style.css
 */
export async function loadWidget(widgetId, version) {
  const baseUrl = getWidgetAssetBase(widgetId, version)
  const cssUrl = `${baseUrl}/style.css`
  const jsUrl = `${baseUrl}/widget.js`

  await loadStylesheet(cssUrl)

  let module
  try {
    module = await import(/* @vite-ignore */ jsUrl)
  } catch (err) {
    throw new Error(
      `Failed to load widget JS from ${jsUrl}: ${err?.message || err}`,
    )
  }

  const mount = module.mount ?? module.default?.mount

  if (typeof mount !== 'function') {
    throw new Error(
      `Widget ${widgetId} at ${jsUrl} does not export mount()`,
    )
  }

  return { mount, Widget: module.default, urls: { jsUrl, cssUrl } }
}