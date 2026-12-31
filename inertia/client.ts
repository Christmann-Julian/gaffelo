import { registry } from '@generated/registry'
import { createTuyau } from '@tuyau/core/client'

/** Changing the language loads the page again. It never changes in between */
const LOCALE = window.location.pathname.split('/')[1] === 'en' ? 'en' : 'fr'

/** Adds the language to an address: "/cours" gives "/en/cours" */
export function localPath(path: string) {
  return `/${LOCALE}${path === '/' ? '' : path}`
}

const routes = Object.fromEntries(
  Object.entries(registry.routes).map(([name, route]) => [
    name,
    {
      ...route,
      pattern: localPath(route.pattern),
      tokens: [[0, LOCALE], ...route.tokens.filter(([, value]) => value !== '/')],
    },
  ])
) as unknown as typeof registry.routes

export const client = createTuyau({
  baseUrl: '/',
  registry: { ...registry, routes },
})

export const urlFor = client.urlFor
