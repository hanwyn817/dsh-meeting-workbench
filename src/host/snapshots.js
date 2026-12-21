import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { sanitizeRecordHtml } from './text.js'

const HOUR = 3600000, DAY = 24 * HOUR, INTERVAL = HOUR / 12
const FILE = /^(\d{13})-(auto|edit|ai|rewrite|restore|recovery)-(r|m|rm)-([a-f0-9]{64})\.json$/
const digest = text => createHash('sha256').update(text).digest('hex')

function contents(m) {
  const { html, plainText } = m.record
  const { data, sourceStamp, generatedAt, generatedBy, warnings } = m.minutes
  return { id: m.id, record: { html, plainText }, annotations: m.annotations,
    minutes: { data, sourceStamp, generatedAt, generatedBy, warnings } }
}

// Input is newest first. Keep only one timed copy per bucket, with separate limits
// for the partial buckets at the edges. Manual and final versions never enter here.
export function expiredSnapshots(entries, now) {
  const buckets = new Set()
  const left = [12, 23, 29]
  let special = 30
  return entries.filter(({ time, kind }) => {
    if (kind !== 'auto') return --special < 0
    const age = now - time
    if (age >= 30 * DAY) return true
    const tier = age < HOUR ? 0 : age < DAY ? 1 : 2
    const bucket = tier + '/' + Math.floor(time / [INTERVAL, HOUR, DAY][tier])
    if (buckets.has(bucket) || !left[tier]) return true
    buckets.add(bucket)
    left[tier]--
    return false
  })
}

export class Snapshots {
  constructor(store) {
    this.store = store
    this.root = path.join(store.dataDir, 'snapshots')
    this.editors = new Map()
    this.pending = new Set()
  }

  dir(id) {
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('会议编号无效')
    return path.join(this.root, id)
  }

  async entries(id) {
    let names
    try { names = await fs.readdir(this.dir(id)) }
    catch (e) { if (e.code === 'ENOENT') return []; throw e }
    return names.flatMap(name => {
      const match = FILE.exec(name)
      if (!match) return []
      const [, time, kind, sections, hash] = match
      return [{ name, time: Number(time), kind, sections, hash }]
    }).sort((a,b) => b.time - a.time)
  }

  async read(id, name) {
    if (typeof name !== 'string' || !FILE.test(name)) throw new Error('快照编号无效')
    const raw = await fs.readFile(path.join(this.dir(id), name), 'utf8')
    if (digest(raw) !== FILE.exec(name)[4]) throw new Error('快照内容校验失败，无法恢复。')
    const value = JSON.parse(raw)
    if (value.id !== id) throw new Error('快照与会议不匹配')
    value.record.html = sanitizeRecordHtml(value.record.html)
    delete value.minutes?.templateId
    return value
  }

  async prune(id, entries, now) {
    for (const item of expiredSnapshots(entries, now))
      await fs.unlink(path.join(this.dir(id), item.name))
  }

  async capture(meeting, kind, now = Date.now()) {
    const { id, record, minutes } = meeting
    // Restoring from a blank editor must also be reversible.
    const sections = ['restore','recovery'].includes(kind) ? 'rm' :
      (record.html || record.plainText || meeting.annotations.length ? 'r' : '') + (minutes.data || kind === 'ai' ? 'm' : '')
    if (!sections) return
    const raw = JSON.stringify(contents(meeting))
    const hash = digest(raw)
    const entries = await this.entries(id)
    const last = entries[0]
    if (last?.hash === hash && (kind === 'auto' || last.kind === kind || (kind === 'edit' && last.kind !== 'auto'))) {
      // A filename alone is not proof that a pre-restore backup is readable.
      try { await this.read(id, last.name); return } catch {}
    }
    const time = Math.max(now, (last?.time || 0) + 1)
    const name = `${time}-${kind}-${sections}-${hash}.json`
    if (!FILE.test(name)) throw new Error('快照类型无效')
    await fs.mkdir(this.dir(id), { recursive:true, mode:0o700 })
    await this.store.atomicWrite(path.join(this.dir(id), name), raw)
    entries.unshift({name, time, kind})
    await this.prune(id, entries, now).catch(e => this.warn(e))
  }

  warn(error) { this.store.loggerWarn('自动快照失败：' + error.message) }

  // Called only after the meeting file has committed. Never fail an ordinary save.
  async saved(before, after, editor) {
    const { id } = after
    if (isDeepStrictEqual(contents(before), contents(after))) return
    this.pending.add(id)
    if (this.editors.has(id) && this.editors.get(id) === editor) return
    await this.capture(before, 'edit')
    this.editors.set(id, editor)
  }

  async tick() {
    for (const id of [...this.pending]) {
      const meeting = this.store.meetings.get(id)
      try {
        if (meeting && !meeting.deletedAt) await this.capture(meeting, 'auto')
        this.pending.delete(id)
      } catch (e) { this.warn(e) }
    }
  }

  async cleanup() {
    let dirs
    try { dirs = await fs.readdir(this.root, {withFileTypes:true}) }
    catch (e) { if (e.code !== 'ENOENT') this.warn(e); return }
    for (const dir of dirs) {
      if (!dir.isDirectory() || !this.store.meetings.has(dir.name)) continue
      try { await this.prune(dir.name, await this.entries(dir.name), Date.now()) }
      catch (e) { this.warn(e) }
    }
  }

  start() {
    const run = fn => this.store.enqueue(fn).catch(e => this.warn(e))
    run(() => this.cleanup())
    const save = setInterval(() => run(() => this.tick()), INTERVAL)
    const clean = setInterval(() => run(() => this.cleanup()), DAY)
    return () => { clearInterval(save); clearInterval(clean) }
  }

  async purge(id) {
    this.editors.delete(id)
    this.pending.delete(id)
    for (const { name } of await this.entries(id)) await fs.unlink(path.join(this.dir(id), name))
  }
}
