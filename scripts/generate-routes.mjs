import { mkdir, copyFile, readFile } from 'node:fs/promises'
import { tools } from '../src/data/catalog.js'

const index = await readFile('dist/index.html')
const routes = new Set(['tools', ...tools.map((tool) => `tools/${tool.slug}`)])
for (const route of routes) {
  const path = `dist/${route}`
  await mkdir(path, { recursive: true })
  await copyFile('dist/index.html', `${path}/index.html`)
}
console.log(`Generated ${routes.size} direct route entrypoints`)
