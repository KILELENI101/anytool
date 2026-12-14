import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categories, categoryById, getTool, searchTools, tools, toolsIn } from '../data/index.js'
import { clearLocalData, getFavorites, getRecent, setPref, toggleFavorite } from '../lib/storage.js'
import { useEffect } from 'react'
import { subscribeStore } from '../lib/storage.js'

function useList(read) {
  const [list, setList] = useState(read)
  useEffect(() => subscribeStore(() => setList(read())), [read])
  return list
}

export function Category() {
  const { cat } = useParams()
  const category = categoryById[cat]
  const [q, setQ] = useState('')
  if (!category) return <Missing />
  const items = toolsIn(category.id).filter((tool) => `${tool.name} ${tool.blurb}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div>
      <header className="page-head">
        <div>
          <span className="cat-dot" style={{ background: category.color }}>{category.num}</span>
          <h1>{category.name}</h1>
          <p className="lead">{category.blurb}</p>
        </div>
        <input className="filter" value={q} placeholder={`Filter ${category.count} tools`} onChange={(e) => setQ(e.target.value)} />
      </header>
      <div className="tool-grid">
        {items.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}
      </div>
      {items.length === 0 && <p>No tools match that filter.</p>}
    </div>
  )
}

export function Directory() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const items = useMemo(() => {
    const base = cat === 'all' ? tools : toolsIn(cat)
    const query = q.trim().toLowerCase()
    if (!query) return base
    return base.filter((tool) => `${tool.name} ${tool.blurb} ${tool.slug}`.toLowerCase().includes(query))
  }, [q, cat])
  return (
    <div>
      <header className="page-head">
        <div>
          <h1>All {tools.length} tools</h1>
          <p className="lead">Search the full directory. Every tool opens in this browser.</p>
        </div>
        <input className="filter" value={q} placeholder="Search tools" onChange={(e) => setQ(e.target.value)} />
      </header>
      <div className="quick" style={{ marginBottom: 14 }}>
        <button type="button" className={cat === 'all' ? 'is-on' : ''} onClick={() => setCat('all')} style={chip(cat === 'all')}>All</button>
        {categories.map((category) => (
          <button key={category.id} type="button" onClick={() => setCat(category.id)} style={chip(cat === category.id)}>{category.name}</button>
        ))}
      </div>
      <div className="tool-grid">
        {items.slice(0, 90).map((tool) => <ToolCard key={tool.slug} tool={tool} />)}
      </div>
      {items.length > 90 && <p className="muted">Showing 90 of {items.length}. Narrow the search to see the rest.</p>}
    </div>
  )
}

function chip(on) {
  return {
    border: '1px solid var(--edge)',
    background: on ? 'var(--ink)' : 'var(--surface)',
    color: on ? 'var(--paper)' : 'var(--ink)',
    borderRadius: 999,
    height: 34,
    padding: '0 12px',
    fontWeight: 600,
  }
}

export function ToolCard({ tool }) {
  const cat = categoryById[tool.cat]
  return (
    <Link to={`/tools/${tool.slug}`} className="tool-card">
      <div className="tool-top">
        <span className="num">{cat?.num}</span>
        <span className="cat-tag">{cat?.name}</span>
      </div>
      <h3>{tool.name}</h3>
      <p>{tool.blurb}</p>
      <span className="open">Open →</span>
    </Link>
  )
}

export function Recent() {
  const list = useList(getRecent)
  return <ToolList title="Recent" empty="Tools you open show up here." slugs={list} />
}

export function Favorites() {
  const list = useList(getFavorites)
  return <ToolList title="Favorites" empty="Star a tool to pin it here and in the sidebar." slugs={list} />
}

function ToolList({ title, empty, slugs }) {
  const items = slugs.map(getTool).filter(Boolean)
  return (
    <div>
      <header className="page-head"><h1>{title}</h1></header>
      {items.length === 0 ? <p>{empty}</p> : <div className="tool-grid">{items.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}</div>}
    </div>
  )
}

export function Settings() {
  return (
    <article className="prose">
      <h1>Settings</h1>
      <p>Preferences stay in local storage on this device.</p>
      <div className="btn-row">
        <button className="btn" type="button" onClick={() => { setPref('jk-theme', 'light'); document.documentElement.dataset.theme = 'light' }}>Light theme</button>
        <button className="btn" type="button" onClick={() => { setPref('jk-theme', 'dark'); document.documentElement.dataset.theme = 'dark' }}>Dark theme</button>
        <button className="btn btn-primary" type="button" onClick={() => { clearLocalData(); setPref('at-ngumu-promo', true) }}>Clear recent and favorites</button>
      </div>
    </article>
  )
}

export function Contact() {
  return (
    <article className="prose">
      <h1>Contact</h1>
      <p>Anytool runs entirely in this browser, so there is no server inbox. Use Settings to clear favorites and recent tools stored on this device.</p>
      <p>Bugs in this copy are limited to the tools running in your browser tab.</p>
    </article>
  )
}

export function Privacy() {
  return (
    <article className="prose">
      <h1>Privacy</h1>
      <p>Tools in this app read files with the File API, draw them with Canvas, hash them with Web Crypto, and keep favorites in local storage. They do not post your file to an application server, because there isn’t one.</p>
      <ul>
        <li>Dropped files live in tab memory until you refresh.</li>
        <li>Recent tools and favorites are stored under keys starting with <code>jk-</code>.</li>
        <li>The HTTP Client tool requests only the URL you type, from your browser, subject to CORS.</li>
        <li>Clear everything from Settings.</li>
      </ul>
    </article>
  )
}

export function Terms() {
  return (
    <article className="prose">
      <h1>Terms</h1>
      <p>This local toolbox is provided as-is for everyday file and text tasks. Check important documents yourself before you rely on a conversion. Cryptographic helpers are convenient utilities, not a substitute for audited security software.</p>
    </article>
  )
}

export function Compare() {
  return (
    <article className="prose">
      <h1>Local tools vs cloud uploads</h1>
      <p>Upload suites send the file to a server, then apply a size cap, a daily limit, or a watermark. A browser tool does the same job with APIs that already ship in Chrome, Edge, Firefox, and Safari.</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th> </th><th>This toolbox</th><th>Typical cloud converter</th></tr></thead>
          <tbody>
            <tr><td>Where the file goes</td><td>Stays in the tab</td><td>Uploaded first</td></tr>
            <tr><td>Account</td><td>None</td><td>Often required after a few runs</td></tr>
            <tr><td>Watermark</td><td>None</td><td>Common on exports</td></tr>
            <tr><td>Offline after load</td><td>The open tool keeps working</td><td>Needs the network</td></tr>
          </tbody>
        </table>
      </div>
      <p>Verify it: open DevTools → Network, run Image Compress or PDF Merge, and watch for an upload of your file. You should not see one.</p>
    </article>
  )
}

export function Missing() {
  const ideas = searchTools('', 6)
  return (
    <article className="prose">
      <h1>That page is not in the catalog</h1>
      <p>Try search, or start from a category.</p>
      <div className="mini">{ideas.map((tool) => <Link key={tool.slug} to={`/tools/${tool.slug}`}>{tool.name}</Link>)}</div>
    </article>
  )
}

export function monogram(name) {
  const parts = name.replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
  if (!parts.length) return 'JK'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export { toggleFavorite }
