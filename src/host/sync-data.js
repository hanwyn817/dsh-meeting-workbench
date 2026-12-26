import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { normalizeMeeting } from './store.js'
import { fields, readLibrary } from './knowledge.js'
import { inspectTemplate } from './word.js'
import { BUILTIN_TEMPLATE_ID } from './defaults.js'
import { check } from './webdav.js'

// JSON field order can change during normalization and conflict recovery.
export const digest = value => createHash('sha256').update(JSON.stringify(value, (_, item) =>
  item && typeof item === 'object' && !Array.isArray(item)
    ? Object.fromEntries(Object.keys(item).sort().map(k => [k, item[k]])) : item)).digest('hex')
const libraryFile = store => path.join(store.dataDir, 'knowledge', 'records.json')

function portable({ exports, revision, materials, ...meeting }) {
  return { ...meeting, materials: materials.map(({ path, ...item }) => item) }
}

export async function snapshot(store) {
  const rows = new Map()
  for (const meeting of store.meetings.values()) rows.set('m-' + meeting.id, portable(meeting))
  const library = await readLibrary(libraryFile(store))
  for (const record of library.records) rows.set('k-' + record.id, record)
  for (const { id, name, uploadedAt } of store.workspace.templates) {
    const data = await store.templateBuffer(id)
    rows.set('t-' + id, { id, name, uploadedAt, base64: data.toString('base64') })
  }
  return { rows, library, hashes: Object.fromEntries([...rows].map(([k, row]) => [k, digest(row)])) }
}

export function validate(k, row) {
  check(/^[mkt]-[A-Za-z0-9_-]{1,120}$/.test(k) && row?.id === k.slice(2))
  if (k.startsWith('m-')) check(row.record && row.minutes && Array.isArray(row.materials))
  if (k.startsWith('k-')) fields(row)
  if (k.startsWith('t-')) {
    const buffer = Buffer.from(row.base64, 'base64')
    check(row.id !== BUILTIN_TEMPLATE_ID && buffer.length <= 20 * 1024 * 1024 && inspectTemplate(buffer).valid)
  }
}

export function conflictCopy(k, row, hash) {
  const id = 'conflict-' + digest([k, hash]).slice(0, 32)
  if (k.startsWith('t-')) return { ...row, id, name: '【同步冲突】' + row.name }
  const copy = { ...row, id, title: '【同步冲突】' + row.title }
  if (k.startsWith('k-')) copy.sourceMeetingId = null
  else {
    copy.deletedAt = null
    copy.source = null
    copy.followUps = copy.followUps.map(item => ({
      ...item, id: 'followup-' + digest([id, item.id]).slice(0, 32), meetingId: id,
    }))
  }
  return copy
}

// Called under the store queue only after every downloaded object has authenticated.
export async function applyRows(store, current, changes) {
  const { library } = current
  let knowledge = false
  for (const [k, row] of changes) {
    if (!row) await store.markDeletion(k)
    const id = k.slice(2)
    if (k.startsWith('k-')) {
      knowledge = true
      library.records = library.records.filter(item => item.id !== id)
      if (row) library.records.push(row)
    } else if (k.startsWith('m-')) {
      const previous = store.meetings.get(id)
      if (!row) {
        const file = path.join(store.meetingsDir, id + '.json')
        await fs.copyFile(file, file + '.bak')
        await fs.unlink(file)
        store.meetings.delete(id)
        await store.snapshots.purge(id)
        continue
      }
      const paths = new Map(previous?.materials.map(item => [item.id, item.path]))
      const meeting = normalizeMeeting({
        ...row, revision: (previous?.revision || 0) + 1, exports: previous?.exports || [],
        materials: row.materials.map(item => ({ ...item, path: paths.get(item.id) || '' })),
      }, store.dataDir)
      await store.writeMeeting(meeting, false)
      store.meetings.set(id, meeting)
    } else {
      const fileName = id + '.dotx'
      const file = path.join(store.templatesDir, fileName)
      const next = structuredClone(store.workspace)
      next.templates = next.templates.filter(item => item.id !== id)
      if (row) {
        const buffer = Buffer.from(row.base64, 'base64')
        await store.atomicWrite(file, buffer)
        next.templates.push({ id, fileName, name: row.name, uploadedAt: row.uploadedAt,
          source: 'upload', size: buffer.length, sha256: inspectTemplate(buffer).sha256 })
      } else if (next.settings.templateId === id) next.settings.templateId = BUILTIN_TEMPLATE_ID
      await store.atomicWrite(store.workspaceFile, JSON.stringify(next, null, 2))
      store.workspace = next
      if (!row) await fs.rename(file, file + '.bak')
    }
  }
  if (knowledge) {
    library.revision++
    const file = libraryFile(store)
    await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
    await store.atomicWrite(file, JSON.stringify(library))
  }
}
