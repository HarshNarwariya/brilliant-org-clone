import { useEffect, useRef, useState } from 'react'
import { DEFAULT_WIDGET_VERSION } from '../lib/widgetManifest'
import { loadWidget } from '../lib/loadWidget'
import './WidgetPanel.css'

export default function WidgetPanel({ widget, version = DEFAULT_WIDGET_VERSION }) {
  const hostRef = useRef(null)
  const unmountRef = useRef(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    unmountRef.current?.()
    unmountRef.current = null
    setError(null)

    if (!widget?.id || !hostRef.current) return

    let cancelled = false
    setLoading(true)

    ;(async () => {
      try {
        const { mount } = await loadWidget(widget.id, version)
        if (cancelled || !hostRef.current) return

        unmountRef.current = mount(hostRef.current, {
          config: widget.config ?? {},
          onAnswer: (answer) => {
            console.log('[widget answer]', widget.id, answer)
          },
        })
      } catch (err) {
        if (!cancelled) {
          console.error(err)
          setError(err.message || 'Failed to load widget')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
      unmountRef.current?.()
      unmountRef.current = null
    }
  }, [widget, version])

  if (!widget?.id) {
    return <div className="widget-panel widget-panel--empty" />
  }

  return (
    <div className="widget-panel">
      {loading && <p className="widget-panel__status">Loading widget…</p>}
      {error && <p className="widget-panel__error">{error}</p>}
      <div ref={hostRef} className="widget-panel__host" />
    </div>
  )
}