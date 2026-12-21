import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { DEFAULT_CATALOG_PATH, createCatalogReader, validatePublishedCatalog } from '../packages/dsh-desktop-workbenches/catalog.mjs'
import { apply } from '../packages/dsh-desktop-workbenches/index.js'

function catalog() {
  return {
    schemaVersion: 2,
    kind: 'catalog',
    categories: [{ id: 'productivity', name: { zh: '效率' } }],
    workbenches: [{
      id: 'owner/repository', owner: 'owner', repository: 'repository', url: 'https://github.com/owner/repository',
      name: '项目助手', category: 'productivity', description: { zh: '整理项目资料。', en: 'Organize project materials.' },
      version: '1.0.0', sourceCommit: 'a'.repeat(40), license: 'MIT',
      distribution: { type: 'github-source', url: 'https://github.com/owner/repository', commit: 'a'.repeat(40), version: '1.0.0' },
      screenshots: [{ url: 'https://raw.githubusercontent.com/owner/repository/main/overview.webp', alt: '项目助手截图 1', width: 1280, height: 720, bytes: 100, sha256: 'b'.repeat(64) }],
      probe: { status: 'ok' }
    }]
  }
}

const roots = []
async function catalogFile(contents = JSON.stringify(catalog())) {
  const root = await mkdtemp(join(tmpdir(), 'workbench-catalog-'))
  roots.push(root)
  const path = join(root, 'index.json')
  await writeFile(path, contents)
  return path
}
afterEach(async () => { await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true }))) })

describe('Awesome workbench published catalog', () => {
  it('reads the bundled catalog file beside the workbench plugin', async () => {
    expect(DEFAULT_CATALOG_PATH.replaceAll('\\', '/')).toMatch(/packages\/dsh-desktop-workbenches\/snapshots\/index\.json$/)
    const snapshot = JSON.parse(await readFile(DEFAULT_CATALOG_PATH, 'utf8'))
    await expect(createCatalogReader()()).resolves.toEqual({ catalog: validatePublishedCatalog(snapshot), stale: false })
  })

  it('keeps a valid published catalog snapshot for inspection', async () => {
    const snapshot = JSON.parse(await readFile(new URL('../packages/dsh-desktop-workbenches/snapshots/index.json', import.meta.url), 'utf8'))
    const value = validatePublishedCatalog(snapshot)
    expect(value.schemaVersion).toBe(2)
    expect(value.kind).toBe('catalog')
    expect(value.workbenches.length).toBeGreaterThan(0)
  })

  it('uses the published repository identity as the workbench identity', () => {
    const value = validatePublishedCatalog(catalog())
    expect(value.workbenches[0]).toMatchObject({ id: 'owner/repository', url: 'https://github.com/owner/repository' })
  })

  it('rejects unsupported schemas and repository identity mismatches', () => {
    expect(() => validatePublishedCatalog({ ...catalog(), schemaVersion: 1 })).toThrow('Unsupported workbench catalog')
    const mismatch = catalog()
    mismatch.workbenches[0].id = 'other/repository'
    expect(() => validatePublishedCatalog(mismatch)).toThrow('identity')
    const duplicateRepository = catalog()
    duplicateRepository.workbenches.push({ ...duplicateRepository.workbenches[0] })
    expect(() => validatePublishedCatalog(duplicateRepository)).toThrow('Invalid workbench catalog entry')
  })

  it('validates unique legacy identities used for stored-state migration', () => {
    const value = catalog()
    value.workbenches[0].workbenchId = 'wb-owner-repository'
    value.workbenches[0].legacyWorkbenchIds = ['project-helper']
    expect(validatePublishedCatalog(value).workbenches[0]).toMatchObject({
      workbenchId: 'wb-owner-repository', legacyWorkbenchIds: ['project-helper']
    })

    const duplicate = catalog()
    duplicate.workbenches[0].legacyWorkbenchIds = ['project-helper']
    duplicate.workbenches.push({ ...duplicate.workbenches[0], id: 'other/repository', owner: 'other', url: 'https://github.com/other/repository' })
    expect(() => validatePublishedCatalog(duplicate)).toThrow('legacy identity')
  })

  it('reads a local catalog file for both cached and forced requests', async () => {
    const catalogPath = await catalogFile()
    const read = createCatalogReader({ catalogPath })
    await expect(read({ cachedOnly: true })).resolves.toEqual({ catalog: catalog(), stale: false })
    await expect(read({ force: true })).resolves.toEqual({ catalog: catalog(), stale: false })
  })

  it('re-reads the local file after it changes', async () => {
    const catalogPath = await catalogFile()
    const read = createCatalogReader({ catalogPath })
    await expect(read()).resolves.toMatchObject({ catalog: { workbenches: [{ name: '项目助手' }] } })
    const next = catalog()
    next.workbenches[0].name = '刷新后的项目助手'
    await writeFile(catalogPath, JSON.stringify(next))
    await expect(read({ force: true })).resolves.toMatchObject({ catalog: { workbenches: [{ name: '刷新后的项目助手' }] } })
  })

  it('rejects a missing, invalid or oversized local catalog', async () => {
    await expect(createCatalogReader({ catalogPath: join(tmpdir(), 'missing-workbench-catalog.json') })()).rejects.toThrow('missing')
    await expect(createCatalogReader({ catalogPath: await catalogFile('{broken') })()).rejects.toThrow('invalid JSON')
    await expect(createCatalogReader({ catalogPath: await catalogFile(' '.repeat(2 * 1024 * 1024 + 1)) })()).rejects.toThrow('too large')
  })

  it('serves the bundled catalog through the host route without a network fetch', async () => {
    const root = await mkdtemp(join(tmpdir(), 'dsh-workbench-catalog-route-'))
    roots.push(root)
    const routes = []
    apply({ effect: fn => fn(), inject() {}, reflect: { provide() {} }, connection: { fetch: { register(route) { routes.push(route) } } } }, { root })
    const route = routes.find(value => value.path === '/api/desktop-workbenches/catalog')
    const snapshot = JSON.parse(await readFile(DEFAULT_CATALOG_PATH, 'utf8'))
    for (const query of ['?cache=1', '?force=1', '']) {
      const response = await route.fetch(new Request(`http://localhost/api/desktop-workbenches/catalog${query}`))
      expect(response.status).toBe(200)
      await expect(response.json()).resolves.toEqual({ catalog: validatePublishedCatalog(snapshot), stale: false })
    }
  })
})
