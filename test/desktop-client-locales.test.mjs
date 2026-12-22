// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import { resolve } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

beforeEach(() => { globalThis.IS_REACT_ACT_ENVIRONMENT = true })
afterEach(() => {
  document.body.replaceChildren()
  delete window.dshDesktop
  delete globalThis.IS_REACT_ACT_ENVIRONMENT
  vi.restoreAllMocks()
})

it('uses Harness locale for every desktop client action and keeps registrations disposable', async () => {
  const source = await readFile(resolve('packages/dsh-desktop-client-ui/client.js'), 'utf8')
  let definition
  let active = 'ja'
  const dictionaries = new Map()
  const registrations = []
  const effects = []
  const confirm = vi.fn(() => false)
  vm.runInNewContext(source, {
    document: { getElementById: () => true, documentElement: { get lang() { throw new Error('DOM language must not be read') } } },
    window: { __ModuleLoader__: { load: (value) => { definition = value } }, dshDesktop: { openInFinder: vi.fn() }, confirm }
  })
  const plugin = definition.factory((id) => {
    if (id === 'react') return {
      createElement: (type, props, ...children) => ({ type, props, children }),
      useState: (initial) => [initial, vi.fn()]
    }
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return { MenuItemButton: 'menu-item' }
    throw new Error(id)
  })
  plugin.apply({
    effect: (setup) => { const dispose = setup(); if (dispose) effects.push(dispose) },
    locale: {
      register: (ns, messages) => { dictionaries.set(ns, messages); return () => dictionaries.delete(ns) },
      bind: (ns) => (key, params = {}) => {
        const messages = dictionaries.get(ns)
        const value = messages?.[active]?.[key] ?? messages?.en?.[key]
        if (!value) throw new Error(`Missing ${ns}:${active}:${key}`)
        return value.replace(/\{(\w+)\}/g, (match, name) => name in params ? String(params[name]) : match)
      }
    },
    slots: {
      inject: (_name, callback) => { const result = callback(); if (result?.[Symbol.iterator]) for (const _entry of result) void _entry; return result },
      register: (config, component) => { registrations.push({ config, component }); return () => {} }
    }
  })
  for (const messages of dictionaries.values()) {
    expect(Object.keys(messages).sort()).toEqual(['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh'])
    for (const entries of Object.values(messages)) {
      expect(Object.keys(entries).sort()).toEqual(Object.keys(messages.en ?? {}).sort())
      for (const [key, value] of Object.entries(entries)) {
        expect(value.trim()).not.toBe('')
        expect(value.match(/\{\w+\}/g) ?? []).toEqual(messages.en?.[key]?.match(/\{\w+\}/g) ?? [])
      }
    }
  }
  const deletion = registrations.find(item => item.config.id === 'desktop-delete-session')
  const injected = deletion.config.inject()
  const sessionProps = { ...injected, sessionId: 'session', displayTitle: '<My session>', useMenuOpenState: () => [true, vi.fn()] }
  const japanese = deletion.component(sessionProps)
  expect(japanese.children).toContain('セッションを完全に削除')
  japanese.props.onSelect()
  expect(confirm).toHaveBeenCalledWith(expect.stringContaining('<My session>'))
  expect(confirm).toHaveBeenCalledWith(expect.not.stringContaining('{title}'))
  active = 'fr'
  expect(deletion.component(sessionProps).children).toContain('Supprimer définitivement la session')
  const unread = registrations.find(item => item.config.id === 'desktop-unread-session')
  expect(unread.component({ ...unread.config.inject(), unread: false, useMenuOpenState: () => [true, vi.fn()] }).children).toContain('Marquer comme non lu')
  for (const dispose of effects) dispose()
  expect(dictionaries.size).toBe(0)
})

async function mountUtilities(bridge) {
  const source = await readFile(resolve('packages/dsh-desktop-client-ui/client.js'), 'utf8')
  let definition
  let active = 'zh'
  const dictionaries = new Map()
  const effects = []
  let registration
  window.dshDesktop = bridge
  vm.runInNewContext(source, {
    document,
    window: { dshDesktop: bridge, __ModuleLoader__: { load: value => { definition = value } } },
    Error
  })
  const plugin = definition.factory(id => {
    if (id === 'react') return React
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return { Tooltip: ({ children }) => children }
    throw new Error(id)
  })
  plugin.apply({
    effect: setup => { const cleanup = setup(); if (cleanup) effects.push(cleanup) },
    locale: {
      register: (ns, messages) => { dictionaries.set(ns, messages); return () => dictionaries.delete(ns) },
      // Like Harness bind(), this function identity stays stable across switches.
      bind: ns => (key, params = {}) => {
        const template = dictionaries.get(ns)?.[active]?.[key] ?? dictionaries.get(ns)?.en?.[key]
        if (!template) throw new Error(`Missing ${ns}:${active}:${key}`)
        return template.replace(/\{(\w+)\}/g, (match, name) => name in params ? String(params[name]) : match)
      }
    },
    slots: {
      inject: (_name, callback) => { const result = callback(); if (result?.[Symbol.iterator]) for (const _entry of result) void _entry; return result },
      register: (config, component) => {
        if (config.id === 'desktop-utilities') registration = { config, component }
        return () => {}
      }
    }
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  const props = { ...registration.config.inject(), wide: true }
  const render = () => root.render(React.createElement(registration.component, props))
  await act(async () => { render() })
  let disposed = false
  return {
    container,
    async language(locale) { active = locale; await act(async () => { render() }) },
    async clickRepair() {
      await act(async () => { container.querySelector('[data-dsh-repair-entry]').click() })
    },
    async dispose() {
      if (disposed) return
      disposed = true
      await act(async () => { root.unmount() })
      for (const cleanup of effects.reverse()) cleanup()
      container.remove()
      expect(dictionaries.size).toBe(0)
    }
  }
}

it('retranslates status and ok-false internal errors with a stable Harness translator', async () => {
  const unsubscribe = vi.fn()
  const bridge = {
    getMobileStatus: vi.fn(async () => { throw new Error('status transport unavailable') }),
    onMobileStatus: vi.fn(() => unsubscribe),
    openRepairAgent: vi.fn(async () => ({ ok: false })),
    openMobilePairing: vi.fn(async () => {})
  }
  const view = await mountUtilities(bridge)
  try {
    expect(view.container.querySelector('[role=alert]').textContent).toBe('无法读取手机连接状态')
    await view.language('ja')
    expect(view.container.querySelector('[role=alert]').textContent).toBe('接続状態を取得できません。')
    expect(bridge.getMobileStatus).toHaveBeenCalledTimes(1)
    expect(bridge.onMobileStatus).toHaveBeenCalledTimes(1)
    await view.clickRepair()
    expect(view.container.querySelector('[role=alert]').textContent).toBe('修復を開けません。もう一度お試しください。')
    await view.language('fr')
    expect(view.container.querySelector('[role=alert]').textContent).toBe('Impossible d’ouvrir la réparation. Réessayez.')
  } finally { await view.dispose() }
  expect(unsubscribe).toHaveBeenCalledTimes(1)
})

it('keeps rejected and returned external diagnostics verbatim after switching language', async () => {
  const bridge = {
    getMobileStatus: vi.fn(async () => ({ connected: false })),
    openRepairAgent: vi.fn()
      .mockRejectedValueOnce(new Error('EACCES: diagnostic <raw>'))
      .mockResolvedValueOnce({ ok: false, error: 'backend diagnostic / original' })
  }
  const view = await mountUtilities(bridge)
  try {
    await view.clickRepair()
    expect(view.container.querySelector('[role=alert]').textContent).toBe('EACCES: diagnostic <raw>')
    await view.language('ja')
    expect(view.container.querySelector('[role=alert]').textContent).toBe('EACCES: diagnostic <raw>')
    expect(view.container.querySelector('[role=alert]').children).toHaveLength(0)
    await view.clickRepair()
    await view.language('de')
    expect(view.container.querySelector('[role=alert]').textContent).toBe('backend diagnostic / original')
  } finally { await view.dispose() }
})

it('lists DtyDsh remote models in the model settings footer and keeps local setup available', async () => {
  const source = await readFile(resolve('packages/dsh-desktop-client-ui/client.js'), 'utf8')
  let definition
  const dictionaries = new Map()
  let registration
  const bootstrap = {
    data: {
      models: [
        { alias: 'local-only', name: '不应来自这份响应以外', apiProtocol: 'openai-completions', isDefault: false },
        { alias: 'enterprise/default', name: 'DeepSeek V3（企业默认）', apiProtocol: 'anthropic-messages', isDefault: true },
        { alias: 'qwen-enterprise', name: 'Qwen', apiProtocol: 'openai-completions', isDefault: false }
      ]
    }
  }
  const fetch = vi.fn(async () => ({ ok: true, json: async () => bootstrap }))
  vm.runInNewContext(source, {
    document,
    fetch,
    setInterval,
    clearInterval,
    window: { __ModuleLoader__: { load: value => { definition = value } } },
    Error
  })
  const plugin = definition.factory(id => {
    if (id === 'react') return React
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return {}
    throw new Error(id)
  })
  plugin.apply({
    effect: setup => setup(),
    locale: {
      register: (ns, messages) => { dictionaries.set(ns, messages); return () => {} },
      bind: ns => key => dictionaries.get(ns)?.zh?.[key] ?? key
    },
    slots: {
      inject: (_name, callback) => callback(),
      register: (config, component) => {
        if (config.id === 'owndsh-remote-models') registration = { config, component }
        return () => {}
      }
    }
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => { root.render(React.createElement(registration.component, registration.config.inject())) })
  expect(fetch).toHaveBeenCalledWith('/enterprise/api/v1/local/refresh', expect.objectContaining({ method: 'POST', body: '{}' }))
  expect(fetch).toHaveBeenCalledWith('/enterprise/api/v1/local/bootstrap', expect.objectContaining({ cache: 'no-store' }))
  expect(container.querySelector('h3').textContent).toBe('DtyDsh 远端模型')
  expect(container.querySelector('[data-remote-models-refresh]').textContent).toBe('刷新')
  expect(container.querySelector('p').textContent).toContain('自行配置的本地模型')
  const names = [...container.querySelectorAll('[data-model-name]')].map(node => node.textContent)
  expect(names[0]).toBe('DeepSeek V3（企业默认）')
  expect(names).toEqual(expect.arrayContaining(['Qwen', '不应来自这份响应以外']))
  expect(container.querySelector('[data-model-default]').textContent).toBe('默认')
  expect(container.querySelector('[data-model-alias]').textContent).toBe('enterprise/default')
  await act(async () => { root.unmount() })
  container.remove()
})

it('explains that local models stay available when DtyDsh has no remote catalog', async () => {
  const source = await readFile(resolve('packages/dsh-desktop-client-ui/client.js'), 'utf8')
  let definition
  const dictionaries = new Map()
  let registration
  vm.runInNewContext(source, {
    document,
    fetch: vi.fn(async () => ({ ok: true, json: async () => ({ data: null }) })),
    setInterval,
    clearInterval,
    window: { __ModuleLoader__: { load: value => { definition = value } } },
    Error
  })
  const plugin = definition.factory(id => {
    if (id === 'react') return React
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return {}
    throw new Error(id)
  })
  plugin.apply({
    effect: setup => setup(),
    locale: {
      register: (ns, messages) => { dictionaries.set(ns, messages); return () => {} },
      bind: ns => key => dictionaries.get(ns)?.zh?.[key] ?? key
    },
    slots: {
      inject: (_name, callback) => callback(),
      register: (config, component) => {
        if (config.id === 'owndsh-remote-models') registration = { config, component }
        return () => {}
      }
    }
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => { root.render(React.createElement(registration.component, registration.config.inject())) })
  expect(container.querySelector('[role=status]').textContent).toContain('本地模型仍可单独配置')
  expect(container.querySelector('[data-model-name]')).toBeNull()
  await act(async () => { root.unmount() })
  container.remove()
})

it('reloads DtyDsh remote models after the settings refresh action', async () => {
  const source = await readFile(resolve('packages/dsh-desktop-client-ui/client.js'), 'utf8')
  let definition
  const dictionaries = new Map()
  let registration
  let refreshCount = 0
  const catalog = [
    { alias: 'ctyun-deepseek-v4.1-flash-new-c2124523868552822785', name: 'ctyun-deepseek-v4.1-flash-new-c2124523868552822785', apiProtocol: 'openai-completions', isDefault: true }
  ]
  const fetch = vi.fn(async (url) => {
    if (String(url).endsWith('/refresh')) {
      refreshCount += 1
      if (refreshCount >= 2) {
        catalog.push({ alias: 'ctyun-deepseek-v4.2', name: 'DeepSeek V4.2', apiProtocol: 'openai-completions', isDefault: false })
      }
      return { ok: true, json: async () => ({ data: { state: 'READY' } }) }
    }
    return { ok: true, json: async () => ({ data: { models: catalog.map(model => ({ ...model })) } }) }
  })
  vm.runInNewContext(source, {
    document,
    fetch,
    setInterval,
    clearInterval,
    window: { __ModuleLoader__: { load: value => { definition = value } } },
    Error
  })
  const plugin = definition.factory(id => {
    if (id === 'react') return React
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return {}
    throw new Error(id)
  })
  plugin.apply({
    effect: setup => setup(),
    locale: {
      register: (ns, messages) => { dictionaries.set(ns, messages); return () => {} },
      bind: ns => key => dictionaries.get(ns)?.zh?.[key] ?? key
    },
    slots: {
      inject: (_name, callback) => callback(),
      register: (config, component) => {
        if (config.id === 'owndsh-remote-models') registration = { config, component }
        return () => {}
      }
    }
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => { root.render(React.createElement(registration.component, registration.config.inject())) })
  expect([...container.querySelectorAll('[data-model-name]')].map(node => node.textContent)).toEqual([
    'ctyun-deepseek-v4.1-flash-new-c2124523868552822785'
  ])
  await act(async () => { container.querySelector('[data-remote-models-refresh]').click() })
  expect(refreshCount).toBe(2)
  expect([...container.querySelectorAll('[data-model-name]')].map(node => node.textContent)).toEqual([
    'ctyun-deepseek-v4.1-flash-new-c2124523868552822785',
    'DeepSeek V4.2'
  ])
  await act(async () => { root.unmount() })
  container.remove()
})

it('reports a failed refresh when Host returns an enterprise error status', async () => {
  const source = await readFile(resolve('packages/dsh-desktop-client-ui/client.js'), 'utf8')
  let definition
  const dictionaries = new Map()
  let registration
  let refreshCount = 0
  const fetch = vi.fn(async (url) => {
    if (String(url).endsWith('/refresh')) {
      refreshCount += 1
      return {
        ok: true,
        json: async () => ({
          data: refreshCount === 1
            ? { state: 'READY' }
            : { state: 'REFRESHING', errorCode: 'ENT_PLATFORM_UNAVAILABLE' }
        })
      }
    }
    return {
      ok: true,
      json: async () => ({
        data: {
          models: [{ alias: 'enterprise/default', name: 'DeepSeek V3（企业默认）', apiProtocol: 'anthropic-messages', isDefault: true }]
        }
      })
    }
  })
  vm.runInNewContext(source, {
    document,
    fetch,
    setInterval,
    clearInterval,
    window: { __ModuleLoader__: { load: value => { definition = value } } },
    Error
  })
  const plugin = definition.factory(id => {
    if (id === 'react') return React
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return {}
    throw new Error(id)
  })
  plugin.apply({
    effect: setup => setup(),
    locale: {
      register: (ns, messages) => { dictionaries.set(ns, messages); return () => {} },
      bind: ns => key => dictionaries.get(ns)?.zh?.[key] ?? key
    },
    slots: {
      inject: (_name, callback) => callback(),
      register: (config, component) => {
        if (config.id === 'owndsh-remote-models') registration = { config, component }
        return () => {}
      }
    }
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => { root.render(React.createElement(registration.component, registration.config.inject())) })
  expect(container.querySelector('[data-model-name]').textContent).toBe('DeepSeek V3（企业默认）')
  await act(async () => { container.querySelector('[data-remote-models-refresh]').click() })
  expect(container.querySelector('[role=alert]').textContent).toBe('刷新失败，请重试')
  expect(container.querySelector('[data-model-name]').textContent).toBe('DeepSeek V3（企业默认）')
  await act(async () => { root.unmount() })
  container.remove()
})

it('keeps the current remote model list and reports a failed refresh', async () => {
  const source = await readFile(resolve('packages/dsh-desktop-client-ui/client.js'), 'utf8')
  let definition
  const dictionaries = new Map()
  let registration
  let refreshCount = 0
  const fetch = vi.fn(async (url) => {
    if (String(url).endsWith('/refresh')) {
      refreshCount += 1
      return { ok: refreshCount === 1, json: async () => ({ data: { state: 'READY' } }) }
    }
    return {
      ok: true,
      json: async () => ({
        data: {
          models: [{ alias: 'enterprise/default', name: 'DeepSeek V3（企业默认）', apiProtocol: 'anthropic-messages', isDefault: true }]
        }
      })
    }
  })
  vm.runInNewContext(source, {
    document,
    fetch,
    setInterval,
    clearInterval,
    window: { __ModuleLoader__: { load: value => { definition = value } } },
    Error
  })
  const plugin = definition.factory(id => {
    if (id === 'react') return React
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return {}
    throw new Error(id)
  })
  plugin.apply({
    effect: setup => setup(),
    locale: {
      register: (ns, messages) => { dictionaries.set(ns, messages); return () => {} },
      bind: ns => key => dictionaries.get(ns)?.zh?.[key] ?? key
    },
    slots: {
      inject: (_name, callback) => callback(),
      register: (config, component) => {
        if (config.id === 'owndsh-remote-models') registration = { config, component }
        return () => {}
      }
    }
  })
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => { root.render(React.createElement(registration.component, registration.config.inject())) })
  expect(container.querySelector('[data-model-name]').textContent).toBe('DeepSeek V3（企业默认）')
  await act(async () => { container.querySelector('[data-remote-models-refresh]').click() })
  expect(container.querySelector('[role=alert]').textContent).toBe('刷新失败，请重试')
  expect(container.querySelector('[data-model-name]').textContent).toBe('DeepSeek V3（企业默认）')
  await act(async () => { root.unmount() })
  container.remove()
})

it('ignores pending status and operation outcomes after unmount and unsubscribes', async () => {
  let rejectStatus
  let resolveOperation
  const status = new Promise((_resolve, reject) => { rejectStatus = reject })
  const operation = new Promise(resolve => { resolveOperation = resolve })
  const unsubscribe = vi.fn()
  const view = await mountUtilities({
    getMobileStatus: () => status,
    onMobileStatus: () => unsubscribe,
    openRepairAgent: () => operation
  })
  await view.clickRepair()
  expect(view.container.querySelector('[data-dsh-repair-entry]').disabled).toBe(true)
  await view.dispose()
  await act(async () => {
    rejectStatus(new Error('late status failure'))
    resolveOperation({ ok: false })
  })
  expect(unsubscribe).toHaveBeenCalledTimes(1)
  expect(document.querySelector('[data-dsh-utility-error]')).toBeNull()
})
