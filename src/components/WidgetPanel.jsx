import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { DEFAULT_WIDGET_VERSION } from '../lib/widgetManifest'
import { loadWidget } from '../lib/loadWidget'
import './WidgetPanel.css'

const SLIDE_OFFSET_PX = 56

function animateWidgetIn(element, stepDirection) {
  gsap.killTweensOf(element)

  if (stepDirection === 0) {
    return gsap.fromTo(
      element,
      { scale: 0.88, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'transform',
      },
    )
  }

  const fromX = stepDirection > 0 ? SLIDE_OFFSET_PX : -SLIDE_OFFSET_PX

  return gsap.fromTo(
    element,
    { x: fromX, opacity: 0 },
    {
      x: 0,
      opacity: 1,
      duration: 0.4,
      ease: 'power2.out',
      clearProps: 'transform',
    },
  )
}

async function animateWidgetOut(element, stepDirection) {
  if (!element || stepDirection === 0) return

  gsap.killTweensOf(element)
  const toX = stepDirection > 0 ? -SLIDE_OFFSET_PX : SLIDE_OFFSET_PX

  await gsap.to(element, {
    x: toX,
    opacity: 0,
    duration: 0.24,
    ease: 'power2.in',
  })
}

export default function WidgetPanel({
  widget,
  version = DEFAULT_WIDGET_VERSION,
  stepDirection = 0,
  stepIndex = 0,
  hasNextStep = false,
  onWidgetEvent,
  onWidgetDispatch,
}) {
  const hostRef = useRef(null)
  const unmountRef = useRef(null)
  const hasMountedOnceRef = useRef(false)
  const onWidgetEventRef = useRef(onWidgetEvent)
  const onWidgetDispatchRef = useRef(onWidgetDispatch)
  const stepIndexRef = useRef(stepIndex)
  const hasNextStepRef = useRef(hasNextStep)
  const [error, setError] = useState(null)

  onWidgetEventRef.current = onWidgetEvent
  onWidgetDispatchRef.current = onWidgetDispatch
  stepIndexRef.current = stepIndex
  hasNextStepRef.current = hasNextStep

  useEffect(() => {
    const host = hostRef.current
    if (!widget?.id || !host) return

    let cancelled = false

    ;(async () => {
      try {
        if (hasMountedOnceRef.current && stepDirection !== 0) {
          await animateWidgetOut(host, stepDirection)
        }

        if (cancelled) return

        unmountRef.current?.()
        unmountRef.current = null
        host.replaceChildren()
        gsap.set(host, { opacity: 0 })

        setError(null)

        const { mount } = await loadWidget(widget.id, version)
        if (cancelled || !hostRef.current) return

        const cleanup = mount(hostRef.current, {
          config: widget.config ?? {},
          hasNextStep: hasNextStepRef.current,
          onEvent: (event, payload) => {
            onWidgetEventRef.current?.(event, payload, stepIndexRef.current)
          },
        })
        unmountRef.current = cleanup
        onWidgetDispatchRef.current?.(cleanup?.dispatch ?? null)

        hasMountedOnceRef.current = true
        await animateWidgetIn(hostRef.current, stepDirection)
      } catch (err) {
        if (!cancelled) {
          console.error(err)
          setError(err.message || 'Failed to load widget')
          if (hostRef.current) {
            gsap.set(hostRef.current, { opacity: 1, clearProps: 'transform' })
          }
        }
      }
    })()

    return () => {
      cancelled = true
      onWidgetDispatchRef.current?.(null)
    }
  }, [widget, version, stepDirection, stepIndex])

  useEffect(() => {
    return () => {
      unmountRef.current?.()
      unmountRef.current = null
      if (hostRef.current) gsap.killTweensOf(hostRef.current)
    }
  }, [])

  if (!widget?.id) {
    return <div className="widget-panel widget-panel--empty" />
  }

  return (
    <div className="widget-panel">
      {error && <p className="widget-panel__error">{error}</p>}
      <div className="widget-panel__stage">
        <div ref={hostRef} className="widget-panel__host" />
      </div>
    </div>
  )
}