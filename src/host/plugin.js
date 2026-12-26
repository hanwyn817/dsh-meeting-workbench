import { SyncService } from './sync.js'
import { MeetingStore } from './store.js'
import { createApiHandler } from './api.js'

/**
 * Host half of 会议工作台. The same local HTTP surface is the single operation
 * implementation used by the browser page. It is authenticated by DSH's
 * `webserver` default "required" policy and same-origin browser credentials.
 */
export async function apply(ctx, config = {}) {
  const store = new MeetingStore(ctx, config)
  await store.init()
  store.sync = new SyncService(store, ctx)
  ctx.effect(() => store.sync.start(), 'meeting-workbench.sync')
  ctx.effect(() => store.snapshots.start(), 'meeting-workbench.snapshots')
  const handler = createApiHandler(store, ctx)
  const route = {
    kind: 'prefix',
    path: '/meeting-workbench/api',
    handler,
    // Default 'required' is intentional: credentials and meeting content are
    // never exposed on an anonymous route.
  }
  const web = ctx.get?.('webServer')
  if (web?.register) {
    ctx.effect(() => web.register(route), 'meeting-workbench.api')
  } else if (ctx.inject) {
    ctx.inject(['webServer'], (child) => {
      child.effect(() => child.webServer.register(route), 'meeting-workbench.api')
    })
  } else {
    ctx.logger?.warn?.('meeting-workbench: webServer service is unavailable; Host API is not registered')
  }
}
