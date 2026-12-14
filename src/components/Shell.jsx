import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { categories, getTool, toolsIn } from '../data/index.js'
import { getFavorites, getPref, setPref, subscribeStore } from '../lib/storage.js'
import { Icon, Logo } from './Logo.jsx'
import { SearchModal } from './SearchModal.jsx'

function Crumbs() {
  const { pathname } = useLocation()
  if (pathname === '/') return <span>Dashboard</span>
  const bits = pathname.split('/').filter(Boolean)
  const crumbs = [{ href: '/', label: 'Dashboard' }]
  if (bits[0] === 'tools' && bits[1]) {
    const tool = getTool(bits[1])
    if (tool) {
      const cat = categories.find((item) => item.id === tool.cat)
      crumbs.push({ href: `/${tool.cat}`, label: cat?.name || tool.cat })
      crumbs.push({ label: tool.name })
    } else crumbs.push({ label: 'Tools' })
  } else if (bits[0] === 'tools') crumbs.push({ label: 'All tools' })
  else if (bits[0] === 'compare') crumbs.push({ label: 'Compare' })
  else {
    const cat = categories.find((item) => item.id === bits[0])
    crumbs.push({ label: cat?.name || bits[0][0].toUpperCase() + bits[0].slice(1) })
  }
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {crumbs.map((crumb, index) => (
        <span key={crumb.label} style={{ display: 'contents' }}>
          {index > 0 && <span>/</span>}
          {crumb.href ? <NavLink to={crumb.href}>{crumb.label}</NavLink> : <span style={{ color: 'var(--ink)' }}>{crumb.label}</span>}
        </span>
      ))}
    </nav>
  )
}

export function Shell() {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(() => getPref('jk-collapsed', false))
  const [promo, setPromo] = useState(() => getPref('at-ngumu-promo', true))
  const [theme, setTheme] = useState(() => getPref('jk-theme', 'light'))
  const [openCat, setOpenCat] = useState(null)
  const [search, setSearch] = useState(false)
  const [nav, setNav] = useState(false)
  const [localOpen, setLocalOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [favs, setFavs] = useState(getFavorites)

  useEffect(() => {
    document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#161513' : '#f7f5f0')
  }, [theme])

  useEffect(() => subscribeStore(() => setFavs(getFavorites())), [])
  useEffect(() => setNav(false), [location.pathname])
  useEffect(() => {
    const tool = location.pathname.startsWith('/tools/') ? getTool(location.pathname.split('/')[2]) : null
    if (tool) setOpenCat(tool.cat)
  }, [location.pathname])

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearch(true)
      }
    }
    const onToast = (event) => {
      setToast(event.detail)
      window.clearTimeout(onToast._t)
      onToast._t = window.setTimeout(() => setToast(''), 1600)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('jk-toast', onToast)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('jk-toast', onToast)
    }
  }, [])

  const mac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform)

  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      {promo && (
        <div className="promo">
          <a className="promo-brand" href="https://ngumu.app/" target="_blank" rel="noreferrer">NGUMU</a>
          <span>Focus timer and website blocker · Block distracting sites, time your session, and take a real break</span>
          <a className="promo-cta" href="https://ngumu.app/" target="_blank" rel="noreferrer">Get NGUMU →</a>
          <button className="promo-x" type="button" aria-label="Dismiss announcement" onClick={() => { setPromo(false); setPref('at-ngumu-promo', false) }}>×</button>
        </div>
      )}
      <div className={'shell' + (collapsed ? ' is-collapsed' : '') + (nav ? ' nav-open' : '')}>
        <div className="drawer-back" onClick={() => setNav(false)} />
        <aside className="sidebar">
          <div className="side-top">
            <NavLink to="/" className="brand" aria-label="Anytool home">
              <Logo />
              <strong className="hide-collapsed">ANYTOOL</strong>
            </NavLink>
            <button className={'collapse-btn' + (collapsed ? ' is-collapsed' : '')} type="button" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => { const next = !collapsed; setCollapsed(next); setPref('jk-collapsed', next) }}>
              <Icon name="panel" />
            </button>
          </div>
          <div className="side-search">
            <button className="search-trigger" type="button" aria-label="Search tools" onClick={() => setSearch(true)}>
              <Icon name="search" />
              <span className="hide-collapsed">Search 500+ tools</span>
              <kbd className="hide-collapsed">{mac ? '⌘' : 'Ctrl'} K</kbd>
            </button>
          </div>
          <div className="side-scroll">
            <NavLink to="/" end title="Home" aria-label="Home" className={({ isActive }) => 'nav-link' + (isActive ? ' is-active' : '')}><Icon name="home" /><span className="hide-collapsed">Home</span></NavLink>
            <NavLink to="/recent" title="Recent" aria-label="Recent" className={({ isActive }) => 'nav-link' + (isActive ? ' is-active' : '')}><Icon name="clock" /><span className="hide-collapsed">Recent</span></NavLink>
            <NavLink to="/favorites" title="Favorites" aria-label="Favorites" className={({ isActive }) => 'nav-link' + (isActive ? ' is-active' : '')}><Icon name="star" /><span className="hide-collapsed">Favorites</span></NavLink>
            {favs.length > 0 && (
              <div className="hide-collapsed">
                {favs.slice(0, 6).map((slug) => {
                  const tool = getTool(slug)
                  if (!tool) return null
                  return <NavLink key={slug} to={`/tools/${slug}`} className={({ isActive }) => 'sub-link' + (isActive ? ' is-active' : '')}>{tool.name}</NavLink>
                })}
              </div>
            )}
            <div className="section-label hide-collapsed">Categories (500+ Free Tools)</div>
            {categories.map((category) => {
              const open = openCat === category.id
              return (
                <div key={category.id}>
                  <div className="cat-row">
                    <NavLink to={`/${category.id}`} title={category.name} aria-label={category.name} className={({ isActive }) => 'nav-link' + (isActive ? ' is-active' : '')}>
                      <span className="cat-dot" style={{ background: category.color }}>{category.num}</span>
                      <span className="hide-collapsed">{category.name}</span>
                      <span className="count hide-collapsed">{category.count}</span>
                    </NavLink>
                    <button className="chev hide-collapsed" type="button" aria-label={`Toggle ${category.name} tools`} onClick={() => setOpenCat(open ? null : category.id)}>{open ? '▾' : '›'}</button>
                  </div>
                  {open && (
                    <div className="hide-collapsed">
                      {toolsIn(category.id).map((tool) => (
                        <NavLink key={tool.slug} to={`/tools/${tool.slug}`} className={({ isActive }) => 'sub-link' + (isActive ? ' is-active' : '')}>{tool.name}</NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <div className="side-foot hide-collapsed">
            <NavLink to="/tools">All 500+ Tools</NavLink>
            <NavLink to="/compare/local-vs-cloud-tools">Compare</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <NavLink to="/privacy">Privacy</NavLink>
            <NavLink to="/terms">Terms</NavLink>
            <NavLink to="/settings">Settings</NavLink>
          </div>
        </aside>
        <div className="workspace">
          <header className="topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <button className="icon-btn menu-btn" type="button" aria-label="Open menu" onClick={() => setNav(true)}>
                <Icon name="panel" />
              </button>
              <Crumbs />
            </div>
            <div className="top-actions">
              <div className="top-search">
                <button className="search-trigger" type="button" onClick={() => setSearch(true)}>
                  <Icon name="search" />
                  Search 500+ tools
                  <kbd>{mac ? '⌘K' : 'Ctrl K'}</kbd>
                </button>
              </div>
              <button className="local-pill" type="button" onClick={() => setLocalOpen((v) => !v)}>
                <i className="mint-dot" /> Free · Local
                {localOpen && (
                  <div className="popover">
                    <strong>Runs in this browser</strong>
                    <p>Files, passwords, and tokens stay on this device. Nothing is uploaded.</p>
                  </div>
                )}
              </button>
              <button className="icon-btn" type="button" aria-label="Toggle color theme" onClick={() => { const next = theme === 'dark' ? 'light' : 'dark'; setTheme(next); setPref('jk-theme', next) }}>
                <Icon name="sun" />
              </button>
            </div>
          </header>
          <main className="main" id="main">
            <Outlet />
          </main>
          <footer className="footer">
            <div className="footer-inner">
              <strong>Anytool</strong>
              <p>500+ free browser-local tools. Nothing leaves this device.</p>
              <div className="footer-cats">
                {categories.map((category) => (
                  <NavLink key={category.id} to={`/${category.id}`}>{category.name} ({category.count})</NavLink>
                ))}
              </div>
              <p>
                <NavLink to="/tools">All tools</NavLink>
                {' · '}
                <NavLink to="/compare/local-vs-cloud-tools">Local vs cloud</NavLink>
                {' · '}
                <NavLink to="/privacy">Privacy</NavLink>
                {' · '}
                <NavLink to="/terms">Terms</NavLink>
                {' · '}
                <NavLink to="/contact">Contact</NavLink>
                {' · '}
                <NavLink to="/settings">Settings</NavLink>
              </p>
              <p>Anytool runs in your browser. Files stay on this device.</p>
            </div>
          </footer>
        </div>
      </div>
      {search && <SearchModal onClose={() => setSearch(false)} />}
      {toast && <div className="toast">{toast}</div>}
    </>
  )
}
