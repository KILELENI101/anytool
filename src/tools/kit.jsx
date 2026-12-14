import { useEffect, useState } from 'react'
import { copyText, toast } from '../lib/codec'

export function Studio({ toolbar, children, side, foot }) {
  return (
    <section className="studio">
      <div className="studio-main">
        {toolbar}
        <div className="studio-body">{children}</div>
        {foot && <div className="studio-foot">{foot}</div>}
      </div>
      {side && <aside className="studio-side">{side}</aside>}
    </section>
  )
}

export function Tabs({ value, options, onChange }) {
  return (
    <div className="seg" role="tablist">
      {options.map((item) => (
        <button key={item.id} type="button" role="tab" aria-selected={value === item.id} className={value === item.id ? 'is-on' : ''} onClick={() => onChange(item.id)}>
          {item.label}
        </button>
      ))}
    </div>
  )
}

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      {label && <span>{label}</span>}
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

export function TextBox({ value, onChange, placeholder, rows = 16, mono = true }) {
  return (
    <textarea className={mono ? 'editor' : 'editor prose'} value={value} placeholder={placeholder} rows={rows} spellCheck={false} onChange={(e) => onChange(e.target.value)} />
  )
}

export function Stat({ label, value, tone }) {
  return (
    <div className={'stat' + (tone ? ` is-${tone}` : '')}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

export function Row({ children }) {
  return <div className="btn-row">{children}</div>
}

export function Primary({ children, ...props }) {
  return (
    <button type="button" className="btn btn-primary" {...props}>
      {children}
    </button>
  )
}

export function Secondary({ children, ...props }) {
  return (
    <button type="button" className="btn btn-secondary" {...props}>
      {children}
    </button>
  )
}

export function Ghost({ children, ...props }) {
  return (
    <button type="button" className="btn btn-ghost" {...props}>
      {children}
    </button>
  )
}

export function useCopy(value) {
  return async () => {
    try {
      await copyText(value || '')
      toast('Copied')
    } catch {
      toast('Copy failed')
    }
  }
}

export function Notice({ children, tone = 'ok' }) {
  return <p className={'notice is-' + tone}>{children}</p>
}

export function FileButton({ accept, multiple, onFiles, children = 'Open' }) {
  return (
    <label className="btn btn-secondary file-btn">
      {children}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(e) => {
          const list = [...e.target.files]
          e.target.value = ''
          if (list.length) onFiles(list)
        }}
      />
    </label>
  )
}

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

export function Check({ label, checked, onChange }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  )
}

export function Slider({ label, min, max, step = 1, value, onChange, suffix }) {
  return (
    <label className="slider">
      <span>
        {label}
        <b>
          {value}
          {suffix || ''}
        </b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}
