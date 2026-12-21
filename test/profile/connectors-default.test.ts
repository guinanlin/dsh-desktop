import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import {
  CONNECTORS_BUNDLE,
  enableDesktopConnectorsByDefault
} from '../../src/main/profile/connectors-default'

const homes: string[] = []

afterEach(async () => {
  await Promise.all(homes.splice(0).map(home => rm(home, { recursive: true, force: true })))
})

async function desktopHome(bundles: string[]): Promise<string> {
  const home = await mkdtemp(join(tmpdir(), 'dsh-connectors-default-'))
  homes.push(home)
  const profile = join(home, 'profiles', 'desktop')
  await mkdir(profile, { recursive: true })
  await writeFile(join(profile, 'package.json'), `${JSON.stringify({
    name: 'dsh-profile-desktop',
    private: true,
    dependencies: { 'demo-plugin': '1.0.0' },
    dsh: { profile: { bundles } }
  }, undefined, 2)}\n`)
  return home
}

it('adds the experimental Connectors bundle to an existing desktop profile once', async () => {
  const home = await desktopHome(['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', 'demo-plugin'])
  const notes: string[] = []
  await expect(enableDesktopConnectorsByDefault(home, line => notes.push(line))).resolves.toBe('enabled')
  const manifest = JSON.parse(await readFile(join(home, 'profiles', 'desktop', 'package.json'), 'utf8')) as {
    dependencies: Record<string, string>
    dsh: { profile: { bundles: string[] } }
  }
  expect(manifest.dsh.profile.bundles).toEqual([
    '@deepseek-ai/dsh-base',
    '@deepseek-ai/dsh-web-app',
    'demo-plugin',
    CONNECTORS_BUNDLE
  ])
  expect(manifest.dependencies).toEqual({ 'demo-plugin': '1.0.0' })
  expect(notes).toEqual(['[desktop] enabled the Connectors bundle'])

  const disabled = ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', 'demo-plugin']
  await writeFile(join(home, 'profiles', 'desktop', 'package.json'), `${JSON.stringify({
    name: 'dsh-profile-desktop',
    private: true,
    dependencies: { 'demo-plugin': '1.0.0' },
    dsh: { profile: { bundles: disabled } }
  }, undefined, 2)}\n`)
  await expect(enableDesktopConnectorsByDefault(home)).resolves.toBe('unchanged')
  const again = JSON.parse(await readFile(join(home, 'profiles', 'desktop', 'package.json'), 'utf8')) as {
    dsh: { profile: { bundles: string[] } }
  }
  expect(again.dsh.profile.bundles).toEqual(disabled)
})

it('leaves a profile that already enables Connectors unchanged and still records the pass', async () => {
  const bundles = ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app', CONNECTORS_BUNDLE]
  const home = await desktopHome(bundles)
  await expect(enableDesktopConnectorsByDefault(home)).resolves.toBe('unchanged')
  const manifest = JSON.parse(await readFile(join(home, 'profiles', 'desktop', 'package.json'), 'utf8')) as {
    dsh: { profile: { bundles: string[] } }
  }
  expect(manifest.dsh.profile.bundles).toEqual(bundles)
  await expect(readFile(join(home, 'profiles', '.dsh-connectors-default-enabled.json'), 'utf8')).resolves.toContain(CONNECTORS_BUNDLE)
})

it('skips a desktop profile that has not been created yet', async () => {
  const home = await mkdtemp(join(tmpdir(), 'dsh-connectors-default-'))
  homes.push(home)
  await expect(enableDesktopConnectorsByDefault(home)).resolves.toBe('skipped')
})
