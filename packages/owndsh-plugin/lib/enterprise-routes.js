// Mount OwnDsh models on the already running llm-pi-ai adapter.
// A second full adapter redeclares every catalog provider and is rejected,
// which leaves the conversation picker with only the local routes.
// These rows stay out of the profile patch: the bearer lives on the
// in-memory provider config, and the row has no loader entry so the models
// page does not treat the OwnDsh settings document as a provider profile.

const LOADER_ENTRY = Symbol.for('cordis.entry')

export function enterpriseRouteConfig(id, profile) {
  return { provider: id, ...profile }
}

export function contextWithoutLoaderEntry(ctx) {
  const host = ctx.extend()
  host[LOADER_ENTRY] = undefined
  return host
}

export async function syncEnterpriseRoutes(host, plugin, routes, profiles) {
  const nextIds = new Set(Object.keys(profiles))
  for (const [id, fiber] of routes) {
    if (nextIds.has(id)) continue
    routes.delete(id)
    await fiber.dispose()
  }
  for (const [id, profile] of Object.entries(profiles)) {
    const config = enterpriseRouteConfig(id, profile)
    const existing = routes.get(id)
    if (existing === undefined) {
      const fiber = host.plugin(plugin, config)
      try {
        await fiber
      } catch (error) {
        await fiber.dispose?.()
        throw error
      }
      routes.set(id, fiber)
      continue
    }
    await existing
    await existing.update(config, true)
  }
}
