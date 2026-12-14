import { useMemo, useState } from 'react'
import { downloadText, flatten, objectsToCsv, parseCsv, rowsToObjects, sortKeys, toTypeScript, toYaml } from '../lib/codec.js'
import { getSessionText } from '../lib/session.js'
import { Check, FileButton, Ghost, Notice, Primary, Row, Secondary, Stat, Studio, Tabs, TextBox, useCopy } from './kit.jsx'

const SAMPLE = `{
  "app": "Anytool",
  "version": "2.4.0",
  "localOnly": true,
  "categories": ["Images", "PDF", "Data", "Developer"]
}`

function Tree({ value, depth = 0 }) {
  if (value == null || typeof value !== 'object') return <span>{JSON.stringify(value)}</span>
  const entries = Array.isArray(value) ? value.map((item, i) => [i, item]) : Object.entries(value)
  return (
    <ul style={{ margin: 0, paddingLeft: depth ? 16 : 0 }}>
      {entries.map(([key, child]) => (
        <li key={key}>
          <b>{key}: </b>
          <Tree value={child} depth={depth + 1} />
        </li>
      ))}
    </ul>
  )
}

export function JsonTool({ tool }) {
  const [text, setText] = useState(() => getSessionText() || SAMPLE)
  const [space, setSpace] = useState(2)
  const [sort, setSort] = useState(tool.slug.includes('sort'))
  const [view, setView] = useState(initialJsonView(tool.slug))
  const parsed = useMemo(() => {
    const raw = text.trim()
    if (!raw) return { ok: false, error: 'Paste JSON to begin' }
    try {
      const lines = raw.split(/\n+/).filter(Boolean)
      const value = tool.slug.includes('lines') || (lines.length > 1 && lines.every((line) => line.startsWith('{')))
        ? lines.map((line) => JSON.parse(line))
        : JSON.parse(raw)
      return { ok: true, value }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  }, [text, tool.slug])

  const output = useMemo(() => {
    if (!parsed.ok) return ''
    const value = sort ? sortKeys(parsed.value) : parsed.value
    if (view === 'min') return JSON.stringify(value)
    if (view === 'yaml') return toYaml(value)
    if (view === 'ts') return toTypeScript(value, 'Root')
    if (view === 'flat') return JSON.stringify(flatten(value), null, 2)
    if (view === 'csv') return objectsToCsv(Array.isArray(value) ? value : [flatten(value)])
    const gap = space === 'tab' ? '\t' : Number(space)
    return JSON.stringify(value, null, gap)
  }, [parsed, sort, space, view])

  const copy = useCopy(view === 'tree' ? text : output)
  const bytes = new TextEncoder().encode(output || text).length

  return (
    <Studio
      toolbar={<Tabs value={view} onChange={setView} options={[
        { id: 'raw', label: 'Raw' }, { id: 'tree', label: 'Tree' }, { id: 'yaml', label: 'YAML' },
        { id: 'csv', label: 'CSV' }, { id: 'ts', label: 'TypeScript' }, { id: 'flat', label: 'Flat' }, { id: 'min', label: 'Min' },
      ]} />}
      foot={<span>{parsed.ok ? `Valid JSON · ${bytes} bytes` : 'Invalid JSON'} · runs in this browser</span>}
      side={
        <>
          <div className="stats">
            <Stat label="Status" value={parsed.ok ? 'Valid' : 'Error'} tone={parsed.ok ? 'ok' : 'bad'} />
            <Stat label="UTF-8 size" value={bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`} />
          </div>
          <div className="seg">
            {[2, 4, 'tab'].map((item) => (
              <button key={item} type="button" className={space === item ? 'is-on' : ''} onClick={() => setSpace(item)}>{item === 'tab' ? 'Tab' : `${item} spaces`}</button>
            ))}
          </div>
          <Check label="Sort keys alphabetically" checked={sort} onChange={setSort} />
          <Row>
            <Primary onClick={() => parsed.ok && setText(output)} disabled={!parsed.ok || view === 'tree'}>Apply</Primary>
            <Secondary onClick={() => parsed.ok && setText(JSON.stringify(sort ? sortKeys(parsed.value) : parsed.value))}>Minify</Secondary>
          </Row>
          <Row>
            <Ghost onClick={copy}>Copy</Ghost>
            <Ghost onClick={() => downloadText(`${tool.slug}.txt`, output || text, 'application/json')}>Export</Ghost>
            <Ghost onClick={() => setText(SAMPLE)}>Sample</Ghost>
          </Row>
          {!parsed.ok && <Notice tone="bad">{parsed.error}</Notice>}
        </>
      }
    >
      {view === 'tree' && parsed.ok ? <div className="tree"><Tree value={sort ? sortKeys(parsed.value) : parsed.value} /></div> : view === 'csv' && parsed.ok ? <CsvPreview text={output} /> : (
        <TextBox value={view === 'raw' ? text : output || text} onChange={view === 'raw' ? setText : setText} placeholder="Paste JSON" />
      )}
      {view !== 'raw' && view !== 'tree' && <p className="muted">Edit the source, then Apply to replace it with this view.</p>}
      {view !== 'raw' && <TextBox value={text} onChange={setText} rows={8} placeholder="Source JSON" />}
    </Studio>
  )
}

function initialJsonView(slug) {
  if (slug.includes('yaml')) return 'yaml'
  if (slug.includes('typescript')) return 'ts'
  if (slug.includes('csv')) return 'csv'
  if (slug.includes('flat')) return 'flat'
  if (slug.includes('minif')) return 'min'
  if (slug.includes('viewer') || slug.includes('studio')) return 'tree'
  return 'raw'
}

function CsvPreview({ text }) {
  const { rows } = parseCsv(text)
  const head = rows[0] || []
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{head.map((cell) => <th key={cell}>{cell}</th>)}</tr></thead>
        <tbody>{rows.slice(1, 12).map((row, i) => <tr key={i}>{head.map((_, n) => <td key={n}>{row[n]}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

export function CsvTool({ tool }) {
  const [text, setText] = useState(() => getSessionText() || 'name,role,local\nJSON Studio,data,yes\nPDF Merge,pdf,yes')
  const [delimiter, setDelimiter] = useState(',')
  const parsed = useMemo(() => parseCsv(text, delimiter === 'auto' ? undefined : delimiter), [text, delimiter])
  const objects = rowsToObjects(parsed.rows)
  const json = JSON.stringify(objects, null, 2)
  const copy = useCopy(tool.slug.includes('json') ? json : text)

  return (
    <Studio
      foot={<span>{parsed.rows.length ? parsed.rows.length - 1 : 0} rows · delimiter “{parsed.delimiter === '\t' ? 'tab' : parsed.delimiter}”</span>}
      side={
        <>
          <label className="field">Delimiter
            <select value={delimiter} onChange={(e) => setDelimiter(e.target.value)}>
              <option value="auto">Auto</option>
              <option value=",">Comma</option>
              <option value={'\t'}>Tab</option>
              <option value=";">Semicolon</option>
              <option value="|">Pipe</option>
            </select>
          </label>
          <Primary onClick={() => setText(tool.slug.includes('to-json') ? json : objectsToCsv(objects, parsed.delimiter))}>Convert</Primary>
          <Row>
            <Secondary onClick={copy}>Copy</Secondary>
            <Ghost onClick={() => downloadText(tool.slug.includes('json') ? 'data.json' : 'data.csv', tool.slug.includes('json') ? json : text)}>Export</Ghost>
          </Row>
          <FileButton accept=".csv,.tsv,.txt,text/plain" onFiles={async (files) => setText(await files[0].text())}>Open CSV</FileButton>
        </>
      }
    >
      <TextBox value={text} onChange={setText} placeholder="Paste CSV or TSV" />
      <div style={{ height: 10 }} />
      <CsvPreview text={text} />
      {tool.slug.includes('json') && <TextBox value={json} onChange={() => {}} rows={8} />}
    </Studio>
  )
}

export function SqlTool() {
  const [text, setText] = useState('select id, name from users where active = 1 order by name limit 20')
  const pretty = text
    .replace(/\s+/g, ' ')
    .replace(/\b(select|from|where|and|or|group by|order by|left join|inner join|right join|join|insert into|values|update|set|delete from|limit|having|on)\b/gi, (m) => `\n${m.toUpperCase()}`)
    .trim()
  return (
    <Studio side={<><Primary onClick={() => setText(pretty)}>Format</Primary><Secondary onClick={() => navigator.clipboard.writeText(pretty)}>Copy</Secondary></>}>
      <TextBox value={text} onChange={setText} />
    </Studio>
  )
}

export function XmlTool() {
  const [text, setText] = useState('<root><item id="1"><name>Local</name></item></root>')
  function format() {
    let pad = 0
    const clean = text.replace(/>\s+</g, '><').trim()
    const pretty = clean.replace(/<[^>]+>/g, (tag) => {
      if (tag.startsWith('</')) pad = Math.max(pad - 1, 0)
      const line = `${'\n'}${'  '.repeat(pad)}${tag}`
      if (!tag.startsWith('</') && !tag.endsWith('/>') && !tag.startsWith('<?') && !tag.startsWith('<!')) pad += 1
      return line
    }).trim()
    setText(pretty)
  }
  return (
    <Studio side={<><Primary onClick={format}>Format</Primary><Secondary onClick={() => navigator.clipboard.writeText(text)}>Copy</Secondary></>}>
      <TextBox value={text} onChange={setText} placeholder="Paste XML, SVG, or RSS" />
    </Studio>
  )
}
