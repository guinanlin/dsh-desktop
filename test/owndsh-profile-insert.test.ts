import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { seedOwndshProfileInsert } from '../src/main/profile/owndsh-profile-insert'

describe('OwnDsh profile insert', () => {
  it('inserts owndsh before an existing config override and stays idempotent', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'owndsh-profile-insert-'))
    try {
      const path = join(dir, 'cordis.patch.yml')
      await writeFile(path, [
        '# profile header',
        '- id: owndsh',
        '  config:',
        '    baseUrl: https://dsh.example.test',
        ''
      ].join('\n'))
      await seedOwndshProfileInsert(dir)
      await seedOwndshProfileInsert(dir)
      const text = await readFile(path, 'utf8')
      expect(text.startsWith('# profile header')).toBe(true)
      const rows = parse(text) as Array<{ id?: string, insert?: Array<{ id?: string, name?: string }>, config?: { baseUrl?: string } }>
      expect(rows[0]?.insert).toEqual([{ id: 'owndsh', name: 'owndsh-plugin' }])
      expect(rows[1]).toEqual({ id: 'owndsh', config: { baseUrl: 'https://dsh.example.test' } })
      expect(text.match(/id: owndsh/g)).toHaveLength(2)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('keeps the empty profile header above the new insert', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'owndsh-profile-insert-'))
    try {
      const path = join(dir, 'cordis.patch.yml')
      const header = '# Your patch layer for this dsh profile.\n[]\n'
      await writeFile(path, header)
      await seedOwndshProfileInsert(dir)
      const text = await readFile(path, 'utf8')
      expect(text.startsWith('# Your patch layer for this dsh profile.')).toBe(true)
      const rows = parse(text) as Array<{ insert?: Array<{ id?: string, name?: string }> }>
      expect(rows).toEqual([{ insert: [{ id: 'owndsh', name: 'owndsh-plugin' }] }])
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('creates the profile patch when it is missing', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'owndsh-profile-insert-'))
    try {
      await seedOwndshProfileInsert(dir)
      const rows = parse(await readFile(join(dir, 'cordis.patch.yml'), 'utf8')) as Array<{ insert?: Array<{ id?: string, name?: string }> }>
      expect(rows).toEqual([{ insert: [{ id: 'owndsh', name: 'owndsh-plugin' }] }])
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})
