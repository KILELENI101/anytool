import { categories, listings, tools as baseTools, toolBySlug as baseMap } from './catalog.js'

const extras = [
  {
    slug: 'dxf-viewer',
    name: 'DXF Viewer',
    blurb: 'Open an ASCII DXF drawing locally and inspect its header, layers, and hex dump.',
    cat: 'files',
    cats: ['files'],
  },
]

export const tools = [...baseTools]
export const toolBySlug = { ...baseMap }

for (const extra of extras) {
  if (toolBySlug[extra.slug]) continue
  tools.push(extra)
  toolBySlug[extra.slug] = extra
  if (listings[extra.cat] && !listings[extra.cat].includes(extra.slug)) listings[extra.cat].push(extra.slug)
}

export { categories, listings }

for (const category of categories) {
  category.count = listings[category.id]?.length || category.count
}

export function toolsIn(categoryId) {
  return (listings[categoryId] || []).map((slug) => toolBySlug[slug]).filter(Boolean)
}

export function getTool(slug) {
  return toolBySlug[slug] || null
}

export function searchTools(query, limit = 40) {
  const q = query.trim().toLowerCase()
  if (!q) return tools.slice(0, limit)
  return tools
    .filter((tool) => `${tool.name} ${tool.slug} ${tool.blurb} ${tool.cat}`.toLowerCase().includes(q))
    .slice(0, limit)
}

export const categoryById = Object.fromEntries(categories.map((category) => [category.id, category]))
