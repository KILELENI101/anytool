import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { categoryById, searchTools } from '../data/index.js'

export function SearchModal({ onClose }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef(null)
  const navigate = useNavigate()
  const results = useMemo(() => searchTools(query, 30), [query])

  useEffect(() => {
    input.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActive((n) => Math.min(n + 1, results.length - 1))
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActive((n) => Math.max(n - 1, 0))
      }
      if (event.key === 'Enter' && results[active]) {
        navigate(`/tools/${results[active].slug}`)
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, navigate, onClose, results])

  useEffect(() => setActive(0), [query])

  return (
    <div className="modal-back" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-label="Search tools" onMouseDown={(e) => e.stopPropagation()}>
        <input ref={input} value={query} placeholder="Search 500+ tools" onChange={(e) => setQuery(e.target.value)} />
        <div className="results">
          {results.length === 0 && <p className="muted" style={{ padding: 12 }}>No tools match that search.</p>}
          {results.map((tool, index) => (
            <button
              key={tool.slug}
              type="button"
              className={'result' + (index === active ? ' is-active' : '')}
              onMouseEnter={() => setActive(index)}
              onClick={() => {
                navigate(`/tools/${tool.slug}`)
                onClose()
              }}
            >
              <b>{tool.name}</b>
              <span>
                {categoryById[tool.cat]?.name} · {tool.blurb}
              </span>
            </button>
          ))}
        </div>
        <div className="modal-foot">↑↓ to move · Enter to open · Esc to close</div>
      </div>
    </div>
  )
}
