import { discoverCalendar } from './discovery.js'
import fs from 'node:fs/promises'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { containsPersonal } from './privacy.js'
import { StoreError } from './store.js'
import { AiError, listModels, prepareMeetingSource, generateMinutes, extractActionCandidates, suggestFollowUp, rewriteText } from './ai.js'
import {
  CalendarError, publicCoremailConfig, credentialStatus, readCoremailSecret, saveCoremailSecret,
  clearCoremailSecret, testCoremailConnection, fetchCoremailEvents,
} from './calendar.js'
import { parseIcs } from './ics.js'
import { previewOccurrences, commitOccurrences } from './calendar.js'
import { dateInTimeZone, uniqueStrings } from './text.js'
import { nowIso, DEFAULT_AI_PROMPT, DEFAULT_AI_STYLE } from './defaults.js'

const execFileAsync = promisify(execFile)
const MAX_BODY_BYTES = 40 * 1024 * 1024

export class ApiError extends Error {
  constructor(code, message, details = undefined) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.details = details
  }
}

async function readJsonBody(req) {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > MAX_BODY_BYTES) throw new ApiError('too_large', '提交内容超过 40MB 上限。')
    chunks.push(chunk)
  }
  if (!chunks.length) return {}
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch {
    throw new ApiError('bad_json', '请求内容不是有效 JSON。')
  }
}

function sendJson(res, status, payload) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8')
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(body)
}

function asString(value) { return value === undefined || value === null ? '' : String(value) }
function isObject(value) { return value !== null && typeof value === 'object' && !Array.isArray(value) }

function errorStatus(code) {
  if (code === 'not_found') return 404
  if (code === 'conflict') return 409
  if (code === 'ai_unavailable' || code === 'credential_unavailable') return 503
  if (code === 'ai_failed' || code === 'ai_timeout' || code === 'ai_truncated' || code === 'ai_invalid' || code === 'ai_empty') return 502
  return 400
}

function getService(ctx, name) {
  try { return ctx.get ? ctx.get(name) : ctx[name] } catch { return undefined }
}

function localDateTimeToDate(text) {
  const value = asString(text).trim()
  if (!value) return null
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return new Date(`${value}:00+08:00`)
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

async function openPath(ctx, filePath, reveal) {
  if (!filePath) throw new ApiError('not_found', '文件路径为空')
  await fs.access(filePath)
  const desktopFiles = getService(ctx, 'desktopFiles')
  if (desktopFiles?.open) {
    try {
      await desktopFiles.open(reveal ? { path: filePath, action: 'reveal' } : { path: filePath }, AbortSignal.timeout(15_000))
      return { ok: true, via: 'desktopFiles' }
    } catch {
      // Some headless Web compositions expose a desktopFiles seam that cannot
      // reach a native opener. Fall through to the same-platform process helper.
    }
  }
  try {
    if (process.platform === 'darwin') await execFileAsync('open', reveal ? ['-R', filePath] : [filePath])
    else if (process.platform === 'win32') {
      if (reveal) await execFileAsync('explorer.exe', [`/select,${filePath}`])
      else await execFileAsync('cmd.exe', ['/c', 'start', '', filePath])
    } else {
      await execFileAsync('xdg-open', [reveal ? path.dirname(filePath) : filePath])
    }
    return { ok: true, via: 'native-process' }
  } catch (error) {
    throw new ApiError('open_failed', `无法调用系统打开操作：${error instanceof Error ? error.message : String(error)}`)
  }
}

export function createApiHandler(store, ctx) {
  async function bootstrap() {
    const [base, models, cred] = await Promise.all([
      store.getBootstrap(), listModels(ctx), credentialStatus(ctx),
    ])
    return {
      ...base,
      coremail: publicCoremailConfig(store.workspace, cred),
      models,
      defaults: { aiPrompt: DEFAULT_AI_PROMPT, aiStyle: DEFAULT_AI_STYLE },
      today: dateInTimeZone(),
      now: nowIso(),
    }
  }

  async function configureCalendar(params) {
    const initial = store.workspace.settings.coremail
    const secret = asString(params.secret)
    const verified = await discoverCalendar(params.account, secret)
    await store.enqueue(async () => {
      const settings = store.workspace.settings
      if (JSON.stringify(settings.coremail) !== JSON.stringify(initial))
        throw new StoreError('conflict','连接设置已有更新，请刷新后再试。')
      const previous = await readCoremailSecret(ctx)
      await saveCoremailSecret(ctx, secret)
      try {
        store.workspace.settings = {...settings, coremail:{...initial,...verified}}
        await store.writeWorkspace()
      } catch (error) {
        store.workspace.settings = settings
        await saveCoremailSecret(ctx,previous)
        throw error
      }
    })
    return {coremail:publicCoremailConfig(store.workspace,await credentialStatus(ctx))}
  }

  async function saveCoremail(params) {
    const current = store.workspace.settings.coremail
    if (params.disconnect === true) {
      await clearCoremailSecret(ctx)
      const settings = { ...store.workspace.settings, coremail: { ...current, lastTest: null } }
      await store.saveWorkspace({ settings })
      return { coremail: publicCoremailConfig(store.workspace, await credentialStatus(ctx)) }
    }
    const next = {
      ...current,
      provider: ['caldav', 'ics-url', 'coremail-open'].includes(params.provider) ? params.provider : current.provider,
      serverUrl: asString(params.serverUrl).trim(),
      calendarUrl: asString(params.calendarUrl).trim(),
      account: asString(params.account).trim(),
      authType: params.authType === 'bearer' ? 'bearer' : 'basic',
      defaultRangeDays: Math.min(365, Math.max(1, Math.floor(Number(params.defaultRangeDays) || 30))),
      lastTest: null,
    }
    for (const address of [next.serverUrl,next.calendarUrl].filter(Boolean)) {
      let url
      try {url = new URL(address)} catch {throw new ApiError('invalid_url','请输入完整日历地址。')}
      if (url.username || url.password) throw new ApiError('invalid_url','请移除网址中的账号和密码，使用专用凭据栏。')
    }
    if (!params.secret && !params.clearSecret &&
        ['serverUrl','calendarUrl','provider','account','authType'].some(key=>current[key]!==next[key]) &&
        (await credentialStatus(ctx))?.configured)
      throw new ApiError('secret_required','更改服务地址、账号或认证方式时，请重新输入专用密码或令牌。')
    if (params.secret) await saveCoremailSecret(ctx, asString(params.secret))
    if (params.clearSecret === true) await clearCoremailSecret(ctx)
    const settings = { ...store.workspace.settings, coremail: next }
    await store.saveWorkspace({ settings })
    return { coremail: publicCoremailConfig(store.workspace, await credentialStatus(ctx)) }
  }

  async function recordCoremailTest(result) {
    const settings = {
      ...store.workspace.settings,
      coremail: { ...store.workspace.settings.coremail, lastTest: result },
    }
    await store.saveWorkspace({ settings })
  }

  async function scheduleFollowUpReminder(params) {
    const schedule = getService(ctx, 'schedule')
    if (!schedule?.create) throw new ApiError('schedule_unavailable', 'DSH 定时提醒服务当前不可用。你仍可使用本待跟进的提醒时间在清单中查看到期事项。')
    const found = store.allFollowUps().find(f => f.id === params.id)
    if (!found) throw new ApiError('not_found', '跟进事项不存在')
    if (found.completed) throw new ApiError('invalid', '已完成的跟进事项不能创建提醒。')
    if (found.dshScheduleId) throw new ApiError('already_scheduled', '这条跟进事项已经创建过 DSH 定时提醒。')
    const at = localDateTimeToDate(found.remindAt)
    if (!at) throw new ApiError('remind_time_missing', '请先设置提醒时间，再同步到 DSH 定时提醒。')
    if (at.getTime() <= Date.now()) throw new ApiError('remind_time_past', '提醒时间必须在未来，请先修改提醒时间。')
    let entry
    try {
      entry = await schedule.create({
        title: `跟进提醒：${String(found.title || '会议工作台事项').slice(0, 80)}`.slice(0, 120),
        prompt: `这是会议工作台里的个人跟进提醒。请提醒我处理后查看「会议工作台 → 我的跟进」：${found.title}`,
        timing: { kind: 'at', at: at.toISOString() },
        target: { kind: 'new_once' },
      })
    } catch (error) {
      throw new ApiError('schedule_failed', `创建 DSH 定时提醒失败：${error instanceof Error ? error.message : String(error)}`)
    }
    const scheduleId = entry?.id || entry?.record?.id || entry?.scheduleId
    if (!scheduleId) throw new ApiError('schedule_failed', 'DSH 定时提醒服务未返回任务编号。')
    const patched = await store.patchFollowUp({
      id: found.id, meetingId: found.meetingId, patch: { dshScheduleId: String(scheduleId) },
    })
    return { ...patched, scheduleId: String(scheduleId) }
  }

  async function dispatch(method, params) {
    switch (method) {
      case 'bootstrap':
        return bootstrap()
      case 'meeting.get': {
        const meeting = store.getMeeting(params.id)
        return { meeting }
      }
      case 'meeting.create': {
        const meeting = await store.createMeeting(params.meeting || {})
        const summary = store.listMeetings({ includeDeleted: true }).find(x => x.id === meeting.id)
        return { meeting, summary, followUps: store.allFollowUps() }
      }
      case 'meeting.save': {
        const meeting = await store.saveMeeting(params.meeting, params.expectedRevision)
        return {
          meeting,
          summary: store.listMeetings({ includeDeleted: true }).find(x => x.id === meeting.id),
          followUps: store.allFollowUps(),
        }
      }
      case 'meeting.delete': {
        const meeting = await store.deleteMeeting(params.id)
        return { meeting, summary: store.listMeetings({ includeDeleted: true }).find(x => x.id === meeting.id) }
      }
      case 'meeting.restore': {
        const meeting = await store.restoreMeeting(params.id)
        return { meeting, summary: store.listMeetings({ includeDeleted: true }).find(x => x.id === meeting.id) }
      }
      case 'meeting.purge':
        return store.purgeMeeting(params.id)
      case 'meeting.duplicate': {
        const meeting = await store.duplicateMeeting(params.id)
        return { meeting, summary: store.listMeetings({ includeDeleted: true }).find(x => x.id === meeting.id) }
      }
      case 'workspace.save': {
        const workspace = await store.saveWorkspace(params.workspace)
        return { workspace, templates: store.listTemplates() }
      }
      case 'coremail.discover':
        return configureCalendar(params)
      case 'coremail.save':
        return saveCoremail(params)
      case 'coremail.test': {
        const checkedAt = nowIso()
        try {
          const result = await testCoremailConnection(store, ctx)
          const test = { ok: true, at: checkedAt, message: result.message, count: result.count }
          await recordCoremailTest(test)
          return { test, coremail: publicCoremailConfig(store.workspace, await credentialStatus(ctx)) }
        } catch (error) {
          const code = error instanceof CalendarError ? error.code : 'test_failed'
          const message = error instanceof Error ? error.message : String(error)
          await recordCoremailTest({ ok: false, at: checkedAt, message, code })
          if (error instanceof CalendarError) throw error
          throw new CalendarError('test_failed', message)
        }
      }
      case 'coremail.fetch': {
        const fetched = await fetchCoremailEvents(store, ctx, {
          from: asString(params.from), to: asString(params.to), query: asString(params.query),
        })
        return { ...fetched, occurrences: previewOccurrences(store, fetched.occurrences) }
      }
      case 'ics.preview': {
        const text = asString(params.icsText)
        if (!/BEGIN:VCALENDAR/i.test(text) || !/BEGIN:VEVENT/i.test(text)) throw new CalendarError('invalid_ics', '所选文件不是包含 VEVENT 的 ICS 日历。')
        const from = asString(params.from) || dateInTimeZone()
        const to = asString(params.to) || (() => { const d = new Date(`${from}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 90); return d.toISOString().slice(0, 10) })()
        let occurrences
        try { occurrences = parseIcs(text, { from, to }) } catch (error) { throw new CalendarError('parse_failed', `ICS 文件无法解析：${error instanceof Error ? error.message : String(error)}`) }
        return { occurrences: previewOccurrences(store, occurrences), range: { from, to }, fileName: asString(params.fileName) }
      }
      case 'import.commit': {
        if (!Array.isArray(params.occurrences)) throw new ApiError('invalid', '没有可导入的日历行程。')
        return commitOccurrences(store, params.occurrences, {
          sourceKind: params.sourceKind, selectedKeys: params.selectedKeys, applyChanges: params.applyChanges === true,
        }).then(result => ({ ...result, followUps: store.allFollowUps(), meetings: store.listMeetings() }))
      }
      case 'followup.patch': {
        const result = await store.patchFollowUp(params)
        if (params.patch?.completed === true && result.followUp.dshScheduleId) {
          try {
            const schedule = getService(ctx, 'schedule')
            await schedule?.edit?.({ id: result.followUp.dshScheduleId, action: 'delete' })
            if (schedule?.edit) {
              const clean = await store.patchFollowUp({ id: result.followUp.id, meetingId: result.followUp.meetingId, patch: { dshScheduleId: null } })
              return { ...clean, followUps: store.allFollowUps() }
            }
          } catch {}
        }
        return { ...result, followUps: store.allFollowUps() }
      }
      case 'followup.schedule':
        return { ...(await scheduleFollowUpReminder(params)), followUps: store.allFollowUps() }
      case 'ai.minutes': {
        const meeting = store.getMeeting(params.id)
        if (params.expectedRevision !== undefined && meeting.revision !== Number(params.expectedRevision))
          throw new StoreError('conflict','开始整理前资料已有更新，请先重新载入。')
        const result = await generateMinutes(ctx, store.workspace, meeting)
        const current = store.getMeeting(params.id)
        if (params.expectedRevision !== undefined && current.revision !== Number(params.expectedRevision)) {
          throw new StoreError('conflict', 'AI 生成期间会议已有新的编辑，结果未应用，避免覆盖你刚输入的内容。请保存后重试。')
        }
        return { ...result, meetingId: meeting.id, revision: current.revision }
      }
      case 'ai.structure-action': {
        const meeting = store.getMeeting(params.id)
        const item = meeting.actionItems.find(a => a.id === params.actionId)
        const quote = item?.sourceQuote || item?.desc
        if (!quote || containsPersonal(meeting,quote) || !prepareMeetingSource(meeting).text.includes(quote))
          throw new AiError('source_missing','请确认行动事项原文仍在正式记录中，且未标为个人跟进。')
        return extractActionCandidates(ctx, store.workspace, { ...meeting, actionItems: [], annotations: [], record: {plainText:quote} })
      }
      case 'ai.extract-actions': {
        const meeting = store.getMeeting(params.id)
        return extractActionCandidates(ctx, store.workspace, meeting)
      }
      case 'ai.suggest-followup': {
        return suggestFollowUp(ctx, store.workspace, params)
      }
      case 'ai.rewrite': {
        const meeting = store.getMeeting(params.id)
        prepareMeetingSource(meeting)
        if (containsPersonal(meeting,[params.text,params.instruction])) throw new AiError('private_overlap','所选内容含个人跟进原文，请核对。')
        return rewriteText(ctx, store.workspace, params)
      }
      case 'models.list':
        return listModels(ctx)
      case 'export.precheck':
        return store.precheck(store.getMeeting(params.id))
      case 'export.word':
        return store.exportWord(params.id, { fileName: params.fileName, dir: params.dir, expectedRevision: params.expectedRevision })
      case 'export.open': {
        const record = await store.getExportFilePath(params.id, params.exportId)
        const opened = await openPath(ctx, record.path, params.action === 'reveal')
        return { ...opened, path: record.path }
      }
      case 'template.upload':
        return store.uploadTemplate({ name: params.name, base64: params.base64 })
      case 'template.activate':
        return { templates: await store.activateTemplate(params.id) }
      case 'template.delete':
        return { templates: await store.deleteTemplate(params.id) }
      case 'template.test':
        return store.testTemplate(params.id)
      case 'data.openDir':
        return { ...(await openPath(ctx, store.dataDir, true)), path: store.dataDir }
      default:
        throw new ApiError('unknown_method', `未知操作：${method}`)
    }
  }

  return async function handle(req, res) {
    try {
      if (req.method !== 'POST') {
        sendJson(res, 405, { ok: false, error: { code: 'method_not_allowed', message: '仅支持 POST' } })
        return
      }
      const body = await readJsonBody(req)
      const method = asString(body?.method)
      const params = isObject(body?.params) ? body.params : {}
      if (!method) throw new ApiError('bad_request', '缺少操作名')
      const data = await dispatch(method, params)
      sendJson(res, 200, { ok: true, data })
    } catch (error) {
      const name = error?.name
      const code = error?.code || 'internal_error'
      const status = name === 'AiError' ? (code === 'ai_unavailable' ? 503 : 502) : errorStatus(code)
      const message = error instanceof Error ? error.message : String(error)
      if (status >= 500) {
        try { ctx.logger?.warn?.(`meeting-workbench: ${code}`) } catch {}
      }
      if (!res.headersSent) sendJson(res, status, {
        ok: false,
        error: { code, message, ...(error?.details !== undefined ? { details: error.details } : {}) },
      })
      else try { res.end() } catch {}
    }
  }
}
