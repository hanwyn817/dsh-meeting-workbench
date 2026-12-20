import { containsPersonal, privacyRanges } from './privacy.js'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { createHash, randomUUID } from 'node:crypto'
import {
  DATA_SCHEMA_VERSION, RECORD_SCHEMA_VERSION, PLUGIN_ID, BUILTIN_TEMPLATE_ID,
  DEFAULT_CATEGORIES, ACTION_FIELDS, ANNOTATION_TYPES, STATUSES,
  defaultWorkspace, defaultSettings, defaultMeeting, defaultFollowUp, defaultSettings as _ds,
  makeId, nowIso,
} from './defaults.js'
import {
  sanitizeRecordHtml, htmlToPlainText, dateInTimeZone, formatChineseDateTime,
  flattenMinutesText, uniqueStrings, normalizeComparable,
} from './text.js'
import { inspectTemplate, fillTemplate, sampleFillData } from './word.js'

const here = path.dirname(fileURLToPath(import.meta.url))
export const BUILTIN_TEMPLATE_PATH = path.resolve(here, '../../assets/generic-template.dotx')

export class StoreError extends Error {
  constructor(code, message, details = undefined) {
    super(message)
    this.name = 'StoreError'
    this.code = code
    this.details = details
  }
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function withDefaults(defaults, actual) {
  if (Array.isArray(defaults)) return Array.isArray(actual) ? actual : structuredClone(defaults)
  if (!isObject(defaults)) return actual === undefined ? defaults : actual
  const out = {}
  for (const [key, value] of Object.entries(defaults)) {
    if (!isObject(actual) || actual[key] === undefined) out[key] = structuredClone(value)
    else out[key] = withDefaults(value, actual[key])
  }
  if (isObject(actual)) {
    for (const [key, value] of Object.entries(actual)) if (!(key in out)) out[key] = value
  }
  return out
}

function trimStr(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function asString(value) {
  return value === undefined || value === null ? '' : String(value)
}

function safeId(value, prefix) {
  const text = asString(value)
  return /^[A-Za-z0-9_-]{1,120}$/.test(text) ? text : makeId(prefix)
}

function safeFileStem(value) {
  return String(value).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 120) || '未命名会议'
}

function normalizeNumber(value, fallback = 0) {
  return Number.isFinite(Number(value)) ? Number(value) : fallback
}

function normalizePersonRef(raw, index = 0) {
  const item = isObject(raw) ? raw : {}
  return {
    id: safeId(item.id, 'person'),
    name: trimStr(item.name) || asString(item.name).trim(),
    department: trimStr(item.department) || asString(item.department).trim(),
    title: trimStr(item.title) || asString(item.title).trim(),
    displayName: trimStr(item.displayName) || asString(item.displayName).trim(),
    email: trimStr(item.email) || asString(item.email).trim(),
    order: normalizeNumber(item.order, index),
  }
}

function normalizeParticipant(raw, index = 0) {
  const item = isObject(raw) ? raw : {}
  return {
    id: safeId(item.id, 'attendee'),
    name: trimStr(item.name) || asString(item.name).trim(),
    department: trimStr(item.department) || asString(item.department).trim(),
    title: trimStr(item.title) || asString(item.title).trim(),
    email: trimStr(item.email) || asString(item.email).trim(),
    displayName: trimStr(item.displayName) || asString(item.displayName).trim(),
    noDept: item.noDept === true,
    invited: item.invited !== false,
    attended: item.attended !== false,
    order: normalizeNumber(item.order, index),
  }
}

function normalizeMaterial(raw, index = 0) {
  const item = isObject(raw) ? raw : {}
  return {
    id: safeId(item.id, 'material'),
    name: trimStr(item.name) || `会议资料 ${index + 1}`,
    path: asString(item.path),
    size: Number.isFinite(Number(item.size)) ? Number(item.size) : null,
    addedAt: asString(item.addedAt) || nowIso(),
  }
}

function normalizeAnnotation(raw, index = 0) {
  const item = isObject(raw) ? raw : {}
  const type = item.type === 'private' ? 'followup' : item.type
  if (!ANNOTATION_TYPES.includes(type)) return null
  return {
    id: safeId(item.id, 'annotation'),
    type,
    quote: asString(item.quote),
    start: Math.max(0, Math.floor(normalizeNumber(item.start, 0))),
    end: Math.max(0, Math.floor(normalizeNumber(item.end, 0))),
    status: ['pending', 'confirmed', 'excluded'].includes(item.status) ? item.status : 'pending',
    orphaned: item.orphaned === true,
    createdAt: asString(item.createdAt) || nowIso(),
    updatedAt: asString(item.updatedAt) || asString(item.createdAt) || nowIso(),
  }
}

function legacyParticipantText(rawList) {
  const list = (Array.isArray(rawList) ? rawList : [])
    .map(normalizeParticipant)
    .filter(p => p.name && p.attended !== false)
    .sort((a, b) => a.order - b.order)
  if (!list.length) return ''
  const noDept = list.filter(p => p.noDept || !p.department)
  const groups = new Map()
  for (const p of list) {
    if (p.noDept || !p.department) continue
    if (!groups.has(p.department)) groups.set(p.department, [])
    groups.get(p.department).push(p)
  }
  const lines = []
  if (noDept.length) lines.push(noDept.map(p => p.displayName || p.name).join('、'))
  for (const [department, people] of groups) {
    lines.push(`${department}：${people.map(p => p.displayName || p.name).join('、')}`)
  }
  return lines.join('\n')
}

/**
 * Action items are deliberately restricted to the six business fields required
 * by the company template plus technical linkage fields. There is no progress,
 * completion, owner-feedback, or escalation field in this model.
 */
function normalizeActionItem(raw, index = 0) {
  const item = isObject(raw) ? raw : {}
  const out = {
    id: safeId(item.id, 'action'),
    order: normalizeNumber(item.order, index),
    sourceAnnotationId: item.sourceAnnotationId ? asString(item.sourceAnnotationId) : null,
    sourceQuote: asString(item.sourceQuote),
    createdAt: asString(item.createdAt) || nowIso(),
    updatedAt: asString(item.updatedAt) || asString(item.createdAt) || nowIso(),
  }
  for (const [key] of ACTION_FIELDS) out[key] = asString(item[key])
  return out
}

function normalizeFollowUpLocal(raw, meetingId, index = 0) {
  const base = defaultFollowUp({ meetingId })
  const item = isObject(raw) ? raw : {}
  return {
    ...base,
    id: safeId(item.id, 'followup'),
    title: asString(item.title),
    detail: asString(item.detail),
    categoryId: asString(item.categoryId) || 'cat-other',
    meetingId: meetingId || null,
    sourceAnnotationId: item.sourceAnnotationId ? asString(item.sourceAnnotationId) : null,
    sourceQuote: asString(item.sourceQuote),
    remindAt: asString(item.remindAt),
    completed: item.completed === true,
    createdAt: asString(item.createdAt) || base.createdAt,
    completedAt: item.completed === true ? (asString(item.completedAt) || nowIso()) : null,
    result: asString(item.result),
    dshScheduleId: item.dshScheduleId ? asString(item.dshScheduleId) : null,
    order: normalizeNumber(item.order, index),
  }
}

function normalizeMinutesData(raw) {
  if (!isObject(raw)) return null
  const scalar = ['会议名称', '会议时间', '会议地点', '会议主题', '决议概述', '主送', '抄送', '密级', '发布部门', '发布日期', '记录人', '签发人']
  const out = {}
  for (const key of scalar) out[key] = asString(raw[key])
  out.参会人员 = (Array.isArray(raw.参会人员) ? raw.参会人员 : []).map(x => asString(x))
  out.会议决议 = (Array.isArray(raw.会议决议) ? raw.会议决议 : []).map(group => ({
    议题: asString(group?.议题),
    条目: (Array.isArray(group?.条目) ? group.条目 : []).map(x => asString(x)),
  }))
  return out
}

function normalizeVersion(raw, normalizeData = false) {
  const item = isObject(raw) ? raw : {}
  return {
    id: safeId(item.id, 'version'),
    at: asString(item.at) || nowIso(),
    kind: asString(item.kind) || 'manual',
    label: asString(item.label),
    ...(normalizeData ? { data: normalizeMinutesData(item.data),
      ...(Array.isArray(item.actions) ? { actions: item.actions.map(normalizeActionItem) } : {}),
      templateId: asString(item.templateId), templateHash: asString(item.templateHash) } : {}),
    ...(!normalizeData ? {
      html: asString(item.html),
      plainText: asString(item.plainText),
      chars: Math.max(0, Math.floor(normalizeNumber(item.chars, 0))),
    } : {}),
  }
}

function normalizeExportRecord(raw) {
  const item = isObject(raw) ? raw : {}
  return {
    id: safeId(item.id, 'export'),
    at: asString(item.at) || nowIso(),
    fileName: asString(item.fileName),
    path: asString(item.path),
    bytes: Math.max(0, Math.floor(normalizeNumber(item.bytes, 0))),
    templateId: asString(item.templateId) || BUILTIN_TEMPLATE_ID,
    templateName: asString(item.templateName),
    title: asString(item.title),
    sha256: asString(item.sha256),
  }
}

function normalizeSource(raw) {
  if (!isObject(raw)) return null
  return {
    kind: asString(raw.kind) || 'ical',
    provider: asString(raw.provider) || asString(raw.kind) || 'ical',
    uid: asString(raw.uid),
    occurrenceId: asString(raw.occurrenceId),
    instanceStart: asString(raw.instanceStart),
    recurring: raw.recurring === true,
    organizer: asString(raw.organizer),
    calendarStatus: asString(raw.calendarStatus),
    fetchedAt: asString(raw.fetchedAt) || nowIso(),
    lastImported: isObject(raw.lastImported) ? { ...raw.lastImported } : null,
  }
}

export function normalizeMeeting(raw, dataDir) {
  const input = isObject(raw) ? raw : {}
  const base = defaultMeeting({ id: safeId(input.id, 'meeting') })
  const recordIn = isObject(input.record) ? input.record : {}
  const html = sanitizeRecordHtml(recordIn.html)
  const plainText = asString(recordIn.plainText) || htmlToPlainText(html)
  const minutesIn = isObject(input.minutes) ? input.minutes : {}
  const out = {
    ...base,
    id: base.id,
    title: asString(input.title),
    date: asString(input.date),
    startTime: asString(input.startTime),
    endTime: asString(input.endTime),
    location: asString(input.location),
    theme: asString(input.theme),
    participantText: asString(input.participantText) || legacyParticipantText(input.participants),
    remarks: asString(input.remarks),
    status: STATUSES.includes(input.status) ? input.status : 'upcoming',
    archivedFrom: STATUSES.includes(input.archivedFrom) ? input.archivedFrom : null,
    archivedAt: input.archivedAt ? asString(input.archivedAt) : null,
    deletedAt: input.deletedAt ? asString(input.deletedAt) : null,
    createdAt: asString(input.createdAt) || base.createdAt,
    updatedAt: asString(input.updatedAt) || base.updatedAt,
    revision: Math.max(1, Math.floor(normalizeNumber(input.revision, 1))),
    participants: [],
    materials: (Array.isArray(input.materials) ? input.materials : []).map(normalizeMaterial),
    record: {
      schemaVersion: RECORD_SCHEMA_VERSION,
      html,
      plainText,
      updatedAt: asString(recordIn.updatedAt) || base.createdAt,
      saveRevision: Math.max(0, Math.floor(normalizeNumber(recordIn.saveRevision, 0))),
      versions: (Array.isArray(recordIn.versions) ? recordIn.versions : []).map(v => normalizeVersion(v, false)),
    },
    annotations: (Array.isArray(input.annotations) ? input.annotations : []).map(normalizeAnnotation).filter(a => a && a.quote),
    actionItems: (Array.isArray(input.actionItems) ? input.actionItems : []).map(normalizeActionItem),
    followUps: (Array.isArray(input.followUps) ? input.followUps : []).map((f, i) => normalizeFollowUpLocal(f, base.id, i)),
    minutes: {
      data: normalizeMinutesData(minutesIn.data),
      sourceStamp: asString(minutesIn.sourceStamp),
      templateId: asString(minutesIn.templateId),
      updatedAt: minutesIn.updatedAt ? asString(minutesIn.updatedAt) : null,
      generatedAt: minutesIn.generatedAt ? asString(minutesIn.generatedAt) : null,
      generatedBy: isObject(minutesIn.generatedBy) ? minutesIn.generatedBy : null,
      finalizedAt: minutesIn.finalizedAt ? asString(minutesIn.finalizedAt) : null,
      versions: (Array.isArray(minutesIn.versions) ? minutesIn.versions : []).map(v => normalizeVersion(v, true)),
      warnings: Array.isArray(minutesIn.warnings) ? minutesIn.warnings.map(String) : [],
    },
    exports: (Array.isArray(input.exports) ? input.exports : []).map(normalizeExportRecord),
    source: normalizeSource(input.source),
  }
  return out
}

function normalizeWorkspaceShape(raw, dataDir) {
  const defaults = defaultWorkspace(dataDir)
  const value = withDefaults(defaults, raw)
  value.schemaVersion = DATA_SCHEMA_VERSION
  if (typeof value.settings.ai.prompt === 'string') {
    value.settings.ai.prompt = value.settings.ai.prompt.replace(
      '个人跟进事项、个人内部备注、待确认且尚未确认的文本已被程序隔离，不会出现在输入中。不要尝试恢复、推测或写入这些内容。',
      '个人跟进事项对应的原文已被程序隔离，不会出现在输入中。不要尝试恢复、推测或写入这些内容。',
    )
  }
  value.categories = (Array.isArray(value.categories) ? value.categories : [])
    .map((c, i) => ({
      id: safeId(c?.id, 'category'),
      name: asString(c?.name).trim() || '未命名分类',
      order: normalizeNumber(c?.order, i),
      builtin: c?.builtin === true,
    }))
  if (!value.categories.length) value.categories = DEFAULT_CATEGORIES.map(c => ({ ...c }))
  value.categories.sort((a, b) => a.order - b.order)
  value.persons = (Array.isArray(value.persons) ? value.persons : []).map(normalizePersonRef).filter(p => p.name)
  value.departments = (Array.isArray(value.departments) ? value.departments : [])
    .map((d, i) => ({ id: safeId(d?.id, 'dept'), name: trimStr(d?.name) || '未命名部门', order: normalizeNumber(d?.order, i) }))
    .filter(d => d.name)
  value.groups = (Array.isArray(value.groups) ? value.groups : [])
    .map((g, i) => ({
      id: safeId(g?.id, 'group'), name: trimStr(g?.name) || '常用组合', order: normalizeNumber(g?.order, i),
      members: (Array.isArray(g?.members) ? g.members : []).map(normalizePersonRef).filter(p => p.name),
    }))
  value.templates = (Array.isArray(value.templates) ? value.templates : [])
    .map(t => ({
      id: safeId(t?.id, 'template'), name: trimStr(t?.name) || '会议纪要模板', fileName: asString(t?.fileName),
      uploadedAt: asString(t?.uploadedAt) || nowIso(), source: 'upload', size: normalizeNumber(t?.size, 0),
      sha256: asString(t?.sha256),
    }))
  if (!value.settings.templateId) value.settings.templateId = BUILTIN_TEMPLATE_ID
  if (value.settings.templateId !== BUILTIN_TEMPLATE_ID && !value.templates.some(t => t.id === value.settings.templateId)) {
    value.settings.templateId = BUILTIN_TEMPLATE_ID
  }
  if (!path.isAbsolute(value.settings.exportDir || '')) {
    value.settings.exportDir = path.resolve(dataDir, value.settings.exportDir || 'exports')
  }
  return value
}

function participantLines(meeting) {
  const text = asString(meeting?.participantText).trim()
  if (text) return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  return legacyParticipantText(meeting?.participants || []).split('\n').filter(Boolean)
}

function meetingSearchText(meeting) {
  return [
    meeting.title, meeting.location, meeting.theme, meeting.participantText,
    meeting.record.plainText, flattenMinutesText(meeting.minutes.data),
  ].filter(Boolean).join('\n')
}

export function meetingSummary(meeting) {
  const followPending = meeting.followUps.filter(f => !f.completed).length
  return {
    id: meeting.id,
    title: meeting.title,
    date: meeting.date,
    startTime: meeting.startTime,
    endTime: meeting.endTime,
    location: meeting.location,
    theme: meeting.theme,
    status: meeting.status,
    archivedFrom: meeting.archivedFrom,
    archivedAt: meeting.archivedAt,
    deletedAt: meeting.deletedAt,
    createdAt: meeting.createdAt,
    updatedAt: meeting.updatedAt,
    revision: meeting.revision,
    participantText: meeting.participantText || '',
    participantCount: participantLines(meeting).length,
    attendedCount: participantLines(meeting).length,
    actionCount: meeting.actionItems.length,
    followPending,
    followCompleted: meeting.followUps.length - followPending,
    hasMinutes: !!meeting.minutes.data,
    minutesUpdatedAt: meeting.minutes.updatedAt,
    finalizedAt: meeting.minutes.finalizedAt,
    searchText: meetingSearchText(meeting),
  }
}

export function publicFollowUp(f, meeting) {
  return {
    ...f,
    meetingTitle: meeting?.title || '',
    meetingDate: meeting?.date || '',
    meetingStatus: meeting?.status || '',
  }
}

export { participantLines, normalizeMinutesData }

export class MeetingStore {
  constructor(ctx, config = {}) {
    this.ctx = ctx
    this.config = config
    const dshHome = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
    this.dataDir = path.resolve(config.dataDir || process.env.DSH_MEETING_WORKBENCH_DIR || path.join(dshHome, 'meeting-workbench'))
    this.meetingsDir = path.join(this.dataDir, 'meetings')
    this.templatesDir = path.join(this.dataDir, 'templates')
    this.backupsDir = path.join(this.dataDir, 'backups')
    this.exportsDir = path.join(this.dataDir, 'exports')
    this.workspaceFile = path.join(this.dataDir, 'workspace.json')
    this.workspace = null
    this.meetings = new Map()
    this.loadWarnings = []
    this.queue = Promise.resolve()
    this.ready = false
  }

  loggerInfo(message) {
    try { this.ctx?.logger?.info?.(`meeting-workbench: ${message}`) } catch {}
  }

  loggerWarn(message) {
    try { this.ctx?.logger?.warn?.(`meeting-workbench: ${message}`) } catch {}
  }

  async init() {
    await fs.mkdir(this.meetingsDir, { recursive: true, mode: 0o700 })
    await fs.mkdir(this.templatesDir, { recursive: true, mode: 0o700 })
    await fs.mkdir(this.backupsDir, { recursive: true, mode: 0o700 })
    await fs.mkdir(this.exportsDir, { recursive: true, mode: 0o700 })
    try { await fs.chmod(this.dataDir, 0o700) } catch {}
    const loadedWorkspace = await this.readJsonWithBackup(this.workspaceFile, null)
    if (loadedWorkspace.warning) this.loadWarnings.push(loadedWorkspace.warning)
    if (!loadedWorkspace.value) {
      this.workspace = normalizeWorkspaceShape(defaultWorkspace(this.dataDir), this.dataDir)
      await this.writeWorkspace()
    } else {
      this.workspace = normalizeWorkspaceShape(loadedWorkspace.value, this.dataDir)
      if (Number(loadedWorkspace.value.schemaVersion || 0) !== DATA_SCHEMA_VERSION) {
        await this.writeWorkspace()
        this.loadWarnings.push(`数据已从 schema ${loadedWorkspace.value.schemaVersion || 0} 迁移至 ${DATA_SCHEMA_VERSION}`)
      }
    }
    let files = []
    try { files = await fs.readdir(this.meetingsDir) } catch {}
    for (const file of files.filter(name => name.endsWith('.json'))) {
      const full = path.join(this.meetingsDir, file)
      const loaded = await this.readJsonWithBackup(full, null)
      if (loaded.warning) this.loadWarnings.push(loaded.warning)
      if (!loaded.value) {
        try {
          const quarantine = path.join(this.dataDir, `${file}.unreadable-${Date.now()}`)
          await fs.rename(full, quarantine)
          this.loadWarnings.push(`无法读取会议文件 ${file}，已原样移至 ${path.basename(quarantine)}`)
        } catch {}
        continue
      }
      try {
        const meeting = normalizeMeeting(loaded.value, this.dataDir)
        if (meeting.id !== file.replace(/\.json$/, '')) {
          // Keep the stored filename authoritative only when it is a valid id.
          const stem = file.replace(/\.json$/, '')
          if (/^[A-Za-z0-9_-]+$/.test(stem)) meeting.id = stem
        }
        this.meetings.set(meeting.id, meeting)
      } catch (error) {
        this.loadWarnings.push(`会议文件 ${file} 校验失败：${error instanceof Error ? error.message : String(error)}`)
      }
    }
    this.ready = true
    this.loggerInfo(`已加载 ${this.meetings.size} 场会议`)
  }

  async readJsonWithBackup(file, fallback) {
    try {
      const text = await fs.readFile(file, 'utf8')
      return { value: JSON.parse(text), warning: null }
    } catch (error) {
      if (error?.code === 'ENOENT') return { value: fallback, warning: null }
      try {
        const backupText = await fs.readFile(`${file}.bak`, 'utf8')
        const value = JSON.parse(backupText)
        return { value, warning: `${path.basename(file)} 已从 .bak 备份恢复` }
      } catch {
        return { value: fallback, warning: `${path.basename(file)} 无法解析，已保留原文件` }
      }
    }
  }

  async atomicWrite(file, data, mode = 0o600) {
    const tmp = `${file}.${process.pid}.${randomUUID()}.tmp`
    const handle = await fs.open(tmp, 'w', mode)
    try {
      await handle.writeFile(data)
      await handle.sync()
    } finally {
      await handle.close()
    }
    try { await fs.copyFile(file, `${file}.bak`) } catch {}
    await fs.rename(tmp, file)
  }

  async writeWorkspace() {
    await this.atomicWrite(this.workspaceFile, JSON.stringify(this.workspace, null, 2))
  }

  async writeMeeting(meeting) {
    await this.atomicWrite(path.join(this.meetingsDir, `${meeting.id}.json`), JSON.stringify(meeting, null, 2))
  }

  enqueue(fn) {
    const run = this.queue.then(fn, fn)
    this.queue = run.then(() => undefined, () => undefined)
    return run
  }

  getWorkspace() {
    return this.workspace
  }

  listMeetings({ includeDeleted = false } = {}) {
    return [...this.meetings.values()]
      .filter(m => includeDeleted || !m.deletedAt)
      .map(meetingSummary)
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.startTime || '').localeCompare(a.startTime || '') || b.updatedAt.localeCompare(a.updatedAt))
  }

  allFollowUps() {
    const out = []
    for (const meeting of this.meetings.values()) {
      if (meeting.deletedAt) continue
      for (const follow of meeting.followUps) out.push(publicFollowUp(follow, meeting))
    }
    out.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1
      const ar = a.remindAt || '9999-12-31T23:59'
      const br = b.remindAt || '9999-12-31T23:59'
      return ar.localeCompare(br) || a.createdAt.localeCompare(b.createdAt)
    })
    return out
  }

  getMeeting(id) {
    const meeting = this.meetings.get(asString(id))
    if (!meeting) throw new StoreError('not_found', '会议不存在或已被彻底删除')
    return meeting
  }

  listTemplates() {
    const builtinStat = inspectTemplate ? null : null
    return [
      {
        id: BUILTIN_TEMPLATE_ID,
        name: '默认会议纪要模板',
        fileName: '会议纪要自动填充模板.dotx',
        uploadedAt: null,
        source: 'builtin',
        size: 0,
        active: this.workspace.settings.templateId === BUILTIN_TEMPLATE_ID,
      },
      ...this.workspace.templates.map(t => ({ ...t, active: this.workspace.settings.templateId === t.id })),
    ]
  }

  templateBuffer(id) {
    if (id === BUILTIN_TEMPLATE_ID) {
      // Keep the builtin ID and template hash stable for previously finalized minutes.
      return fs.readFile(path.join(this.dataDir, 'builtin.local.dotx')).catch(error => {
        if (error.code !== 'ENOENT') throw error
        return fs.readFile(BUILTIN_TEMPLATE_PATH)
      })
    }
    const meta = this.workspace.templates.find(t => t.id === id)
    if (!meta) throw new StoreError('template_missing', '所选会议纪要模板不存在')
    return fs.readFile(path.join(this.templatesDir, meta.fileName))
  }

  async getBootstrap() {
    const activeTemplates = this.listTemplates()
    return {
      dataDir: this.dataDir,
      dataSchemaVersion: DATA_SCHEMA_VERSION,
      workspace: this.workspace,
      meetings: this.listMeetings({ includeDeleted: true }),
      followUps: this.allFollowUps(),
      templates: activeTemplates,
      loadWarnings: this.loadWarnings,
    }
  }

  async createMeeting(input = {}) {
    return this.enqueue(async () => {
      const now = nowIso()
      const source = normalizeSource(input.source)
      const meeting = normalizeMeeting({
        ...input,
        id: makeId('meeting'),
        createdAt: now,
        updatedAt: now,
        revision: 1,
        status: STATUSES.includes(input.status) ? input.status : 'upcoming',
        record: { ...(input.record || {}), versions: [] },
        annotations: [],
        actionItems: [],
        followUps: [],
        minutes: { data: null, versions: [] },
        exports: [],
        source,
        deletedAt: null,
        archivedAt: null,
        archivedFrom: null,
      }, this.dataDir)
      meeting.source = source
      this.meetings.set(meeting.id, meeting)
      await this.writeMeeting(meeting)
      return meeting
    })
  }

  async saveMeeting(input, expectedRevision = undefined) {
    return this.enqueue(async () => {
      const id = asString(input?.id)
      const existing = this.meetings.get(id)
      if (!existing) throw new StoreError('not_found', '会议不存在，无法保存')
      if (existing.deletedAt) throw new StoreError('deleted', '该会议已在回收站，无法编辑')
      if (expectedRevision !== undefined && Number(expectedRevision) !== existing.revision) {
        throw new StoreError('conflict', '会议已在其他窗口更新，当前编辑不会覆盖较新的内容，请重新载入。', { currentRevision: existing.revision })
      }
      const now = nowIso()
      const meeting = normalizeMeeting(input, this.dataDir)
      meeting.id = existing.id
      meeting.createdAt = existing.createdAt
      meeting.revision = existing.revision + 1
      meeting.updatedAt = now
      meeting.deletedAt = existing.deletedAt
      // Preserve import provenance unless the caller explicitly supplied it.
      if (!input.source) meeting.source = existing.source
      if (meeting.record.html !== existing.record.html) {
        meeting.record.saveRevision = existing.record.saveRevision + 1
        meeting.record.updatedAt = now
        if (meeting.status === 'upcoming' && meeting.record.plainText.trim()) meeting.status = 'recording'
      }
      // Action items are kept in the list order supplied by the UI.
      meeting.actionItems.sort((a, b) => a.order - b.order)
      const changed = JSON.stringify([existing.minutes.data, existing.actionItems]) !== JSON.stringify([meeting.minutes.data, meeting.actionItems]) ||
        ['title','date','startTime','endTime','location','theme','participantText'].some(k=>meeting[k]!==existing[k])
      // Never replace an archived final snapshot with a stale copy from a client.
      const finals = new Map(existing.minutes.versions.filter(v=>v.kind==='final').map(v=>[v.id,v]))
      meeting.minutes.versions = meeting.minutes.versions.map(v => finals.get(v.id) || v)
      const retained = new Set(meeting.minutes.versions.map(v=>v.id))
      for (const [key,v] of finals) if (!retained.has(key)) meeting.minutes.versions.push(v)
      if (meeting.minutes.finalizedAt && meeting.minutes.finalizedAt !== existing.minutes.finalizedAt) {
        const snapshot = meeting.minutes.versions.findLast(v => v.kind === 'final' && v.at === meeting.minutes.finalizedAt)
        if (!snapshot || !meeting.minutes.data) throw new StoreError('missing_version','请重新确认定稿。')
        const check = this.precheck(meeting)
        if (check.errors.length) throw new StoreError('precheck_failed',check.errors.map(e => e.message).join(' '))
        const { 行动事项, ...formal } = this.buildExportData({...meeting, minutes:{...meeting.minutes,finalizedAt:null}})
        const templateId = this.workspace.settings.templateId
        const report = inspectTemplate(await this.templateBuffer(templateId))
        if (!report.valid) throw new StoreError('template_unusable','模板字段不完整，请重新选择模板。')
        snapshot.templateId = templateId
        snapshot.templateHash = report.sha256
        snapshot.data = structuredClone(formal)
        snapshot.actions = structuredClone(meeting.actionItems)
        meeting.minutes.data = formal
        meeting.minutes.templateId = templateId
      } else if (changed && existing.minutes.finalizedAt) {
        meeting.minutes.finalizedAt = null
        if (meeting.status === 'finalized') meeting.status = 'draft'
      }
      await this.writeMeeting(meeting)
      this.meetings.set(id, meeting)
      return meeting
    })
  }

  async deleteMeeting(id) {
    return this.enqueue(async () => {
      const m = this.getMeeting(id)
      m.deletedAt = nowIso()
      m.updatedAt = nowIso()
      m.revision += 1
      await this.writeMeeting(m)
      return m
    })
  }

  async restoreMeeting(id) {
    return this.enqueue(async () => {
      const m = this.getMeeting(id)
      m.deletedAt = null
      m.updatedAt = nowIso()
      m.revision += 1
      if (m.status === 'archived' && !m.archivedAt) m.status = 'draft'
      await this.writeMeeting(m)
      return m
    })
  }

  /** Permanently remove an already-trashed meeting and its own JSON file. */
  async purgeMeeting(id) {
    return this.enqueue(async () => {
      const m = this.getMeeting(id)
      if (!m.deletedAt) throw new StoreError('not_in_trash', '只有回收站中的会议才能彻底删除')
      this.meetings.delete(id)
      try { await fs.unlink(path.join(this.meetingsDir, `${id}.json`)) } catch {}
      try { await fs.unlink(path.join(this.meetingsDir, `${id}.json.bak`)) } catch {}
      return { id }
    })
  }

  async duplicateMeeting(id) {
    return this.enqueue(async () => {
      const source = this.getMeeting(id)
      if (source.deletedAt) throw new StoreError('deleted', '回收站中的会议不能复制')
      const now = nowIso()
      const meeting = normalizeMeeting({
        ...structuredClone(source),
        id: makeId('meeting'),
        title: source.title,
        createdAt: now,
        updatedAt: now,
        revision: 1,
        status: 'upcoming',
        archivedAt: null,
        archivedFrom: null,
        deletedAt: null,
        materials: source.materials.map(m => ({ ...m, id: makeId('material') })),
        record: { schemaVersion: RECORD_SCHEMA_VERSION, html: '', plainText: '', updatedAt: now, saveRevision: 0, versions: [] },
        annotations: [],
        actionItems: [],
        followUps: [],
        minutes: { data: null, versions: [] },
        exports: [],
        source: null,
      }, this.dataDir)
      this.meetings.set(meeting.id, meeting)
      await this.writeMeeting(meeting)
      return meeting
    })
  }

  async saveWorkspace(input) {
    return this.enqueue(async () => {
      if (!isObject(input)) throw new StoreError('invalid', '设置数据格式错误')
      const allowed = ['settings', 'categories', 'persons', 'departments', 'groups']
      const candidate = { ...this.workspace }
      for (const key of allowed) {
        if (key in input) candidate[key] = input[key]
      }
      const next = normalizeWorkspaceShape(candidate, this.dataDir)
      // Uploaded template metadata is owned by template operations, not this form.
      next.templates = this.workspace.templates
      if (next.settings.templateId !== BUILTIN_TEMPLATE_ID && !next.templates.some(t => t.id === next.settings.templateId)) {
        next.settings.templateId = BUILTIN_TEMPLATE_ID
      }
      this.workspace = next
      await fs.mkdir(next.settings.exportDir, { recursive: true, mode: 0o700 })
      await this.writeWorkspace()
      return this.workspace
    })
  }

  async patchFollowUp(payload) {
    return this.enqueue(async () => {
      const { id, meetingId } = payload || {}
      let meeting = meetingId ? this.meetings.get(meetingId) : undefined
      if (!meeting) {
        for (const candidate of this.meetings.values()) {
          if (candidate.followUps.some(f => f.id === id)) { meeting = candidate; break }
        }
      }
      if (!meeting) throw new StoreError('not_found', '跟进事项不存在')
      const index = meeting.followUps.findIndex(f => f.id === id)
      if (index < 0) throw new StoreError('not_found', '跟进事项不存在')
      const current = meeting.followUps[index]
      const patch = isObject(payload.patch) ? payload.patch : {}
      const allowed = ['title', 'detail', 'categoryId', 'remindAt', 'completed', 'result', 'dshScheduleId', 'sourceQuote']
      for (const key of allowed) if (key in patch) current[key] = patch[key === 'completed' ? 'completed' : key]
      if ('completed' in patch) {
        current.completed = patch.completed === true
        current.completedAt = current.completed ? nowIso() : null
      }
      if ('title' in patch) current.title = asString(patch.title)
      if ('detail' in patch) current.detail = asString(patch.detail)
      if ('result' in patch) current.result = asString(patch.result)
      if ('remindAt' in patch) current.remindAt = asString(patch.remindAt)
      if ('categoryId' in patch) current.categoryId = asString(patch.categoryId) || 'cat-other'
      if ('dshScheduleId' in patch) current.dshScheduleId = patch.dshScheduleId ? asString(patch.dshScheduleId) : null
      meeting.updatedAt = nowIso()
      meeting.revision += 1
      await this.writeMeeting(meeting)
      return { meeting: meetingSummary(meeting), followUp: publicFollowUp(current, meeting) }
    })
  }

  async uploadTemplate({ name, base64 } = {}) {
    if (!base64 || typeof base64 !== 'string') throw new StoreError('invalid_template', '请选择模板文件')
    let buffer
    try { buffer = Buffer.from(base64, 'base64') } catch { throw new StoreError('invalid_template', '模板文件无法解码') }
    if (buffer.length < 100 || buffer.length > 20 * 1024 * 1024) throw new StoreError('invalid_template', '模板文件大小异常')
    let report
    try { report = inspectTemplate(buffer) } catch (error) {
      throw new StoreError('invalid_template', `无法读取模板：${error instanceof Error ? error.message : String(error)}`)
    }
    if (!report.valid) {
      throw new StoreError('incompatible_template', `模板缺少必要字段：${report.missing.join('、')}`, report)
    }
    return this.enqueue(async () => {
      const id = makeId('template')
      const fileName = `${id}.dotx`
      await fs.writeFile(path.join(this.templatesDir, fileName), buffer, { mode: 0o600 })
      const meta = {
        id, name: trimStr(name) || `会议纪要模板 ${this.workspace.templates.length + 1}`,
        fileName, uploadedAt: nowIso(), source: 'upload', size: buffer.length, sha256: report.sha256,
      }
      this.workspace.templates.push(meta)
      this.workspace.settings.templateId = id
      await this.writeWorkspace()
      return { templates: this.listTemplates(), template: meta, report }
    })
  }

  async activateTemplate(id) {
    return this.enqueue(async () => {
      if (id !== BUILTIN_TEMPLATE_ID && !this.workspace.templates.some(t => t.id === id)) {
        throw new StoreError('template_missing', '模板不存在')
      }
      if (id !== BUILTIN_TEMPLATE_ID) {
        // Validate bytes each time before activation; a broken file must not be used silently.
        const buffer = await this.templateBuffer(id)
        let report
        try { report = inspectTemplate(buffer) } catch (error) { throw new StoreError('invalid_template', String(error)) }
        if (!report.valid) throw new StoreError('incompatible_template', `模板缺少必要字段：${report.missing.join('、')}`, report)
      }
      this.workspace.settings.templateId = id
      await this.writeWorkspace()
      return this.listTemplates()
    })
  }

  async deleteTemplate(id) {
    return this.enqueue(async () => {
      if (id === BUILTIN_TEMPLATE_ID) throw new StoreError('builtin', '内置默认模板不可删除')
      const index = this.workspace.templates.findIndex(t => t.id === id)
      if (index < 0) throw new StoreError('template_missing', '模板不存在')
      if ([...this.meetings.values()].some(m => m.minutes.versions.some(v => v.kind==='final' && v.templateId===id)))
        throw new StoreError('template_in_use','此模板关联已定稿的纪要，请保留以便日后复现。')
      const [removed] = this.workspace.templates.splice(index, 1)
      if (this.workspace.settings.templateId === id) this.workspace.settings.templateId = BUILTIN_TEMPLATE_ID
      await this.writeWorkspace()
      try { await fs.unlink(path.join(this.templatesDir, removed.fileName)) } catch {}
      return this.listTemplates()
    })
  }

  async testTemplate(id = undefined) {
    const templateId = id || this.workspace.settings.templateId
    const buffer = await this.templateBuffer(templateId)
    const report = inspectTemplate(buffer)
    if (!report.valid) throw new StoreError('incompatible_template', `模板缺少必要字段：${report.missing.join('、')}`, report)
    let output
    try { output = fillTemplate(buffer, sampleFillData()) } catch (error) {
      throw new StoreError('template_incomplete', `模板填充测试失败：${error instanceof Error ? error.message : String(error)}`)
    }
    return { ok: true, report, bytes: output.buffer.length, fields: report.placeholders, sample: sampleFillData() }
  }

  templateNameFor(id) {
    if (id === BUILTIN_TEMPLATE_ID) return '默认会议纪要模板'
    return this.workspace.templates.find(t => t.id === id)?.name || '会议纪要模板'
  }

  /** Build the documented template JSON from the formal minutes and action list. */
  buildExportData(meeting, workspace = this.workspace) {
    const data = meeting.minutes.data || {}
    const defaults = workspace.settings.defaultPublication
    const final = meeting.minutes.finalizedAt && meeting.minutes.versions.findLast(v => v.kind === 'final' && v.at === meeting.minutes.finalizedAt)
    if (final?.templateHash && final.actions) return { ...final.data, 行动事项: final.actions.map(a => ({
      事项:a.desc, 计划:a.plan, 标准:a.standard, 期限:a.deadline, 姓名:a.owner, 部门:a.department,
    })) }
    return {
      会议名称: asString(data.会议名称) || meeting.title,
      会议时间: asString(data.会议时间) || formatChineseDateTime(meeting),
      会议地点: asString(data.会议地点) || meeting.location,
      会议主题: asString(data.会议主题) || meeting.theme,
      参会人员: Array.isArray(data.参会人员) && data.参会人员.length ? data.参会人员 : participantLines(meeting, workspace),
      决议概述: asString(data.决议概述),
      会议决议: (Array.isArray(data.会议决议) ? data.会议决议 : []).map(group => ({
        议题: asString(group.议题),
        条目: (Array.isArray(group.条目) ? group.条目 : []).map(x => asString(x)),
      })),
      行动事项: meeting.actionItems.map(a => ({
        事项: a.desc, 计划: a.plan, 标准: a.standard, 期限: a.deadline, 姓名: a.owner, 部门: a.department,
      })),
      主送: asString(data.主送) || defaults.to,
      抄送: data.抄送 !== undefined ? asString(data.抄送) : defaults.cc,
      密级: asString(data.密级) || defaults.classification,
      发布部门: asString(data.发布部门) || defaults.department,
      发布日期: asString(data.发布日期) || formatDotDate(dateInTimeZone()),
      记录人: asString(data.记录人) || defaults.recorder,
      签发人: asString(data.签发人) || defaults.signer,
    }
  }

  /** Structural checks before the template is touched. No personal follow-up is read here. */
  precheck(meeting) {
    const data = meeting.minutes.data
    const errors = []
    const warnings = []
    if (!data) errors.push({ code: 'minutes_missing', message: '尚无正式纪要草稿，请先生成或手动编辑正式纪要。' })
    if (!asString(data?.会议名称 || meeting.title).trim()) errors.push({ code: 'title_missing', message: '会议名称尚未填写。' })
    if (!meeting.date) warnings.push({ code: 'date_missing', message: '会议日期尚未填写。' })
    if (!meeting.startTime) warnings.push({ code: 'time_missing', message: '会议开始时间尚未填写。' })
    if (!meeting.location && !data?.会议地点) warnings.push({ code: 'location_missing', message: '会议地点尚未填写。' })
    if (!participantLines(meeting).length) warnings.push({ code: 'attendees_missing', message: '尚未填写参会人员，正式纪要的参会人员可能为空。' })
    if (data && !meeting.minutes.finalizedAt) warnings.push({
      code: 'minutes_not_finalized',
      message: '正式纪要尚未确认定稿（或定稿后已进入修订草稿），请确认内容后重新定稿。',
    })
    if (meeting.minutes.warnings?.length) warnings.push({code:'review', message:'请核对 AI 提示：'+meeting.minutes.warnings.join('；')})
    const missingActions = meeting.actionItems.map((a, i) => ({
      index: i, missing: ACTION_FIELDS.filter(([key]) => !asString(a[key]).trim()).map(([, label]) => label),
    })).filter(x => x.missing.length)
    if (missingActions.length) warnings.push({
      code: 'action_fields_missing',
      message: `${missingActions.length} 条行动事项存在空字段：${missingActions.map(x => `第${x.index + 1}条缺${x.missing.join('、')}`).join('；')}`,
      detail: missingActions,
    })
    const pubFields = ['主送', '密级', '发布部门', '发布日期', '记录人']
    const missingPub = pubFields.filter(key => !asString(data?.[key]).trim())
    if (missingPub.length) warnings.push({ code: 'publication_missing', message: `发布信息为空：${missingPub.join('、')}` })
    if (data) {
      const serialized = JSON.stringify(this.buildExportData(meeting))
      if (serialized.includes('{{') || serialized.includes('}}')) {
        warnings.push({ code: 'braces_in_content', message: '正式纪要内容中包含双花括号，可能与 Word 模板标记冲突。' })
      }
      const numbers = (data.会议决议 || []).map(g => g.议题)
      const duplicateTopics = numbers.filter((x, i) => numbers.indexOf(x) !== i && x.trim())
      if (duplicateTopics.length) warnings.push({ code: 'duplicate_topic', message: `存在重复议题：${[...new Set(duplicateTopics)].join('、')}` })
      if (!(data.会议决议 || []).some(g => (g.条目 || []).some(t=>t.trim()))) warnings.push({ code: 'resolutions_missing', message: '会议决议尚无任何条目。' })
    }
    const followUpLeakage = containsPersonal(meeting, this.buildExportData(meeting))
    if (followUpLeakage) errors.push({code:'personal_content',message:'正式内容包含个人跟进原文，请检查正文和行动事项后再导出。'})
    if (privacyRanges(meeting, meeting.record.plainText).unresolved.length)
      errors.push({code:'private_anchor',message:'有个人标注无法唯一定位，请在会议记录中重新标注或移除失效标注。'})
    let templateOk = true
    try {
      // The actual template read occurs during export; this is a cheap existence check.
      if (this.workspace.settings.templateId !== BUILTIN_TEMPLATE_ID && !this.workspace.templates.some(t => t.id === this.workspace.settings.templateId)) templateOk = false
    } catch { templateOk = false }
    if (!templateOk) errors.push({ code: 'template_unusable', message: '当前 Word 模板不存在或已损坏，请在设置中恢复默认模板。' })
    return { ok: errors.length === 0, errors, warnings, followUpLeakage }
  }

  async exportWord(meetingId, options = {}) {
    return this.enqueue(async () => {
      const meeting = structuredClone(this.getMeeting(meetingId))
      if (meeting.deletedAt) throw new StoreError('deleted', '回收站中的会议不能导出')
      if (options.expectedRevision !== undefined && options.expectedRevision !== meeting.revision)
        throw new StoreError('conflict','会议内容已变化，请重新检查后导出。')
      const pre = this.precheck(meeting)
      if (pre.errors.length) throw new StoreError('precheck_failed', pre.errors.map(e => e.message).join(' '), pre)
      const frozen = meeting.minutes.finalizedAt && meeting.minutes.versions.findLast(v => v.kind === 'final' && v.at === meeting.minutes.finalizedAt)
      const templateId = frozen?.templateId || this.workspace.settings.templateId
      let template
      try { template = await this.templateBuffer(templateId) } catch (error) {
        throw new StoreError('template_unusable', '当前 Word 模板不可用，请在设置中恢复默认模板。')
      }
      let report
      try { report = inspectTemplate(template) } catch (error) {
        throw new StoreError('template_unusable', `Word 模板损坏：${error instanceof Error ? error.message : String(error)}`)
      }
      if (!report.valid) throw new StoreError('template_unusable', `Word 模板缺少必要字段：${report.missing.join('、')}`)
      if (frozen?.templateHash && frozen.templateHash !== report.sha256) throw new StoreError('template_changed','定稿模板已变化，请恢复原模板或重新定稿。')
      const data = this.buildExportData(meeting)
      // Last line of defence: serialise only the whitelisted export JSON and
      // assert that no personal follow-up object can reach the document builder.
      const serialized = JSON.stringify(data)
      if (serialized.includes('"followUps"') || serialized.includes('"dshScheduleId"')) {
        throw new StoreError('privacy_guard', '导出数据隔离检查失败：检测到个人跟进字段。')
      }
      let result
      try { result = fillTemplate(template, data) } catch (error) {
        throw new StoreError('export_failed', `Word 导出失败：${error instanceof Error ? error.message : String(error)}`)
      }
      const dir = path.resolve(options.dir || this.workspace.settings.exportDir || this.exportsDir)
      await fs.mkdir(dir, { recursive: true, mode: 0o700 })
      const rawName = asString(options.fileName).trim()
      const baseName = rawName ? (rawName.toLowerCase().endsWith('.docx') ? rawName.slice(0, -5) : rawName) : `${asString(meeting.date).replaceAll('-', '') || '会议'}_${safeFileStem(meeting.title || '未命名会议')}_会议纪要`
      let filename = `${safeFileStem(baseName)}.docx`
      let finalPath = path.join(dir, filename)
      let renamed = false
      for (let i = 2; i < 1000; i++) {
        try { await fs.access(finalPath); filename = `${safeFileStem(baseName)} (${i}).docx`; finalPath = path.join(dir, filename); renamed = true } catch { break }
      }
      await fs.writeFile(finalPath, result.buffer, { mode: 0o600, flag: 'wx' })
      const record = {
        id: makeId('export'), at: nowIso(), fileName: filename, path: finalPath,
        bytes: result.buffer.length, templateId, templateName: this.templateNameFor(templateId),
        title: data.会议名称, sha256: createHash('sha256').update(result.buffer).digest('hex'),
      }
      meeting.exports.unshift(record)
      meeting.updatedAt = nowIso()
      meeting.revision += 1
      await this.writeMeeting(meeting)
      this.meetings.set(meetingId, meeting)
      return { record, renamed, path: finalPath, precheck: pre, meeting: meetingSummary(meeting), fullMeeting: meeting }
    })
  }

  async getExportFilePath(meetingId, exportId) {
    const meeting = this.getMeeting(meetingId)
    const record = meeting.exports.find(e => e.id === exportId)
    if (!record) throw new StoreError('not_found', '导出记录不存在')
    return record
  }
}
