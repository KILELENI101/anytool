import { useMemo, useState } from 'react'
import { Field, Row, Secondary, Slider, Studio, Tabs } from './kit.jsx'

export function DesignTool({ tool }) {
  const initial = /gradient/.test(tool.slug) ? 'gradient' : /shadow|neumorph|brutal/.test(tool.slug) ? 'shadow' : /radius|blob/.test(tool.slug) ? 'radius' : /contrast/.test(tool.slug) ? 'contrast' : /palette/.test(tool.slug) ? 'palette' : /clamp|rem|aspect|type-scale|golden/.test(tool.slug) ? 'type' : 'color'
  const [mode, setMode] = useState(initial)
  return (
    <Studio toolbar={<Tabs value={mode} onChange={setMode} options={[{ id: 'color', label: 'Color' }, { id: 'gradient', label: 'Gradient' }, { id: 'shadow', label: 'Shadow' }, { id: 'radius', label: 'Radius' }, { id: 'contrast', label: 'Contrast' }, { id: 'palette', label: 'Palette' }, { id: 'type', label: 'Type' }]} />}>
      {mode === 'color' && <ColorPanel />}
      {mode === 'gradient' && <GradientPanel />}
      {mode === 'shadow' && <ShadowPanel brutal={/brutal/.test(tool.slug)} soft={/neumorph/.test(tool.slug)} />}
      {mode === 'radius' && <RadiusPanel />}
      {mode === 'contrast' && <ContrastPanel />}
      {mode === 'palette' && <PalettePanel />}
      {mode === 'type' && <TypePanel />}
    </Studio>
  )
}

function ColorPanel() {
  const [hex, setHex] = useState('#3554f5')
  const rgb = hexToRgb(hex)
  const hsl = rgb ? rgbToHsl(rgb) : null
  return (
    <div>
      <div className="color-preview" style={{ background: hex }} />
      <Row>
        <Field label="Hex"><input value={hex} onChange={(e) => setHex(e.target.value)} /></Field>
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(hex) ? hex : '#3554f5'} onChange={(e) => setHex(e.target.value)} aria-label="Pick color" />
      </Row>
      {rgb && <p className="out">rgb({rgb.r}, {rgb.g}, {rgb.b}) · hsl({hsl.h} {hsl.s}% {hsl.l}%)</p>}
    </div>
  )
}

function GradientPanel() {
  const [angle, setAngle] = useState(135)
  const [a, setA] = useState('#a9b5ef')
  const [b, setB] = useState('#f6dc84')
  const css = `linear-gradient(${angle}deg, ${a}, ${b})`
  return (
    <div>
      <div className="color-preview" style={{ background: css }} />
      <Slider label="Angle" min={0} max={360} value={angle} onChange={setAngle} suffix="°" />
      <Row><input type="color" value={a} onChange={(e) => setA(e.target.value)} aria-label="Start" /><input type="color" value={b} onChange={(e) => setB(e.target.value)} aria-label="End" /><Secondary onClick={() => navigator.clipboard.writeText(`background: ${css};`)}>Copy CSS</Secondary></Row>
      <p className="out">background: {css};</p>
    </div>
  )
}

function ShadowPanel({ brutal, soft }) {
  const [x, setX] = useState(brutal ? 4 : soft ? 8 : 8)
  const [y, setY] = useState(brutal ? 4 : soft ? 8 : 14)
  const [blur, setBlur] = useState(brutal ? 0 : soft ? 16 : 28)
  const [color, setColor] = useState(brutal ? '#2a2723' : '#2a272355')
  const css = soft
    ? `${x}px ${y}px ${blur}px #ffffff, -${x}px -${y}px ${blur}px #d9d3c8`
    : `${x}px ${y}px ${blur}px ${color}`
  return (
    <div>
      <div className="color-preview" style={{ background: '#efebe3', boxShadow: css }} />
      <Slider label="X" min={-40} max={40} value={x} onChange={setX} />
      <Slider label="Y" min={-40} max={40} value={y} onChange={setY} />
      <Slider label="Blur" min={0} max={80} value={blur} onChange={setBlur} />
      {!soft && <input type="color" value={color.slice(0, 7)} onChange={(e) => setColor(e.target.value)} aria-label="Shadow color" />}
      <p className="out">box-shadow: {css};</p>
    </div>
  )
}

function RadiusPanel() {
  const [r, setR] = useState(24)
  return (
    <div>
      <div className="color-preview" style={{ borderRadius: r, background: '#a9b5ef', width: 180 }} />
      <Slider label="Radius" min={0} max={80} value={r} onChange={setR} suffix="px" />
      <p className="out">border-radius: {r}px;</p>
    </div>
  )
}

function ContrastPanel() {
  const [fg, setFg] = useState('#2a2723')
  const [bg, setBg] = useState('#f6dc84')
  const ratio = useMemo(() => contrast(fg, bg), [fg, bg])
  return (
    <div>
      <div className="color-preview" style={{ background: bg, color: fg, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 28 }}>Aa {ratio.toFixed(2)}</div>
      <Row>
        <Field label="Text"><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} /></Field>
        <Field label="Background"><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></Field>
      </Row>
      <p>{ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large text' : 'Fails WCAG body text'}</p>
    </div>
  )
}

function PalettePanel() {
  const [hex, setHex] = useState('#3554f5')
  const rgb = hexToRgb(hex) || { r: 53, g: 84, b: 245 }
  const steps = [0.85, 0.65, 0.45, 0.25, 0, -0.2, -0.4].map((mix) => mixColor(rgb, mix))
  return (
    <div>
      <input type="color" value={/^#[0-9a-f]{6}$/i.test(hex) ? hex : '#3554f5'} onChange={(e) => setHex(e.target.value)} aria-label="Base color" />
      <div className="swatch-row" style={{ marginTop: 10 }}>{steps.map((color) => <i key={color} style={{ background: color }} title={color} />)}</div>
      <p className="out">{steps.join('  ')}</p>
    </div>
  )
}

function TypePanel() {
  const [min, setMin] = useState(16)
  const [max, setMax] = useState(20)
  const [base, setBase] = useState(16)
  return (
    <div>
      <Slider label="Min" min={12} max={32} value={min} onChange={setMin} suffix="px" />
      <Slider label="Preferred max" min={14} max={48} value={max} onChange={setMax} suffix="px" />
      <p className="out">font-size: clamp({min}px, 2vw + 1rem, {max}px);</p>
      <p className="out">{base}px = {(base / 16).toFixed(3)}rem · golden step {(base * 1.618).toFixed(1)}px</p>
      <Slider label="Base px" min={10} max={24} value={base} onChange={setBase} />
    </div>
  )
}

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const n = parseInt(m[1], 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}
function rgbToHsl({ r, g, b }) {
  const R = r / 255, G = g / 255, B = b / 255
  const max = Math.max(R, G, B), min = Math.min(R, G, B)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = max === R ? (G - B) / d + (G < B ? 6 : 0) : max === G ? (B - R) / d + 2 : (R - G) / d + 4
  return { h: Math.round(h * 60), s: Math.round(s * 100), l: Math.round(l * 100) }
}
function mixColor({ r, g, b }, amount) {
  const target = amount > 0 ? 255 : 0
  const t = Math.abs(amount)
  const ch = (c) => Math.round(c + (target - c) * t)
  return '#' + [ch(r), ch(g), ch(b)].map((n) => n.toString(16).padStart(2, '0')).join('')
}
function lum(hex) {
  const rgb = hexToRgb(hex)
  if (!rgb) return 0
  const f = (c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(rgb.r) + 0.7152 * f(rgb.g) + 0.0722 * f(rgb.b)
}
function contrast(a, b) {
  const L1 = lum(a), L2 = lum(b)
  const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1]
  return (hi + 0.05) / (lo + 0.05)
}
