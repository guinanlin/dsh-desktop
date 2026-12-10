import { describe, expect, it, vi } from 'vitest'
import { contextWithoutLoaderEntry, enterpriseRouteConfig, syncEnterpriseRoutes } from '../packages/owndsh-plugin/lib/enterprise-routes.js'

const LOADER_ENTRY = Symbol.for('cordis.entry')

function host() {
  const parent = { extend() { return Object.create(this) } }
  parent[LOADER_ENTRY] = { options: { id: 'owndsh' } }
  return parent
}

function fiber() {
  const started = Promise.resolve()
  return Object.assign(started, { update: vi.fn(async () => {}), dispose: vi.fn(async () => {}) })
}

describe('OwnDsh enterprise model routes', () => {
  it('registers each remote profile on the shared adapter without the OwnDsh settings entry', async () => {
    const parent = host()
    const detached = contextWithoutLoaderEntry(parent)
    expect(detached[LOADER_ENTRY]).toBeUndefined()
    expect(parent[LOADER_ENTRY].options.id).toBe('owndsh')
    const plugin = { apply() {} }
    const routes = new Map()
    const created = []
    detached.plugin = (target, config) => {
      created.push({ target, config, entry: detached[LOADER_ENTRY] })
      return fiber()
    }
    const profiles = {
      'enterprise-openai-completions': {
        api: 'openai-completions',
        baseURL: 'http://127.0.0.1:9/enterprise/proxy/v1',
        displayName: '企业模型 · Chat Completions',
        headers: { authorization: 'Bearer secret' },
        models: [{ id: 'ctyun-deepseek', name: 'DeepSeek', input: ['text'] }]
      }
    }
    await syncEnterpriseRoutes(detached, plugin, routes, profiles)
    expect(created).toEqual([{
      target: plugin,
      entry: undefined,
      config: enterpriseRouteConfig('enterprise-openai-completions', profiles['enterprise-openai-completions'])
    }])
    const existing = routes.get('enterprise-openai-completions')
    await syncEnterpriseRoutes(detached, plugin, routes, {
      ...profiles,
      'enterprise-openai-completions': { ...profiles['enterprise-openai-completions'], displayName: '企业模型' }
    })
    expect(created).toHaveLength(1)
    expect(existing.update).toHaveBeenCalledWith(expect.objectContaining({ displayName: '企业模型' }), true)
    await syncEnterpriseRoutes(detached, plugin, routes, {})
    expect(existing.dispose).toHaveBeenCalledTimes(1)
    expect(routes.size).toBe(0)
  })
})
