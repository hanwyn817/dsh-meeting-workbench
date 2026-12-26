import path from 'node:path'
import fs from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { check, seal, unseal } from './webdav.js'
import { snapshot, digest, validate, conflictCopy, applyRows } from './sync-data.js'

const indexName = id => 'devices/' + id + '.bin'
const objectName = id => 'objects/' + id + '.bin'
const newer = (a, b) => Object.keys(b).every(id => a[id] >= b[id]) && !isDeepStrictEqual(a, b)

export async function indexes(dav, key, seen = {}) {
  const ids = await dav.list(!Object.keys(seen).length)
  check(Object.keys(seen).every(id => ids.includes(id)), '云端设备索引缺失，请先恢复，避免覆盖数据。')
  const result = new Map()
  for (const id of ids) {
    const name = indexName(id)
    const cached = dav.cache?.get(id)
    const response = await dav.request('GET', dav.root + '/' + name, undefined,
      cached?.etag ? { 'If-None-Match': cached.etag } : {}, cached?.etag ? [304] : [])
    const { data, etag } = response || cached
    const index = unseal(key, name, data)
    check(index.version === 3 && index.device === id && Number.isSafeInteger(index.seq) && index.seq >= (seen[id] || 1),
      '云端索引版本异常或已回退，已停止同步。')
    for (const [k, item] of Object.entries(index.entries)) {
      check(/^[mkt]-[A-Za-z0-9_-]{1,120}$/.test(k) && Object.keys(item.clock).length &&
        Object.entries(item.clock).every(([d, n]) => /^[a-f0-9-]{36}$/.test(d) && Number.isSafeInteger(n) && n > 0) &&
        (item.hash === null || (/^[a-f0-9]{64}$/.test(item.hash) && /^[a-f0-9-]{36}$/.test(item.blob))))
    }
    dav.cache?.set(id, { data, etag })
    result.set(id, { ...index, etag })
  }
  return result
}

async function readState(file) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')) }
  catch (e) { if (e.code !== 'ENOENT') throw e }
}

// Each installation publishes only its own index. Immutable encrypted objects are
// uploaded first. Vector clocks compare causality even when both PCs are offline.
export async function synchronize(store, dav, key, device) {
  const file = path.join(store.dataDir, 'sync-' + device + '.json')
  const state = await readState(file)
  const remote = await indexes(dav, key, state?.seen)
  const own = remote.get(device)
  const seq = (own?.seq || 0) + 1
  const local = await store.enqueue(() => snapshot(store))
  const base = state?.entries || {}
  const keys = new Set([...local.rows.keys(), ...Object.keys(base)])
  for (const index of remote.values()) for (const k of Object.keys(index.entries)) keys.add(k)
  const entries = {}
  const changes = new Map()
  const copies = new Map()
  let conflicts = 0, uploaded = 0, pending = 0, transfers = 0
  const deferred = new Set()

  async function read(k, item) {
    if (!item.hash) return null
    if (local.hashes[k] === item.hash) return local.rows.get(k)
    transfers++
    const name = objectName(item.blob)
    const response = await dav.request('GET', dav.root + '/' + name)
    const row = unseal(key, name, response.data)
    check(digest(row) === item.hash)
    validate(k, row)
    return row
  }

  async function upload(k, row, clock) {
    validate(k, row)
    transfers++
    const blob = randomUUID()
    const name = objectName(blob)
    await dav.request('PUT', dav.root + '/' + name, seal(key, name, row))
    uploaded++
    return { hash: digest(row), blob, clock }
  }

  for (const k of keys) {
    const prior = base[k]
    const candidates = [...remote.values()].map(index => index.entries[k]).filter(Boolean)
    const hash = local.hashes[k] || null
    if (hash !== (prior?.hash || null)) {
      // Missing files after a failed load must never propagate as deletions.
      if (!hash) check(await store.hasDeletion(k), '本机数据缺失且没有删除记录，已停止同步。请检查本机备份。')
      const same = candidates.find(item => item.hash === hash)
      const clock = { ...prior?.clock, [device]: seq }
      candidates.push({ hash, blob: same?.blob, clock })
    }
    check(candidates.length)
    const heads = candidates.filter(a => !candidates.some(b => newer(b.clock, a.clock)))
    const clock = {}
    for (const item of heads) for (const [id, n] of Object.entries(item.clock)) clock[id] = Math.max(clock[id] || 0, n)
    // A concurrent edit beats a hard deletion. Equal edits coalesce. Every other
    // live branch becomes an ordinary editable record with a deterministic ID.
    const variants = [...new Set(heads.map(item => item.hash).filter(Boolean))].sort()
    const winner = variants[0] || null
    // Stay below the free-tier request budget. Publish a complete index for
    // this device while leaving deferred rows at their previous versions.
    if (transfers + copies.size >= 32 && (variants.length > 1 || hash !== winner ||
        (winner && !heads.some(item => item.hash === winner && item.blob)))) {
      deferred.add(k)
      if (own?.entries[k]) entries[k] = own.entries[k]
      pending++
      continue
    }
    if (variants.length > 1 || (winner && heads.some(item => !item.hash))) conflicts++
    for (const other of variants.slice(1)) {
      const row = await read(k, heads.find(item => item.hash === other))
      const copy = conflictCopy(k, row, other)
      copies.set(k.slice(0, 2) + copy.id, copy)
    }
    const item = heads.find(item => item.hash === winner && item.blob) || heads.find(item => item.hash === winner)
    entries[k] = winner && !item.blob ? await upload(k, local.rows.get(k), clock)
      : { hash: winner, ...(winner ? { blob: item.blob } : {}), clock }
    if (hash !== winner) changes.set(k, await read(k, item))
  }

  for (const [k, row] of copies) {
    if (keys.has(k)) continue
    entries[k] = await upload(k, row, { [device]: seq })
    changes.set(k, row)
  }

  const seen = Object.fromEntries([...remote].map(([id, index]) => [id, index.seq]))
  if (!own || !isDeepStrictEqual(entries, own.entries)) {
    // A slow transfer must not publish a stale edit over a newer local save.
    const fresh = await store.enqueue(() => snapshot(store))
    check(isDeepStrictEqual(fresh.hashes, local.hashes), '同步期间有本机修改，已保留编辑，请再次同步。')
    const name = indexName(device)
    check(!own || own.etag, '坚果云没有返回版本标识，已停止写入。')
    const body = seal(key, name, { version: 3, device, seq, entries })
    await dav.request('PUT', dav.root + '/' + name, body, own ? { 'If-Match': own.etag } : {})
    seen[device] = seq
  }
  await store.enqueue(async () => {
    const current = await snapshot(store)
    check(isDeepStrictEqual(current.hashes, local.hashes), '同步期间有本机修改，已保留编辑，请再次同步。')
    await applyRows(store, current, changes)
    for (const k of deferred) {
      if (base[k]) entries[k] = base[k]
      else delete entries[k]
    }
    if (!isDeepStrictEqual(state, { entries, seen }))
      await store.atomicWrite(file, JSON.stringify({ entries, seen }))
  })
  return { uploaded, applied: changes.size, conflicts, pending }
}
