import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { StoreError } from './store.js'
import { resolutionBlocks, resolutionBody } from '../resolutions.js'

function fail(message) { throw new StoreError('invalid_request', message) }

export function fields(raw) {
  const title = typeof raw?.title === 'string' ? raw.title.trim() : ''
  const body = typeof raw?.body === 'string' ? raw.body : ''
  const match = typeof raw?.date === 'string' && raw.date.trim().match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?$/)
  if (!title) fail('缺少会议名称')
  if (!body.trim()) fail('缺少纪要正文')
  if (!match) fail('请填写有效日期，例如 2026-01-31')
  const date = [match[1], match[2].padStart(2, '0'), match[3].padStart(2, '0')].join('-')
  const parsed = new Date(date)
  if (!Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) fail('会议日期不存在')
  return { title, date, body }
}

const keyOf = row => row.date + '|' + row.title
const textOf = row => row.body.trim().replace(/\r\n?/g, '\n')
const same = (a, b) => keyOf(a) === keyOf(b) && textOf(a) === textOf(b)

export function previewKnowledge(records, rows) {
  if (!Array.isArray(rows) || !rows.length) fail('未找到可预览的纪要')
  const keys = new Map(), bodies = new Map(), exact = new Set()
  function index(row) {
    const key = keyOf(row), text = textOf(row)
    if (!keys.has(key)) keys.set(key, [])
    keys.get(key).push(row)
    bodies.set(text, row)
    exact.add(JSON.stringify([key, text]))
  }
  records.forEach(index)
  return rows.map(raw => {
    let row
    try { row = fields(raw) }
    catch (error) { return { kind: 'invalid', message: error.message } }
    const key = keyOf(row), text = textOf(row)
    if (exact.has(JSON.stringify([key, text]))) return { kind: 'duplicate' }
    const matches = keys.get(key)
    const similar = bodies.get(text)
    // Only one unambiguous existing entry can be replaced in a single import.
    const target = matches?.length === 1 ? matches[0].id : undefined
    index(row)
    if (matches) return { kind: 'conflict', target }
    if (similar) return { kind: 'similar', message: similar.date + ' ' + similar.title }
    return { kind: 'new' }
  })
}

export async function readLibrary(file) {
  let raw
  try { raw = await fs.readFile(file, 'utf8') }
  catch (error) {
    if (error.code === 'ENOENT') return { revision: 0, records: [] }
    throw error
  }
  try {
    const library = JSON.parse(raw)
    if (!Number.isSafeInteger(library.revision) || !Array.isArray(library.records)) throw Error()
    for (const record of library.records) {
      if (!record.id) throw Error()
      fields(record)
    }
    return library
  } catch { fail('知识库文件异常，已停止写入。请检查 knowledge/records.json 及其备份。') }
}

// Use the meeting store's write queue and atomic replacement for the entire batch.
export function knowledgeRequest(store, method, params = {}) {
  return store.enqueue(async () => {
    const dir = path.join(store.dataDir, 'knowledge')
    const file = path.join(dir, 'records.json')
    const lib = await readLibrary(file)
    const { records, revision } = lib
    const now = new Date().toISOString()
    const summary = () => ({ revision: lib.revision, records: records.map(({ versions, ...record }) => record) })
    if (method === 'knowledge.list') return summary()
    if (method === 'knowledge.preview') return { revision, plan: previewKnowledge(records, params.rows) }
    if (method !== 'knowledge.collect' || params.replaceId) {
      if (params.revision !== revision) fail('知识库已变化，请刷新后重试。')
    }
    function put(row, old, sourceMeetingId) {
      if (old) {
        old.versions ??= []
        old.versions.push({ ...fields(old), updatedAt: old.updatedAt, sourceMeetingId: old.sourceMeetingId })
        Object.assign(old, row, { updatedAt: now })
        if (sourceMeetingId) old.sourceMeetingId = sourceMeetingId
        return old.id
      }
      const id = randomUUID()
      records.push({ ...row, id, sourceMeetingId, createdAt: now, updatedAt: now })
      return id
    }
    const byId = id => records.find(r => r.id === id)
    let selected, count = 0
    if (method === 'knowledge.collect') {
      const m = store.getMeeting(params.id)
      if (m.revision !== params.expectedRevision) fail('会议已变化，请重新收录。')
      const data = m.minutes?.data
      if (!data || m.deletedAt) fail('当前没有可收录的纪要。')
      const row = fields({ title: data.会议名称 || m.title, date: m.date,
        body: resolutionBlocks(resolutionBody(data)).map(b => b.plain).join('\n') })
      const linked = records.find(r => r.sourceMeetingId === m.id)
      const matches = records.filter(r => keyOf(r) === keyOf(row))
      const old = linked || matches[0]
      if (records.some(r => same(r, row))) return { status: 'duplicate' }
      if (!linked && matches.length > 1) fail('已存在多份同名同日纪要，请在会议知识库中选择要编辑的记录。')
      if (old && !params.replaceId) return { status: 'conflict', id: old.id, revision, title: old.title, date: old.date }
      if (params.replaceId && old?.id !== params.replaceId) fail('收录目标已变化，请重试。')
      selected = put(row, old, m.id)
    } else if (method === 'knowledge.import') {
      const plan = previewKnowledge(records, params.rows)
      if (!Array.isArray(params.actions) || params.actions.length !== plan.length) fail('请重新预览导入文件。')
      for (const [i, item] of plan.entries()) {
        const action = params.actions[i]
        if (action === 'skip') continue
        if (action === 'update' ? !item.target : action !== 'add' || !['new','similar','conflict'].includes(item.kind)) fail('导入选择无效，请重新预览。')
        const id = put(fields(params.rows[i]), action === 'update' ? byId(item.target) : null)
        selected ??= id
        count++
      }
      if (!count) fail('请选择要导入的纪要。')
    } else if (method === 'knowledge.save') {
      const row = fields(params.record)
      const old = byId(params.id)
      if (params.id && !old) fail('纪要已不存在。')
      const others = records.filter(r => r !== old)
      if (others.some(r => same(r, row))) fail('库中已有完全相同的纪要。')
      if ((!old || keyOf(old) !== keyOf(row)) && others.some(r => keyOf(r) === keyOf(row))) fail('该日期已有同名纪要，请编辑已有记录或调整名称。')
      selected = put(row, old)
    } else if (method === 'knowledge.delete') {
      const old = byId(params.id)
      if (!old) fail('纪要已不存在。')
      await store.markDeletion('k-' + old.id)
      records.splice(records.indexOf(old), 1)
    } else fail('未知知识库操作。')
    lib.revision++
    await fs.mkdir(dir, { recursive: true, mode: 0o700 })
    await store.atomicWrite(file, JSON.stringify(lib))
    store.onChange?.()
    if (method === 'knowledge.collect') return { status: 'saved', id: selected }
    return { ...summary(), selected, count }
  })
}
