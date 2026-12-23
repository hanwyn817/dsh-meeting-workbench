import { createHash } from 'node:crypto'
import { parseIcs, icsRangeToUtc } from './ics.js'
import { uniqueStrings, dateInTimeZone } from './text.js'

export class CalendarError extends Error {
  constructor(code, message, details = undefined) {
    super(message)
    this.name = 'CalendarError'
    this.code = code
    this.details = details
  }
}

export const COREMAIL_CREDENTIAL_KEY = 'meeting-workbench/coremail'

function asString(value) { return value === undefined || value === null ? '' : String(value) }

function credentials(ctx) {
  try { return ctx.get ? ctx.get('credentials') : ctx.credentials } catch { return undefined }
}

export function publicCoremailConfig(workspace, credentialStatus = null) {
  const cfg = workspace.settings.coremail
  return {
    provider: cfg.provider || 'caldav',
    serverUrl: cfg.serverUrl || '',
    calendarUrl: cfg.calendarUrl || '',
    account: cfg.account || '',
    authType: cfg.authType || 'basic',
    defaultRangeDays: Number(cfg.defaultRangeDays) || 30,
    lastTest: cfg.lastTest || null,
    reconnect: !!credentialStatus?.reconnect,
    hasSecret: !!credentialStatus?.configured,
    credentialWritable: credentialStatus?.writable !== false,
  }
}

export function coremailBinding(config) {
  const fields = ['provider', 'serverUrl', 'calendarUrl', 'account', 'authType']
  return createHash('sha256').update(JSON.stringify(fields.map(key => config[key]))).digest('hex')
}

export async function credentialStatus(ctx, config) {
  try {
    const status = await credentials(ctx)?.describeRecord?.(COREMAIL_CREDENTIAL_KEY)
    if (!status?.configured) return status
    const configured = !!await readCoremailSecret(ctx, config)
    return { ...status, configured, reconnect: !configured }
  } catch {
    return null
  }
}

async function readCoremailSecret(ctx, config) {
  const record = await credentials(ctx)?.readRecord?.(COREMAIL_CREDENTIAL_KEY)
  if (record?.kind !== 'grant' || record.payload?.binding !== coremailBinding(config)) return ''
  return asString(record.payload.secret)
}

// Called inside the workspace write queue. Never assign a new binding to a legacy secret.
export async function commitCoremail(ctx, current, next, secret, persist) {
  const changed = coremailBinding(current) !== coremailBinding(next)
  if (secret === undefined && !changed) return persist()
  const creds = credentials(ctx)
  if (!creds?.readRecord || !creds.modifyRecord)
    throw new CalendarError('credential_unavailable', 'DSH 系统凭据存储当前不可用。')
  const previous = await creds.readRecord(COREMAIL_CREDENTIAL_KEY)
  if (secret === undefined) {
    if (previous) throw new CalendarError('secret_required', '更改连接时，请重新输入专用密码或令牌。')
    return persist()
  }
  const put = record => record
    ? creds.modifyRecord(COREMAIL_CREDENTIAL_KEY, async () => record)
    : creds.deleteRecord(COREMAIL_CREDENTIAL_KEY)
  await put(secret ? { kind: 'grant', payload: { secret, binding: coremailBinding(next) } } : null)
  try { await persist() }
  catch (error) {
    await put(previous)
    throw error
  }
}

function authHeader(config, secret) {
  if (!secret) return {}
  if (config.authType === 'bearer') return { Authorization: `Bearer ${secret}` }
  return { Authorization: `Basic ${Buffer.from(`${config.account}:${secret}`, 'utf8').toString('base64')}` }
}

export function validateHttpUrl(value, label) {
  let url
  try { url = new URL(value) } catch { throw new CalendarError('config_invalid', `${label}不是有效的 http(s) 地址。`) }
  if (!['http:', 'https:'].includes(url.protocol)) throw new CalendarError('config_invalid', `${label}必须使用 http:// 或 https://。`)
  if (url.username || url.password) throw new CalendarError('config_invalid','请在账号与密码栏填写凭据，不要写入日历地址。')
  if (url.protocol !== 'https:' && !['localhost','127.0.0.1','[::1]'].includes(url.hostname))
    throw new CalendarError('config_invalid','发送邮箱凭据需要 HTTPS 日历地址。也可以导入本地 ICS 文件。')
  return url
}

function resolveEndpoint(config) {
  const raw = config.provider === 'ics-url'
    ? (config.serverUrl || config.calendarUrl)
    : (config.calendarUrl || config.serverUrl)
  if (!asString(raw).trim()) throw new CalendarError('config_missing', '请先填写服务地址或日历地址。')
  return validateHttpUrl(asString(raw).trim(), '服务地址').toString()
}

export function decodeXmlEntities(value) {
  return asString(value)
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#([0-9]+);/g, (_, d) => String.fromCodePoint(Number(d))).replace(/&amp;/g, '&')
}

async function fetchWithTimeout(url, init, signal) {
  const timeout = AbortSignal.timeout(30_000)
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout
  try {
    return await fetch(url, { ...init, signal: combined, redirect: init.redirect || 'error' })
  } catch (error) {
    if (combined.aborted && !(signal?.aborted)) throw new CalendarError('timeout', '连接超时，请检查网络、服务器地址或稍后重试。')
    if (combined.aborted) throw new CalendarError('cancelled', '已取消日历请求。')
    throw new CalendarError('network_error', `无法连接日历服务：${error instanceof Error ? error.message : String(error)}`)
  }
}

export function statusError(response, prefix = '') {
  if (response.status === 401) return new CalendarError('auth_failed', `${prefix}认证失败（HTTP 401）。请检查账号、密码或授权令牌。`)
  if (response.status === 403) return new CalendarError('auth_failed', `${prefix}服务器拒绝访问（HTTP 403）。请确认账号有日历读取权限。`)
  if (response.status === 404) return new CalendarError('not_found', `${prefix}日历地址不存在（HTTP 404）。请核对服务地址或日历集合 URL。`)
  return new CalendarError('http_error', `${prefix}日历服务返回 HTTP ${response.status}。`)
}

// Count event markers directly in the wire response, independently of XML extraction.
// Only count logical line starts, not escaped text in event descriptions.
function countEvents(text) {
  return (text.match(/(?:^|[\r\n]|&#(?:10|13|xa|xd);)BEGIN:VEVENT(?=[\r\n]|&#(?:10|13|xa|xd);|$)/gi) || []).length
}

export function parseCheckedCalendar(ics, from, to, audit = {}) {
  const extracted = countEvents(ics)
  const returned = audit.returned ?? extracted
  const occurrences = parseIcs(ics, { from, to, audit })
  const parsed = audit.parsed
  const invalid = audit.invalid || 0
  const ok = returned === extracted && extracted === parsed && !invalid
  const message = (audit.file ? 'ICS 文件包含 ' : '服务器返回 ') + returned + ' 条事件，成功解析 ' + parsed + ' 条。' +
    (ok ? '' : '数量校验异常：提取到 ' + extracted + ' 条事件，格式异常的日历数据块 ' + invalid + ' 个。结果可能不完整，请对照网页版核实。')
  const validation = { returned, extracted, parsed, invalid, inRange:occurrences.length, ok, message }
  if (!ok && !parsed) throw new CalendarError('parse_failed',message)
  return { occurrences, validation }
}

function extractCalendarData(body, audit) {
  audit.returned = countEvents(body)
  audit.invalid = 0
  if (/^\s*BEGIN:VCALENDAR/i.test(body)) return body.trim()
  // A successful empty multistatus is normal on a day without meetings.
  if (/<(?:[\w-]+:)?multistatus\b/i.test(body) && !/<(?:[\w-]+:)?response\b/i.test(body) &&
      /(?:<\/(?:[\w-]+:)?multistatus>|<(?:[\w-]+:)?multistatus\b[^>]*\/>)/i.test(body))
    return 'BEGIN:VCALENDAR\nVERSION:2.0\nEND:VCALENDAR'
  const pieces = []
  // Coremail sends a self-closing calendar-data for the collection itself.
  // Consume it separately so it cannot capture the next event's closing tag.
  const re = /<((?:[\w.-]+:)?calendar-data)\b[^>]*?(?:\/\s*>|>([\s\S]*?)<\/\1\s*>)/gi
  let empty = false
  for (const match of body.matchAll(re)) {
    const raw = match[2]?.trim()
    if (!raw) { empty = true; continue }
    const ics = raw.startsWith('<![CDATA[') && raw.endsWith(']]>') ? raw.slice(9,-3) : decodeXmlEntities(raw)
    if (/^\s*BEGIN:VCALENDAR/i.test(ics) && /END:VCALENDAR\s*$/i.test(ics)) pieces.push(ics.trim())
    else audit.invalid++
  }
  if (!pieces.length && empty && !audit.returned && !audit.invalid &&
      (body.match(/<(?:[\w.-]+:)?response\b/gi) || []).length === 1 &&
      /<(?:[\w.-]+:)?href\b[^>]*>[^<]*\/<\/(?:[\w.-]+:)?href>/i.test(body) &&
      /HTTP\/\S+ 200\b/i.test(body)) return 'BEGIN:VCALENDAR\nVERSION:2.0\nEND:VCALENDAR'
  return pieces.join('\n')
}

export async function fetchCaldav(config, secret, from, to, signal, redirect = 'error', audit = {}) {
  const endpoint = resolveEndpoint(config)
  const { start, end } = icsRangeToUtc(from, to)
  const body = `<?xml version="1.0" encoding="utf-8" ?>
<c:calendar-query xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
  <d:prop><d:getetag/><c:calendar-data/></d:prop>
  <c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT"><c:time-range start="${start}" end="${end}"/></c:comp-filter></c:comp-filter></c:filter>
</c:calendar-query>`
  const response = await fetchWithTimeout(endpoint, {
    method: 'REPORT', redirect,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      Depth: '1',
      ...authHeader(config, secret),
    },
    body,
  }, signal)
  if (!response.ok) throw statusError(response, 'CalDAV ')
  const text = await response.text()
  const ics = extractCalendarData(text, audit)
  if (!ics.trim() && (audit.returned || audit.invalid)) throw new CalendarError('parse_failed',
    '日历解析失败：服务器返回 ' + audit.returned + ' 条事件，成功解析 0 条。请核对日历数据格式。')
  if (!ics.trim()) throw new CalendarError('bad_response', 'CalDAV 服务器已响应，但返回内容不包含 calendar-data。请确认填写的是 CalDAV 日历集合 URL。')
  return ics
}

async function fetchIcsUrl(config, secret, signal) {
  const endpoint = resolveEndpoint(config)
  const response = await fetchWithTimeout(endpoint, { method: 'GET', redirect: 'error', headers: { Accept: 'text/calendar, */*;q=0.5', ...authHeader(config, secret) } }, signal)
  if (!response.ok) throw statusError(response, 'ICS 订阅 ')
  const body = await response.text()
  if (!/^\s*BEGIN:VCALENDAR/i.test(body) || !/END:VCALENDAR\s*$/i.test(body))
    throw new CalendarError('bad_response','订阅地址没有返回有效 ICS 日历，请检查是否跳转到了登录页面。')
  return body
}

export async function fetchCoremailEvents(store, ctx, { from, to, query = '' } = {}, signal = undefined) {
  const cfg = { ...store.workspace.settings.coremail }
  const today = dateInTimeZone()
  const range = cfg.defaultRangeDays || 30
  const startDate = from || today
  const endDate = to || (() => {
    const d = new Date(`${startDate}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + range - 1)
    return d.toISOString().slice(0, 10)
  })()
  if (cfg.provider === 'coremail-open') {
    throw new CalendarError('openapi_unavailable', '尚未配置公司 Coremail 开放接口的正式地址与鉴权规范。请由管理员按公司接口文档补充适配信息，或改用 CalDAV / ICS 导入。')
  }
  if (!['caldav', 'ics-url'].includes(cfg.provider)) throw new CalendarError('config_invalid', '未知的 Coremail 接入方式。')
  resolveEndpoint(cfg)
  const secret = await readCoremailSecret(ctx, cfg)
  if (!secret) throw new CalendarError('secret_missing', '尚未保存邮箱密码或授权令牌，请先在设置中填写并进行连接测试。')
  const audit = {}
  let ics
  try {
    ics = cfg.provider === 'caldav'
      ? await fetchCaldav(cfg, secret, startDate, endDate, signal, 'error', audit)
      : await fetchIcsUrl(cfg, secret, signal)
  } catch (error) {
    if (error instanceof CalendarError) throw error
    throw new CalendarError('network_error', `读取日历失败：${error instanceof Error ? error.message : String(error)}`)
  }
  let occurrences, validation
  try {
    const checked = parseCheckedCalendar(ics, startDate, endDate, audit)
    occurrences = checked.occurrences
    validation = checked.validation
  } catch (error) {
    if (error instanceof CalendarError) throw error
    throw new CalendarError('parse_failed', `日历内容无法解析：${error instanceof Error ? error.message : String(error)}`)
  }
  const q = asString(query).trim().toLowerCase()
  if (q) occurrences = occurrences.filter(o =>
    o.title.toLowerCase().includes(q) || o.location.toLowerCase().includes(q) || o.organizer.toLowerCase().includes(q),
  )
  return {
    occurrences,
    range: { from: startDate, to: endDate },
    provider: cfg.provider,
    fetchedAt: new Date().toISOString(),
    totalRaw: validation.returned,
    validation,
  }
}

export async function testCoremailConnection(store, ctx, signal = undefined) {
  const today = dateInTimeZone()
  const result = await fetchCoremailEvents(store, ctx, { from: today, to: today }, signal)
  if (!result.validation.ok) throw new CalendarError('parse_failed', result.validation.message)
  return { ok: true, count: result.occurrences.length, checkedAt: result.fetchedAt, message: result.validation.message + `今天有 ${result.occurrences.length} 条日程。` }
}

function fieldsFromOccurrence(occ) {
  return {
    title: occ.title, date: occ.startDate, startTime: occ.startTime, endTime: occ.endTime, location: occ.location,
  }
}

function compareFieldLabels() {
  return { title: '会议名称', date: '日期', startTime: '开始时间', endTime: '结束时间', location: '会议地点' }
}

/** Add existing/import status and human-readable change hints to parsed occurrences. */
export function previewOccurrences(store, occurrences) {
  const labels = compareFieldLabels()
  const active = [...store.meetings.values()].filter(m => !m.deletedAt)
  return occurrences.map(occ => {
    const existing = active.find(m => m.source
      && m.source.uid === occ.uid
      && (m.source.occurrenceId || m.source.instanceStart) === occ.occurrenceId)
      || active.find(m => m.source && m.source.uid === occ.uid && !occ.recurring)
    if (!existing) return { ...occ, importStatus: occ.cancelled ? 'cancelled' : 'new', existingMeetingId: null, changes: [] }
    const prev = existing.source?.lastImported || fieldsFromOccurrence({ ...existing, title: existing.title, startDate: existing.date })
    const now = fieldsFromOccurrence(occ)
    const changes = []
    for (const key of Object.keys(labels)) {
      if (asString(prev[key]) !== asString(now[key]) && asString(existing[key]) !== asString(now[key])) {
        changes.push({ field: key, label: labels[key], from: asString(existing[key]), to: asString(now[key]) })
      }
    }
    let importStatus = changes.length ? 'changed' : 'imported'
    if (occ.cancelled) importStatus = 'cancelled'
    else if (existing.source?.calendarStatus === 'CANCELLED' && !occ.cancelled) importStatus = 'changed'
    return { ...occ, importStatus, existingMeetingId: existing.id, existingTitle: existing.title, changes }
  })
}

function participantTextFromOccurrence(occ) {
  const attendees = Array.isArray(occ.attendees) ? occ.attendees.slice() : []
  if (occ.organizer && !attendees.some(a => (a.email || '').toLowerCase() === occ.organizer.toLowerCase() || a.name === occ.organizer)) {
    attendees.unshift({ name: occ.organizer, email: occ.organizer.includes('@') ? occ.organizer : '' })
  }
  const names = []
  for (const attendee of attendees) {
    const email = asString(attendee.email).trim()
    const name = asString(attendee.name).trim() || email.split('@')[0]
    if (name && !names.includes(name)) names.push(name)
  }
  return names.join('、')
}

function newMeetingFromOccurrence(occ, sourceKind) {
  const lastImported = fieldsFromOccurrence(occ)
  return {
    title: occ.title || '未命名会议',
    date: occ.startDate,
    startTime: occ.startTime,
    endTime: occ.endTime,
    location: occ.location || '',
    theme: occ.description || '',
    participantText: participantTextFromOccurrence(occ),
    status: 'upcoming',
    source: {
      kind: sourceKind || 'ics-file', provider: sourceKind === 'coremail' ? 'coremail' : sourceKind || 'ics-file',
      uid: occ.uid, occurrenceId: occ.occurrenceId, instanceStart: occ.instanceStart,
      recurring: !!occ.recurring, organizer: occ.organizer || '', calendarStatus: occ.status || '',
      fetchedAt: new Date().toISOString(), lastImported,
    },
    remarks: '',
  }
}

/**
 * Create only selected new occurrences. For an explicitly requested calendar
 * update, fields are changed only when the current value still equals the last
 * imported snapshot; manually edited fields are never overwritten silently.
 */
export async function commitOccurrences(store, occurrences, options = {}) {
  const sourceKind = options.sourceKind || 'ics-file'
  const selectedKeys = new Set(Array.isArray(options.selectedKeys) ? options.selectedKeys : [])
  const applyChanges = options.applyChanges === true
  const created = []
  const updated = []
  const skipped = []
  for (const occ of occurrences) {
    const key = `${occ.uid}|${occ.occurrenceId}`
    if (!selectedKeys.has(key)) { skipped.push({ key, reason: 'not_selected' }); continue }
    const preview = previewOccurrences(store, [occ])[0]
    if (preview.importStatus === 'cancelled') {
      skipped.push({ key, meetingId: preview.existingMeetingId, reason: 'cancelled_by_calendar' })
      continue
    }
    if (applyChanges && (!preview.existingMeetingId || (occ.existingMeetingId && preview.existingMeetingId !== occ.existingMeetingId))) {
      skipped.push({ key, reason: 'missing_original' })
      continue
    }
    if (preview.importStatus === 'new') {
      const meeting = await store.createMeeting(newMeetingFromOccurrence(occ, sourceKind))
      created.push({ id: meeting.id, title: meeting.title, key })
      continue
    }
    if (preview.importStatus === 'imported') { skipped.push({ key, meetingId: preview.existingMeetingId, reason: 'already_imported' }); continue }
    if (!applyChanges) { skipped.push({ key, meetingId: preview.existingMeetingId, reason: 'changed_requires_confirmation' }); continue }
    const existing = store.getMeeting(preview.existingMeetingId)
    const last = existing.source?.lastImported || {}
    const labels = compareFieldLabels()
    const nowFields = fieldsFromOccurrence(occ)
    const next = structuredClone(existing)
    const manualProtected = []
    for (const field of Object.keys(labels)) {
      const current = asString(next[field])
      const before = asString(last[field])
      const incoming = asString(nowFields[field])
      if (current === incoming) continue
      if (current === before) next[field] = incoming
      else manualProtected.push({ field, label: labels[field], current, incoming })
    }
    next.source = {
      ...(next.source || {}),
      kind: sourceKind, uid: occ.uid, occurrenceId: occ.occurrenceId, instanceStart: occ.instanceStart,
      recurring: !!occ.recurring, organizer: occ.organizer || next.source?.organizer || '',
      calendarStatus: occ.status || '', fetchedAt: new Date().toISOString(),
      lastImported: nowFields,
    }
    const saved = await store.saveMeeting(next, existing.revision)
    updated.push({ id: saved.id, title: saved.title, key, manualProtected })
  }
  return { created, updated, skipped }
}
