import { open } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const DEFAULT_CATALOG_PATH = fileURLToPath(new URL('./snapshots/index.json', import.meta.url))
const MAX_CATALOG_BYTES = 2 * 1024 * 1024

export class CatalogError extends Error {
  constructor(message, status = 502) { super(message); this.status = status }
}

const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = value => typeof value === 'string' && value.trim() !== ''
const legacyWorkbenchId = value => typeof value === 'string' && /^[a-z][a-z0-9-]{0,79}$/.test(value)
const httpsUrl = value => {
  if (!text(value)) return false
  try { return new URL(value).protocol === 'https:' } catch { return false }
}

function fail(message) { throw new CatalogError(message) }

export function validatePublishedCatalog(value) {
  if (!object(value) || value.schemaVersion !== 2 || value.kind !== 'catalog') fail('Unsupported workbench catalog.')
  if (!Array.isArray(value.categories) || !Array.isArray(value.workbenches)) fail('Invalid workbench catalog.')

  const categories = new Map()
  for (const category of value.categories) {
    if (!object(category) || !text(category.id) || !object(category.name) || !text(category.name.zh) || categories.has(category.id)) {
      fail('Invalid workbench catalog category.')
    }
    categories.set(category.id, category.name.zh)
  }

  const ids = new Set()
  const legacyIds = new Map()
  for (const entry of value.workbenches) {
    if (!object(entry) || !text(entry.id) || ids.has(entry.id) || !text(entry.owner) || !text(entry.repository)
      || !httpsUrl(entry.url) || !text(entry.name) || !categories.has(entry.category)
      || !object(entry.description) || !text(entry.description.zh) || !text(entry.description.en)
      || !text(entry.version) || !text(entry.license) || !object(entry.distribution)
      || !['npm', 'github-release', 'github-source'].includes(entry.distribution.type)
      || !text(entry.distribution.version) || entry.distribution.version !== entry.version
      || (entry.workbenchId !== undefined && !legacyWorkbenchId(entry.workbenchId))
      || (entry.legacyWorkbenchIds !== undefined && (!Array.isArray(entry.legacyWorkbenchIds)
        || !entry.legacyWorkbenchIds.every(legacyWorkbenchId) || new Set(entry.legacyWorkbenchIds).size !== entry.legacyWorkbenchIds.length))
      || !Array.isArray(entry.screenshots) || entry.screenshots.length < 1) {
      fail('Invalid workbench catalog entry.')
    }
    const repositoryId = `${entry.owner}/${entry.repository}`.toLowerCase()
    if (entry.id !== repositoryId || entry.url.toLowerCase() !== `https://github.com/${repositoryId}`) fail('Invalid workbench catalog identity.')
    for (const legacy of [entry.workbenchId, ...(entry.legacyWorkbenchIds || [])]) {
      if (legacy === undefined) continue
      if (legacyIds.has(legacy) && legacyIds.get(legacy) !== entry.id) fail('Duplicate workbench catalog legacy identity.')
      legacyIds.set(legacy, entry.id)
    }
    if (!entry.screenshots.every(image => object(image) && httpsUrl(image.url) && text(image.alt) && /^[a-f0-9]{64}$/.test(image.sha256)
      && Number.isSafeInteger(image.width) && image.width > 0 && Number.isSafeInteger(image.height) && image.height > 0
      && Number.isSafeInteger(image.bytes) && image.bytes > 0)) {
      fail('Invalid workbench catalog screenshot.')
    }
    ids.add(entry.id)
  }
  return structuredClone(value)
}

async function readCatalogFile(catalogPath) {
  let handle
  try {
    handle = await open(catalogPath, 'r')
    if ((await handle.stat()).size > MAX_CATALOG_BYTES) fail('Workbench catalog is too large.')
    const bytes = Buffer.alloc(MAX_CATALOG_BYTES + 1)
    let bytesRead = 0
    while (bytesRead < bytes.length) {
      const chunk = await handle.read(bytes, bytesRead, bytes.length - bytesRead, bytesRead)
      if (chunk.bytesRead === 0) break
      bytesRead += chunk.bytesRead
    }
    if (bytesRead > MAX_CATALOG_BYTES) fail('Workbench catalog is too large.')
    let value
    try { value = JSON.parse(bytes.subarray(0, bytesRead).toString('utf8')) }
    catch { fail('Workbench catalog file is invalid JSON.') }
    return validatePublishedCatalog(value)
  } catch (error) {
    if (error instanceof CatalogError) throw error
    if (error?.code === 'ENOENT') throw new CatalogError('Workbench catalog file is missing.')
    throw new CatalogError(error instanceof Error ? error.message : 'Could not read the workbench catalog.')
  } finally { if (handle) await handle.close() }
}

/** Reads the bundled catalog file. Query flags stay accepted so existing clients keep working. */
export function createCatalogReader({ catalogPath = DEFAULT_CATALOG_PATH } = {}) {
  return async function readCatalog() {
    return { catalog: await readCatalogFile(catalogPath), stale: false }
  }
}

export { DEFAULT_CATALOG_PATH }
