import gsap from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { playNextStepSound } from '../lib/playNextStepSound'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getPathsCatalogUrl } from '../lib/pathData'
import { resolveWidgetHostAssetUrl } from '../lib/widgetHost'
import './PathsHomePage.css'

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function PathsHomePage() {
  useDocumentTitle()

  const navigate = useNavigate()
  const [paths, setPaths] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isExiting, setIsExiting] = useState(false)
  const [introPending, setIntroPending] = useState(true)
  const pageRef = useRef(null)
  const listRef = useRef(null)
  const continueRef = useRef(null)
  const exitingRef = useRef(false)
  const introStartedRef = useRef(false)

  useEffect(() => {
    const controller = new AbortController()

    fetch(getPathsCatalogUrl(), { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load journeys')
        return res.json()
      })
      .then((data) => {
        const list = Array.isArray(data) ? data.filter((p) => p?.id) : []
        setPaths(list)
        setSelectedId((prev) => {
          if (prev && list.some((p) => p.id === prev)) return prev
          return list[0]?.id ?? ''
        })
        setError(null)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error(err)
        setError('Could not load journeys. Is widget-host running?')
        setPaths([])
        setSelectedId('')
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [])

  useLayoutEffect(() => {
    if (loading || error || paths.length === 0) return
    if (introStartedRef.current) return

    const list = listRef.current
    const continueBtn = continueRef.current
    if (!list || !continueBtn) return

    const cards = list.querySelectorAll('.paths-home__path-card')
    if (!cards.length) return

    introStartedRef.current = true
    const targets = [...cards, continueBtn]
    gsap.killTweensOf(targets)

    const finishIntro = () => setIntroPending(false)

    if (prefersReducedMotion()) {
      gsap.set(targets, { opacity: 1, y: 0, scale: 1, clearProps: 'all' })
      finishIntro()
      return
    }

    gsap.set(cards, { opacity: 0, y: 32, scale: 0.94 })
    gsap.set(continueBtn, { opacity: 0, y: 22 })

    const stagger = 0.11
    const tl = gsap.timeline({ onComplete: finishIntro })

    tl.to(cards, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.52,
      ease: 'power2.out',
      stagger,
      clearProps: 'transform',
    })
    tl.to(
      continueBtn,
      {
        opacity: 1,
        y: 0,
        duration: 0.46,
        ease: 'power2.out',
      },
      0.08 + cards.length * stagger,
    )
    tl.set(continueBtn, { clearProps: 'transform' })

    return () => {
      tl.kill()
      gsap.killTweensOf(targets)
    }
  }, [loading, error, paths.length])

  function handleContinue() {
    if (!selectedId || exitingRef.current) return

    const path = `/paths/${encodeURIComponent(selectedId)}`
    playNextStepSound()

    const list = listRef.current
    const continueBtn = continueRef.current
    const page = pageRef.current
    const cards = list ? [...list.querySelectorAll('.paths-home__path-card')] : []

    if (prefersReducedMotion() || !cards.length || !continueBtn) {
      navigate(path)
      return
    }

    exitingRef.current = true
    setIsExiting(true)

    const targets = [...cards, continueBtn, page].filter(Boolean)
    gsap.killTweensOf(targets)

    const tl = gsap.timeline({
      onComplete: () => {
        navigate(path)
      },
    })

    tl.to(continueBtn, {
      opacity: 0,
      y: 14,
      scale: 0.96,
      duration: 0.22,
      ease: 'power2.in',
    })
      .to(
        cards,
        {
          opacity: 0,
          y: -28,
          scale: 0.95,
          duration: 0.3,
          stagger: 0.07,
          ease: 'power2.in',
        },
        0.04,
      )
      .to(
        page,
        {
          opacity: 0,
          duration: 0.24,
          ease: 'power2.in',
        },
        '-=0.12',
      )
  }

  if (loading) {
    return <div className="paths-home" aria-busy="true" />
  }

  if (error) {
    return (
      <div className="paths-home">
        <p className="paths-home__error">{error}</p>
      </div>
    )
  }

  return (
    <div
      ref={pageRef}
      className={[
        'paths-home',
        introPending ? 'paths-home--intro-pending' : '',
        isExiting ? 'paths-home--exiting' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <main className="paths-home__main">
        <div className="paths-home__scroll">
          <ul
            ref={listRef}
            className="paths-home__list"
            role="listbox"
            aria-label="Journeys"
            aria-activedescendant={
              selectedId ? `path-option-${selectedId}` : undefined
            }
          >
          {paths.map((path) => {
            const id = path.id
            const selected = selectedId === id
            const title = path.title || id
            const thumbnailUrl = resolveWidgetHostAssetUrl(path.thumbnail)

            return (
              <li key={id} className="paths-home__list-item">
                <button
                  id={`path-option-${id}`}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={[
                    'paths-home__path-card',
                    selected ? 'paths-home__path-card--selected' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  disabled={isExiting}
                  onClick={() => setSelectedId(id)}
                >
                  {thumbnailUrl ? (
                    <span className="paths-home__thumb-wrap">
                      <img
                        className="paths-home__path-thumb"
                        src={thumbnailUrl}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                  ) : (
                    <span
                      className="paths-home__thumb-wrap paths-home__thumb-wrap--empty"
                      aria-hidden
                    />
                  )}

                  <span className="paths-home__path-body">
                    <span className="paths-home__path-title">{title}</span>
                    {path.description ? (
                      <span className="paths-home__path-desc">
                        {path.description}
                      </span>
                    ) : null}
                  </span>

                  <span
                    className={[
                      'paths-home__select-mark',
                      selected ? 'paths-home__select-mark--on' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    aria-hidden
                  />
                </button>
              </li>
            )
          })}
          </ul>
        </div>
      </main>

      <footer className="paths-home__footer">
        <button
          ref={continueRef}
          type="button"
          className="paths-home__continue"
          disabled={!selectedId || isExiting}
          onClick={handleContinue}
        >
          Continue
        </button>
      </footer>
    </div>
  )
}