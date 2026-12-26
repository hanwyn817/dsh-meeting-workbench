import assert from 'node:assert/strict'
import os from 'node:os'
import vm from 'node:vm'
import fs from 'node:fs/promises'
import path from 'node:path'
import { randomBytes, randomUUID } from 'node:crypto'
import { MeetingStore } from '../src/host/store.js'
import { knowledgeRequest } from '../src/host/knowledge.js'
import { synchronize } from '../src/host/sync-engine.js'
import { Dav, seal, unseal, derive } from '../src/host/webdav.js'
import { SyncService } from '../src/host/sync.js'

const root = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-sync-'))
const key = randomBytes(32)
const files = new Map()
let writes = 0
const dav = {
  root: 'test',
  async list() { return [...files.keys()].filter(k => k.includes('/devices/')).map(k => path.basename(k, '.bin')) },
  async request(method, name, body, headers) {
    if (method === 'PUT') {
      if (files.has(name)) assert.equal(headers['If-Match'], 'tag')
      files.set(name, body)
      writes++
    } else {
      assert.ok(files.has(name))
      return { data: files.get(name), etag: 'tag' }
    }
  },
}
async function device() {
  const id = randomUUID()
  const s = new MeetingStore({}, { dataDir: path.join(root, id) })
  await s.init()
  s.syncNow = () => synchronize(s, dav, key, id)
  return s
}
const original = globalThis.fetch
try {
  const cipher = seal(key, 'a', { text: 'sensitive' })
  assert.throws(() => unseal(key, 'b', cipher))
  cipher[15] ^= 1
  assert.throws(() => unseal(key, 'a', cipher))
  const a = await device(), b = await device()
  const m = await a.createMeeting({ title: 'sensitive', materials: [{ name: 'demo', path: '/private/secret' }] })
  const id = m.id
  await a.saveMeeting({ ...m, followUps: [{ id: 'follow', title: 'review', completed: false }] })
  const lib = await knowledgeRequest(a, 'knowledge.save', { revision: 0, record: { title: 'sensitive', date: '2026-05-01', body: 'text' } })
  const tpl = await a.uploadTemplate({ name: 'sensitive', base64: (await fs.readFile(new URL('../assets/generic-template.dotx', import.meta.url))).toString('base64') })
  assert.equal((await a.syncNow()).uploaded, 3)
  for (const [name, bytes] of files) {
    assert.ok(!bytes.includes('sensitive'))
    assert.ok(!JSON.stringify(unseal(key, name.slice(5), bytes)).includes('/private/secret'))
  }
  await assert.rejects(synchronize(b, dav, randomBytes(32), randomUUID()), /加密口令/)
  assert.equal(b.meetings.size, 0)
  assert.equal((await b.syncNow()).applied, 3)
  assert.equal(b.allFollowUps()[0].title, 'review')
  assert.equal((await knowledgeRequest(b, 'knowledge.list')).records[0].title, m.title)
  assert.equal(b.workspace.templates[0].id, tpl.template.id)
  const count = writes
  await a.syncNow()
  await b.syncNow()
  assert.equal(writes, count)
  const edit = (s, title) => s.saveMeeting({ ...s.getMeeting(id), title })
  await edit(b, 'remote')
  await b.syncNow()
  const latest = [...files.keys()].filter(k => k.includes('/objects/')).at(-1)
  files.get(latest)[2] ^= 1
  await assert.rejects(a.syncNow(), /加密口令/)
  assert.equal(a.getMeeting(id).title, 'sensitive')
  files.get(latest)[2] ^= 1
  await a.syncNow()
  assert.equal(a.getMeeting(id).title, 'remote')
  assert.equal(a.getMeeting(id).materials[0].path, '/private/secret')
  await edit(a, 'office')
  await edit(b, 'home')
  await a.syncNow()
  assert.equal((await b.syncNow()).conflicts, 1)
  await a.syncNow()
  await b.syncNow()
  for (const s of [a, b]) {
    assert.deepEqual([...s.meetings.values()].map(row => row.title.replace('【同步冲突】', '')).sort(), ['home', 'office'])
    assert.equal((await s.syncNow()).uploaded, 0)
  }
  await a.deleteMeeting(id)
  await a.syncNow()
  await b.syncNow()
  assert.ok(b.getMeeting(id).deletedAt)
  await b.restoreMeeting(id)
  await b.syncNow()
  await a.syncNow()
  assert.equal(a.getMeeting(id).deletedAt, null)
  await a.deleteMeeting(id)
  await a.purgeMeeting(id)
  await a.deleteTemplate(tpl.template.id)
  await knowledgeRequest(a, 'knowledge.delete', { revision: lib.revision, id: lib.selected })
  await a.syncNow()
  await b.syncNow()
  assert.ok(!b.meetings.has(id))
  assert.equal(b.workspace.templates.length, 0)
  assert.equal((await knowledgeRequest(b, 'knowledge.list')).records.length, 0)
  await b.syncNow()
  files.delete((await dav.list()).map(id => 'test/devices/' + id + '.bin')[0])
  await assert.rejects(a.syncNow(), /缺失/)
  console.log('PASS encrypted two-device sync, conflicts, tampering, deletes, restores and rollback protection')

  files.clear()
  const large = await device(), other = await device()
  for (let i = 0; i < 36; i++) await large.createMeeting({ title: 'batch' + i })
  assert.equal((await large.syncNow()).pending, 4)
  assert.equal((await large.syncNow()).pending, 0)
  assert.equal((await other.syncNow()).pending, 4)
  assert.equal((await other.syncNow()).pending, 0)
  assert.equal(other.meetings.size, 36)
  assert.equal((await other.syncNow()).uploaded, 0)
  const first = [...large.meetings.values()][0]
  await large.saveMeeting({ ...first, title: 'server update' })
  await large.syncNow()
  const racing = { ...dav, async request(method, name, ...args) {
    if (method === 'GET' && name.includes('/objects/'))
      await other.saveMeeting({ ...other.getMeeting(first.id), title: 'typing locally' })
    return dav.request(method, name, ...args)
  } }
  await assert.rejects(synchronize(other, racing, key, path.basename(other.dataDir)), /本机修改/)
  assert.equal(other.getMeeting(first.id).title, 'typing locally')
  assert.equal((await other.syncNow()).conflicts, 1)
  console.log('PASS resumable batches and local edits during transfer')

  const c = await device()
  let record
  const service = new SyncService(c, { credentials: {
    readRecord: async () => record, modifyRecord: async (_, fn) => { record = await fn() },
  } })
  const account = 'test@example.invalid', secret = 'mock-password', phrase = 'independent test passphrase'
  globalThis.fetch = async (url, options) => {
    assert.equal(options.redirect, 'error')
    assert.equal(new URL(url).hostname, 'dav.jianguoyun.com')
    if (options.method === 'PROPFIND') return new Response('<d:multistatus><d:href>/dav/MeetingWorkbench/devices/</d:href></d:multistatus>', { status: 207 })
    assert.equal(options.method, 'PUT')
    return new Response(null, { status: 201 })
  }
  await assert.rejects(service.dispatch('sync.configure', { account, secret, phrase, confirm: 'no' }))
  const result = await service.dispatch('sync.configure', { account, secret, phrase, confirm: phrase })
  assert.equal(result.enabled, true)
  assert.equal(record.payload.key, (await derive(account, phrase)).toString('base64'))
  for (const token of [phrase, secret, record.payload.key]) assert.ok(!JSON.stringify(result).includes(token))
  assert.ok(!JSON.stringify(record).includes(phrase))
  await service.dispatch('sync.disable')
  globalThis.fetch = async () => { throw new Error(secret) }
  await service.dispatch('sync.auto')
  await assert.rejects(new Dav({ account, secret }).test(), e => !e.message.includes(secret))
  console.log('PASS WebDAV settings, key derivation, credential isolation and pause')
} finally {
  globalThis.fetch = original
  await fs.rm(root, { recursive: true, force: true })
}

const source = await fs.readFile(new URL('../src/client/70-settings-import.js', import.meta.url), 'utf8')
const element = (...args) => args
const render = vm.runInNewContext(source + '\nSettingsView', {
  useState: init => [typeof init === 'function' ? init() : init, () => {}],
  useRef: () => ({}), useLayoutEffect() {}, D: element, h: element, Btn: element, Span: element,
  Field: 'Field', Icon: 'Icon', Button: 'Button', Notice: 'Notice', Fragment: 'Fragment',
})
const page = JSON.stringify(render({ workspace: { settings: {} }, coremail: {}, initialSection: 'sync',
  sync: { enabled: true, account: 'test@example.invalid', last: { at: 1, pending: 3, conflicts: 2 } } }))
for (const text of ['立即同步', '暂停', '更换目录', '更换账户', '解除绑定', '测试连接', '更新并同步', '还有 3 项', '发现 2 项']) assert.ok(page.includes(text))
assert.equal(page.match(/"type":"password"/g).length, 3)
const unbound = JSON.stringify(render({ workspace: { settings: {} }, coremail: {}, initialSection: 'sync', sync: {} }))
for (const text of ['以本地为准', '以云端为准', '合并两端数据', '启用并同步']) assert.ok(unbound.includes(text))
assert.ok(!unbound.includes('解除绑定'))
const controls = JSON.parse(unbound).flat(Infinity)
assert.equal(controls.find(field => field?.['aria-label'] === '首次同步方式')?.value, 'local')
assert.equal(controls.find(field => field?.['aria-label'] === '云端目录名称')?.value, 'MeetingWorkbench')
console.log('PASS sync settings render, binding actions, migration modes and masked fields')

// Nutstore's first-run lookup returns 409 for an absent ancestor, and 404
// when only the last component is missing. A known workspace must not reset.
{
  const client = new Dav({ account: 'test@example.invalid', secret: 'mock' })
  const root = client.root
  const folders = new Set()
  const created = []
  let race = false
  globalThis.fetch = async (url, { method, headers }) => {
    const name = new URL(url).pathname.slice('/dav/'.length).replace(/\/$/, '')
    const parent = name.split('/').slice(0, -1).join('/')
    if (parent && !folders.has(parent)) return new Response('AncestorsNotFound', { status: 409 })
    if (method === 'MKCOL') {
      created.push(name)
      folders.add(name)
      return new Response(null, { status: race ? 409 : 201 })
    }
    assert.equal(method, 'PROPFIND')
    if (!folders.has(name)) return new Response(null, { status: 404 })
    return new Response('<d:multistatus><d:response><d:href>/dav/' + name + '/</d:href></d:response></d:multistatus>', { status: 207 })
  }
  try {
    await assert.rejects(client.list(false), /目录缺失/)
    assert.equal(created.length, 0)
    assert.deepEqual(await client.list(true), [])
    assert.deepEqual(created, [root, root + '/objects', root + '/devices'])
    assert.deepEqual(await client.list(true), [])
    assert.equal(created.length, 3)
    folders.delete(root + '/objects')
    race = true
    assert.deepEqual(await client.list(true), [])
    assert.equal(created.length, 4)
    assert.equal(created.at(-1), root + '/objects')
    globalThis.fetch = async () => new Response(null, { status: 409 })
    await assert.rejects(client.request('PUT', root + '/objects/example.bin', Buffer.from('test')), /409/)
    console.log('PASS Nutstore missing ancestor, partial initialization, concurrent creation and write conflicts')
  } finally { globalThis.fetch = original }
}

{
  const app = await fs.readFile(new URL('../src/client/80-app.js', import.meta.url), 'utf8')
  const toolbar = app.slice(app.indexOf("sync.enabled && h(Button, { key: 'sync'"), app.indexOf("h(Button, { key: 'new'"))
  assert.match(toolbar, /onClick: syncNow/)
  assert.match(toolbar, /立即同步/)
  assert.match(toolbar, /disabled: syncing/)
  assert.doesNotMatch(toolbar, /navigate\(/)
  const steps = [], notices = []
  const env = {
    sync: { enabled: true }, manualSync: { current: false }, lastAppliedSync: { current: 0 },
    viewRef: { current: { page: 'meeting' } },
    setSending: value => steps.push(value), setSync() {},
    flushActive: async () => steps.push('meeting'), flushFollowupEdits: async () => steps.push('followups'),
    mwApi: async method => { steps.push(method); return { last: { at: 1, uploaded: 1, applied: 1, pending: 2, conflicts: 1 } } },
    refreshDataStable: async () => steps.push('refresh'),
    notify: text => notices.push(text), errorMessage: e => e.message,
  }
  const click = vm.runInNewContext(app.slice(app.indexOf('  async function syncNow()'), app.indexOf('  function discardRecovery()')) + '\nsyncNow', env)
  await Promise.all([click(), click()])
  assert.deepEqual(steps, [true, 'meeting', 'followups', 'sync.run', 'refresh', false])
  assert.match(notices[0], /待续传.*冲突.*重新打开/)
  steps.length = 0
  env.flushActive = async () => { throw Error('保存失败') }
  await click()
  assert.deepEqual(steps, [true, false])
  assert.match(notices[1], /保存失败/)
  console.log('PASS toolbar sync saves first, stays on page, rejects duplicate clicks and stops on save failure')
}
