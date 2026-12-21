import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { createCatalogReader } from '../packages/dsh-desktop-workbenches/catalog.mjs'

const catalog = {
  schemaVersion: 2,
  kind: 'catalog',
  categories: [{ id: 'productivity', name: { zh: '效率' } }],
  workbenches: [{
    id: 'owner/repository', owner: 'owner', repository: 'repository', url: 'https://github.com/owner/repository',
    name: '项目助手', category: 'productivity', description: { zh: '整理项目资料。', en: 'Organize project materials.' },
    version: '1.0.0', license: 'MIT',
    distribution: { type: 'github-source', url: 'https://github.com/owner/repository', commit: 'a'.repeat(40), version: '1.0.0' },
    screenshots: [{ url: 'https://raw.githubusercontent.com/owner/repository/main/overview.webp', alt: '项目助手截图 1', width: 1280, height: 720, bytes: 100, sha256: 'b'.repeat(64) }]
  }]
}
const roots = []
async function catalogFile(contents = JSON.stringify(catalog)) {
  const root = await mkdtemp(join(tmpdir(), 'workbench-catalog-'))
  roots.push(root)
  const path = join(root, 'index.json')
  await writeFile(path, contents)
  return path
}
afterEach(async () => { await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true }))) })

describe('local workbench catalog file', () => {
  it('returns the same local catalog for cached-only and refresh reads', async () => {
    const read = createCatalogReader({ catalogPath: await catalogFile() })
    await expect(read({ cachedOnly: true })).resolves.toEqual({ catalog, stale: false })
    await expect(read({ force: true })).resolves.toEqual({ catalog, stale: false })
  })

  it('does not keep a previous in-memory catalog after the file becomes unreadable', async () => {
    const catalogPath = await catalogFile()
    const read = createCatalogReader({ catalogPath })
    await expect(read()).resolves.toEqual({ catalog, stale: false })
    await writeFile(catalogPath, '{broken')
    await expect(read({ force: true })).rejects.toThrow('invalid JSON')
  })
})
