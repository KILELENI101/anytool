let file = null
let files = []
let text = ''

export function stageFile(next) {
  file = next || null
  if (next) files = [next]
}

export function stageFiles(list) {
  files = [...list]
  file = files[0] || null
}

export function getSessionFile() {
  return file
}

export function getSessionFiles() {
  return files
}

export function stageText(value) {
  text = value || ''
}

export function getSessionText() {
  return text
}

export async function ingestFiles(list) {
  const picked = [...list].filter(Boolean)
  stageFiles(picked)
  const first = picked[0]
  if (!first) return { file: null, text: '' }
  const name = first.name.toLowerCase()
  const textual =
    first.type.startsWith('text/') ||
    /\.(json|csv|tsv|xml|yaml|yml|md|txt|svg|js|css|sql|html|log)$/i.test(name)
  if (textual && first.size < 2_000_000) {
    text = await first.text()
  }
  return { file: first, text }
}

export function routeForFile(file) {
  if (!file) return '/tools'
  const name = file.name.toLowerCase()
  const type = file.type || ''
  if (type.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(name)) return '/tools/image-compress'
  if (type === 'application/pdf' || name.endsWith('.pdf')) return '/tools/pdf-merge'
  if (name.endsWith('.csv') || name.endsWith('.tsv')) return '/tools/csv-to-json'
  if (name.endsWith('.json')) return '/tools/json-formatter'
  if (name.endsWith('.yaml') || name.endsWith('.yml')) return '/tools/yaml-formatter'
  if (name.endsWith('.xml') || name.endsWith('.svg')) return '/tools/xml-formatter'
  if (name.endsWith('.md')) return '/tools/markdown-preview'
  if (name.endsWith('.zip')) return '/tools/zip-tool'
  if (type.startsWith('audio/')) return '/tools/tone-generator'
  if (type.startsWith('video/')) return '/tools/video-frames'
  if (name.endsWith('.dxf')) return '/tools/dxf-viewer'
  return '/tools/file-inspector'
}
