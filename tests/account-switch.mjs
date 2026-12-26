import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { MeetingStore } from '../src/host/store.js'
import { knowledgeRequest } from '../src/host/knowledge.js'
import { SyncService } from '../src/host/sync.js'
import { unseal } from '../src/host/webdav.js'

const root = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-switch-'))
const original = globalThis.fetch
const old = 'old@example.invalid', fresh = 'new@example.invalid', empty = 'unused@example.invalid'
const clouds = new Map([old, fresh, empty].map(account => [account, new Map()]))
const calls = []
let offline = false, failWrite = false
const response = (status, body = null) => new Response(body, { status, headers: { etag: '"tag"' } })
globalThis.fetch = async (url, { method, headers, body }) => {
  const account = Buffer.from(headers.Authorization.slice(6), 'base64').toString().split(':')[0]
  const [folder, ...parts] = new URL(url).pathname.slice(5).split('/')
  const name = parts.join('/')
  calls.push({ account, method, name, folder })
  if (offline && account === old) return response(401)
  const files = clouds.get(!folder || folder === 'MeetingWorkbench' ? account : account + '/' + folder)
  assert.ok(files)
  if (method === 'PROPFIND') {
    const names = [...files.keys()].filter(n => n.startsWith('devices/'))
    const paths = ['devices/', ...names].map(n => '<d:href>/dav/' + folder + '/' + n + '</d:href>')
    return response(207, '<d:multistatus>' + paths.join('') + '</d:multistatus>')
  }
  if (method === 'GET') return files.has(name) ? response(200, files.get(name)) : response(404)
  assert.equal(method, 'PUT')
  if (failWrite) return response(507)
  files.set(name, Buffer.from(body))
  return response(201)
}

async function client() {
  const store = new MeetingStore({}, { dataDir: path.join(root, randomUUID()) })
  await store.init()
  const credentials = {
    readRecord: async () => credentials.record,
    modifyRecord: async (_, update) => { credentials.record = await update(credentials.record) },
    deleteRecord: async () => { credentials.record = undefined },
  }
  const sync = new SyncService(store, { credentials })
  return { store, credentials, sync }
}
const params = (account, mode, previousAccount, phrase = 'random test phrase for ' + account) =>
  ({ account, mode, confirmMode: mode, previousAccount, secret: 'test-app-secret', phrase, confirm: phrase })

try {
  const a = await client()
  const m = await a.store.createMeeting({ title: 'offline notes' })
  await knowledgeRequest(a.store, 'knowledge.save', { revision: 0, record: { title: 'example', date: '2026-12-01', body: 'library' } })
  await a.store.uploadTemplate({ name: 'sample', base64: (await fs.readFile(new URL('../assets/generic-template.dotx', import.meta.url))).toString('base64') })
  await a.sync.dispatch('sync.configure', params(old, 'merge'))
  const initial = a.credentials.record.payload
  const oldCloud = new Map(clouds.get(old))
  offline = true
  await assert.rejects(a.sync.dispatch('sync.run'), /登录失败/)
  await a.store.saveMeeting({ ...a.store.getMeeting(m.id), title: 'local revision' })
  calls.length = 0
  await assert.rejects(a.sync.dispatch('sync.switch', params(empty, 'cloud', old)), /没有可恢复/)
  failWrite = true
  await assert.rejects(a.sync.dispatch('sync.switch', params(fresh, 'local', old)), /507/)
  assert.equal(a.credentials.record.payload.account, old)
  assert.equal(a.store.getMeeting(m.id).title, 'local revision')
  failWrite = false
  const moved = await a.sync.dispatch('sync.switch', params(fresh, 'local', old))
  const current = a.credentials.record.payload
  assert.equal(moved.last.uploaded, 3)
  assert.equal(moved.account, fresh)
  assert.notEqual(current.device, initial.device)
  assert.notEqual(current.key, initial.key)
  assert.ok(calls.every(c => c.account !== old))
  assert.deepEqual(oldCloud, clouds.get(old))
  assert.ok(!JSON.stringify(moved).includes(current.key))
  const backup = path.join(a.store.dataDir, moved.backup)
  for (const file of ['workspace.json', 'meetings/' + m.id + '.json', 'knowledge/records.json', 'templates/' + a.store.workspace.templates[0].fileName])
    await fs.access(path.join(backup, file))
  await assert.rejects(fs.access(path.join(backup, 'backups')))
  for (const [name, bytes] of clouds.get(fresh)) {
    assert.ok(!bytes.includes('local revision'))
    assert.throws(() => unseal(Buffer.from(initial.key, 'base64'), name, bytes))
    unseal(Buffer.from(current.key, 'base64'), name, bytes)
  }
  console.log('PASS unavailable prior account, upload failure, backup, key isolation and complete reupload')

  const b = await client()
  const localOnly = await b.store.createMeeting({ title: 'only on this device' })
  await assert.rejects(b.sync.dispatch('sync.configure', params(fresh, 'local')), /已有同步索引/)
  await assert.rejects(b.sync.dispatch('sync.configure', params(fresh, 'cloud', undefined, 'incorrect passphrase!')), /加密口令/)
  await assert.rejects(b.sync.dispatch('sync.configure', { ...params(fresh, 'cloud'), confirmMode: '' }), /确认数据/)
  assert.equal(b.credentials.record, undefined)
  assert.equal(b.store.meetings.size, 1)
  const blob = [...clouds.get(fresh).keys()].find(n => n.startsWith('objects/'))
  clouds.get(fresh).get(blob)[0] ^= 1
  await assert.rejects(b.sync.dispatch('sync.configure', params(fresh, 'cloud')), /加密口令/)
  assert.ok(b.store.meetings.has(localOnly.id))
  clouds.get(fresh).get(blob)[0] ^= 1
  calls.length = 0
  const restored = await b.sync.dispatch('sync.configure', params(fresh, 'cloud'))
  assert.ok(!calls.some(c => c.method === 'PUT' && c.name.startsWith('objects/')))
  assert.ok(!b.store.meetings.has(localOnly.id))
  assert.equal(b.store.getMeeting(m.id).title, 'local revision')
  await fs.access(path.join(b.store.dataDir, restored.backup, 'meetings', localOnly.id + '.json'))
  assert.equal(b.store.workspace.templates.length, 1)
  assert.equal((await knowledgeRequest(b.store, 'knowledge.list')).records.length, 1)
  assert.equal((await b.sync.dispatch('sync.run')).last.uploaded, 0)
  console.log('PASS reject nonempty target, bad key, missing confirmation and tampering, restore without local uploads')

  const count = calls.length
  await assert.rejects(b.sync.dispatch('sync.unlink', { previousAccount: old }), /已变化/)
  await b.sync.dispatch('sync.unlink', { previousAccount: fresh })
  assert.equal(b.credentials.record, undefined)
  assert.equal(b.sync.cache.size, 0)
  await b.sync.dispatch('sync.auto')
  assert.equal(calls.length, count)
  assert.equal(b.store.getMeeting(m.id).title, 'local revision')
  await b.store.saveMeeting({ ...b.store.getMeeting(m.id), title: 'offline edit' })
  const merged = await b.sync.dispatch('sync.configure', params(fresh, 'merge'))
  assert.equal(merged.last.conflicts, 1)
  assert.deepEqual([...b.store.meetings.values()].map(x => x.title.replace('【同步冲突】', '')).sort(), ['local revision', 'offline edit'])
  console.log('PASS stale requests rejected, offline unlink, no residual auto sync, merge preserves both edits')

  const c = await client()
  const rows = Array.from({ length: 460 }, (_, i) => ({ title: 'demo ' + i, date: '2026-12-12', body: 'large migration test' }))
  await knowledgeRequest(c.store, 'knowledge.import', { revision: 0, rows, actions: rows.map(() => 'add') })
  let progress = await c.sync.dispatch('sync.configure', params(empty, 'local'))
  assert.equal(progress.last.pending, 428)
  for (let i = 0; progress.last.pending && i < 16; i++) progress = await c.sync.dispatch('sync.run')
  assert.equal(progress.last.pending, 0)
  const d = await client()
  const source = await d.store.createMeeting({ title: 'keep until all 460 records are ready' })
  await assert.rejects(d.sync.dispatch('sync.configure', params(empty, 'cloud')), /请求上限/)
  assert.ok(d.store.meetings.has(source.id))
  assert.equal(d.credentials.record, undefined)
  const cache = (await fs.readdir(d.store.backupsDir)).find(n => n.startsWith('.restore-'))
  const dir = path.join(d.store.backupsDir, cache)
  const cached = await fs.readdir(dir)
  assert.ok(cached.length > 400)
  assert.ok(!(await fs.readFile(path.join(dir, cached[0]))).includes('large migration test'))
  await fs.writeFile(path.join(dir, cached[0]), 'corrupt')
  calls.length = 0
  await d.sync.dispatch('sync.configure', params(empty, 'cloud'))
  assert.equal(calls.filter(r => r.method === 'GET' && r.name.startsWith('objects/')).length, 461 - cached.length)
  assert.equal((await knowledgeRequest(d.store, 'knowledge.list')).records.length, 460)
  assert.ok(!d.store.meetings.has(source.id))
  await assert.rejects(fs.access(dir))
  console.log('PASS 460-record upload and restore, request-limit recovery and authenticated cache repair')

  const e = await client()
  await e.store.createMeeting({ title: 'backup required' })
  const correctDir = e.store.backupsDir
  e.store.backupsDir = path.join(e.store.dataDir, 'unavailable', 'backups')
  calls.length = 0
  await assert.rejects(e.sync.dispatch('sync.configure', params(fresh, 'merge')), /备份失败/)
  assert.ok(!calls.some(c => c.method === 'PUT'))
  assert.equal(e.credentials.record, undefined)
  e.store.backupsDir = correctDir
  const write = e.store.writeMeeting.bind(e.store)
  e.store.writeMeeting = async () => { throw new Error('disk full') }
  await assert.rejects(e.sync.dispatch('sync.configure', params(fresh, 'cloud')), /同步失败/)
  assert.equal(e.credentials.record.payload.enabled, false)
  assert.equal(e.credentials.record.payload.incomplete, true)
  await assert.rejects(e.sync.dispatch('sync.resume'), /迁移未完成/)
  e.store.writeMeeting = write
  await e.sync.dispatch('sync.switch', params(fresh, 'cloud', fresh))
  assert.equal(e.credentials.record.payload.enabled, true)
  console.log('PASS failed backup prevents uploads and interrupted restore remains disabled until recovery')

  const folder = '会议工作台 归档-01'
  const encoded = encodeURIComponent(folder)
  clouds.set(fresh + '/' + encoded, new Map())
  const originalFiles = new Map(clouds.get(fresh))
  const device = a.credentials.record.payload.device
  delete a.credentials.record.payload.folder // pre-upgrade credential
  assert.equal((await a.sync.config()).account, fresh)
  assert.equal(a.sync.status.folder, 'MeetingWorkbench')
  calls.length = 0
  const target = { previousAccount: fresh, previousFolder: 'MeetingWorkbench', folder, mode: 'local', confirmMode: 'local' }
  for (const name of [' ', '..', 'a/b', 'a%2Fb', 'https://example.invalid', 'a?x', 'a#x', 'a\\b'])
    await assert.rejects(a.sync.dispatch('sync.folder', { ...target, folder: name }), /目录名/)
  assert.equal(calls.length, 0)
  const switched = await a.sync.dispatch('sync.folder', target)
  assert.equal(switched.folder, folder)
  assert.notEqual(a.credentials.record.payload.device, device)
  assert.equal(a.credentials.record.payload.key, current.key)
  assert.deepEqual(originalFiles, clouds.get(fresh))
  await assert.rejects(a.sync.dispatch('sync.folder', target), /已变化/)
  const restarted = new SyncService(a.store, { credentials: a.credentials })
  await restarted.dispatch('sync.auto')
  assert.equal(restarted.status.folder, folder)
  assert.ok(calls.every(c => !c.folder || c.folder === encoded))
  const second = await client()
  const connect = { ...params(fresh, undefined), folder }
  await assert.rejects(second.sync.dispatch('sync.configure', connect), /已有同步索引/)
  assert.equal(second.credentials.record, undefined)
  await second.sync.dispatch('sync.configure', { ...params(fresh, 'merge'), folder })
  assert.equal(second.store.getMeeting(m.id).title, 'local revision')
  await second.store.saveMeeting({ ...second.store.getMeeting(m.id), title: 'same folder' })
  await second.sync.dispatch('sync.run')
  await restarted.dispatch('sync.run')
  assert.equal(a.store.getMeeting(m.id).title, 'same folder')
  assert.deepEqual(originalFiles, clouds.get(fresh))
  console.log('PASS legacy credentials, directory isolation, Unicode paths, safe first sync and two-device exchange')
} finally {
  globalThis.fetch = original
  await fs.rm(root, { recursive: true, force: true })
}
