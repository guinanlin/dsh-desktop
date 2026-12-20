import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { prepareDesktopProfileForHost } from '../../src/main/shell/profile-startup'
import { DesktopBackendController } from '../../src/main/shell/backend/backend-controller'

const deps = vi.hoisted(() => ({ project: vi.fn(), lease: vi.fn() }))
vi.mock('../../src/main/profile/profile-maintenance', () => ({ prepareProfileWithLease: deps.lease }))
vi.mock('../../src/main/profile/generation-launch', () => ({ prepareGenerationsForLaunch: deps.project }))

const homes: string[] = []
const options = async () => {
  const dshHome = await mkdtemp(join(tmpdir(), 'dsh-profile-startup-'))
  homes.push(dshHome)
  await mkdir(join(dshHome, 'profiles', 'desktop'), { recursive: true })
  return { dshHome, safeMode: false, note: vi.fn() }
}

describe('desktop Profile startup', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    deps.lease.mockImplementation(async (_options: unknown, _name: string, run: () => Promise<void>) => run())
    deps.project.mockResolvedValue(undefined)
  })

  afterEach(async () => {
    await Promise.all(homes.splice(0).map(home => rm(home, { recursive: true, force: true })))
  })

  it('skips normal Profile repair and generation preparation entirely in Safe Mode', async () => {
    await prepareDesktopProfileForHost({ ...(await options()), safeMode: true })
    expect(deps.lease).not.toHaveBeenCalled()
    expect(deps.project).not.toHaveBeenCalled()
  })

  it('only projects desktop under its lease', async () => {
    const input = await options()
    await prepareDesktopProfileForHost(input)
    expect(deps.lease).toHaveBeenCalledExactlyOnceWith(input.dshHome, 'desktop', expect.any(Function))
    expect(deps.project).toHaveBeenCalledExactlyOnceWith(input.dshHome, input.note, 'desktop')
  })

  it('preserves generation preparation failures and does not create a Host', async () => {
    const failure = new Error('generation projection failed')
    deps.project.mockRejectedValue(failure)
    const create = vi.fn()
    const backend = new DesktopBackendController(create, () => {})
    await expect(backend.start(async () => prepareDesktopProfileForHost(await options()))).rejects.toThrow(failure)
    expect(deps.lease).toHaveBeenCalledTimes(1)
    expect(create).not.toHaveBeenCalled()
  })
})
