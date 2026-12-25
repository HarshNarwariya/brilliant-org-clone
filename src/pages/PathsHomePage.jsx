import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getPathsCatalogUrl } from '../lib/pathData'
import './PathsHomePage.css'

export default function PathsHomePage() {
  const navigate = useNavigate()
  const [paths, setPaths] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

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
        setSelectedId(list[0]?.id ?? '')
        setError(null)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        console.error(err)
        setError('Could not load journeys. Is widget-host running?')
        setPaths([])
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [])

  function handleContinue() {
    if (!selectedId) return
    navigate(`/paths/${encodeURIComponent(selectedId)}`)
  }

  return (
    <div className="paths-home">
      <div className="paths-home__card">
        <header className="paths-home__header">
          <h1 className="paths-home__title">Choose a journey</h1>
          <p className="paths-home__subtitle">Select a lesson path to continue.</p>
        </header>

        {loading && <p className="paths-home__status">Loading journeys…</p>}

        {error && !loading && <p className="paths-home__error">{error}</p>}

        {!loading && !error && paths.length === 0 && (
          <p className="paths-home__status">No journeys are available yet.</p>
        )}

        {!loading && paths.length > 0 && (
          <ul className="paths-home__list" role="listbox" aria-label="Journeys">
            {paths.map((path) => {
              const id = path.id
              const selected = selectedId === id

              return (
                <li key={id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={[
                      'paths-home__option',
                      selected ? 'paths-home__option--selected' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => setSelectedId(id)}
                  >
                    <span className="paths-home__option-radio" aria-hidden />
                    <span className="paths-home__option-body">
                      <span className="paths-home__option-title">
                        {path.title || id}
                      </span>
                      {path.description ? (
                        <span className="paths-home__option-desc">{path.description}</span>
                      ) : null}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <footer className="paths-home__footer">
          <button
            type="button"
            className="paths-home__continue"
            disabled={!selectedId || loading}
            onClick={handleContinue}
          >
            Continue
          </button>
        </footer>
      </div>
    </div>
  )
}