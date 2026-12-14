const memory = new Map()

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return memory.get(key) ?? fallback
  }
}

function write(key, value) {
  memory.set(key, value)
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* private mode */
  }
  window.dispatchEvent(new CustomEvent('jk-store', { detail: key }))
}

export function getRecent() {
  return read('jk-recent', [])
}

export function pushRecent(slug) {
  const next = [slug, ...getRecent().filter((item) => item !== slug)].slice(0, 24)
  write('jk-recent', next)
}

export function getFavorites() {
  return read('jk-favs', [])
}

export function isFavorite(slug) {
  return getFavorites().includes(slug)
}

export function toggleFavorite(slug) {
  const current = getFavorites()
  const next = current.includes(slug) ? current.filter((item) => item !== slug) : [slug, ...current]
  write('jk-favs', next)
  return next.includes(slug)
}

export function getPref(key, fallback) {
  return read(key, fallback)
}

export function setPref(key, value) {
  write(key, value)
}

export function clearLocalData() {
  ;['jk-recent', 'jk-favs'].forEach((key) => {
    memory.delete(key)
    try {
      localStorage.removeItem(key)
    } catch {
      /* ignore */
    }
  })
  window.dispatchEvent(new CustomEvent('jk-store', { detail: 'clear' }))
}

export function subscribeStore(fn) {
  const handler = () => fn()
  window.addEventListener('jk-store', handler)
  window.addEventListener('storage', handler)
  return () => {
    window.removeEventListener('jk-store', handler)
    window.removeEventListener('storage', handler)
  }
}
