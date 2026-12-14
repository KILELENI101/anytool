import { useEffect, useState } from 'react'
import { Field, Primary, Row, Secondary, Studio, useNow } from './kit.jsx'

const zones = ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney']

export function TimeTool({ tool }) {
  const slug = tool.slug
  if (/clock|timezone/.test(slug)) return <Clocks />
  if (/stopwatch/.test(slug)) return <Stopwatch />
  if (/pomodoro/.test(slug)) return <Timer minutes={25} label="Pomodoro" />
  if (/countdown|timer/.test(slug)) return <Timer minutes={5} label="Timer" />
  if (/cron/.test(slug)) return <Cron />
  if (/age|date-diff|working|add-days|calendar/.test(slug)) return <Dates slug={slug} />
  return <Epoch />
}

function Epoch() {
  const now = useNow(1000)
  const [input, setInput] = useState(String(Math.floor(Date.now() / 1000)))
  const ms = String(input).length > 11 ? Number(input) : Number(input) * 1000
  const date = new Date(ms)
  return (
    <Studio side={<Primary onClick={() => setInput(String(Math.floor(now / 1000)))}>Now</Primary>}>
      <p className="out">{new Date(now).toLocaleString()} · {Math.floor(now / 1000)}</p>
      <Field label="Unix seconds or ms"><input value={input} onChange={(e) => setInput(e.target.value)} /></Field>
      <p>{Number.isNaN(date.getTime()) ? 'Invalid' : date.toLocaleString()}</p>
    </Studio>
  )
}

function Clocks() {
  const now = useNow(1000)
  return (
    <div className="clock-grid">
      {zones.map((zone) => (
        <div key={zone} className="clock">
          <span className="muted">{zone}</span>
          <b>{new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: zone }).format(now)}</b>
        </div>
      ))}
    </div>
  )
}

function Stopwatch() {
  const [running, setRunning] = useState(false)
  const [start, setStart] = useState(0)
  const [base, setBase] = useState(0)
  const now = useNow(running ? 50 : 1000)
  const elapsed = base + (running ? now - start : 0)
  return (
    <Studio side={<Row><Primary onClick={() => {
      if (running) { setBase((value) => value + Date.now() - start); setRunning(false) }
      else { setStart(Date.now()); setRunning(true) }
    }}>{running ? 'Pause' : 'Start'}</Primary><Secondary onClick={() => { setRunning(false); setBase(0) }}>Reset</Secondary></Row>}>
      <p className="out" style={{ fontSize: 42 }}>{formatElapsed(elapsed)}</p>
    </Studio>
  )
}

function Timer({ minutes, label }) {
  const [left, setLeft] = useState(minutes * 60)
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000)
    return () => clearInterval(id)
  }, [on])
  return (
    <Studio side={<Row><Primary onClick={() => setOn((v) => !v)}>{on ? 'Pause' : 'Start'}</Primary><Secondary onClick={() => { setOn(false); setLeft(minutes * 60) }}>Reset</Secondary></Row>}>
      <p className="muted">{label}</p>
      <p className="out" style={{ fontSize: 42 }}>{formatElapsed(left * 1000)}</p>
    </Studio>
  )
}

function Cron() {
  const [expr, setExpr] = useState('0 9 * * 1-5')
  return (
    <Studio>
      <Field label="Cron"><input value={expr} onChange={(e) => setExpr(e.target.value)} /></Field>
      <p>{describeCron(expr)}</p>
    </Studio>
  )
}

function Dates({ slug }) {
  const [a, setA] = useState('1996-04-12')
  const [b, setB] = useState(() => new Date().toISOString().slice(0, 10))
  const [days, setDays] = useState(10)
  const start = new Date(a)
  const end = new Date(b)
  const diff = Math.round((end - start) / 86400000)
  const added = new Date(start)
  if (!Number.isNaN(added.getTime())) added.setDate(added.getDate() + Number(days || 0))
  return (
    <Studio>
      <Row>
        <Field label="Start"><input type="date" value={a} onChange={(e) => setA(e.target.value)} /></Field>
        <Field label="End"><input type="date" value={b} onChange={(e) => setB(e.target.value)} /></Field>
      </Row>
      <p className="out">{Number.isNaN(diff) ? 'Pick two dates' : `${diff} days · ${(diff / 365.25).toFixed(2)} years`}</p>
      {/add|working/.test(slug) && (
        <>
          <Field label="Add days"><input type="number" value={days} onChange={(e) => setDays(Number(e.target.value))} /></Field>
      <p>{Number.isNaN(added.getTime()) ? 'Pick a valid start date' : `${added.toDateString()} · ${added.toISOString()}`}</p>
        </>
      )}
    </Studio>
  )
}

function formatElapsed(ms) {
  const total = Math.floor(ms / 1000)
  const h = String(Math.floor(total / 3600)).padStart(2, '0')
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${h}:${m}:${s}`
}

function describeCron(expr) {
  const [min, hour, dom, mon, dow] = expr.trim().split(/\s+/)
  if (!dow) return 'Use five fields: minute hour day month weekday.'
  return `Minute ${min}, hour ${hour}, day ${dom}, month ${mon}, weekday ${dow}.`
}
