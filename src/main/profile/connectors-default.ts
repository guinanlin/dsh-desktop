import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { writeTextAtomically } from './persona-prefix-migration'

/** Experimental Connectors tab. Shipped Harness profiles leave this bundle off. */
export const CONNECTORS_BUNDLE = '@deepseek-ai/dsh-client-ui-connectors'

const MARKER_FILE = '.dsh-connectors-default-enabled.json'

export type ConnectorsDefaultStatus = 'enabled' | 'unchanged' | 'skipped'

interface ProfileManifest {
  dsh?: {
    profile?: {
      bundles?: unknown
    }
  }
}

/**
 * Turn the experimental Connectors bundle on once for the desktop profile.
 * A finished pass is not repeated, so a later switch-off stays off.
 * Safe Mode does not call this. Official connector packages stay uninstalled.
 */
export async function enableDesktopConnectorsByDefault(
  dshHome: string,
  note: (line: string) => void = () => undefined
): Promise<ConnectorsDefaultStatus> {
  const markerPath = join(dshHome, 'profiles', MARKER_FILE)
  if (await fileExists(markerPath)) return 'unchanged'

  const manifestPath = join(dshHome, 'profiles', 'desktop', 'package.json')
  let text: string
  try {
    text = await readFile(manifestPath, 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return 'skipped'
    throw error
  }

  const manifest = JSON.parse(text) as ProfileManifest
  const bundles = manifest.dsh?.profile?.bundles
  if (!Array.isArray(bundles) || !bundles.every(name => typeof name === 'string')) {
    throw new Error('desktop profile bundles must be a string list')
  }

  const alreadyEnabled = bundles.includes(CONNECTORS_BUNDLE)
  if (!alreadyEnabled) {
    bundles.push(CONNECTORS_BUNDLE)
    await writeTextAtomically(manifestPath, `${JSON.stringify(manifest, undefined, 2)}\n`)
    note('[desktop] enabled the Connectors bundle')
  }

  await writeTextAtomically(markerPath, `${JSON.stringify({ bundle: CONNECTORS_BUNDLE }, undefined, 2)}\n`)
  return alreadyEnabled ? 'unchanged' : 'enabled'
}

async function fileExists(path: string): Promise<boolean> {
  try {
    await readFile(path)
    return true
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false
    throw error
  }
}
