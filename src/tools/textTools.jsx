import { useMemo, useState } from 'react'
import { getSessionText } from '../lib/session.js'
import { Field, Ghost, Primary, Row, Secondary, TextBox, Studio, useCopy } from './kit.jsx'

export function TextTool({ tool }) {
  const [text, setText] = useState(() => getSessionText() || 'The local toolbox keeps every file in the browser.')
  const [find, setFind] = useState('')
  const [replace, setReplace] = useState('')
  const [paras, setParas] = useState(3)
  const output = useMemo(() => rewrite(tool.slug, text, find, replace), [tool.slug, text, find, replace])
  const stats = useMemo(() => count(text), [text])
  const copy = useCopy(output)
  const markdown = /markdown/.test(tool.slug)

  return (
    <Studio
      side={
        <>
          <div className="stats">
            <b className="stat"><strong>{stats.words}</strong><span>Words</span></b>
            <b className="stat"><strong>{stats.chars}</strong><span>Characters</span></b>
            <b className="stat"><strong>{stats.lines}</strong><span>Lines</span></b>
            <b className="stat"><strong>{stats.minutes} min</strong><span>Reading</span></b>
          </div>
          {/find|replace/.test(tool.slug) && (
            <>
              <Field label="Find"><input value={find} onChange={(e) => setFind(e.target.value)} /></Field>
              <Field label="Replace"><input value={replace} onChange={(e) => setReplace(e.target.value)} /></Field>
            </>
          )}
          {/lorem/.test(tool.slug) && <Field label="Paragraphs"><input type="number" min={1} max={12} value={paras} onChange={(e) => setParas(Number(e.target.value))} /></Field>}
          <Row>
            <Primary onClick={() => setText(/lorem/.test(tool.slug) ? lorem(paras) : output)}>Apply</Primary>
            <Secondary onClick={copy}>Copy</Secondary>
            <Ghost onClick={() => setText('')}>Clear</Ghost>
          </Row>
        </>
      }
    >
      <TextBox value={text} onChange={setText} placeholder="Paste or type text" />
      {output !== text && <><div style={{ height: 8 }} /><TextBox value={output} onChange={() => {}} rows={8} /></>}
      {markdown && <div className="md" dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }} />}
    </Studio>
  )
}

function count(text) {
  const words = (text.trim().match(/\S+/g) || []).length
  return { words, chars: text.length, lines: text ? text.split('\n').length : 0, minutes: Math.max(1, Math.round(words / 220)) || (words ? 1 : 0) }
}

function slugify(text, sep) {
  return text.trim().toLowerCase().replace(/['"]/g, '').replace(/[^a-z0-9]+/g, sep).replace(new RegExp(`^\\${sep}|\\${sep}$`, 'g'), '')
}

function rewrite(slug, text, find, replace) {
  if (/upper/.test(slug)) return text.toUpperCase()
  if (/lower/.test(slug)) return text.toLowerCase()
  if (/title/.test(slug)) return text.replace(/\w\S*/g, (word) => word[0].toUpperCase() + word.slice(1).toLowerCase())
  if (/sentence/.test(slug)) return text.replace(/(^\s*\w|[.!?]\s+\w)/g, (m) => m.toUpperCase())
  if (/camel|pascal/.test(slug)) {
    const parts = text.split(/[^A-Za-z0-9]+/).filter(Boolean)
    return parts.map((part, i) => (i === 0 && /camel/.test(slug) ? part.toLowerCase() : part[0].toUpperCase() + part.slice(1).toLowerCase())).join('')
  }
  if (/snake|constant/.test(slug)) return slugify(text, '_').toUpperCase && /constant/.test(slug) ? slugify(text, '_').toUpperCase() : slugify(text, '_')
  if (/kebab|slug|path|dot-case/.test(slug)) return slugify(text, /dot/.test(slug) ? '.' : '-')
  if (/unique|duplicate/.test(slug)) return [...new Set(text.split('\n'))].join('\n')
  if (/sort/.test(slug)) return text.split('\n').sort((a, b) => a.localeCompare(b)).join('\n')
  if (/reverse/.test(slug)) return /line/.test(slug) ? text.split('\n').reverse().join('\n') : [...text].reverse().join('')
  if (/email/.test(slug)) return (text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []).join('\n')
  if (/url|link/.test(slug)) return (text.match(/https?:\/\/[^\s)]+/gi) || []).join('\n')
  if (/mention/.test(slug)) return (text.match(/@[A-Z0-9_]+/gi) || []).join('\n')
  if (/extract-numbers/.test(slug)) return (text.match(/[-+]?\d+(?:\.\d+)?/g) || []).join('\n')
  if (/extract-phone/.test(slug)) return (text.match(/\+?\d[\d\s().-]{6,}\d/g) || []).join('\n')
  if (/line-numbers/.test(slug)) return text.split('\n').map((line, i) => `${i + 1}: ${line}`).join('\n')
  if (/line-counter/.test(slug)) return String(text ? text.split('\n').length : 0)
  if (/shuffle-lines/.test(slug)) return text.split('\n').sort(() => Math.random() - 0.5).join('\n')
  if (/reverse-lines/.test(slug)) return text.split('\n').reverse().join('\n')
  if (/strip-html-tags/.test(slug)) return text.replace(/<[^>]*>/g, '')
  if (/remove-extra-spaces/.test(slug)) return text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
  if (/strikethrough/.test(slug)) return [...text].map((ch) => ch === '\n' ? ch : `${ch}\u0336`).join('')
  if (/upside-down/.test(slug)) return [...text].reverse().map((ch) => ({ a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'ʃ', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z' }[ch.toLowerCase()] || ch)).join('')
  if (/bubble/.test(slug)) return [...text].map((ch) => /[A-Za-z]/.test(ch) ? `ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ`[ch.toLowerCase().charCodeAt(0) - 97] : ch).join('')
  if (/find|replace/.test(slug)) return find ? text.split(find).join(replace) : text
  if (/space|whitespace|clean/.test(slug)) return text.replace(/[ \t]+\n/g, '\n').replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
  if (/thread/.test(slug)) return chunk(text, 270).map((part, i, all) => `${part}${all.length > 1 ? ` (${i + 1}/${all.length})` : ''}`).join('\n\n')
  return text
}

function chunk(text, size) {
  const words = text.split(/\s+/)
  const parts = []
  let current = ''
  for (const word of words) {
    if ((current + ' ' + word).trim().length > size) {
      if (current) parts.push(current)
      current = word
    } else current = (current + ' ' + word).trim()
  }
  if (current) parts.push(current)
  return parts
}

function lorem(n) {
  const sentence = 'Local tools resize, merge, count, and encode without sending the file anywhere.'
  return Array.from({ length: n }, () => Array.from({ length: 4 }, () => sentence).join(' ')).join('\n\n')
}

function renderMarkdown(src) {
  const escaped = src.replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]))
  return escaped
    .replace(/^### (.*)$/gm, '<h3>$1</h3>')
    .replace(/^## (.*)$/gm, '<h2>$1</h2>')
    .replace(/^# (.*)$/gm, '<h1>$1</h1>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>')
    .replace(/^(?:- )(.*)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, (block) => `<ul>${block}</ul>`)
    .replace(/\n{2,}/g, '<br/><br/>')
}
