export function formatBytes(size) {
  if (!Number.isFinite(size)) return '—'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(size < 10 * 1024 ? 1 : 0)} KB`
  return `${(size / (1024 * 1024)).toFixed(2)} MB`
}

export function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function downloadText(filename, text, type = 'text/plain') {
  downloadBlob(filename, new Blob([text], { type }))
}

export async function copyText(text) {
  await navigator.clipboard.writeText(text)
}

export function toast(message) {
  window.dispatchEvent(new CustomEvent('jk-toast', { detail: message }))
}

export async function sha256Hex(input) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function hexDump(bytes, limit = 256) {
  const slice = bytes.slice(0, limit)
  const lines = []
  for (let i = 0; i < slice.length; i += 16) {
    const chunk = slice.slice(i, i + 16)
    const hex = [...chunk].map((b) => b.toString(16).padStart(2, '0')).join(' ')
    const ascii = [...chunk].map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '·')).join('')
    lines.push(`${i.toString(16).padStart(8, '0')}  ${hex.padEnd(16 * 3, ' ')} ${ascii}`)
  }
  return lines.join('\n')
}

export function parseCsv(text, delimiter) {
  const delim = delimiter || detectDelimiter(text)
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  const src = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"'
          i++
        } else quoted = false
      } else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === delim) {
      row.push(cell)
      cell = ''
    } else if (ch === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else if (ch !== '\r') cell += ch
  }
  if (cell.length || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return { delimiter: delim, rows: rows.filter((r) => r.some((c) => c !== '')) }
}

function detectDelimiter(text) {
  const line = text.split(/\r?\n/, 1)[0] || ''
  const scores = [',', '\t', ';', '|'].map((d) => [d, line.split(d).length])
  scores.sort((a, b) => b[1] - a[1])
  return scores[0][1] > 1 ? scores[0][0] : ','
}

export function rowsToObjects(rows) {
  if (!rows.length) return []
  const headers = rows[0].map((h, i) => h || `col_${i + 1}`)
  return rows.slice(1).map((row) => {
    const obj = {}
    headers.forEach((h, i) => {
      obj[h] = row[i] ?? ''
    })
    return obj
  })
}

export function objectsToCsv(list, delimiter = ',') {
  if (!Array.isArray(list) || !list.length || typeof list[0] !== 'object') return ''
  const headers = [...new Set(list.flatMap((row) => Object.keys(row || {})))]
  const esc = (value) => {
    const s = value == null ? '' : String(value)
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [headers.join(delimiter), ...list.map((row) => headers.map((h) => esc(row[h])).join(delimiter))].join('\n')
}

export function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortKeys(value[key])]))
  }
  return value
}

export function flatten(value, prefix = '', out = {}) {
  if (Array.isArray(value)) value.forEach((item, i) => flatten(item, `${prefix}[${i}]`, out))
  else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) flatten(child, prefix ? `${prefix}.${key}` : key, out)
  } else out[prefix || 'value'] = value
  return out
}

export function toYaml(value, indent = 0) {
  const pad = '  '.repeat(indent)
  if (Array.isArray(value)) {
    if (!value.length) return `${pad}[]`
    return value
      .map((item) => {
        if (item && typeof item === 'object') return `${pad}-\n${toYaml(item, indent + 1)}`
        return `${pad}- ${formatScalar(item)}`
      })
      .join('\n')
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value)
    if (!entries.length) return `${pad}{}`
    return entries
      .map(([key, child]) => {
        if (child && typeof child === 'object') return `${pad}${key}:\n${toYaml(child, indent + 1)}`
        return `${pad}${key}: ${formatScalar(child)}`
      })
      .join('\n')
  }
  return `${pad}${formatScalar(value)}`
}

function formatScalar(value) {
  if (value == null) return 'null'
  if (typeof value === 'string') return /[:#\n]/.test(value) ? JSON.stringify(value) : value
  return String(value)
}

export function toTypeScript(value, name = 'Root') {
  const seen = new Map()
  function shape(v, typeName) {
    if (Array.isArray(v)) {
      const inner = v.length ? shape(v[0], typeName + 'Item') : 'unknown'
      return `${inner}[]`
    }
    if (v && typeof v === 'object') {
      if (seen.has(typeName)) return typeName
      const fields = Object.entries(v).map(([key, child]) => {
        const safe = /^[A-Za-z_][A-Za-z0-9_]*$/.test(key) ? key : JSON.stringify(key)
        return `  ${safe}: ${shape(child, typeName + key[0].toUpperCase() + key.slice(1))};`
      })
      seen.set(typeName, `interface ${typeName} {\n${fields.join('\n')}\n}`)
      return typeName
    }
    if (typeof v === 'number') return 'number'
    if (typeof v === 'boolean') return 'boolean'
    if (v == null) return 'null'
    return 'string'
  }
  shape(value, name)
  return [...seen.values()].reverse().join('\n\n')
}

export function crc32(bytes) {
  let c = ~0
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i]
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return ~c >>> 0
}

async function deflateRaw(data) {
  if (typeof CompressionStream === 'undefined') return null
  const stream = new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

function dosTime(date) {
  const d = date || new Date()
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)
  const day = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
  return { time, day }
}

export async function zipFiles(entries) {
  const parts = []
  const central = []
  let offset = 0
  const { time, day } = dosTime(new Date())
  for (const entry of entries) {
    const nameBytes = new TextEncoder().encode(entry.name)
    const raw = entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data)
    const compressed = await deflateRaw(raw)
    const method = compressed && compressed.length < raw.length ? 8 : 0
    const payload = method === 8 ? compressed : raw
    const crc = crc32(raw)
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true)
    local.setUint16(4, 20, true)
    local.setUint16(8, method, true)
    local.setUint16(10, time, true)
    local.setUint16(12, day, true)
    local.setUint32(14, crc, true)
    local.setUint32(18, payload.length, true)
    local.setUint32(22, raw.length, true)
    local.setUint16(26, nameBytes.length, true)
    parts.push(new Uint8Array(local.buffer), nameBytes, payload)
    const cen = new DataView(new ArrayBuffer(46))
    cen.setUint32(0, 0x02014b50, true)
    cen.setUint16(4, 20, true)
    cen.setUint16(6, 20, true)
    cen.setUint16(10, method, true)
    cen.setUint16(12, time, true)
    cen.setUint16(14, day, true)
    cen.setUint32(16, crc, true)
    cen.setUint32(20, payload.length, true)
    cen.setUint32(24, raw.length, true)
    cen.setUint16(28, nameBytes.length, true)
    cen.setUint32(42, offset, true)
    central.push(new Uint8Array(cen.buffer), nameBytes)
    offset += 30 + nameBytes.length + payload.length
  }
  const centralBlob = new Blob(central)
  const centralSize = centralBlob.size
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, entries.length, true)
  end.setUint16(10, entries.length, true)
  end.setUint32(12, centralSize, true)
  end.setUint32(16, offset, true)
  return new Blob([...parts, centralBlob, new Uint8Array(end.buffer)], { type: 'application/zip' })
}

export async function unzip(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let eocd = -1
  const min = Math.max(0, bytes.length - 22 - 65536)
  for (let i = bytes.length - 22; i >= min; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd < 0) throw new Error('This file is not a ZIP archive')
  let offset = view.getUint32(eocd + 16, true)
  const count = view.getUint16(eocd + 10, true)
  const files = []
  for (let n = 0; n < count; n++) {
    if (offset + 46 > bytes.length || view.getUint32(offset, true) !== 0x02014b50) break
    const method = view.getUint16(offset + 10, true)
    const compSize = view.getUint32(offset + 20, true)
    const nameLen = view.getUint16(offset + 28, true)
    const extraLen = view.getUint16(offset + 30, true)
    const commentLen = view.getUint16(offset + 32, true)
    const localOffset = view.getUint32(offset + 42, true)
    const name = new TextDecoder().decode(bytes.slice(offset + 46, offset + 46 + nameLen))
    const localName = view.getUint16(localOffset + 26, true)
    const localExtra = view.getUint16(localOffset + 28, true)
    const start = localOffset + 30 + localName + localExtra
    const payload = bytes.slice(start, start + compSize)
    let data = payload
    if (method === 8) {
      const stream = new Blob([payload]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      data = new Uint8Array(await new Response(stream).arrayBuffer())
    } else if (method !== 0) throw new Error(`Unsupported ZIP method ${method} in ${name}`)
    if (name && !name.endsWith('/')) files.push({ name, data })
    offset += 46 + nameLen + extraLen + commentLen
  }
  return files
}
