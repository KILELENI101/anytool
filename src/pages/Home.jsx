import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { categories, getTool, toolsIn } from '../data/index.js'
import { getFavorites, getRecent } from '../lib/storage.js'
import { ingestFiles, routeForFile } from '../lib/session.js'
import { Icon } from '../components/Logo.jsx'
import { subscribeStore } from '../lib/storage.js'
import { useEffect } from 'react'

const quick = [
  ['jwt-decoder', 'JWT Decoder', '#a9b5ef'],
  ['csv-to-json', 'CSV to JSON', '#aee3c6'],
  ['json-formatter', 'JSON Formatter', '#a9b5ef'],
  ['regex-tester', 'Regex Tester', '#f6dc84'],
  ['pdf-merge', 'Merge PDF', '#f3b1a8'],
  ['pdf-compress', 'Compress PDF', '#f3b1a8'],
  ['image-compress', 'Compress Image', '#a9b5ef'],
  ['image-resize', 'Resize Image', '#a9b5ef'],
  ['qr-generator', 'QR Code', '#f6dc84'],
  ['password-generator', 'Password Gen', '#aee3c6'],
  ['invoice-generator', 'Invoice PDF', '#f6dc84'],
  ['tone-generator', 'Tone & Audio', '#a9b5ef'],
  ['dxf-viewer', 'DXF Viewer', '#aee3c6'],
]

const popular = [
  'jwt-decoder', 'csv-to-json', 'json-formatter', 'regex-tester', 'diff-checker', 'http-client',
  'qr-generator', 'pdf-merge', 'pdf-compress', 'image-compress', 'image-resize', 'batch-images',
  'word-counter', 'gradient-generator', 'zip-create', 'invoice-generator', 'password-generator', 'tone-generator',
]

const faqs = [
  ['Which site is this, and how is it different from jellykit.site?', 'jellykit.site is a separate viral toolbox. This recreation follows the same idea: hundreds of utilities that run in the browser, with no account and no file upload.'],
  ['Does it upload my files?', 'No. Image, PDF, JSON, ZIP, and crypto tools in this app use browser APIs only. You can confirm that in the Network panel while a tool runs.'],
  ['Do I need an account?', 'No. Open any tool and use it immediately. Favorites and recent tools are stored in local storage on this device.'],
  ['Does it work on a phone?', 'Yes. The layout adapts to a narrow screen. Tools that use the camera, microphone, or screen capture will ask for permission in the browser.'],
  ['Can I merge and compress PDFs?', 'Yes. PDF Merge combines files in order, and PDF Compress rewrites the document locally. Both stay on this device.'],
  ['Can I resize images and convert them to WebP?', 'Yes. Image Resize, Image Compress, and Image Convert use the canvas in this tab and download the result.'],
  ['How does the drop zone work?', 'Drop a file or paste a screenshot. The app looks at the type locally and opens a matching tool with that file ready.'],
]

export function Home() {
  const navigate = useNavigate()
  const [hot, setHot] = useState(false)
  const [note, setNote] = useState('0 bytes uploaded · runs on this device')
  const [recent, setRecent] = useState(getRecent)
  const [favs, setFavs] = useState(getFavorites)

  useEffect(() => subscribeStore(() => {
    setRecent(getRecent())
    setFavs(getFavorites())
  }), [])

  async function take(list) {
    const files = [...list].filter(Boolean)
    if (!files.length) return
    await ingestFiles(files)
    const kb = Math.max(1, Math.round(files.reduce((sum, file) => sum + file.size, 0) / 1024))
    setNote(`${files.length} file${files.length > 1 ? 's' : ''} · ${kb} KB staged locally`)
    navigate(routeForFile(files[0]))
  }

  return (
    <div>
      <section className="hero">
        <div>
          <div className="pill-row">
            <span className="pill-soft"><i className="mint-dot" /> 500+ Tools · Free Forever</span>
            <span className="pill-soft">No Upload · No Sign-Up · No Watermark</span>
          </div>
          <h1 className="display">Anytool:<br /><span className="mark">500+ Free Online Tools</span><br />in Your Browser.</h1>
          <p className="lead">500+ free online tools that run entirely in your browser across 12 categories — no uploads, no sign-up, no watermarks.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary btn-lg" to="/tools">Browse all 500+ free tools</Link>
            <Link className="btn btn-lg" to="/compare/local-vs-cloud-tools">Why zero-upload local tools?</Link>
          </div>
        </div>
        <div
          className={'drop' + (hot ? ' is-hot' : '')}
          onDragOver={(e) => { e.preventDefault(); setHot(true) }}
          onDragLeave={() => setHot(false)}
          onDrop={(e) => { e.preventDefault(); setHot(false); take(e.dataTransfer.files) }}
          onPaste={(e) => {
            const files = [...e.clipboardData.files]
            if (files.length) take(files)
          }}
        >
          <div className="drop-icon"><Icon name="up" /></div>
          <h2>Drop anything</h2>
          <p>We detect your file locally and open matching free tools.</p>
          <div className="format-pills">
            {['Image', 'PDF', 'CSV', 'JSON', 'ZIP', 'Text', 'SVG', 'Audio'].map((label) => <span key={label}>{label}</span>)}
          </div>
          <div className="drop-actions">
            <label className="btn btn-primary">
              Choose file
              <input type="file" multiple hidden onChange={(e) => take(e.target.files)} />
            </label>
            <span className="muted">or paste</span>
          </div>
          <div className="drop-foot">{note}</div>
        </div>
      </section>

      <div className="sec-head">
        <h2>Quick actions</h2>
        <span>100% Free · Instant Launch</span>
      </div>
      <div className="quick">
        {quick.map(([slug, label, color]) => (
          <Link key={slug} to={`/tools/${slug}`}><i className="swatch" style={{ background: color }} />{label}</Link>
        ))}
      </div>

      <div className="two" style={{ marginTop: 16 }}>
        <article className="card">
          <div className="card-head"><h3>Recently used</h3><Link to="/recent">All →</Link></div>
          {recent.length === 0 ? <p>Tools you open appear here automatically. Everything stays in your browser.</p> : (
            <div className="mini">{recent.slice(0, 5).map((slug) => <Link key={slug} to={`/tools/${slug}`}>{getTool(slug)?.name || slug}</Link>)}</div>
          )}
        </article>
        <article className="card">
          <div className="card-head"><h3>Your favorites</h3><Link to="/favorites">Manage →</Link></div>
          {favs.length === 0 ? <p>Star any tool from its header to pin it to your sidebar and dashboard.</p> : (
            <div className="mini">{favs.slice(0, 5).map((slug) => <Link key={slug} to={`/tools/${slug}`}>{getTool(slug)?.name || slug}</Link>)}</div>
          )}
        </article>
      </div>

      <div className="sec-head">
        <h2>Browse 12 categories (500+ free tools)</h2>
        <span>Zero sign-up · Zero limits</span>
      </div>
      <div className="cat-grid">
        {categories.map((category) => (
          <Link key={category.id} to={`/${category.id}`} className="tile">
            <div className="tile-top">
              <span className="cat-dot" style={{ background: category.color }}>{category.num}</span>
              <span className="muted">{category.count} free tools</span>
            </div>
            <h3>{category.name}</h3>
            <p>{category.blurb}</p>
          </Link>
        ))}
      </div>
      <p className="muted">Some tools appear in two categories. {new Set(categories.flatMap((cat) => toolsIn(cat.id).map((tool) => tool.slug))).size} unique tools in this copy.</p>

      <div className="sec-head">
        <h2>Most popular browser tools</h2>
        <span>Curated from the local catalog</span>
      </div>
      <div className="tool-grid">
        {popular.map((slug, index) => {
          const tool = getTool(slug)
          const cat = categories.find((item) => item.id === tool?.cat)
          if (!tool) return null
          return (
            <Link key={slug} to={`/tools/${slug}`} className="tool-card">
              <div className="tool-top">
                <span className="num">{String(index + 1).padStart(2, '0')}</span>
                <span className="cat-tag" style={{ color: cat?.color === '#f6dc84' ? '#8a6d12' : cat?.color }}>{cat?.name}</span>
              </div>
              <h3>{tool.name}</h3>
              <p>{tool.blurb}</p>
              <span className="open">Open →</span>
            </Link>
          )
        })}
      </div>

      <div className="sec-head">
        <h2>Free local alternatives to cloud upload suites</h2>
        <span>Toolbox</span>
      </div>
      <div className="alt-grid">
        {[
          ['Toolbox', 'Anytool, locally', 'Open a tool, process the file in the tab, and download the result. Nothing is uploaded.'],
          ['PDF', 'iLovePDF-style merge', 'Merge, split, rotate, and rewrite PDFs with pdf-lib. The bytes never go to a server.'],
          ['Images', 'TinyPNG-style compress', 'Resize, recompress, and convert PNG, JPEG, and WebP with the canvas encoder.'],
          ['PDF', 'Smallpdf-style studio', 'No daily cap and no account. The PDF viewer uses the browser’s own renderer.'],
        ].map(([kicker, title, copy]) => (
          <Link key={title} to="/compare/local-vs-cloud-tools" className="alt">
            <span className="kicker">{kicker}</span>
            <strong>{title}</strong>
            <span className="muted">{copy}</span>
          </Link>
        ))}
      </div>

      <section className="privacy">
        <h2>Your files are processed locally.</h2>
        <p className="lead">Cloud converters upload the PDF, photo, or token before they do anything. These tools use Canvas, Web Crypto, Web Audio, and File APIs inside the tab.</p>
        <div className="trust">
          {[
            ['100% free', 'No trials, paywalls, or daily caps in this copy'],
            ['Zero uploads', 'File bytes stay in memory on this device'],
            ['No sign-up', 'Open a tool without an account'],
            ['No watermarks', 'PNG, PDF, WAV, and ZIP downloads are clean'],
          ].map(([title, copy]) => <div key={title}><strong>{title}</strong><span>{copy}</span></div>)}
        </div>
        <div className="chips">
          {['Password generator', 'SHA-256 checksum', 'PDF merge', 'JWT decoder', 'Invoice studio', 'ZIP archive'].map((label) => <span key={label}>{label}</span>)}
        </div>
      </section>

      <article className="prose">
        <h2>What is Anytool?</h2>
        <p>Anytool is a browser toolbox: a cream workspace, twelve categories, search, favorites, and tools that run on your machine. Files are handled in the tab and are not uploaded.</p>
        <h2>Why browser tools beat uploads</h2>
        <p>A contract, photo, spreadsheet, or bearer token should not have to leave the laptop to be resized, merged, or decoded. Open DevTools, run a tool, and the Network panel should show no upload of that file.</p>
        <h2>Frequently asked questions</h2>
        <div className="faq">
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </article>
    </div>
  )
}
