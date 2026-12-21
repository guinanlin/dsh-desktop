import { join } from 'node:path'
import { enableDesktopConnectorsByDefault } from '../profile/connectors-default'
import { prepareProfileWithLease } from '../profile/profile-maintenance'
import { prepareGenerationsForLaunch } from '../profile/generation-launch'
import { seedOwndshProfileInsert } from '../profile/owndsh-profile-insert'

export interface DesktopProfileStartupOptions {
  dshHome: string
  safeMode: boolean
  note: (line: string) => void
}

/** Shared cold-start/retry/restart preparation, called with Host stopped. */
export async function prepareDesktopProfileForHost(options: DesktopProfileStartupOptions): Promise<void> {
  if (options.safeMode) return
  await prepareProfileWithLease(options.dshHome, 'desktop', async () => {
    await prepareGenerationsForLaunch(options.dshHome, options.note, 'desktop')
    await enableDesktopConnectorsByDefault(options.dshHome, options.note)
    await seedOwndshProfileInsert(join(options.dshHome, 'profiles', 'desktop'))
  })
}
