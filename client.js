window.__ModuleLoader__.load({
  id: "dsh-meeting-workbench",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
// Shared by the host and the generated browser bundle. No HTML in the data model.
function chineseNumber(i) {
  const digits = '零一二三四五六七八九'
  if (i < 10) return digits[i]
  if (i >= 100) return String(i)
  return (i >= 20 ? digits[Math.floor(i / 10)] : '') + '十' + (i % 10 ? digits[i % 10] : '')
}

function resolutionBody(data) {
  if (typeof data?.会议决议正文 === 'string') return data.会议决议正文
  const lines = [data?.决议概述 || '']
  let n = 0
  for (const group of Array.isArray(data?.会议决议) ? data.会议决议 : []) {
    if (String(group?.议题 ?? '').trim()) lines.push('# ' + chineseNumber(++n) + '、' + group.议题)
    let j = 0
    for (const item of Array.isArray(group?.条目) ? group.条目 : []) {
      if (String(item ?? '').trim()) lines.push(++j + '. ' + item)
    }
  }
  return lines.filter(Boolean).join('\n')
}

function resolutionBlocks(body) {
  return body.split(/\r\n?|\n/).map(line => {
    const heading = line.match(/^(#{1,3})[ \t]+/)
    const level = heading?.[1].length || 0
    const text = line.slice(heading?.[0].length || 0)
    const runs = text.split(/\*\*([^*]+)\*\*/g).map((value, i) => ({ value, bold: i % 2 === 1 })).filter(r => r.value)
    const plain = runs.map(r => r.value).join('')
    const numbered = /^(?:\d+[、．]|\d+\.(?!\d)|[（(]\d+[）)])/.test(plain)
    return { level, runs, plain, numbered }
  })
}

const chineseIndices = new Map(Array.from({length: 99}, (_, i) => [chineseNumber(i + 1), i + 1]))

function resolutionWarnings(body) {
  const warnings = []
  const blocks = resolutionBlocks(body)
  if (!blocks.some(b => !b.level && b.plain.trim())) warnings.push({code:'resolutions_missing', message:'会议决议缺少正文。'})
  const sequence = new Map()
  for (const {plain,level} of blocks) {
    const match = plain.match(/^([（(]?)([一二三四五六七八九十]+|\d+)([）)、．]|\.(?!\d))/)
    if (!match && !level) continue
    const [,open,number] = match || []
    const cn = chineseIndices.has(number)
    const depth = level || (cn ? (open ? 2 : 1) : (open ? 4 : 3))
    for (const key of sequence.keys()) if (key > depth) sequence.delete(key)
    if (!match) { sequence.delete(depth); continue }
    const current = cn ? chineseIndices.get(number) : Number(number)
    const previous = sequence.get(depth)
    if (previous && previous.cn === cn && previous.open === open && current !== previous.current + 1)
      warnings.push({code:'resolution_number', message:'请核对重复或跳号的段落编号「' + match[0] + '」'})
    sequence.set(depth, {current, cn, open})
  }
  return warnings
}


/* ---- 00-base.js ---- */
/* 会议工作台 Client — a no-build React module split into ordered source fragments. */
const React = require('react')
const {
  useState, useEffect, useRef, useMemo, useCallback, useLayoutEffect, Fragment,
} = React
const h = React.createElement
const D = (props, ...children) => h('div', props, ...children)
const Span = (props, ...children) => h('span', props, ...children)
const Btn = (props, ...children) => h('button', props, ...children)
const Inp = props => h('input', props)
const TA = props => h('textarea', props)
const Sel = (props, ...children) => h('select', props, ...children)
const Opt = (props, ...children) => h('option', props, ...children)
const Lbl = (props, ...children) => h('label', props, ...children)
const P = (props, ...children) => h('p', props, ...children)

// DSH can resize a workspace pane without resizing the browser window.
function usePanelWidth(ref) {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    const measure = () => setWidth(el.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return width
}

let runtimeCtx = null
let appNotify = () => {}

const STATUS_META = {
  upcoming: { label: '待召开', tone: 'idle' },
  recording: { label: '记录中', tone: 'blue' },
  'to-organize': { label: '待整理', tone: 'yellow' },
  draft: { label: '纪要草稿', tone: 'orange' },
  completed: { label: '已完成', tone: 'green' },
  archived: { label: '已归档', tone: 'gray' },
}
const STATUS_ORDER = ['upcoming', 'recording', 'to-organize', 'draft', 'completed', 'archived']
const ANN_META = {
  action: { label: '行动事项', short: '行动', tone: 'blue', key: '1' },
  followup: { label: '需跟进事项', short: '跟进', tone: 'orange', key: '2' },
  highlight: { label: '重点内容', short: '重点', tone: 'yellow', key: '3' },
  irrelevant: { label: '不相关', short: '不相关', tone: 'gray', key: '4' },
}
const ACTION_FIELD_LABELS = {
  desc: '事项描述', plan: '行动计划', standard: '检查标准', deadline: '计划时间', owner: '责任人', department: '责任部门',
}
const ACTION_FIELD_KEYS = ['desc', 'plan', 'standard', 'deadline', 'owner', 'department']

function uid(prefix) {
  const core = (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function')
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
  return `${prefix}-${core}`
}

function nowIso() { return new Date().toISOString() }

function localDateStr(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function localDateTimeStr(date = new Date()) {
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${localDateStr(date)}T${hh}:${mm}`
}

function fmtDateCN(value, withWeek = false) {
  if (!value || !/^\d{4}-\d{2}-\d{2}/.test(value)) return value || '未定'
  const [y, m, d] = value.slice(0, 10).split('-').map(Number)
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  const wd = withWeek ? ` ${weekdays[new Date(y, m - 1, d).getDay()]}` : ''
  return `${y}年${m}月${d}日${wd}`
}

function fmtShortDate(value) {
  if (!value) return '—'
  return String(value).slice(5, 10).replace('-', '/')
}

function fmtTimeLabel(meeting) {
  if (meeting?.startTime && meeting?.endTime) return `${meeting.startTime}–${meeting.endTime}`
  return meeting?.startTime || (meeting?.allDay ? '全天' : '时间待定')
}

function fmtDateTime(value) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 16).replace('T', ' ')
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function plainFromHtml(html) {
  if (!html) return ''
  try {
    const box = document.createElement('div')
    box.innerHTML = html
    return (box.innerText || box.textContent || '').replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
  } catch { return String(html).replace(/<[^>]+>/g, '') }
}

function clipText(text, n = 48) {
  const value = String(text || '').replace(/\s+/g, ' ').trim()
  return value.length > n ? value.slice(0, n) + '…' : value
}

function meetingDateMs(meeting) {
  if (!meeting?.date) return Number.POSITIVE_INFINITY
  const start = meeting.startTime ? `${meeting.date}T${meeting.startTime}:00` : `${meeting.date}T23:59:00`
  const ms = new Date(start).getTime()
  return Number.isNaN(ms) ? Number.POSITIVE_INFINITY : ms
}

function compareMeetingStart(a, b) {
  return (a.date || '9999-99-99').localeCompare(b.date || '9999-99-99')
    || (a.startTime || '99:99').localeCompare(b.startTime || '99:99')
}

function eventHasText(e, text) { return !text || (e.target && e.target.innerText.includes(text)) }

function isMacLike() {
  return typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '')
}

function posixTimeZoneNow() { return localDateStr() }

function downloadTextFile(name, content, mime) {
  const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error || new Error('文件读取失败'))
    reader.onload = () => resolve(String(reader.result || ''))
    reader.readAsText(file, 'utf-8')
  })
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error || new Error('文件读取失败'))
    reader.onload = () => {
      const result = String(reader.result || '')
      const comma = result.indexOf(',')
      resolve(comma >= 0 ? result.slice(comma + 1) : result)
    }
    reader.readAsDataURL(file)
  })
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error || '操作失败')
}

function escapeSelectorValue(value) {
  return String(value).replace(/["\\]/g, '\\$&')
}

/** Escape text before using it in a relative selector. */
function cssEscape(value) {
  if (globalThis.CSS && typeof globalThis.CSS.escape === 'function') return globalThis.CSS.escape(String(value))
  return String(value).replace(/[^a-zA-Z0-9_-]/g, ch => `\\${ch}`)
}

function cloneMeetingForEdit(meeting) {
  return typeof structuredClone === 'function' ? structuredClone(meeting) : JSON.parse(JSON.stringify(meeting))
}


/* ---- 10-api.js ---- */
async function mwApi(method, params = {}, signal = undefined) {
  let response
  try {
    response = await fetch('/meeting-workbench/api', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, params }),
      signal,
    })
  } catch (error) {
    if (error && error.name === 'AbortError') throw error
    const wrapped = new Error('无法连接会议工作台的本地服务。请确认 DSH 正在运行。')
    wrapped.code = 'network_error'
    throw wrapped
  }
  let payload = null
  try { payload = await response.json() } catch {}
  if (!response.ok || !payload || payload.ok !== true) {
    const info = payload && payload.error ? payload.error : {}
    const error = new Error(info.message || `会议工作台请求失败（HTTP ${response.status}）`)
    error.code = info.code || 'request_failed'
    error.details = info.details
    error.status = response.status
    throw error
  }
  return payload.data
}

const MW_BASE_STYLE = `
.mw-root, .mw-root * { box-sizing: border-box; }
.mw-root {
  container: workbench / inline-size;
  --mw-accent: var(--dsw-alias-brand-primary, #385ed6);
  --mw-tint: color-mix(in srgb, var(--mw-accent) 10%, var(--dsw-alias-bg-layer-1));
  height: 100%; min-height: 0; display: flex; flex-direction: column;
  color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base);
  font-size: 13px; line-height: 1.55; overflow: hidden;
}
.mw-root :where(button, input, textarea, select) { font: inherit; color: inherit; }
.mw-root button { cursor: pointer; }
.mw-root button:disabled { cursor: not-allowed; opacity: .55; }
.mw-root a { color: var(--dsw-alias-brand-primary); }
.mw-scroll { overflow: auto; min-height: 0; min-width: 0; }
.mw-topbar {
  flex: 0 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
  padding: 12px 24px; border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.mw-brand { display: flex; align-items: center; gap: 8px; font-weight: 650; font-size: 15px; letter-spacing: .02em; margin-right: 6px; white-space: nowrap; }
.mw-brand-mark { width: 31px; height: 31px; display: grid; place-items: center; border-radius: 7px; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-nav { display: flex; flex-wrap: wrap; gap: 2px; align-items: center; }
.mw-navbtn { display:inline-flex;align-items:center;gap:3px;
  border: 0; background: transparent; border-radius: 6px; padding: 7px 10px; white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
}
.mw-navbtn svg { display:block; }
.mw-root .mw-item-head { flex-wrap:wrap; }
.mw-root .mw-field, .mw-root .mw-item-card { min-width:0; }
.mw-root .mw-quote { overflow-wrap:anywhere; }
.mw-root button:focus-visible { outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px; }
.mw-navbtn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mw-navbtn.mw-active { color: var(--mw-accent); background: var(--mw-tint); font-weight: 600; }
.mw-topspacer { flex: 1 1 auto; min-width: 0; }
.mw-row { display: flex; align-items: center; gap: 8px; }
.mw-row-wrap { flex-wrap: wrap; }
.mw-gap4 { gap: 4px; } .mw-gap12 { gap: 12px; } .mw-gap16 { gap: 16px; }
.mw-grow { flex: 1 1 auto; min-width: 0; }
.mw-muted { color: var(--dsw-alias-label-secondary); }
.mw-faint { color: var(--dsw-alias-state-idle-primary); }
.mw-small { font-size: 12px; } .mw-xs { font-size: 11px; }
.mw-bold { font-weight: 600; }
.mw-ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-wrap { white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 28px;
  padding: 4px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); white-space: nowrap;
  font-size: 12px; line-height: 1.25;
}
.mw-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.mw-btn-primary { border-color: var(--dsw-alias-button-primary-fill); background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-btn-primary:hover:not(:disabled) { filter: brightness(1.06); background: var(--dsw-alias-button-primary-hover); }
.mw-btn-ghost { border-color: transparent; background: transparent; }
.mw-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.mw-btn-danger { color: var(--dsw-alias-state-error-primary); }
.mw-btn-sm { min-height: 26px; padding: 3px 8px; font-size: 12px; }
.mw-btn-lg { min-height: 34px; padding: 6px 14px; font-size: 13px; }
.mw-iconbtn { border: 0; background: transparent; width: 26px; height: 26px; padding: 0; border-radius: 6px; display: inline-grid; place-items: center; color: var(--dsw-alias-label-secondary); }
.mw-iconbtn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mw-input, .mw-textarea, .mw-select {
  width: 100%; border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; padding: 5px 8px;
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); outline: none;
}
.mw-input:focus, .mw-textarea:focus, .mw-select:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); }
.mw-input { min-height: 30px; }
.mw-textarea { resize: vertical; line-height: 1.65; }
.mw-select { min-height: 30px; }
.mw-label { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-label > .mw-input, .mw-label > .mw-textarea, .mw-label > .mw-select { color: var(--dsw-alias-label-primary); font-size: 13px; }
.mw-field { display: flex; flex-direction: column; gap: 4px; }
.mw-field-title { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-page { flex: 1 1 auto; min-height: 0; padding: 18px 24px 32px; }
.mw-page-title { margin: 0; font-size: 20px; line-height: 1.35; font-weight: 650; letter-spacing: .01em; }
.mw-page-sub { margin: 3px 0 0; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-page-head { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 14px; flex-wrap: wrap; }
.mw-section { margin-top: 18px; }
.mw-section-title { margin: 0 0 8px; font-size: 13px; font-weight: 650; display: flex; align-items: center; gap: 8px; }
.mw-panel { border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); }
.mw-panel-pad { padding: 14px; }
.mw-list { display: flex; flex-direction: column; }
.mw-list-row { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-top: 1px solid var(--dsw-alias-border-l1); min-width: 0; }
.mw-list-row:first-child { border-top: 0; }
.mw-list-row:hover { background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 70%, transparent); }
.mw-list-main { flex: 1 1 auto; min-width: 0; }
.mw-list-title { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-list-sub { font-size: 11px; color: var(--dsw-alias-label-secondary); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-badge { display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 99px; font-size: 11px; line-height: 1.6; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.mw-badge-green { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent); }
.mw-badge-blue { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); }
.mw-badge-orange { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent); }
.mw-badge-yellow { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 20%, transparent); }
.mw-badge-red { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 13%, transparent); }
.mw-badge-gray { color: var(--dsw-alias-state-idle-primary); background: var(--dsw-alias-bg-layer-2); }
.mw-badge-purple { color: #72519a; background: rgba(134, 92, 186, .15); }
.mw-empty { padding: 22px 18px; text-align: center; color: var(--dsw-alias-label-secondary); border: 1px dashed var(--dsw-alias-border-l1); border-radius: 9px; font-size: 12px; line-height: 1.7; }
.mw-empty strong { display: block; color: var(--dsw-alias-label-primary); font-size: 13px; margin-bottom: 3px; }
.mw-grid2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
.mw-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.mw-grid4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.mw-dashboard { max-width: 1260px; margin: 0 auto; }
.mw-dashboard .mw-page-head { align-items: center; margin: 6px 0 22px; }
.mw-dashboard .mw-page-title { font-size: 24px; }
.mw-dashboard .mw-page-head .mw-btn, .mw-topbar > .mw-btn { min-height: 34px; padding: 6px 13px; font-size: 13px; gap: 7px; }
.mw-home-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(300px, 1fr); gap: 20px; align-items: start; }
.mw-home-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; }
.mw-home-panel { padding: 18px 20px 10px; min-width: 0; border-radius: 14px; box-shadow: 0 2px 5px #15274906; }
.mw-home-head { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; min-height: 28px; }
.mw-home-head h3 { margin: 0; font-size: 15px; }
.mw-home-head > svg, .mw-dashboard .mw-btn-ghost { color: var(--mw-accent); }
.mw-count { border-radius: 6px; min-width: 21px; padding: 1px 6px; text-align: center; background: var(--mw-tint); color: var(--mw-accent); font-size: 12px; font-weight: 600; }
.mw-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; margin: 4px 0 12px; }
.mw-week button { border: 0; border-radius: 10px; padding: 8px 0 6px; display: grid; justify-items: center; grid-template-rows: 19px 29px 5px; color: var(--dsw-alias-label-secondary); background: transparent; font-size: 12px; }
.mw-week b { color: var(--dsw-alias-label-primary); font-size: 17px; font-variant-numeric: tabular-nums; }
.mw-week i { background: var(--mw-accent); width: 5px; border-radius: 50%; }
.mw-week button:is(:hover,[aria-current]) { background: var(--mw-tint); }
.mw-week button[aria-pressed=true] { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-week [aria-pressed=true] b { color: inherit; }
.mw-week [aria-pressed=true] i { background: currentColor; }
.mw-agenda-empty, .mw-home-panel .mw-empty-inline { border-top: 1px solid var(--dsw-alias-border-l1); padding: 22px 4px; }
.mw-home-panel .mw-empty-inline { font-size: 13px; line-height: 1.8; }
.mw-agenda-empty { display: grid; justify-items: center; gap: 6px; padding-bottom: 12px; }
.mw-empty-icon { color: var(--mw-accent); background: var(--mw-tint); padding: 11px; border-radius: 16px; margin-bottom: 4px; }
.mw-home-row, .mw-home-row button { text-align: left; background: transparent; border: 0; padding: 0; }
.mw-home-row { width: 100%; display: flex; align-items: center; gap: 12px; padding: 14px 0; border-top: 1px solid var(--dsw-alias-border-l1); }
.mw-home-row input { accent-color: var(--mw-accent); flex: none; width: 16px; height: 16px; margin: 0; cursor: pointer; }
.mw-home-row .mw-list-title, .mw-home-row .mw-list-sub { display: block; }
.mw-home-row .mw-list-title { font-size: 14px; }
.mw-home-row .mw-list-sub { font-size: 12px; }
.mw-home-row .mw-list-sub:empty { display: none; }
.mw-home-row > svg { color: var(--dsw-alias-label-secondary); }
.mw-home-row:hover .mw-list-title { color: var(--mw-accent); }
.mw-dateblock { flex: 0 0 58px; font-weight: 600; color: var(--mw-accent); font-variant-numeric: tabular-nums; border-right: 2px solid var(--mw-tint); }
.mw-tabstrip { display: flex; flex-wrap: wrap; align-items: center; gap: 3px; border-bottom: 1px solid var(--dsw-alias-border-l1); margin-bottom: 12px; }
.mw-tab { border: 0; background: transparent; padding: 7px 10px 8px; color: var(--dsw-alias-label-secondary); border-bottom: 2px solid transparent; margin-bottom: -1px; font-size: 12px; }
.mw-tab:hover { color: var(--dsw-alias-label-primary); }
.mw-tab.mw-active { color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-brand-primary); font-weight: 600; }
.mw-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 3px; padding: 5px 6px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-toolbtn { border: 0; background: transparent; border-radius: 5px; min-width: 27px; height: 27px; padding: 0 6px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.mw-toolbtn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mw-toolbtn.mw-on { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent); color: var(--dsw-alias-label-primary); }
.mw-toolsep { width: 1px; height: 16px; background: var(--dsw-alias-border-l1); margin: 0 3px; }
.mw-record-shell { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.mw-record-head { flex: 0 0 auto; padding: 10px 16px 8px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-record-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mw-record-title { border: 1px solid transparent; background: transparent; font-size: 20px; font-weight: 650; padding: 2px 5px; border-radius: 5px; min-width: 120px; flex: 1 1 260px; }
.mw-record-title:hover, .mw-record-title:focus { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); outline: none; }
.mw-save-state { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; font-size: 11px; }
.mw-save-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); }
.mw-save-state.error .mw-save-dot { background: var(--dsw-alias-state-error-primary); }
.mw-save-state.saving .mw-save-dot { background: var(--dsw-alias-state-warn-primary); }
.mw-record-body { flex: 1 1 auto; min-height: 0; display: grid; }
.mw-rail { display: flex; flex-direction: column; min-height: 0; min-width: 0; border-right: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-rail-head { padding: 8px 10px; font-size: 11px; color: var(--dsw-alias-label-secondary); display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mw-rail-list { overflow: auto; min-height: 0; padding: 4px; }
.mw-rail-item { display: block; width: 100%; text-align: left; border: 0; background: transparent; border-radius: 6px; padding: 6px 7px; }
.mw-rail-item:hover { background: var(--dsw-alias-bg-layer-2); }
.mw-rail-item.mw-on { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent); }
.mw-rail-item .t { display: block; font-size: 12px; font-weight: 550; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mw-rail-item .m { display: block; font-size: 10px; color: var(--dsw-alias-label-secondary); margin-top: 2px; }
.mw-center { min-width: 0; min-height: 0; display: flex; flex-direction: column; background: var(--dsw-alias-bg-base); }
.mw-editor-wrap { position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.mw-editor { flex: 1 1 auto; min-height: 160px; overflow: auto; padding: 18px 24px 80px; outline: none; }
:is(.mw-editor, .mw-source-content) { font-size: 14px; line-height: 1.85; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-editor:empty::before { content: attr(data-placeholder); color: var(--dsw-alias-state-idle-primary); pointer-events: none; }
:is(.mw-editor, .mw-source-content) h1 { font-size: 21px; line-height: 1.4; margin: 14px 0 7px; }
:is(.mw-editor, .mw-source-content) h2 { font-size: 18px; line-height: 1.4; margin: 13px 0 6px; }
:is(.mw-editor, .mw-source-content) h3 { font-size: 15px; line-height: 1.4; margin: 12px 0 5px; }
:is(.mw-editor, .mw-source-content) p { margin: 0 0 6px; }
:is(.mw-editor, .mw-source-content) :is(ul, ol) { padding-left: 25px; margin: 5px 0 9px; }
:is(.mw-editor, .mw-source-content) li { margin: 2px 0; }
:is(.mw-editor, .mw-source-content) blockquote { margin: 8px 0; padding: 4px 12px; border-left: 3px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
.mw-selection-bar { position: fixed; z-index: 80; display: flex; align-items: center; gap: 2px; padding: 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-overlay); box-shadow: 0 5px 20px rgba(0,0,0,.18); flex-wrap: wrap; max-width: 430px; }
.mw-annbtn { border: 0; border-radius: 5px; padding: 4px 7px; font-size: 11px; background: transparent; color: var(--dsw-alias-label-primary); white-space: nowrap; }
.mw-annbtn:hover { background: var(--dsw-alias-bg-layer-2); }
.mw-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 4px; }
.mw-dot.green { background: #3e986d; } .mw-dot.blue { background: #3f7fca; } .mw-dot.orange { background: #cf8a36; } .mw-dot.red { background: #ca5252; } .mw-dot.yellow { background: #d2a72d; } .mw-dot.gray { background: #89919c; }
.mw-side { min-width: 0; min-height: 0; display: flex; flex-direction: column; border-left: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-side-head { flex: 0 0 auto; display: flex; align-items: center; gap: 4px; padding: 7px 9px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mw-side-tabs { display: flex; gap: 2px; align-items: center; flex: 1 1 auto; flex-wrap: wrap; }
.mw-side-tab { border: 0; background: transparent; border-radius: 5px; padding: 4px 7px; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.mw-side-tab.mw-on { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 600; }
.mw-side-scroll { flex: 1 1 auto; overflow: auto; min-height: 0; padding: 8px; }
.mw-side-foot { flex: 0 0 auto; padding: 7px 8px; border-top: 1px solid var(--dsw-alias-border-l1); display: flex; flex-wrap: wrap; gap: 5px; }
.mw-resizer { flex: 0 0 4px; cursor: col-resize; background: transparent; position: relative; z-index: 2; }
.mw-resizer:hover, .mw-resizer.mw-dragging { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent); }
.mw-item-card { border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; padding: 8px; background: var(--dsw-alias-bg-base); margin-bottom: 7px; }
.mw-item-head { display: flex; align-items: center; gap: 5px; margin-bottom: 5px; }
.mw-item-index { font-size: 11px; color: var(--dsw-alias-label-secondary); min-width: 16px; }
.mw-compact-label { display: block; font-size: 10px; color: var(--dsw-alias-label-secondary); margin-bottom: 2px; }
.mw-mini-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 5px 6px; }
.mw-mini-grid .mw-span2 { grid-column: 1 / -1; }
.mw-action-fields { display: flex; flex-direction: column; gap: 5px; }
.mw-action-top-grid { display: grid; gap: 5px 6px; }
.mw-action-short-grid { display: grid; gap: 5px 6px; }
.mw-action-fields .mw-field { gap: 3px; }
.mw-action-plan { resize: vertical; min-height: 28px; line-height: 1.5; }
.mw-quote { font-size: 11px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); border-left: 2px solid var(--dsw-alias-border-l2); padding: 4px 6px; border-radius: 3px; margin: 4px 0 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-drag-handle { cursor: grab; color: var(--dsw-alias-state-idle-primary); font-size: 13px; padding: 0 2px; user-select: none; }
.mw-drop-target { outline: 2px solid var(--dsw-alias-brand-primary); }
.mw-modal-backdrop { position: fixed; inset: 0; z-index: 120; background: rgba(16, 21, 27, .42); display: flex; align-items: center; justify-content: center; padding: 22px; }
.mw-modal { max-width: min(1040px, 96vw); max-height: 90vh; min-width: min(460px, 92vw); display: flex; flex-direction: column; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; box-shadow: 0 20px 60px rgba(0,0,0,.28); overflow: hidden; }
.mw-modal-head { display: flex; align-items: center; gap: 10px; padding: 12px 15px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mw-modal-head h2 { margin: 0; font-size: 15px; flex: 1 1 auto; }
.mw-modal-body { padding: 18px; overflow: auto; min-height: 0; }
.mw-modal-foot { justify-content: flex-end; padding: 10px 15px; border-top: 1px solid var(--dsw-alias-border-l1); display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.mw-toast { position: fixed; right: 18px; bottom: 18px; z-index: 320; max-width: min(440px, 86vw); padding: 9px 12px; border-radius: 8px; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); box-shadow: 0 6px 24px rgba(0,0,0,.2); font-size: 12px; white-space: pre-wrap; }
.mw-toast.error { border-color: var(--dsw-alias-state-error-primary); }
.mw-notice { padding: 8px 10px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); font-size: 12px; line-height: 1.6; white-space: pre-wrap; }
.mw-notice.warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, var(--dsw-alias-bg-layer-1)); }
.mw-notice.error { border-color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-state-error-primary); }
.mw-notice.info { border-color: var(--dsw-alias-border-l1); }
.mw-checklist { display: flex; flex-direction: column; gap: 5px; }
.mw-check-row { display: flex; align-items: center; gap: 6px; font-size: 12px; }
.mw-empty-inline { font-size: 11px; color: var(--dsw-alias-label-secondary); padding: 4px 0; }
.mw-chip-remove { border: 0; background: transparent; padding: 0; color: var(--dsw-alias-label-secondary); }
.mw-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.mw-table th, .mw-table td { text-align: left; padding: 6px 7px; border-bottom: 1px solid var(--dsw-alias-border-l1); vertical-align: top; }
.mw-table th { font-weight: 600; color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap; }
.mw-table tr:last-child td { border-bottom: 0; }
.mw-signal { display: inline-flex; align-items: center; gap: 4px; }
.mw-signal.red { color: var(--dsw-alias-state-error-primary); }
.mw-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; }
.mw-divider { border: 0; border-top: 1px solid var(--dsw-alias-border-l1); margin: 14px 0; }
.mw-details { border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; padding: 8px 10px; }
.mw-details summary { cursor: pointer; font-weight: 550; font-size: 12px; }
.mw-pre { white-space: pre-wrap; overflow-wrap: anywhere; margin: 0; font-size: 12px; line-height: 1.75; color: var(--dsw-alias-label-primary); }
.mw-focus-root { position: fixed; inset: 0; z-index: 200; background: var(--dsw-alias-bg-base); display: flex; flex-direction: column; }
.mw-ai-busy { display: inline-flex; align-items: center; gap: 6px; }
.mw-spinner { display: inline-block; width: 12px; height: 12px; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary); border-radius: 50%; animation: mwspin .9s linear infinite; }
@keyframes mwspin { to { transform: rotate(360deg); } }
.mw-root ::highlight(mw-decision) { background-color: rgba(70, 160, 110, .25); }
.mw-root ::highlight(mw-action) { background-color: rgba(66, 128, 215, .23); }
.mw-root ::highlight(mw-followup) { background-color: rgba(225, 145, 50, .27); }
.mw-root ::highlight(mw-irrelevant) { background-color: rgba(132, 140, 154, .35); }
.mw-root ::highlight(mw-highlight) { background-color: rgba(232, 197, 62, .33); }
@media (max-width: 1050px) {

  .mw-grid4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mw-record-left.collapsed .mw-rail-list, .mw-record-left.collapsed .mw-rail-head { display: none; }
}
@media (max-width: 780px) {
  .mw-page { padding: 14px; }
  .mw-grid2, .mw-grid3 { grid-template-columns: minmax(0, 1fr); }
  .mw-editor { padding: 14px 14px 70px; }
  .mw-side { min-width: 0; }
  .mw-hide-narrow { display: none !important; }
}
.mw-filters .mw-select { width: 150px; }
.mw-filters input[type=date] { width: 128px; min-width: 0; }
.mw-meeting-list { overflow: auto; }
.mw-meeting-list td { padding: 12px; vertical-align: middle; }
.mw-meeting-list th { padding: 10px 12px; font-size: 12px; background: var(--dsw-alias-bg-layer-2); }
.mw-meeting-list tbody tr:hover { background: var(--mw-tint); }
.mw-meeting-list td:first-child button { overflow-wrap: anywhere; }
.mw-root :is(button, .mw-btn) { transition: background-color .14s, color .14s, border-color .14s; }
@container workbench (max-width: 950px) {
  .mw-nav { order: 3; width: 100%; flex-wrap: nowrap; overflow: auto; padding: 4px; }
  .mw-topbar { gap: 5px; padding: 10px 14px 5px; }
  .mw-navbtn { flex: 1 0 auto; justify-content: center; padding: 6px 8px; }
}
@container workbench (max-width: 780px) {
  .mw-home-grid, .mw-home-stack { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .mw-page { padding: 14px; }
  .mw-page-head { gap: 10px; }
  .mw-filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mw-filters > div, .mw-filters .mw-select { grid-column: 1 / -1; width: 100%; }
  .mw-filters label { gap: 4px; }
  .mw-filters input[type=date] { flex: 1; padding-inline: 4px; font-size: 12px; }
  .mw-meeting-list :is(table, tbody) { display: block; }
  .mw-meeting-list thead { display: none; }
  .mw-meeting-list tr { display: grid; grid-template-columns: minmax(0, 1fr) auto; padding: 12px; gap: 8px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
  .mw-meeting-list td { border: 0; padding: 0; overflow-wrap: anywhere; }
  .mw-meeting-list td:first-child { min-width: 0 !important; }
  .mw-meeting-list td:nth-child(3) { grid-column: 2; grid-row: 1; }
  .mw-meeting-list td:nth-child(4), .mw-meeting-list td:last-child { grid-column: 1 / -1; }
}
@container workbench (max-width: 560px) {
  .mw-nav { display: grid; grid-template-columns: repeat(3, 1fr); }
  .mw-navbtn { padding: 5px 2px; }
  .mw-dashboard .mw-page-head { margin: 0 0 14px; }
  .mw-dashboard .mw-page-head > .mw-row { width: 100%; }
  .mw-dashboard .mw-page-head .mw-btn { flex: 1; }
  .mw-home-panel { padding: 12px 12px 6px; }
  .mw-home-head, .mw-home-row { gap: 6px; }
  .mw-week { gap: 2px; }
  .mw-home-row > svg { display: none !important; }
  .mw-dateblock { flex-basis: 50px; }
  .mw-filters input[type=date] { font-size: 11px; }
}
`


/* ---- 15-editor-styles.js ---- */
// Match Harness compact controls and segmented tabs, with fallbacks for older hosts.
const MW_EDITOR_STYLE = MW_BASE_STYLE + `
.mw-detail {
  --line: var(--dsw-alias-border-l2);
  --hover: var(--dsw-alias-interactive-bg-hover, var(--mw-tint));
  --surface: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --radius: var(--dsw-radius-sm, 6px);
  --muted: var(--dsw-alias-label-secondary);
}
.mw-detail .mw-btn, .mw-detail .mw-toolbtn, .mw-detail .mw-iconbtn {
  min-height: 28px; font-size: 12px; line-height: 18px; border-radius: var(--radius);
}
.mw-detail .mw-btn:not(.mw-btn-ghost,.mw-btn-primary) {
  background: transparent; border-color: transparent;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, .5px) var(--dsw-alias-border-l3, var(--line));
}
.mw-detail .mw-iconbtn { width: 28px; flex: none; }
.mw-detail .mw-toolbtn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; flex: none; white-space: nowrap; }
.mw-detail :is(.mw-btn:not(.mw-btn-primary),.mw-toolbtn,.mw-iconbtn,.mw-annbtn):hover:not(:disabled),
.mw-detail .mw-toolbtn[aria-pressed=true] { color: var(--dsw-alias-label-primary); background: var(--hover); }
.mw-detail .mw-btn-primary:hover:not(:disabled) { filter: none; }
.mw-detail :is(.mw-input,.mw-textarea,.mw-select) { min-width: 0; border-radius: var(--radius); border-color: var(--line); }
.mw-detail :is(.mw-input,.mw-textarea,.mw-select):focus { border-color: var(--mw-accent); box-shadow: 0 0 0 2px var(--mw-tint); }
.mw-detail .mw-badge-gray { color: var(--muted); background: var(--surface); }
.mw-detail .mw-toolbtn:focus-visible { outline-offset: -2px; }
.mw-detail .mw-record-head { border: none; padding: 12px 18px 4px; }
.mw-detail:has(.mw-focus-root) .mw-record-head .mw-meeting-switch { display: none; }
.mw-meeting-switch { display: inline-flex; flex: none; gap: 2px; border: 1px solid var(--line); border-radius: 7px; }
.mw-meeting-switch button:disabled { opacity: .32; }
.mw-body-focus .mw-body-heading strong { max-width: min(42%, 480px); }
.mw-detail .mw-record-title { font-size: 18px; font-weight: 600; }
.mw-detail .mw-save-state { color: var(--muted); font-size: 12px; }
.mw-detail-tabs { padding: 0 16px; flex: none; border-color: var(--line); }
.mw-detail-tabs .mw-tab { font-size: 13px; padding: 9px 12px; white-space: nowrap; }
.mw-detail-tabs .mw-tab.mw-active { font-weight: 500; }
.mw-detail-tabs .mw-tab:hover { background: var(--hover); border-radius: var(--radius) var(--radius) 0 0; }
.mw-record-body, .mw-minutes-layout { position: relative; }
.mw-record-body { grid-template-rows: minmax(0, 1fr); }
.mw-editor-wrap { container: editor / inline-size; }
.mw-detail .mw-toolbar, .mw-minutes-bar, .mw-find, .mw-editor-footer {
  display: flex; align-items: center; flex: none; gap: 6px; padding: 7px 16px;
  background: var(--dsw-alias-bg-base); border-bottom: 1px solid var(--line);
}
.mw-detail .mw-toolbar { flex-wrap: nowrap; }
.mw-format-tools, .mw-record-tools, .mw-sections { display: flex; align-items: center; gap: 2px; }
.mw-format-tools { flex: 1; overflow: auto; scrollbar-width: thin; }
.mw-record-tools { flex: none; }
.mw-detail .mw-toolsep { flex: none; background: var(--line); margin: 0 4px; }
.mw-detail .mw-editor { min-height: 0; padding: 26px max(24px, (100% - 780px) / 2) 64px; font-size: 15px; line-height: 1.9; }
.mw-detail .mw-editor:empty::before { color: var(--muted); }
.mw-detail .mw-editor::highlight(mw-search) { background: var(--dsw-static-amber-400, #f7ad31); color: #171717; }
.mw-find { flex-wrap: wrap; background: var(--surface); }
.mw-find .mw-input { flex: 1 1 110px; }
.mw-editor-footer { color: var(--muted); border-top: 1px solid var(--line); border-bottom: none; padding-block: 4px; font-size: 12px; gap: 16px; }
.mw-focus-head strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-focus-head .mw-btn { flex: none; }
.mw-detail .mw-selection-bar { background: var(--dsw-alias-bg-layer-3); border-radius: var(--dsw-radius-md, 8px); }
.mw-detail .mw-annbtn { padding: 5px 10px; font-size: 12px; }
.mw-detail .mw-side { border-color: var(--line); }
.mw-detail .mw-side-head { padding: 5px 10px; border-color: var(--line); }
.mw-detail .mw-side-tabs, .mw-sections { padding: 2px; border-radius: var(--dsw-radius-lg, 10px); background: var(--surface); }
.mw-detail .mw-side-tab, .mw-sections .mw-toolbtn {
  flex: 1; height: 30px; border-radius: var(--dsw-radius-md, 8px); font-size: 12px; padding: 0 6px; white-space: nowrap;
}
.mw-detail .mw-side-tab.mw-on, .mw-detail .mw-sections .mw-toolbtn[aria-current] {
  background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-primary);
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l3); font-weight: 500;
}
.mw-detail .mw-side-scroll .mw-empty { border: none; }
.mw-detail .mw-side-scroll { padding: 12px; }
.mw-detail .mw-side-foot { padding: 8px 12px; }
.mw-side .mw-grid2 { grid-template-columns: minmax(0,1fr); }
.mw-detail .mw-item-card { padding: 12px; border-color: var(--line); }
.mw-detail .mw-item-head .mw-badge { white-space: normal; }
.mw-drawer-mask { position: absolute; inset: 0; z-index: 3; border: none; background: rgba(0,0,0,.18); }
.mw-body-edit { container: resolution / inline-size; }
.mw-root:has(.mw-body-focus) > .mw-topbar,
.mw-detail:has(.mw-body-focus) > :is(.mw-record-head,.mw-detail-tabs),
.mw-minutes:has(.mw-body-focus) :is(.mw-minutes-bar,.mw-sections),
.mw-draft-scroll:has(.mw-body-focus) > [data-section]:not([data-section=res]) { display: none; }
.mw-draft .mw-draft-scroll:has(.mw-body-focus) {
  flex: 1; padding: 0 max(12px, (100% - 1040px) / 2);
}
.mw-draft .mw-draft-scroll > [data-section=res]:has(.mw-body-focus) {
  height: 100%; padding: 12px 0; border: 0;
}
.mw-body-focus { display: flex; flex-direction: column; height: 100%; }
.mw-body-focus > .mw-body-paper { flex: 1; overflow: auto; overscroll-behavior: contain; }
.mw-body-focus .mw-body-prose[contenteditable] { min-height: 100%; font-size: 16px; }
.mw-body-heading { flex-wrap: wrap; margin-bottom: 12px; font-size: 15px; gap: 10px; }
.mw-body-tools, .mw-body-group { display: flex; align-items: center; gap: 2px; }
.mw-body-tools {
  position: sticky; top: 0; z-index: 1; flex-wrap: wrap; gap: 6px;
  background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--line);
  border-radius: 10px 10px 0 0; padding: 6px 8px;
}
.mw-body-group:first-child { border-right: 1px solid var(--line); padding-right: 6px; }
.mw-body-actions { margin-left: auto; flex-wrap: wrap; gap: 6px; }
.mw-body-ai { border-left: 1px solid var(--line); padding-left: 6px; color: var(--mw-accent); font-size: 12px; font-weight: 600; }
.mw-body-ai .mw-toolbtn { color: inherit; font-weight: 500; }
.mw-body-ai .mw-toolbtn:disabled { color: var(--muted); opacity: .55; cursor: default; background: transparent; }
.mw-detail .mw-body-tools .mw-toolbtn[aria-pressed=true] {
  color: var(--mw-accent); background: var(--mw-tint); font-weight: 600;
}
.mw-body-paper {
  position: relative; background: var(--surface); border: 1px solid var(--line);
  border-top: none; border-radius: 0 0 10px 10px; --inset: clamp(14px, 4cqi, 30px);
}
.mw-body-edit:focus-within :is(.mw-body-paper,.mw-body-tools) { border-color: var(--mw-accent); }
.mw-body-edit:focus-within .mw-body-tools { border-bottom-color: var(--line); }
.mw-body-prose { font-size: 14px; line-height: 1.9; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-body-prose[contenteditable] {
  padding: 20px var(--inset) 32px; min-height: clamp(280px, 40vh, 480px);
  outline: none; caret-color: var(--mw-accent); cursor: text;
}
.mw-body-placeholder { position: absolute; top: 20px; left: var(--inset); pointer-events: none;
  color: var(--muted); font-size: 14px; line-height: 1.9; }
.mw-body-paper .mw-body-prose > :first-child { margin-top: 0; }
.mw-level-short { display: none; }
@container resolution (width < 760px) {
  .mw-level-name { display: none; }
  .mw-level-short { display: inline; }
}
@container resolution (width < 530px) {
  .mw-body-actions { flex-basis: 100%; border-top: 1px solid var(--line); padding-top: 4px; }
}
.mw-body-prose p, .mw-body-prose div { margin: 0 0 6px; }
.mw-body-prose :is(h1,h2,h3) { margin: 12px 0 6px; font-weight: 650; line-height: 1.6; }
.mw-body-prose h1 { font-size: 18px; }
.mw-body-prose h2 { font-size: 16px; }
.mw-body-prose h3 { font-size: 14px; }
.mw-minutes, .mw-draft { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
.mw-minutes-bar { flex-wrap: wrap; }
.mw-minutes > .mw-notice { margin: 6px 12px 0 !important; max-height: 18%; overflow: auto; flex-shrink: 1; }
.mw-minutes-layout { flex: 1 0 45%; min-height: 0; display: flex; }
.mw-source { flex: none; width: clamp(290px, 32%, 480px); padding: 0 20px 24px; border-right: 1px solid var(--line); background: var(--dsw-alias-bg-layer-1); overflow-wrap: anywhere; }
.mw-source.mw-source-split { position: static; padding-inline: 14px; }
.mw-resizer.mw-source-divider { flex-basis: 8px; touch-action: none; }
.mw-source-divider::after {
  content: ""; position: absolute; left: 2px; top: calc(50% - 20px);
  width: 4px; height: 40px; border-radius: 2px; background: var(--muted);
}
.mw-source-title { position: sticky; top: 0; z-index: 1; background: var(--dsw-alias-bg-layer-1, Canvas); padding: 8px 0; }
.mw-source-search { gap: 2px; margin: 5px 0; }
.mw-source-search .mw-input { flex: 1; min-width: 0; width: 0; padding: 4px 6px; }
.mw-source-search .mw-xs { white-space: nowrap; font-variant-numeric: tabular-nums; }
.mw-source-content .mw-match { background: #ffe28b; color: #322300; }
.mw-source-content .mw-match.mw-current { background: #e77924; color: #181000; }
.mw-zoom { display: inline-flex; align-items: center; flex: none; font-variant-numeric: tabular-nums; }
.mw-detail .mw-zoom .mw-toolbtn { padding: 0 3px; min-width: 24px; font-size: 16px; }
.mw-detail .mw-zoom .mw-toolbtn:nth-child(2) { min-width: 42px; font-size: 12px; }
.mw-editor-footer { flex-wrap: wrap; }
.mw-draft { container: draft / inline-size; }
.mw-sections { margin: 12px auto 4px; width: min(410px, 96%); }
.mw-draft-scroll { position: relative; padding: 0 max(22px, (100% - 840px) / 2) 32px; }
.mw-draft-scroll > [data-section] { padding: 20px 0; outline: none; }
.mw-draft-scroll > [data-section] + [data-section] { border-top: 1px solid var(--line); }
.mw-doc-heading, .mw-draft .mw-section-title, [data-section=res] > .mw-row:first-child { margin-bottom: 14px; font-size: 15px; }
.mw-draft .mw-field { gap: 6px; }
.mw-draft :is(.mw-textarea,.mw-input) { font-size: 14px; padding: 7px 10px; }
.mw-draft .mw-textarea { field-sizing: content; min-height: 60px; max-height: 45vh; line-height: 1.75; }
.mw-draft-scroll > .mw-empty { border: none; margin: 12% auto 0; font-size: 14px; max-width: 460px; }
.mw-draft-scroll > .mw-empty strong { font-size: 18px; margin-bottom: 8px; }
.mw-draft-scroll > .mw-empty .mw-btn { margin-top: 10px; height: 36px; padding-inline: 14px; font-size: 14px; }
@container editor (width < 610px) {
  .mw-detail .mw-toolbar { padding-inline: 6px; }
  .mw-shortcuts { display: none; }
  .mw-detail .mw-editor { padding: 16px 16px 40px; }
  .mw-find .mw-input { flex-basis: 50%; }
}
@container draft (width < 620px) {
  .mw-draft-scroll { padding-inline: 14px; }
  .mw-draft .mw-grid2, .mw-draft .mw-grid3 { grid-template-columns: minmax(0,1fr); }
  .mw-draft :is(.mw-action-top-grid,.mw-action-short-grid) { grid-template-columns: minmax(0,1fr) !important; }
  .mw-sections .mw-toolbtn { padding: 0 3px; }
}
@container workbench (width < 900px) {
  .mw-source { position: absolute; inset: 0 auto 0 0; width: min(100%, 420px); z-index: 4; }
}
@container workbench (width < 800px) {
  .mw-record-body > .mw-side { position: absolute; inset: 0 0 0 auto; z-index: 4; }
  .mw-detail-tabs { flex-wrap: nowrap; overflow: auto; padding-inline: 5px; scrollbar-width: thin; }
  .mw-detail-tabs .mw-tab { padding: 8px; }
  .mw-focus-head .mw-muted { display: none; }
  .mw-detail .mw-record-head { padding: 6px 10px 2px; }
  .mw-detail .mw-record-title-row { gap: 6px; }
  .mw-detail .mw-record-title { flex-basis: 135px; font-size: 16px; }
  .mw-minutes-bar { padding: 5px 8px; gap: 3px; }
}
@container workbench (width < 560px) {
  .mw-detail .mw-record-title { flex-basis: calc(100% - 106px); }
  .mw-detail .mw-save-state { margin-left: auto; }
  .mw-minutes-bar .mw-toolsep { display: none; }
  .mw-minutes-bar .mw-grow { flex-basis: 0; }
}
`


/* ---- 16-item-styles.js ---- */
const MW_ITEM_STYLE = MW_EDITOR_STYLE + `
.mw-actions-page { padding-top: 22px; }
.mw-actions-page > * { max-width: 1100px; margin-inline: auto; }
.mw-actions-page .mw-page-head { margin-bottom: 6px; }
.mw-action-editor { container: actions / inline-size; }
.mw-action-tools { margin-bottom: 10px; }
.mw-actions-page .mw-action-tools {
  position: sticky; top: -22px; z-index: 1; padding-block: 10px;
  background: var(--dsw-alias-bg-base); border-bottom: 1px solid var(--line);
}
.mw-actions-page .mw-field { scroll-margin-block: 90px; }
body[data-ds-dark-theme] :is(.mw-follow-page,.mw-action-editor,.mw-follow-local) { color-scheme: dark; }
@container workbench (width < 781px) {
  .mw-actions-page .mw-action-tools { top: -14px; }
}
.mw-detail .mw-action-entry { padding: 10px 14px; margin-bottom: 10px; border-radius: var(--dsw-radius-md, 8px); }
.mw-action-heading, .mw-action-toggle, .mw-field-status, .mw-action-source {
  display: flex; align-items: center; gap: 8px; min-width: 0;
}
.mw-action-heading { flex-wrap: wrap; gap: 6px; }
.mw-action-heading .mw-drag-handle { font-size: 17px; color: var(--muted); }
.mw-action-number { color: var(--muted); font-variant-numeric: tabular-nums; padding: 0 2px; }
.mw-action-toggle { flex: 1 1 130px; border: 0; background: transparent; text-align: left; padding: 5px 4px; border-radius: var(--radius); }
.mw-action-toggle:hover { background: var(--hover); }
.mw-action-toggle .mw-list-title, .mw-action-toggle .mw-list-sub { display: block; }
.mw-action-toggle .mw-list-title { font-size: 14px; font-weight: 500; }
.mw-action-toggle .mw-list-sub { font-size: 12px; }
.mw-field-status { gap: 4px; color: var(--muted); font-size: 12px; }
.mw-detail .mw-action-fields { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 14px; margin: 12px 0 6px; }
.mw-action-fields .mw-field:nth-child(-n+2) { grid-column: span 2; }
.mw-action-fields .mw-field-title { display: flex; align-items: center; gap: 6px; }
.mw-missing { font-size: 11px; color: var(--dsw-alias-state-warn-primary); }
.mw-detail .mw-action-fields :is(input,textarea) { padding: 7px 9px; line-height: 20px; font-size: 14px; }
.mw-detail .mw-action-fields textarea { field-sizing: content; min-height: 36px; max-height: 220px; }
.mw-action-source { align-items: baseline; flex-wrap: wrap; border-top: 1px solid var(--line); padding-top: 8px; margin-top: 14px; font-size: 12px; color: var(--muted); }
.mw-action-source summary { cursor: pointer; white-space: nowrap; }
.mw-detail .mw-quote { font-size: 13px; padding: 8px 12px; margin-top: 8px; line-height: 1.7; }
@container actions (width < 720px) {
  .mw-detail .mw-action-fields { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 9px; }
  .mw-detail .mw-action-entry { padding: 10px; }
}
@container actions (width < 460px) {
  .mw-action-toggle { order: 1; flex-basis: 100%; }
  .mw-field-status { margin-right: auto; }
  .mw-detail .mw-action-fields :is(input,textarea) { font-size: 13px; padding: 5px 7px; }
  .mw-action-tools { gap: 5px; }
  .mw-action-tools > .mw-grow { display: none; }
  .mw-action-tools > .mw-small { margin-right: auto; }
  .mw-action-source { gap: 2px; }
}
.mw-follow-sheet, .mw-follow-local { max-width: 1040px; margin: 0 auto; container: checklist / inline-size; }
.mw-follow-sheet h1 { margin: 6px 0 22px; }
.mw-follow-local > .mw-row { margin-bottom: 12px; }
.mw-follow-columns, .mw-follow-row {
  display: grid; grid-template-columns: 32px minmax(0, 1fr) minmax(160px, 32%);
  align-items: center; gap: 12px; padding: 10px 8px;
}
.mw-follow-columns { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-follow-columns :nth-child(2), .mw-follow-columns :last-child { padding-left: 7px; }
.mw-follow-row { border-top: 1px solid var(--dsw-alias-border-l2); }
.mw-follow-local .mw-follow-row { grid-template-columns: 24px minmax(0, 1fr) 28px; gap: 4px; padding-inline: 0; }
.mw-follow-row input { width: 16px; height: 16px; margin: 0; justify-self: center; accent-color: var(--mw-accent); cursor: pointer; }
.mw-follow-text, .mw-follow-link { padding: 6px; border: 1px solid transparent; background: transparent; border-radius: var(--dsw-radius-sm, 6px); min-width: 0; }
.mw-root .mw-follow-text { width: 100%; font-size: 14px; line-height: 1.65; resize: none; field-sizing: content; overflow-wrap: anywhere; }
.mw-follow-row[data-done=true] .mw-follow-text:not(:focus) { text-decoration: line-through; color: var(--dsw-alias-label-secondary); }
.mw-follow-link { display: flex; gap: 6px; align-items: center; color: var(--dsw-alias-label-secondary); text-align: left; }
.mw-follow-text:hover, .mw-follow-link:hover { background: var(--dsw-alias-interactive-bg-hover, var(--mw-tint)); }
.mw-follow-text:focus { outline: none; border-color: var(--dsw-alias-border-l3); box-shadow: 0 0 0 2px var(--mw-tint); }
@container checklist (width < 560px) {
  .mw-follow-columns { display: none; }
  .mw-follow-sheet .mw-follow-row { grid-template-columns: 22px minmax(0,1fr); gap: 0 6px; padding-inline: 0; }
  .mw-follow-link { grid-column: 2; justify-self: start; max-width: 100%; font-size: 12px; }
}
`


/* ---- 17-calendar-styles.js ---- */
const MW_CALENDAR_STYLE = MW_ITEM_STYLE + `
.mw-calendar {
  --cal-line: var(--dsw-alias-border-l2);
  --cal-muted: var(--dsw-alias-label-secondary);
  --cal-hover: var(--dsw-alias-interactive-bg-hover, var(--mw-tint));
  --cal-module: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --cal-radius: var(--dsw-radius-sm, 6px);
  display: flex; flex: 1; min-height: 0; font-variant-numeric: tabular-nums;
}
.mw-calendar-main { display: flex; flex: 1; min-width: 0; flex-direction: column; padding: 0 20px 20px; overflow: auto; }
.mw-calendar-head, .mw-agenda-head { display: flex; align-items: center; gap: 6px; min-height: 76px; flex: none; }
.mw-calendar-head { position: sticky; top: 0; z-index: 2; background: var(--dsw-alias-bg-base); }
.mw-calendar :is(.mw-btn,.mw-iconbtn) { height: 28px; border-radius: var(--cal-radius); }
.mw-calendar .mw-iconbtn { width: 28px; }
.mw-calendar .mw-btn {
  padding-inline: 10px; background: transparent; border-color: transparent; font-size: 12px;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, .5px) var(--dsw-alias-border-l3, var(--cal-line));
}
.mw-calendar :is(.mw-btn,.mw-iconbtn,.mw-month-title,.mw-month-options button,.mw-agenda-row):hover:not(:disabled) { background: var(--cal-hover); }
.mw-month-picker { position: relative; }
.mw-root .mw-month-title { display: flex; gap: 8px; align-items: center; background: transparent; border: none;
  padding: 4px 6px; font-size: 20px; font-weight: 600; border-radius: var(--cal-radius); white-space: nowrap; }
.mw-cal-total { font-size: 12px; color: var(--cal-muted); }
.mw-month-popup { position: absolute; top: calc(100% + 5px); left: 0; width: 248px; padding: 12px;
  background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-base)); border: 1px solid var(--cal-line);
  box-shadow: 0 6px 24px rgba(0,0,0,.13); border-radius: var(--dsw-radius-lg, 12px); text-align: center; }
.mw-month-options { display: grid; grid-template-columns: repeat(4,1fr); gap: 4px; margin-top: 10px; }
.mw-month-options button { height: 32px; background: transparent; border: none; border-radius: var(--cal-radius); }
.mw-month-options button[aria-pressed=true] { background: var(--cal-module); font-weight: 600; }
.mw-calendar-grid {
  display: grid; flex: 1 0 auto; min-height: calc(30px + var(--weeks) * 84px);
  grid-template-columns: repeat(7, minmax(0,1fr)); border: 1px solid var(--cal-line);
  border-radius: var(--dsw-radius-md, 8px); overflow: hidden;
}
.mw-cal-weekday { display: flex; align-items: center; justify-content: center; background: var(--cal-module); color: var(--cal-muted); font-size: 12px; }
.mw-cal-cell { scroll-margin-top: 76px; min-height: 84px; position: relative; display: flex; flex-direction: column; gap: 3px; padding: 5px;
  border-top: 1px solid var(--cal-line); min-width: 0; }
.mw-cal-cell:not(:nth-child(7n)) { border-right: 1px solid var(--cal-line); }
.mw-cal-cell[data-other=true] { color: var(--dsw-alias-label-tertiary, var(--cal-muted)); }
.mw-cal-cell:hover { background: var(--cal-hover); }
.mw-cal-cell[data-selected=true] { background: var(--cal-module); box-shadow: inset 0 0 0 1px var(--mw-accent); }
.mw-cal-day { display: flex; justify-content: space-between; align-items: center; padding: 0; border: none; background: transparent; }
.mw-cal-day::after { content: ''; position: absolute; inset: 0; }
.mw-calendar .mw-cal-day:focus-visible { outline: none; }
.mw-cal-day:focus-visible::after { outline: 2px solid var(--mw-accent); outline-offset: -2px; }
.mw-cal-number { display: grid; place-items: center; width: 25px; height: 25px; border-radius: 50%; font-weight: 500; }
.mw-cal-day[aria-current=date] .mw-cal-number { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-cal-count { display: none; }
.mw-root .mw-cal-event, .mw-root .mw-cal-more { position: relative; display: flex; align-items: center; gap: 4px; text-align: left;
  padding: 2px 4px; border: none; border-radius: 4px; font-size: 11px; line-height: 16px; min-width: 0; white-space: nowrap; }
.mw-root .mw-cal-event {
  --event-color: var(--dsw-alias-state-business-primary, var(--mw-accent));
  background: color-mix(in srgb, var(--event-color) 9%, transparent); color: var(--dsw-alias-label-primary);
}
.mw-cal-event:is([data-status=draft],[data-status=to-organize]) { --event-color: var(--dsw-alias-state-warn-primary); }
.mw-cal-event[data-status=completed] { --event-color: var(--dsw-alias-state-success-primary); }
.mw-cal-event[data-status=archived] { --event-color: var(--cal-muted); color: var(--cal-muted); }
.mw-cal-event::before { content: ''; width: 2px; height: 12px; border-radius: 2px; flex: none; background: var(--event-color); }
.mw-root .mw-cal-event:hover { background: color-mix(in srgb, var(--event-color) 18%, transparent); }
.mw-root .mw-cal-more { color: var(--cal-muted); background: transparent; }
.mw-root .mw-cal-more:hover { color: var(--dsw-alias-label-primary); text-decoration: underline; }
.mw-agenda { width: clamp(284px, 26%, 380px); border-left: 1px solid var(--cal-line); display: flex; flex-direction: column; }
.mw-agenda-head { margin: 0 18px; }
.mw-agenda-head h2 { display: flex; align-items: baseline; gap: 8px; margin: 0; font-size: 17px; font-weight: 600; }
.mw-agenda-head h2 span { font-size: 13px; font-weight: 400; color: var(--cal-muted); }
.mw-agenda-list { flex: 1; padding: 0 12px 12px; }
.mw-agenda-row { display: grid; gap: 6px; padding: 14px 8px; text-align: left; width: 100%; border: none;
  border-top: 1px solid var(--cal-line); background: transparent; overflow-wrap: anywhere; }
.mw-agenda-row strong { font-size: 15px; font-weight: 500; }
.mw-agenda-row .mw-row { gap: 6px; }
.mw-agenda-row :is(.mw-badge-gray,.mw-badge-idle) { color: var(--cal-muted); background: var(--cal-module); }
.mw-agenda-row .mw-badge-blue { color: var(--dsw-alias-state-business-primary); }
.mw-cal-empty { display: grid; color: var(--cal-muted); justify-items: center; gap: 10px; border-top: 1px solid var(--cal-line); padding: 42px 0; }
@container workbench (width < 1050px) {
  .mw-calendar-main { padding-inline: 12px; }
  .mw-cal-cell { padding-inline: 3px; }
  .mw-cal-event span:not(.mw-ellipsis) { display: none; }
}
@container workbench (width < 870px) {
  .mw-calendar { display: block; padding: 0 14px; }
  .mw-calendar-main { padding: 0; overflow: visible; }
  .mw-calendar-head { min-height: 58px; }
  .mw-calendar-grid { min-height: calc(30px + var(--weeks) * 48px); flex: none; }
  .mw-cal-cell { scroll-margin-top: 58px; min-height: 48px; padding: 2px; }
  .mw-root .mw-cal-event, .mw-root .mw-cal-more { display: none; }
  .mw-cal-day { align-items: center; flex-direction: column; flex: 1; justify-content: start; }
  .mw-cal-count { display: block; font-size: 10px; line-height: 15px; color: var(--cal-muted); }
  .mw-cal-count::after { content: ' 场'; }
  .mw-agenda { width: 100%; border: none; }
  .mw-agenda-head { min-height: 68px; margin: 0 4px; }
  .mw-agenda-list { padding-inline: 0; overflow: visible; }
  .mw-cal-empty { padding: 20px 0; }
}
@container workbench (width < 480px) {
  .mw-cal-total { display: none; }
  .mw-calendar-head { gap: 2px; }
  .mw-root .mw-month-title { font-size: 17px; gap: 4px; padding-inline: 2px; }
  .mw-calendar { padding-inline: 10px; }
}
`


/* ---- 18-import-styles.js ---- */
const MW_IMPORT_STYLE = MW_CALENDAR_STYLE + `
.mw-import {
  --line: var(--dsw-alias-border-l2);
  --hover: var(--dsw-alias-interactive-bg-hover, var(--mw-tint));
  --surface: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --muted: var(--dsw-alias-label-secondary);
  --radius: var(--dsw-radius-sm, 6px);
  display: flex; flex-direction: column; min-height: 0; flex: 1;
}
body[data-ds-dark-theme] .mw-import { color-scheme: dark; }
.mw-import-scroll { flex: 1; padding: 24px 28px; }
.mw-import-inner { max-width: 1100px; margin: 0 auto; }
.mw-import .mw-page-head { align-items: center; margin-bottom: 20px; }
.mw-import .mw-page-sub { font-size: 13px; }
.mw-import .mw-btn { min-height: 34px; font-size: 13px; gap: 5px; padding: 0 12px; border-radius: var(--dsw-radius-md, 8px); }
.mw-import .mw-btn-sm { min-height: 28px; font-size: 12px; padding: 0 10px; border-radius: var(--radius); }
.mw-import .mw-btn:not(.mw-btn-ghost,.mw-btn-primary) { background: transparent; border-color: transparent;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width,.5px) var(--dsw-alias-border-l3,var(--line)); }
.mw-import .mw-btn:not(.mw-btn-primary):hover:not(:disabled) { background: var(--hover); }
.mw-import .mw-btn-primary:hover:not(:disabled) { filter: none; }
.mw-import .mw-btn[aria-pressed=true] { background: var(--surface); font-weight: 500; }
.mw-import :is(.mw-input,.mw-textarea) { border-color: var(--line); min-width: 0; border-radius: var(--radius); }
.mw-import .mw-input { height: 34px; }
.mw-import .mw-notice { margin-top: 12px; overflow-wrap: anywhere; }
.mw-import-setup { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; padding-bottom: 18px; border-bottom: 1px solid var(--line); }
.mw-import-switch { display: inline-flex; padding: 2px; gap: 2px; border-radius: var(--dsw-radius-lg,10px); background: var(--surface); }
.mw-import-switch button { display: flex; align-items: center; justify-content: center; gap: 6px; height: 30px; padding: 0 15px;
  border: 0; border-radius: var(--dsw-radius-md,8px); background: transparent; color: var(--muted); }
.mw-import-switch button:hover, .mw-import-switch button[aria-pressed=true] { color: var(--dsw-alias-label-primary); }
.mw-import-switch button[aria-pressed=true] { background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-base)); font-weight: 500;
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l3); }
.mw-connection, .mw-import-filename { display: flex; align-items: center; gap: 6px; min-width: 0; color: var(--muted); }
.mw-connection { font-size: 12px; margin-left: 6px; }
.mw-import-range, .mw-import-connect, .mw-import-file, .mw-import-filters {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
}
.mw-import-dates { display: grid; grid-template-columns: minmax(0, 150px) auto minmax(0, 150px); gap: 9px; align-items: center; }
.mw-import-range > .mw-btn { margin-left: auto; }
.mw-range-error { font-size: 12px; color: var(--dsw-alias-state-error-primary); }
.mw-import-connect { color: var(--muted); padding: 12px; background: var(--surface); border-radius: var(--radius); }
.mw-import-file { padding: 12px 14px; border-radius: var(--dsw-radius-md,8px); background: var(--surface); }
.mw-import-filename { flex: 1; }
.mw-import-file[data-loaded=false] { flex-direction: column; padding: 36px 12px; background: transparent; border: 1px dashed var(--dsw-alias-border-l3); }
.mw-import-file[data-loaded=false] .mw-import-filename { flex-direction: column; max-width: 100%; gap: 12px; }
.mw-import-file[data-drag=true] { outline: 1px solid var(--mw-accent); background: var(--mw-tint); }
.mw-import-empty { display: grid; justify-items: center; gap: 12px; padding: 48px 12px; color: var(--muted); text-align: center; }
.mw-import-results { margin-top: 18px; }
.mw-import-results h2 { font-size: 16px; font-weight: 600; margin: 0; }
.mw-import-filters { margin: 10px 0 14px; justify-content: space-between; }
.mw-import-search { position: relative; width: min(260px,100%); }
.mw-import-search svg { position: absolute; top: 10px; left: 10px; pointer-events: none; color: var(--muted); }
.mw-import-search input { padding-left: 32px; }
.mw-import-day + .mw-import-day { margin-top: 12px; }
.mw-import-day-title { display: flex; align-items: center; gap: 10px; background: var(--surface); padding: 7px 12px; font-size: 12px; font-weight: 500; border-radius: var(--radius); }
.mw-import-day-title span { color: var(--muted); font-weight: 400; }
.mw-import-row { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 0 10px; padding: 0 10px; }
.mw-import-row + .mw-import-row { border-top: 1px solid var(--line); }
.mw-import-row:hover { background: var(--hover); }
.mw-import-row[data-checked=true] { background: color-mix(in srgb, var(--dsw-alias-state-business-primary, var(--mw-accent)) 6%, transparent); }
.mw-import-main { display: grid; grid-template-columns: 18px 100px minmax(0,1fr); gap: 12px; align-items: baseline; padding: 14px 0; }
label.mw-import-main { cursor: pointer; }
.mw-import-main input { width: 16px; height: 16px; margin: 0; align-self: start; margin-top: 3px; accent-color: var(--mw-accent); cursor: pointer; }
.mw-import-marker { color: var(--muted); align-self: start; margin-top: 4px; }
.mw-import-time { font-size: 12px; font-variant-numeric: tabular-nums; }
.mw-import-text { display: flex; align-items: baseline; gap: 10px; min-width: 0; white-space: nowrap; }
.mw-import-text strong, .mw-import-meta { overflow: hidden; text-overflow: ellipsis; }
.mw-import-text strong { font-size: 14px; font-weight: 500; }
.mw-import-meta { flex-shrink: 0; max-width: 40%; color: var(--muted); font-size: 12px; }
.mw-import-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: end; }
.mw-import .mw-badge-gray { color: var(--muted); background: var(--surface); }
.mw-import-description { grid-column: 1 / -1; margin: -7px 0 12px 142px; color: var(--muted); font-size: 12px; }
.mw-import-description summary { cursor: pointer; width: fit-content; }
.mw-import-description .mw-wrap { padding: 6px 0; max-height: 190px; overflow: auto; }
.mw-import-footer { flex: none; padding: 12px 28px; background: var(--dsw-alias-bg-base); border-top: 1px solid var(--line); }
.mw-import-review { display: grid; gap: 4px; padding: 10px 0; overflow-wrap: anywhere; }
.mw-import-review + .mw-import-review { border-top: 1px solid var(--line); }
.mw-change-list { background: var(--surface); padding: 12px; border-radius: var(--radius); margin: 8px 0; }
.mw-change-list > div { display: grid; grid-template-columns: 64px 1fr auto 1fr; gap: 8px; padding: 5px 0; }
.mw-change-list del { color: var(--muted); }
@container workbench (width < 825px) {
  .mw-import-scroll { padding: 16px; }
  .mw-import-footer { padding: 10px 16px; }
  .mw-import-search { width: 100%; }
  .mw-import-range { gap: 8px; }
  .mw-import-dates { width: 100%; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); }
  .mw-import-actions { max-width: 170px; gap: 4px; }
  .mw-import-file[data-loaded=true] .mw-import-filename { flex-basis: 100%; }
}
@container workbench (width < 610px) {
  .mw-import .mw-page-head { gap: 4px; align-items: start; }
  .mw-import .mw-page-head .mw-grow { flex: 1 1 150px; }
  .mw-import .mw-btn-sm { padding: 0 6px; }
  .mw-import .mw-input { font-size: 12px; padding-inline: 5px; }
  .mw-import .mw-import-search input { padding-left: 30px; }
  .mw-import-switch { width: 100%; }
  .mw-import-switch button { flex: 1; padding-inline: 4px; }
  .mw-import-row { grid-template-columns: minmax(0,1fr); padding: 10px 6px; gap: 6px; }
  .mw-import-main { grid-template-columns: 18px minmax(0,1fr); padding: 0; gap: 3px 8px; }
  .mw-import-text { grid-column: 2; }
  .mw-import-actions { justify-content: start; max-width: none; margin-left: 26px; }
  .mw-import-description { margin: 0 0 0 26px; }
  .mw-import-footer .mw-grow { display: none; }
  .mw-import-footer .mw-import-inner { display: grid; grid-template-columns: minmax(0,1fr) auto; }
  .mw-import-footer .mw-btn { justify-self: start; }
  .mw-import-footer .mw-btn-primary { justify-self: end; }
  .mw-import-footer [role=status] { overflow-wrap: anywhere; }
  .mw-import-file { padding: 10px 6px; }
  .mw-import-file .mw-row { gap: 4px; }
}
`


/* ---- 19-settings-styles.js ---- */
const MW_SETTINGS_STYLE = MW_IMPORT_STYLE + `
.mw-settings {
  --line: var(--dsw-alias-border-l2);
  --muted: var(--dsw-alias-label-secondary);
  --surface: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --radius: var(--dsw-radius-md,8px);
  flex: 1; padding: 0 28px; scroll-padding-block: 20px 90px;
}
body[data-ds-dark-theme] .mw-settings { color-scheme: dark; }
.mw-pref-layout { max-width: 1040px; margin: 0 auto; display: grid; grid-template-columns: 200px minmax(0,1fr); gap: 40px; align-items: start; }
.mw-pref-nav { position: sticky; top: 0; display: grid; gap: 3px; padding: 28px 0; }
.mw-pref-nav h1 { padding-left: 10px; margin: 0 0 17px; }
.mw-pref-nav button {
  display: flex; align-items: center; gap: 10px; white-space: nowrap; border: none; border-radius: var(--radius);
  padding: 10px 12px; color: var(--muted); background: transparent; text-align: start;
}
.mw-pref-nav button:hover { background: var(--dsw-alias-interactive-bg-hover,var(--surface)); }
.mw-pref-nav button[aria-current] { background: var(--surface); color: var(--dsw-alias-label-primary); font-weight: 500; }
.mw-pref-short { display: none; }
.mw-pref-dot { width: 6px; height: 6px; margin-left: auto; border-radius: 50%; background: var(--mw-accent); }
.mw-pref-body { min-width: 0; overflow-wrap: anywhere; padding-top: 28px; }
.mw-pref-body h2 { margin: 0; font-size: 20px; line-height: 30px; font-weight: 600; }
.mw-pref-body h3 { margin: 0; font-size: 15px; font-weight: 550; }
.mw-pref-body p { margin: 4px 0 0; color: var(--muted); font-size: 13px; line-height: 1.65; }
.mw-pref-body fieldset { border: 0; min-width: 0; margin: 0; padding: 0; }
.mw-pref-group { display: flex; flex-direction: column; gap: 16px; padding: 24px 0; }
.mw-pref-group + .mw-pref-group, .mw-pref-advanced, .mw-pref-footer { border-top: 1px solid var(--line); }
.mw-pref-line { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.mw-pref-line .mw-grow { min-width: 0; flex: 1 1 210px; }
.mw-pref-body .mw-grid2 { gap: 16px; }
.mw-pref-body .mw-field { gap: 7px; min-width: 0; }
.mw-pref-body .mw-field-title { font-size: 13px; color: inherit; font-weight: 500; }
.mw-pref-body :is(.mw-input,.mw-select,.mw-textarea) { min-width: 0; min-height: 38px; padding: 7px 11px; border-radius: var(--radius); }
.mw-pref-body :is(.mw-input,.mw-select,.mw-textarea):not(:focus) { border-color: var(--line); }
.mw-pref-body .mw-select:disabled { color: var(--muted); background: var(--surface); }
.mw-pref-body input[type=number] { max-width: 160px; }
.mw-pref-body input[type=checkbox] { width: 16px; height: 16px; margin: 0; accent-color: var(--mw-accent); }
.mw-pref-body label.mw-pref-line { cursor: pointer; display: grid; grid-template-columns: auto 1fr; }
.mw-pref-body .mw-btn { font-size: 13px; min-height: 34px; padding: 0 13px; border-radius: var(--radius); }
.mw-pref-body .mw-btn:not(.mw-btn-ghost,.mw-btn-primary) { border-color: var(--line); background: transparent; }
.mw-pref-body .mw-btn:not(.mw-btn-primary):hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, var(--surface)); }
.mw-pref-surface { background: var(--surface); border-radius: var(--radius); padding: 16px; gap: 12px; }
.mw-pref-template + .mw-pref-template { border-top: 1px solid var(--line); padding-top: 16px; }
.mw-rewrite-rule { display: grid; gap: 6px; min-width: 0; }
.mw-rewrite-rule strong { font-size: 13px; font-weight: 500; }
.mw-rewrite-rule textarea { width: 100%; line-height: 1.65; resize: vertical; }
.mw-pref-advanced { padding: 18px 0; }
.mw-pref-body summary { cursor: pointer; font-weight: 500; }
.mw-pref-footer { position: sticky; bottom: 0; background: var(--dsw-alias-bg-base); padding: 14px 0; }
.mw-pref-footer .mw-grow { flex-basis: 100px; }
.mw-pref-feedback { display: flex; align-items: baseline; gap: 6px; max-height: 28vh; overflow: auto; }
.mw-pref-feedback svg { align-self: flex-start; margin-top: 3px; }
.mw-pref-feedback[role=alert] { color: var(--dsw-alias-state-error-primary); }
@container workbench (width < 860px) {
  .mw-settings { padding: 0 16px; scroll-padding-top: 70px; }
  .mw-pref-layout { display: block; }
  .mw-pref-nav { display: flex; overflow-x: auto; padding: 10px 0; z-index: 2; background: var(--dsw-alias-bg-base); border-bottom: 1px solid var(--line); }
  .mw-pref-nav h1, .mw-pref-nav button svg { display: none !important; }
  .mw-pref-nav button { padding: 7px 10px; gap: 5px; }
  .mw-pref-body { padding-top: 18px; }
  .mw-pref-group { padding: 18px 0; }
}
@container workbench (width < 580px) {
  .mw-pref-nav { justify-content: space-between; gap: 2px; }
  .mw-pref-nav button { position: relative; flex: 1 0 auto; justify-content: center; padding: 8px 4px; }
  .mw-pref-label { display: none; }
  .mw-pref-short { display: inline; }
  .mw-pref-dot { position: absolute; top: 3px; right: 3px; width: 5px; height: 5px; }
  .mw-pref-body .mw-grid2 { grid-template-columns: minmax(0,1fr); }
  .mw-pref-footer { justify-content: end; }
  .mw-pref-footer .mw-grow { flex-basis: 100%; }
  .mw-pref-footer .mw-grow:empty { display: none; }
  .mw-pref-body .mw-btn { padding: 0 10px; }
}
`


/* ---- 19a-create-styles.js ---- */
const MW_CREATE_STYLE = MW_SETTINGS_STYLE + `
.mw-create-modal {
  --create-border: var(--dsw-alias-border-l2);
  --create-radius: var(--dsw-radius-md, 8px);
  background: var(--dsw-alias-bg-layer-1);
  min-width: 0;
  max-width: calc(100vw - 36px);
  max-height: min(90vh, calc(100dvh - 36px));
  border-radius: var(--dsw-radius-lg, 12px);
}
body[data-ds-dark-theme] .mw-create-modal { color-scheme: dark; }
.mw-create-modal .mw-modal-head { padding: 15px 20px; }
.mw-create-modal .mw-modal-head h2 { font-size: 17px; font-weight: 600; }
.mw-create-modal .mw-modal-body { padding: 20px; }
.mw-create-modal .mw-modal-foot { padding: 12px 20px; }
.mw-create-form { min-width: 0; margin: 0; padding: 0; border: 0; display: grid; gap: 15px; }
.mw-create-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; }
.mw-create-form .mw-field { min-width: 0; gap: 6px; }
.mw-create-form .mw-field-title { font-size: 13px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.mw-create-form :is(.mw-input,.mw-textarea) { min-width: 0; min-height: 36px; padding: 7px 10px; border-radius: var(--create-radius); }
.mw-create-form :is(.mw-input,.mw-textarea):not(:focus) { border-color: var(--create-border); }
.mw-create-form .mw-input[aria-invalid] { border-color: var(--dsw-alias-state-error-primary); }
.mw-create-error { color: var(--dsw-alias-state-error-primary); font-size: 12px; margin-top: -10px; }
.mw-create-submit-error { margin-top: 12px; overflow-wrap: anywhere; }
.mw-create-more { justify-self: start; margin-left: -6px; color: var(--dsw-alias-label-secondary); }
.mw-create-footer, .mw-create-submit { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.mw-create-footer { width: 100%; justify-content: space-between; }
.mw-create-submit { margin-left: auto; justify-content: end; }
.mw-create-footer .mw-btn { min-height: 34px; border-radius: var(--create-radius); }
@media (max-width: 460px) {
  .mw-create-modal .mw-modal-head, .mw-create-modal .mw-modal-body, .mw-create-modal .mw-modal-foot { padding-inline: 13px; }
  .mw-create-footer, .mw-create-submit { gap: 5px; }
  .mw-create-footer .mw-btn { padding-inline: 8px; }
}
`


/* ---- 19b-knowledge-styles.js ---- */
const MW_STYLE = MW_CREATE_STYLE + `
.mw-kb {
  --kb-line: var(--dsw-alias-border-l1, #dedede);
  --kb-surface: var(--dsw-alias-bg-layer-1, Canvas);
  display: flex; flex-direction: column; min-height: 0; flex: 1;
  background: var(--dsw-alias-bg-base); padding: 18px 24px; gap: 14px; overflow: auto;
}
.mw-kb-head .mw-page-title { margin-right: 4px; }
.mw-kb-search { flex: 1 1 300px; position: relative; }
.mw-kb-search svg { position: absolute; top: 9px; left: 11px; color: var(--dsw-alias-label-secondary); }
.mw-kb-search input { padding: 7px 10px 7px 35px; min-height: 34px; }
.mw-kb-filters :is(select,input[type=date]) { width: auto; min-height: 33px; }
.mw-kb-grid { display: flex; flex: 1; min-height: 230px; overflow: hidden; border: 1px solid var(--kb-line); border-radius: 10px; }
.mw-kb-list, .mw-kb-reader { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.mw-kb-list { flex: none; width: var(--kb-width, clamp(260px, 31%, 400px)); border-right: 1px solid var(--kb-line); }
.mw-kb-grid > .mw-source-divider { --muted: var(--dsw-alias-label-tertiary, #a2a8b1); }
.mw-root:has(.mw-kb-full) > .mw-topbar,
.mw-kb-full :is(.mw-kb-head, .mw-kb-filters, .mw-kb-list, .mw-resizer) { display: none; }
.mw-kb.mw-kb-full { padding: 0; }
.mw-kb-full .mw-kb-grid { border: 0; border-radius: 0; }
.mw-kb-full .mw-kb-paper article { max-width: 960px; }
.mw-kb-reader { flex: 1; background: var(--kb-surface); }
.mw-kb-tools { padding: 7px 14px; border-bottom: 1px solid var(--kb-line); min-height: 44px; flex: none; display: flex; align-items: center; }
.mw-kb-grid .mw-empty { margin: auto; border: none; }
.mw-kb-row { display: block; width: 100%; border: none; text-align: left; padding: 13px 16px; background: transparent;
  border-bottom: 1px solid var(--kb-line); overflow-wrap: anywhere; }
.mw-kb-row:hover { background: var(--dsw-alias-bg-layer-2); }
.mw-kb-row[aria-current=true] { box-shadow: inset 3px 0 var(--mw-accent); background: color-mix(in srgb, var(--mw-accent) 9%, transparent); }
.mw-kb-row strong { display: block; margin: 4px 0; font-size: 14px; }
.mw-kb-row .mw-small { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.mw-kb mark { background: #ffe298; color: #392807; border-radius: 2px; }
.mw-kb mark.mw-kb-hit { background: #ff983e; color: #1f1001; }
.mw-kb-paper { flex: 1; padding: 24px clamp(16px, 4%, 52px) 60px; overflow-wrap: anywhere; }
.mw-kb-paper article { max-width: 780px; margin: auto; }
.mw-kb-paper h2 { font-size: 19px; margin: 0 0 5px; }
.mw-kb-text { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 15px; line-height: 1.95; margin: 18px 0; }
.mw-kb-form { display: grid; grid-template-columns: minmax(0,1fr); gap: 14px; }
.mw-kb-preview { max-height: 46vh; margin-top: 10px; }
.mw-kb-import-row { display: grid; grid-template-columns: minmax(0,1fr) minmax(80px, 24%) 100px;
  gap: 10px; padding: 9px 4px; align-items: start; border-top: 1px solid var(--kb-line); overflow-wrap: anywhere; }
.mw-kb-import-row summary { cursor: pointer; line-height: 2; }
.mw-kb-import-row .mw-kb-text { margin: 8px 0; font-size: 13px; }
@container workbench (width < 720px) {
  .mw-kb { padding: 10px; gap: 8px; }
  .mw-kb-list { width: 100%; border: none; }
  .mw-kb-grid:has(.mw-empty) .mw-kb-list { display: none; }
  .mw-kb-import-row { grid-template-columns: 1fr 96px; }
  .mw-kb-import-row details { grid-column: 1/-1; }
}
`


/* ---- 20-ui.js ---- */
const ICON_PATHS = {
  book: ['M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14'],
  pin: ['M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z', 'M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
  undo: ['M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2'],
  redo: ['m15 5 5 5-5 5M20 10H10a6 6 0 0 0-6 6v2'],
  ordered: ['M10 6h10M10 12h10M10 18h10M4 5l1-1v4M4 12q2-2 2 0l-2 2h2M4 17h2l-1 1q2 2-1 2'],
  indent: ['M4 5h16M11 10h9M11 14h9M4 19h16M4 10l3 2-3 2'],
  outdent: ['M4 5h16M11 10h9M11 14h9M4 19h16M7 10l-3 2 3 2'],
  marker: ['m6 14 10-11 5 5-11 10-4-4ZM7 16l-3 3h5M13 20h8'],
  clear: ['M4 5h14M11 5 7 19M14 14l6 6M20 14l-6 6'],
  expand: ['M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'],
  shrink: ['M4 9h5V4M15 4v5h5M20 15h-5v5M9 20v-5H4'],
  panel: ['M3 5h18v14H3zM14 5v14'],
  chevronUp: ['m5 15 7-7 7 7'],

  home: ['M3.5 10.5 12 3.5l8.5 7', 'M5.5 9.2v10.3h13V9.2', 'M9.5 19.5v-5.8h5v5.8'],
  calendar: ['M4 6.4h16v14H4z', 'M4 10.2h16', 'M8 3.8v4.6M16 3.8v4.6', 'M8 14h2M14 14h2M8 17h2'],
  list: ['M8 6.5h12M8 12h12M8 17.5h12', 'M4 6.5h.01M4 12h.01M4 17.5h.01'],
  followup: ['M5 4.5h14v16H5z', 'M8.5 9h7M8.5 12.5h7M8.5 16h4', 'm8 3 1.5 2.2h5L16 3'],
  settings: ['M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z', 'M19.1 13.2a7.7 7.7 0 0 0 0-2.4l2-1.5-2-3.4-2.3.9a7.6 7.6 0 0 0-2.1-1.2L14.3 3h-4l-.4 2.6a7.6 7.6 0 0 0-2.1 1.2l-2.3-.9-2 3.4 2 1.5a7.7 7.7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7.6 7.6 0 0 0 2.1 1.2l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 2.1-1.2l2.3.9 2-3.4-2-1.5Z'],
  import: ['M12 3.8v10', 'm8.2 10.3 3.8 3.8 3.8-3.8', 'M4.2 15.5v4.2h15.6v-4.2'],
  plus: ['M12 5v14M5 12h14'],
  search: ['M10.7 17.2a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z', 'm15.5 15.5 4.2 4.2'],
  back: ['m14.5 5-7 7 7 7'],
  chevronRight: ['m9.5 5 7 7-7 7'],
  chevronLeft: ['m14.5 5-7 7 7 7'],
  chevronDown: ['m5 9 7 7 7-7'],
  close: ['M5.5 5.5l13 13M18.5 5.5l-13 13'],
  copy: ['M8 8h11v12H8z', 'M5 16V4h11'],
  trash: ['M5 7h14M9 7V4.5h6V7M7 7l1 13h8l1-13', 'M10 11v5.5M14 11v5.5'],
  archive: ['M4 5h16v4H4z', 'M6 9v10h12V9', 'M9.5 13h5'],
  download: ['M12 4v10', 'm8.2 10.3 3.8 3.8 3.8-3.8', 'M5 19.5h14'],
  upload: ['M12 19.5v-10', 'm8.2 13.2 3.8-3.8 3.8 3.8', 'M5 4.5h14'],
  check: ['m5 12.2 4.5 4.5L19 7'],
  warning: ['M12 3.5 22 20H2z', 'M12 9v5M12 17h.01'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
  folder: ['M3.5 6.5h6l2 2h9v10h-17z'],
  sparkles: ['m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z', 'M19 15.5l.9 2.1 2.1.9-2.1.9L19 21.5l-.9-2.1-2.1-.9 2.1-.9.9-2.1Z', 'M5.5 15.3l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7.7-1.7Z'],
  save: ['M4.5 4.5h12l3 3v12h-15z', 'M8 4.5v5h7v-5M8 19.5v-6h8v6'],
  edit: ['M4 20h4l11.5-11.5a2.1 2.1 0 0 0-3-3L5 17v3Z', 'm13.5 6.5 3 3'],
  refresh: ['M20 7.5V3.8h-3.7', 'M20 7.5A8.5 8.5 0 1 0 20.5 14', 'M4 16.5v3.7h3.7'],
  filter: ['M4 5h16l-6.2 7.3v5.2l-3.6 1.7v-6.9z'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 10.5v5.5M12 7.5h.01'],
  eyeOff: ['M3 3l18 18', 'M9 6.4A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6s-1 1.8-3 3.4M15 17.6A10 10 0 0 1 12 18c-6 0-9.5-6-9.5-6s1-1.8 3-3.4', 'M10 10a2.8 2.8 0 0 0 4 4'],
  eye: ['M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z', 'M12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z'],
  more: ['M4 12h.01M12 12h.01M20 12h.01'],
}

function Icon({ name, size = 15, style = undefined }) {
  const paths = ICON_PATHS[name] || ICON_PATHS.info
  return h('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
    style: { flex: '0 0 auto', display: 'block', ...(style || {}) },
  }, paths.map((d, i) => h('path', { key: i, d })))
}

function RegenerateMinutesIcon() {
  const gradientId = 'mw-regenerate-' + React.useId()
  return h('svg', {
    width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true,
    style: { flex: '0 0 auto', display: 'block' },
  },
    h('defs', null, h('linearGradient', { id: gradientId, x2: '100%', y2: '100%' },
      h('stop', { offset: '0%', stopColor: '#0088ce' }),
      h('stop', { offset: '100%', stopColor: '#9462f5' }))),
    h('path', {
      d: 'M20 9a8 8 0 1 0 .2 5M20 4v5h-5',
      stroke: 'url(#' + gradientId + ')', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round',
    }),
    h('path', { d: 'M12 7.5l1.3 3.2 3.2 1.3-3.2 1.3-1.3 3.2-1.3-3.2L7.5 12l3.2-1.3Z',
      fill: 'url(#' + gradientId + ')' }))
}

function Button({ children, onClick, tone = '', size = '', disabled = false, title, type = 'button', style, className, busy = false, form }) {
  return Btn({
    type, form, onClick, disabled: disabled || busy, title,
    className: `mw-btn ${tone ? `mw-btn-${tone}` : ''} ${size ? `mw-btn-${size}` : ''} ${className || ''}`.trim(),
    style,
  }, busy ? D({ className: 'mw-spinner' }) : null, children)
}

function IconButton({ icon, label, onClick, disabled = false, title, size = 15, style = undefined }) {
  return Btn({ type: 'button', className: 'mw-iconbtn', 'aria-label': label || title, title: title || label, onClick, disabled, style },
    h(Icon, { name: icon, size }))
}

function Badge({ tone = 'gray', children, title }) {
  return Span({ className: `mw-badge mw-badge-${tone}`, title }, children)
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status || '未设置', tone: 'gray' }
  return h(Badge, { tone: meta.tone }, meta.label)
}

function Field({ label, hint, children, style, className }) {
  return Lbl({ className: `mw-field ${className || ''}`, style }, [
    h('span', { key: 'l', className: 'mw-field-title' }, label),
    children,
    hint ? h('span', { key: 'h', className: 'mw-xs mw-muted' }, hint) : null,
  ])
}

function EmptyState({ title, children, action = null }) {
  return D({ className: 'mw-empty' }, h('strong', null, title), children || null, action ? D({ style: { marginTop: 10 } }, action) : null)
}

function Notice({ tone = 'info', children, style }) {
  return D({ className: `mw-notice ${tone === 'info' ? '' : tone}`, style }, children)
}

function Spinner() { return D({ className: 'mw-spinner', 'aria-label': '处理中' }) }

function Modal({ title, onClose, children, footer, width = 680, className = '', initialFocus }) {
  const dialog = useRef(null)
  const opener = useRef(document.activeElement)
  useLayoutEffect(() => {
    if (initialFocus?.current) initialFocus.current.focus()
    else if (!dialog.current.contains(document.activeElement)) dialog.current.focus()
    return () => opener.current?.focus?.({ preventScroll: true })
  }, [])
  function handleKey(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose?.()
    }
    if (event.key !== 'Tab') return
    const controls = [...dialog.current.querySelectorAll('button, input, textarea, select, a[href], [tabindex]')]
      .filter(el => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length)
    const first = controls[0], last = controls.at(-1)
    if (!first || event.target === dialog.current || event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      ;(event.shiftKey ? last : first)?.focus()
    }
  }
  return D({ className: 'mw-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget) onClose?.() } },
    D({ ref: dialog, tabIndex: -1, onKeyDown: handleKey, className: `mw-modal ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title, style: { width } }, [
      D({ key: 'head', className: 'mw-modal-head' }, [
        h('h2', { key: 't' }, typeof title === 'function' ? title() : title),
        h('button', { key: 'x', type: 'button', className: 'mw-iconbtn', 'aria-label': '关闭', disabled: !onClose, onClick: onClose }, h(Icon, { name: 'close' })),
      ]),
      D({ key: 'body', className: 'mw-modal-body' }, children),
      footer ? D({ key: 'foot', className: 'mw-modal-foot' }, footer) : null,
    ]))
}

function Tabs({ value, onChange, items, className = '', style = undefined }) {
  const strip = useRef(null)
  useLayoutEffect(() => {
    const el = strip.current
    const selected = el.querySelector('.mw-active')
    if (!selected || el.scrollWidth <= el.clientWidth) return
    const bounds = el.getBoundingClientRect()
    const tab = selected.getBoundingClientRect()
    if (tab.left < bounds.left) el.scrollLeft += tab.left - bounds.left
    if (tab.right > bounds.right) el.scrollLeft += tab.right - bounds.right
  }, [value])
  return D({ ref: strip, className: `mw-tabstrip ${className}`, style }, items.filter(Boolean).map(item =>
    Btn({ key: item.id, type: 'button', 'aria-pressed': value === item.id, className: `mw-tab ${value === item.id ? 'mw-active' : ''}`, onClick: () => onChange(item.id) },
      item.label, item.badge !== undefined && item.badge !== null ? h('span', { className: 'mw-xs mw-muted', style: { marginLeft: 4 } }, item.badge) : null)))
}

function SidebarPanelIcon({ size = 18 }) {
  return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, style: { display: 'block' } }, [
    h('rect', { key: 'r', x: 3.5, y: 4.8, width: 17, height: 16, rx: 3, stroke: 'currentColor', strokeWidth: 1.55 }),
    h('path', { key: 'a', d: 'M3.5 9.2h17', stroke: 'currentColor', strokeWidth: 1.55 }),
    h('path', { key: 'b', d: 'M8 3.5v4M16 3.5v4', stroke: 'currentColor', strokeWidth: 1.55, strokeLinecap: 'round' }),
    h('path', { key: 'c', d: 'M7.8 13h3M7.8 16.5h5.8', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
    h('circle', { key: 'd', cx: 16.3, cy: 15.6, r: 3.1, stroke: 'currentColor', strokeWidth: 1.5 }),
    h('path', { key: 'e', d: 'm14.9 15.7 1 1 1.7-1.9', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }),
  ])
}

function Toast({ value, onClose }) {
  useEffect(() => {
    if (!value) return
    const timer = setTimeout(() => onClose && onClose(), value.duration || 4800)
    return () => clearTimeout(timer)
  }, [value, onClose])
  if (!value) return null
  return D({ className: `mw-toast ${value.tone === 'error' ? 'error' : ''}`, role: 'status' }, [
    D({ key: 'm' }, value.message),
  ])
}

function useConfirmState() {
  const [request, setRequest] = useState(null)
  const ask = useCallback((message, options = {}) => {
    return new Promise(resolve => setRequest({ message, ...options, resolve }))
  }, [])
  const dialog = request ? h(Modal, {
    title: request.title || '请确认', width: 500, onClose: () => { request.resolve(false); setRequest(null) },
    footer: [
      h(Button, { key: 'c', onClick: () => { request.resolve(false); setRequest(null) } }, request.cancelLabel || '取消'),
      h(Button, { key: 'o', tone: request.danger ? 'danger' : 'primary', onClick: () => { request.resolve(true); setRequest(null) } }, request.confirmLabel || '确认'),
    ],
  }, h('div', { className: 'mw-wrap' }, request.message), request.detail ? h('div', { className: 'mw-muted mw-small', style: { marginTop: 8 } }, request.detail) : null) : null
  return { ask, dialog }
}


/* ---- 30-meeting-editors.js ---- */
function meetingParticipantLines(meeting) {
  const text = String(meeting?.participantText || '').trim()
  return text ? text.split(/\r?\n/).map(line => line.trim()).filter(Boolean) : []
}

function MaterialsEditor({ meeting, updateMeeting }) {
  const list = meeting.materials || []
  function add() { updateMeeting(m => ({ ...m, materials: [...(m.materials || []), { id: uid('material'), name: '会议资料', path: '', size: null, addedAt: nowIso() }] })) }
  function update(id, patch) { updateMeeting(m => ({ ...m, materials: m.materials.map(x => x.id === id ? { ...x, ...patch } : x) })) }
  return D({ className: 'mw-section' }, [
    D({ key: 'h', className: 'mw-section-title' }, ['会议资料', h('button', { key: 'a', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', onClick: add }, '+ 关联资料路径')]),
    list.length ? D({ key: 'l', className: 'mw-panel mw-list' }, list.map(item => D({ key: item.id, className: 'mw-list-row' }, [
      h('input', { key: 'n', className: 'mw-input', style: { width: '32%' }, value: item.name, placeholder: '资料名称', onChange: e => update(item.id, { name: e.target.value }) }),
      h('input', { key: 'p', className: 'mw-input mw-grow', value: item.path || '', placeholder: '本机或共享盘路径（可留空）', onChange: e => update(item.id, { path: e.target.value }) }),
      h(IconButton, { key: 'x', icon: 'trash', title: '移除资料关联', onClick: () => updateMeeting(m => ({ ...m, materials: m.materials.filter(x => x.id !== item.id) })) }),
    ]))) : h('div', { key: 'e', className: 'mw-empty-inline' }, '暂无会议资料关联。这里保存资料名称和本机路径引用，不会自动上传文件到云端。'),
  ])
}

function MeetingInfoForm({ meeting, updateMeeting, summaries, notify }) {
  const locations = [...new Set(summaries.map(s => s.location).filter(Boolean))]
  const field = (key, value) => updateMeeting(m => ({ ...m, [key]: value }))
  return D({ className: 'mw-info-form' }, [
    D({ key: 'title', className: 'mw-field' }, [
      h('span', { key: 'l', className: 'mw-field-title' }, '会议名称'),
      h('input', { key: 'i', className: 'mw-input', style: { fontSize: 17, fontWeight: 600, minHeight: 36 }, value: meeting.title || '', placeholder: '请输入会议名称', 'data-position': 'title', onChange: e => field('title', e.target.value) }),
    ]),
    D({ key: 'time', className: 'mw-grid4', style: { marginTop: 10 } }, [
      h(Field, { key: 'd', label: '会议日期' }, h('input', { className: 'mw-input', type: 'date', value: meeting.date || '', onChange: e => field('date', e.target.value) })),
      h(Field, { key: 's', label: '开始时间' }, h('input', { className: 'mw-input', type: 'time', value: meeting.startTime || '', onChange: e => field('startTime', e.target.value) })),
      h(Field, { key: 'e', label: '结束时间' }, h('input', { className: 'mw-input', type: 'time', value: meeting.endTime || '', onChange: e => field('endTime', e.target.value) })),
      h(Field, { key: 'l', label: '会议地点' }, [h('input', { key: 'i', className: 'mw-input', list: 'mw-location-list', value: meeting.location || '', placeholder: '例如：一号会议室', 'data-position': 'location', onChange: e => field('location', e.target.value) }), h('datalist', { key: 'd', id: 'mw-location-list' }, locations.map(x => h('option', { key: x, value: x })))]),
    ]),
    D({ key: 'status', style: { maxWidth: 260, marginTop: 10 } }, [
      h(Field, { key: 'st', label: '会议状态', hint: '状态仅用于辨识整理进度，可手动调整。' }, h('select', { className: 'mw-select', value: meeting.status || 'upcoming', onChange: e => field('status', e.target.value) }, STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label)))),
    ]),
    h(Field, { key: 'theme', label: '会议主题', style: { marginTop: 10 } }, h('textarea', { className: 'mw-textarea', rows: 2, value: meeting.theme || '', placeholder: '可多行输入会议主题 / 议题背景', 'data-position': 'theme', onChange: e => field('theme', e.target.value) })),
    h(Field, { key: 'participants', label: '参会人员（直接输入文本）', hint: '每行一组，按需填写，例如：组长、XXX、XXX / 项目组：XXX、XXX。正式纪要和 AI 整理直接使用这段文本。', style: { marginTop: 14 } }, h('textarea', {
      className: 'mw-textarea', rows: 5, value: meeting.participantText || '',
      placeholder: '组长、XXX、XXX\n项目组：XXX、XXX\n运营组：XXX',
      'data-position': 'participantText', onChange: e => field('participantText', e.target.value),
    })),
    h('div', { key: 'mat' }, h(MaterialsEditor, { meeting, updateMeeting })),
    h(Field, { key: 'remarks', label: '备注（仅内部使用）', hint: '备注只用于你自己，不会发送给 AI，也不会进入正式纪要或 Word。', style: { marginTop: 14 } }, h('textarea', { className: 'mw-textarea', rows: 2, value: meeting.remarks || '', 'data-position': 'remarks', onChange: e => field('remarks', e.target.value) })),
  ])
}

function CreateMeetingModal({ onClose, onCreate, initial = {}, quick = false }) {
  const [title, setTitle] = useState(initial.title || '')
  const [date, setDate] = useState(initial.date || localDateStr())
  const [startTime, setStartTime] = useState(initial.startTime || '')
  const [endTime, setEndTime] = useState(initial.endTime || '')
  const [location, setLocation] = useState(initial.location || '')
  const [theme, setTheme] = useState(initial.theme || '')
  const [savingMode, setSavingMode] = useState('')
  const [more, setMore] = useState(!!initial.theme)
  const [error, setError] = useState('')
  const [titleError, setTitleError] = useState(false)
  const titleInput = useRef(null)
  const submitting = useRef(false)
  const formId = 'mw-create-meeting-form'
  const busy = !!savingMode
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ + Enter' : 'Ctrl + Enter'

  async function submit(mode) {
    if (submitting.current) return
    if (!title.trim()) {
      setTitleError(true)
      titleInput.current?.focus()
      return
    }
    setError('')
    submitting.current = true
    setSavingMode(mode)
    try {
      await onCreate({
        title: title.trim(), date, startTime, endTime, location: location.trim(), theme,
        remarks: initial.remarks || '', status: 'upcoming', source: initial.source || null,
        participantText: initial.participantText || '', materials: initial.materials || [],
      }, mode)
      onClose?.()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      submitting.current = false
      setSavingMode('')
    }
  }

  return h(Modal, {
    title: quick ? '快速记录' : '新建会议',
    onClose: busy ? undefined : onClose,
    width: quick ? 430 : 560,
    className: 'mw-create-modal',
    initialFocus: titleInput,
    footer: D({ className: 'mw-create-footer' },
      h(Button, { disabled: busy, tone: 'ghost', onClick: onClose }, '取消'),
      D({ className: 'mw-create-submit' },
        !quick && h(Button, { disabled: busy, busy: savingMode === 'record', onClick: () => submit('record'), title: shortcut },
          savingMode === 'record' ? '正在创建…' : '创建并记录'),
        h(Button, { tone: 'primary', type: 'submit', form: formId, disabled: busy, busy: savingMode === (quick ? 'record' : 'info') },
          savingMode === (quick ? 'record' : 'info') ? '正在创建…' : quick ? '开始记录' : '创建会议'))),
  }, h('form', { id: formId, onSubmit: event => { event.preventDefault(); void submit(quick ? 'record' : 'info') },
    onKeyDown: event => {
      if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.repeat || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      void submit('record')
    } },
    h('fieldset', { disabled: busy, className: 'mw-create-form' },
      h(Field, { label: '会议名称' },
        Inp({ ref: titleInput, className: 'mw-input', value: title, placeholder: '例如：项目评审会',
          'aria-required': true, 'aria-invalid': titleError || undefined, 'aria-describedby': titleError ? 'mw-create-title-error' : undefined,
          onChange: event => { setTitle(event.target.value); setTitleError(false); setError('') },
          onKeyDown: event => { if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.repeat)) event.preventDefault() },
        })),
      titleError && D({ id: 'mw-create-title-error', role: 'alert', className: 'mw-create-error' }, '请输入会议名称'),
      quick ? Span({ className: 'mw-small mw-muted' }, '按 Enter 开始记录，其他信息可稍后补充。') :
        h(React.Fragment, null,
          D({ className: 'mw-create-grid' },
            h(Field, { label: '会议日期' }, Inp({ className: 'mw-input', type: 'date', value: date, onChange: e => setDate(e.target.value) })),
            h(Field, { label: '会议地点' }, Inp({ className: 'mw-input', value: location, placeholder: '会议室或线上链接', onChange: e => setLocation(e.target.value) })),
            h(Field, { label: '开始时间' }, Inp({ className: 'mw-input', type: 'time', value: startTime, onChange: e => setStartTime(e.target.value) })),
            h(Field, { label: '结束时间' }, Inp({ className: 'mw-input', type: 'time', value: endTime, onChange: e => setEndTime(e.target.value) }))),
          Btn({ type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm mw-create-more', 'aria-expanded': more,
            'aria-controls': 'mw-create-topic', onClick: () => setMore(value => !value) },
            h(Icon, { name: more ? 'chevronUp' : 'chevronDown', size: 14 }), '会议主题'),
          D({ id: 'mw-create-topic', hidden: !more },
            h(Field, { label: '会议主题' }, h('textarea', { className: 'mw-textarea', rows: 3, value: theme,
              placeholder: '填写会议议题或背景（选填）', onChange: e => setTheme(e.target.value) }))))),
    error && D({ role: 'alert', className: 'mw-notice error mw-create-submit-error' }, error)))
}


/* ---- 32-integrity.js ---- */
// Match Range.toString() offsets, excluding layout-induced line breaks.
function reanchorMarks(list, before, after) {
  if (!list.length || before === after) return list
  let left = 0, end = before.length, tail = after.length
  while (left < end && before[left] === after[left]) left++
  while (end > left && tail > left && before[end-1] === after[tail-1]) { end--; tail-- }
  return list.map(a => {
    if (a.orphaned) return a
    const start = a.start, stop = start + a.quote.length
    if (before.slice(start, stop) !== a.quote) return { ...a, orphaned:true }
    if (stop <= left) return a
    const delta = tail - end
    if (start >= end) return { ...a, start:start + delta, end:stop + delta }
    if (left < start || end > stop || (left === start && end === stop))
      return { ...a, orphaned:true }
    const quote = after.slice(start, stop + delta)
    return quote.trim() ? { ...a, quote, end:stop + delta } : { ...a, orphaned:true }
  })
}
function sourceStamp(m) {
  const text = JSON.stringify([m.title,m.date,m.startTime,m.endTime,m.location,m.theme,
    m.participantText.trim(),m.record.plainText,m.annotations.map(a=>[a.type,a.quote]),
    m.actionItems.map(a=>ACTION_FIELD_KEYS.map(k=>a[k]))])
  let n = 0
  for (let i=0;i<text.length;i++) n=(Math.imul(n,31)+text.charCodeAt(i))|0
  return text.length + '-' + n
}
function archiveFields(m, workspace) {
  return {data:cloneMinutesData(m.minutes.data), actions:cloneMinutesData(m.actionItems),
    templateId:workspace.settings.templateId}
}


/* ---- 33-reading.js ---- */
// View preferences stay on this device. Never store meeting text or search terms here.
function readViewSetting(key, fallback) {
  try { return JSON.parse(localStorage.getItem('mw.view.' + key)) ?? fallback }
  catch { return fallback }
}

function writeViewSetting(key, value) {
  try { localStorage.setItem('mw.view.' + key, JSON.stringify(value)) } catch {}
}

// MeetingDetail is keyed by meeting ID, so settings are loaded once on each visit.
function useViewSetting(key, fallback) {
  const [value, setValue] = useState(() => readViewSetting(key, typeof fallback === 'function' ? fallback() : fallback))
  useLayoutEffect(() => { writeViewSetting(key, value) }, [key, value])
  return [value, setValue]
}

function ViewZoom({ label, value, onChange }) {
  function button(text, title, next) {
    return Btn({ type: 'button', className: 'mw-toolbtn', title, 'aria-label': label + title,
      disabled: next < 60 || next > 200, onMouseDown: e => e.preventDefault(),
      onClick: () => onChange(next) }, text)
  }
  return Span({ className: 'mw-zoom', role: 'group', 'aria-label': label + '缩放' },
    button('−', '缩小', value - 10), button(value + '%', '恢复 100%', 100), button('+', '放大', value + 10))
}

function useReadingPosition(key, ref, enabled = true) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    const saved = readViewSetting(key, 0)
    // The host measures its pane after mounting, which can reflow a long document.
    el.scrollTop = saved
    const frame = el.scrollTop < saved - 1 ? requestAnimationFrame(() => { el.scrollTop = saved }) : 0
    let timer, last = saved
    function save() {
      clearTimeout(timer)
      writeViewSetting(key, last)
    }
    function schedule() {
      clearTimeout(timer)
      if (el.getClientRects().length) last = el.scrollTop
      timer = setTimeout(save, 150)
    }
    el.addEventListener('scroll', schedule)
    window.addEventListener('pagehide', save)
    return () => {
      cancelAnimationFrame(frame)
      save()
      el.removeEventListener('scroll', schedule)
      window.removeEventListener('pagehide', save)
    }
  }, [key, ref, enabled])
}

// A DOM path distinguishes empty paragraphs and line breaks with identical text offsets.
function useEditorCaret(key, ref) {
  useLayoutEffect(() => {
    const root = ref.current
    const saved = readViewSetting(key, null)
    if (Array.isArray(saved?.path) && saved.length === root.textContent.length) {
      let node = root
      for (const index of saved.path) node = node?.childNodes[index]
      let offset = saved.offset
      const valid = node && Number.isInteger(offset) && offset >= 0 &&
        offset <= (node.nodeType === 3 ? node.length : node.childNodes.length)
      // Saving and reopening can merge adjacent text nodes or normalize bold runs.
      if (!valid || (saved.textOffset != null && caretOffset(root, node, offset) !== saved.textOffset)) {
        const range = Number.isInteger(saved.textOffset) && textOffsetRange(root, saved.textOffset, saved.textOffset)
        node = range?.startContainer
        offset = range?.startOffset
      }
      if (node) {
        root.focus({ preventScroll: true })
        window.getSelection().collapse(node, offset)
      }
    }
    function caretOffset(el, node, offset) {
      const range = document.createRange()
      range.selectNodeContents(el)
      range.setEnd(node, offset)
      return range.toString().length
    }
    let timer
    function remember() {
      const sel = window.getSelection()
      let node = sel?.focusNode
      if (!node || !root.contains(node)) return
      const path = []
      while (node !== root) {
        path.unshift(Array.prototype.indexOf.call(node.parentNode.childNodes, node))
        node = node.parentNode
      }
      writeViewSetting(key, { path, offset: sel.focusOffset, length: root.textContent.length,
        textOffset: caretOffset(root, sel.focusNode, sel.focusOffset) })
    }
    function schedule() {
      clearTimeout(timer)
      timer = setTimeout(remember, 150)
    }
    document.addEventListener('selectionchange', schedule)
    root.addEventListener('focusout', remember)
    window.addEventListener('pagehide', remember)
    return () => {
      clearTimeout(timer)
      remember()
      document.removeEventListener('selectionchange', schedule)
      root.removeEventListener('focusout', remember)
      window.removeEventListener('pagehide', remember)
    }
  }, [key, ref])
}

// Stable keys keep the caret attached to the same item even after reordering.
function useFieldPosition(key, ref, ready = true) {
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || !ready) return
    const saved = readViewSetting(key, null)
    if (saved?.field) {
      const input = [...root.querySelectorAll('[data-position]')].find(el => el.dataset.position === saved.field)
      if (input?.getClientRects().length && input.value.length === saved.length) {
        input.focus({ preventScroll: true })
        input.setSelectionRange(saved.start, saved.end, saved.direction)
        input.scrollTop = saved.scroll
      }
    }
    function remember(input) {
      if (!input?.dataset?.position || !root.contains(input)) return
      writeViewSetting(key, { field: input.dataset.position, length: input.value.length,
        start: input.selectionStart, end: input.selectionEnd, direction: input.selectionDirection, scroll: input.scrollTop })
    }
    function save() { remember(document.activeElement) }
    function blur(event) { remember(event.target) }
    function focus(event) {
      if (event.target.isContentEditable) writeViewSetting(key, null)
    }
    root.addEventListener('focusout', blur)
    root.addEventListener('focusin', focus)
    window.addEventListener('pagehide', save)
    return () => {
      save()
      root.removeEventListener('focusout', blur)
      root.removeEventListener('focusin', focus)
      window.removeEventListener('pagehide', save)
    }
  }, [key, ref, ready])
}


/* ---- 35-items.js ---- */
function actionMissing(a) {
  return ACTION_FIELD_KEYS.filter(k => !String(a[k] || '').trim()).map(k => ACTION_FIELD_LABELS[k])
}

// Only offer to unlink quotes absent from the current text. Repeated or
// still-present quotes must keep their privacy protection.
function missingPersonalMarks(meeting) {
  const compact = text => String(text || '').replace(/\s/g, '')
  const plain = compact(meeting.record.plainText)
  if (!plain) return []
  const fields = meeting.actionItems.flatMap(a => [a.desc, a.plan, a.sourceQuote]).map(compact)
  return meeting.annotations.filter(a => {
    const quote = compact(a.quote)
    return ['followup','private'].includes(a.type) && quote && !plain.includes(quote)
      && !fields.some(field => field.includes(quote))
  })
}

function unlinkMissingMarks(meeting, marks) {
  const missing = missingPersonalMarks(meeting)
  const ids = new Set(marks.filter(a => missing.some(b => b.id === a.id && b.quote === a.quote)).map(a => a.id))
  if (!ids.size) return meeting
  return { ...meeting, annotations: meeting.annotations.filter(a => !ids.has(a.id)),
    followUps: meeting.followUps.map(f => {
      if (!ids.has(f.sourceAnnotationId)) return f
      const { sourceAnnotationId, ...item } = f
      return item
    }) }
}

function ActionItemsEditor({ meeting, updateMeeting, workspace, standalone = false, onLocate, notify, onFlush, readOnly = false }) {
  const [suggestion, setSuggestion] = useState({ loading: false, result: null, candidates: [], error: '' })
  const [dragId, setDragId] = useState(null)
  const [dragOverId, setDragOverId] = useState(null)
  const items = [...(meeting.actionItems || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const missingCount = items.filter(a => actionMissing(a).length).length

  const expansionKey = meeting.id + '.actions.expanded'
  const [expanded, setExpanded] = useState(() => {
    const saved = standalone && readViewSetting(expansionKey, null)
    return new Set(Array.isArray(saved) ? saved : items.slice(0, 1).map(a => a.id))
  })
  useLayoutEffect(() => {
    if (standalone) writeViewSetting(expansionKey, [...expanded])
  }, [standalone, expansionKey, expanded])
  const root = useRef(null)
  const focusField = useRef(null)
  useLayoutEffect(() => {
    if (!focusField.current) return
    const { id, field } = focusField.current
    const row = [...root.current.querySelectorAll('[data-action]')].find(el => el.dataset.action === id)
    const input = row?.querySelector('[data-field="' + field + '"]')
    input?.focus({ preventScroll: true })
    input?.scrollIntoView({ block: 'center' })
    focusField.current = null
  })
  function reveal(id, field) {
    focusField.current = { id, field }
    setExpanded(prev => new Set([...prev, id]))
  }
  function toggle(id) {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  const allOpen = items.every(a => expanded.has(a.id))
  const firstGap = items.find(a => actionMissing(a).length)
  function updateOne(id, patch) {
    updateMeeting(m => ({ ...m, actionItems: m.actionItems.map(a => a.id === id ? { ...a, ...patch, updatedAt: nowIso() } : a) }))
  }
  function addBlank() {
    const id = uid('action')
    reveal(id, 'desc')
    updateMeeting(m => ({ ...m, actionItems: [...m.actionItems, {
      id, desc: '', plan: '', standard: '', deadline: '', owner: '', department: '',
      sourceAnnotationId: null, sourceQuote: '', order: m.actionItems.length, createdAt: nowIso(), updatedAt: nowIso(),
    }] }))
  }
  function remove(id) {
    updateMeeting(m => ({ ...m, actionItems: m.actionItems.filter(a => a.id !== id).map((a, i) => ({ ...a, order: i })) }))
  }
  function move(index, delta) {
    updateMeeting(m => {
      const list = [...m.actionItems].sort((a, b) => (a.order || 0) - (b.order || 0))
      const next = index + delta
      if (next < 0 || next >= list.length) return m
      ;[list[index], list[next]] = [list[next], list[index]]
      return { ...m, actionItems: list.map((a, i) => ({ ...a, order: i })) }
    })
  }
  function reorderByDrag(sourceId, targetId) {
    if (!sourceId || !targetId || sourceId === targetId) return
    updateMeeting(m => {
      const list = [...m.actionItems].sort((a, b) => (a.order || 0) - (b.order || 0))
      const from = list.findIndex(a => a.id === sourceId)
      const to = list.findIndex(a => a.id === targetId)
      if (from < 0 || to < 0) return m
      const [moved] = list.splice(from, 1)
      list.splice(to, 0, moved)
      return { ...m, actionItems: list.map((a, i) => ({ ...a, order: i })) }
    })
  }
  async function structureItem(target) {
    if (suggestion.loading || !items.some(a => a.id === target?.id)) return
    setSuggestion({ loading: true, result: null, candidates: [], error: '' })
    try {
      await onFlush?.()
      const result = await mwApi('ai.structure-action', { id: meeting.id, actionId: target.id })
      result.target = target
      setSuggestion({ loading: false, result, candidates: result.items.map(item => ({ ...item, checked: true })), error: '' })
    } catch (error) {
      const missing = error.code === 'private_anchor' ? missingPersonalMarks(meeting) : []
      setSuggestion({ loading: false, result: null, candidates: [], error: errorMessage(error),
        target, missing, reviewing: missing.length > 0, anchorError: error.code === 'private_anchor' })
    }
  }
  function updateCandidate(index, key, value) {
    setSuggestion(prev => ({ ...prev, candidates: prev.candidates.map((c, i) => i === index ? { ...c, [key]: value } : c) }))
  }
  function toggleCandidate(index, checked) {
    setSuggestion(prev => ({ ...prev, candidates: prev.candidates.map((c, i) => i === index ? { ...c, checked } : c) }))
  }
  function confirmCandidates() {
    const picked = suggestion.candidates.filter(c => c.checked && (c.desc || '').trim())
    if (!picked.length) { notify?.('请至少勾选一条行动事项。'); return }
    const target = suggestion.result?.target
    if (picked.length !== 1) return notify?.('请选择一条建议。')
    if (items.find(a=>a.id===target.id)?.updatedAt !== target.updatedAt) return notify?.('原事项已更新，请重新整理。')
    const patch = {}
    for (const key of ACTION_FIELD_KEYS) {
      if (!target[key] || (key==='desc' && target.desc === target.sourceQuote.replace(/\s+/g,' ').trim()))
        patch[key] = picked[0][key] || target[key]
    }
    updateOne(target.id,patch)
    setSuggestion({loading:false,result:null,candidates:[],error:''})
    return notify?.('已采用建议，手动填写的字段已保留。')
  }
  const suggestionModal = suggestion.result ? h(Modal, {
    title: '整理此项 · 仅补空字段和原始描述', width: 920, onClose: () => setSuggestion(prev => ({ ...prev, result: null, candidates: [] })),
    footer: [
      h(Button, { key: 'cancel', onClick: () => setSuggestion(prev => ({ ...prev, result: null, candidates: [] })) }, '取消'),
      h(Button, { key: 'add', tone: 'primary', onClick: confirmCandidates }, '采用所选建议'),
    ],
  }, [
    D({ key: 'warn', className: 'mw-notice warn', style: { marginBottom: 8 } }, [
      ...(suggestion.result.warnings || []).map((w, i) => h('div', { key: i }, w)),
    ]),
    suggestion.candidates.length ? D({ key: 'list' }, suggestion.candidates.map((c, i) => D({ key: i, className: 'mw-item-card' }, [
      D({ key: 'h', className: 'mw-item-head' }, [
        h('input', { key: 'c', type: 'checkbox', checked: c.checked, onChange: e => toggleCandidate(i, e.target.checked) }),
        h('span', { key: 'i', className: 'mw-item-index' }, `候选 ${i + 1}`),
        c.missingFields?.length ? h(Badge, { key: 'm', tone: 'yellow' }, `待补：${c.missingFields.join('、')}`) : h(Badge, { key: 'm', tone: 'green' }, '字段完整'),
        h('span', { key: 's', className: 'mw-grow' }),
        h(Button, { key: 'del', size: 'sm', onClick: () => setSuggestion(prev => ({ ...prev, candidates: prev.candidates.filter((_, j) => j !== i) })) }, '不采用'),
      ]),
      D({ key: 'g', className: 'mw-grid3' }, ACTION_FIELD_KEYS.map(key => h('label', { key, className: 'mw-field' }, [
        h('span', { key: 'l', className: 'mw-field-title' }, ACTION_FIELD_LABELS[key]),
        key === 'plan' || key === 'standard'
          ? h('textarea', { className: 'mw-textarea', rows: 2, value: c[key] || '', onChange: e => updateCandidate(i, key, e.target.value) })
          : h('input', { className: 'mw-input', value: c[key] || '', onChange: e => updateCandidate(i, key, e.target.value) }),
      ]))),
      c.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, `来源：${c.sourceQuote}`) : null,
      c.confirmations?.length ? h('div', { key: 'cf', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `请确认：${c.confirmations.join('；')}`) : null,
    ]))) : h('div', { key: 'empty', className: 'mw-empty-inline' }, '没有可采用的整理建议。'),
  ]) : null

  function closeReview() { setSuggestion(prev => ({ ...prev, reviewing: false })) }
  function confirmReview() {
    updateMeeting(m => unlinkMissingMarks(m, suggestion.missing))
    // structureItem flushes the change before requesting any model input.
    void structureItem(suggestion.target)
  }
  return D({ ref: root, className: 'mw-action-editor' }, [
    suggestion.reviewing && h(Modal, { key: 'review', title: '核对失效的个人标注', onClose: closeReview,
      footer: [
        h(Button, { key: 'cancel', onClick: closeReview }, '取消'),
        h(Button, { key: 'confirm', tone: 'primary', onClick: confirmReview }, '解除关联并继续整理'),
      ] }, [
      D({ key: 'hint', className: 'mw-notice warn' }, '以下原句已找不到。请核对当前记录，确认其中没有改写后仍需保密的内容。如有，请取消并在会议记录中重新标记「需跟进」。'),
      ...suggestion.missing.map(a => D({ key: a.id, className: 'mw-quote' }, a.quote)),
      h('h3', { key: 'label' }, '当前会议记录'),
      h('pre', { key: 'record', className: 'mw-pre', style: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } }, meeting.record.plainText),
      D({ key: 'note', className: 'mw-small' }, '确认后将移除以上失效标注，保留会议原文、跟进事项和完成状态。保存并通过隐私检查后，仅发送当前事项的来源原文和会议日期给 AI。'),
    ]),
    D({ key: 'top', className: 'mw-row mw-row-wrap mw-action-tools' }, [
      Span({ key: 'c', className: 'mw-small mw-muted', role: 'status' },
        standalone ? `共 ${items.length} 条 · ${items.length - missingCount} 条信息完整` : `${items.length} 条行动事项`),
      standalone && firstGap && h(Button, { key: 'gap', size: 'sm', tone: 'ghost',
        onClick: () => reveal(firstGap.id, ACTION_FIELD_KEYS.find(k => !String(firstGap[k] || '').trim())) },
        h(Icon, { name: 'warning' }), `${missingCount} 条待补充`, h(Icon, { name: 'chevronRight', size: 13 })),
      Span({ key: 'g', className: 'mw-grow' }),
      standalone && items.length > 0 && h(Button, { key: 'toggle', size: 'sm', tone: 'ghost',
        onClick: () => setExpanded(new Set(allOpen ? [] : items.map(a => a.id))) }, allOpen ? '全部收起' : '全部展开'),
      !readOnly && h(Button, { key: 'add', size: 'sm', tone: standalone ? 'primary' : '', onClick: addBlank },
        h(Icon, { name: 'plus' }), standalone ? '新增事项' : '手动新增'),
    ]),
    suggestion.error ? h(Notice, { key: 'err', tone: 'error', style: { marginBottom: 6 } }, [
      D({ key: 'm' }, suggestion.missing?.length ? `有 ${suggestion.missing.length} 条个人标注找不到原句，尚未发送给 AI。` : `AI 整理失败：${suggestion.error}`),
      suggestion.missing?.length ? h(Button, { key: 'review', size: 'sm', onClick: () => setSuggestion(prev => ({ ...prev, reviewing: true })) }, '核对失效标注')
        : !suggestion.anchorError && h(Button, { key: 'retry', size: 'sm', onClick: () => structureItem(suggestion.target), style: { marginTop: 4 } }, '重试'),
    ]) : null,
    items.length ? items.map((a, i) => {
      const missing = actionMissing(a)
      const open = !standalone || expanded.has(a.id)
      const summary = [a.owner, a.department, a.deadline].filter(Boolean).join(' · ')
      return D({
        key: a.id, 'data-action': a.id, className: `mw-item-card mw-action-entry ${dragOverId === a.id ? 'mw-drop-target' : ''}`,
        onDragOver: dragId ? e => { e.preventDefault(); setDragOverId(a.id) } : undefined,
        onDragLeave: () => setDragOverId(prev => prev === a.id ? null : prev),
        onDrop: dragId ? e => { e.preventDefault(); reorderByDrag(dragId, a.id); setDragId(null); setDragOverId(null) } : undefined,
      }, [
        D({ key: 'h', className: 'mw-action-heading' },
          !readOnly && Span({ className: 'mw-drag-handle', draggable: true, title: '拖动排序',
            onDragStart: e => { setDragId(a.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', a.id) },
            onDragEnd: () => { setDragId(null); setDragOverId(null) } }, '⠿'),
          Span({ className: 'mw-action-number' }, i + 1),
          standalone && Btn({ type: 'button', className: 'mw-action-toggle', 'aria-expanded': open, onClick: () => toggle(a.id) },
            h(Icon, { name: open ? 'chevronDown' : 'chevronRight' }),
            Span({ className: 'mw-list-main' }, Span({ className: 'mw-list-title' }, a.desc || '未命名行动事项'),
              !open && summary && Span({ className: 'mw-list-sub' }, summary))),
          Span({ className: 'mw-field-status', title: missing.join('、') },
            h(Icon, { name: missing.length ? 'edit' : 'check', size: 13 }), missing.length ? `待补 ${missing.length} 项` : '信息完整'),
          !standalone && Span({ className: 'mw-grow' }),
          !readOnly && D({ className: 'mw-row mw-gap4' },
            h(IconButton, { icon: 'chevronUp', title: '上移', disabled: i === 0, onClick: () => move(i, -1) }),
            h(IconButton, { icon: 'chevronDown', title: '下移', disabled: i === items.length - 1, onClick: () => move(i, 1) }),
            h(IconButton, { icon: 'trash', title: '删除行动事项', onClick: () => {
              if (window.confirm('删除这条行动事项？原始会议记录不会被删除。')) remove(a.id)
            } }))),
        open && D({ key: 'fields', className: 'mw-action-fields' },
          ...ACTION_FIELD_KEYS.map(key => {
            const label = ACTION_FIELD_LABELS[key]
            const props = { className: key === 'plan' ? 'mw-textarea' : 'mw-input', 'data-field': key, 'data-position': 'action.' + a.id + '.' + key, 'aria-label': label,
              value: a[key] || '', readOnly, onChange: e => updateOne(a.id, { [key]: e.target.value }) }
            return Lbl({ key, className: 'mw-field' },
              Span({ className: 'mw-field-title' }, label, missing.includes(label) && Span({ className: 'mw-missing' }, '待补')),
              key === 'plan' ? TA({ ...props, rows: 2, placeholder: '写明具体步骤和交付内容' }) : Inp(props))
          })),
        open && a.sourceQuote && D({ key: 'source', className: 'mw-action-source' },
          h('details', { className: 'mw-grow' }, h('summary', null, '来源原文'), D({ className: 'mw-quote' }, a.sourceQuote)),
          onLocate && h(Button, { size: 'sm', tone: 'ghost', onClick: () => onLocate(a.sourceQuote, 0) }, '定位原文'),
          !readOnly && h(Button, { size: 'sm', tone: 'ghost', disabled: suggestion.loading, onClick: () => structureItem(a) },
            h(Icon, { name: 'sparkles' }), 'AI 整理此项')),
      ])
    }) : h(EmptyState, { key: 'empty', title: '暂无行动事项' }, '选中会议记录中的文字并标记为「行动」，或手动新增。'),
    suggestionModal,
  ])
}

function AnnotationsPanel({ meeting, updateMeeting, onLocate, notify }) {
  const annotations = meeting.annotations || []
  function update(id, patch) { updateMeeting(m => ({ ...m, annotations: m.annotations.map(a => a.id === id ? { ...a, ...patch, updatedAt: nowIso() } : a) })) }
  function remove(ann) {
    if (!window.confirm('移除这条标注？这不会删除原文，也不会自动删除已生成的行动事项或跟进事项。')) return
    updateMeeting(m => ({ ...m, annotations: m.annotations.filter(a => a.id !== ann.id) }))
  }
  const plain = meeting.record.plainText || ''
  return D({ className: 'mw-annotations' }, [
    D({ key: 'hint', className: 'mw-xs mw-muted', style: { marginBottom: 8, lineHeight: 1.65 } }, '生成正式纪要时，系统会在发送给 AI 前排除「不相关」的原文。需跟进事项可在跟进清单中管理。'),
    annotations.length ? annotations.map(ann => {
      const meta = ANN_META[ann.type] || ANN_META.highlight
      const source = plain.replace(/\s/g,'')
      const quote = ann.quote.replace(/\s/g,'')
      const found = !ann.orphaned && quote && source.includes(quote)
      const ambiguous = ['followup', 'irrelevant'].includes(ann.type) && found && source.indexOf(quote, source.indexOf(quote) + 1) >= 0
      return D({ key: ann.id, className: 'mw-item-card' }, [
        D({ key: 'h', className: 'mw-item-head' }, [
          h('span', { key: 'd', className: `mw-dot ${meta.tone}` }),
          h('select', { key: 't', className: 'mw-select', style: { width: 132, minHeight: 25, padding: '2px 6px', fontSize: 11 }, value: ann.type, onChange: e => {
            if (ann.type === 'irrelevant' && !window.confirm('更改后这段原文可能进入正式纪要，确认继续？')) return
            update(ann.id, { type: e.target.value })
          } }, Object.entries(ANN_META).map(([k, v]) => h('option', { key: k, value: k }, v.label))),
          (!found || ambiguous) ? h(Badge, { key: 'o', tone: 'yellow' }, ambiguous ? '原文重复，请重新标注完整句子' : '原文未定位') : null,
          h('span', { key: 'sp', className: 'mw-grow' }),
          h(IconButton, { key: 'loc', icon: 'eye', title: '定位原文', onClick: () => onLocate && onLocate(ann.quote, ann.start || 0) }),
          h(IconButton, { key: 'x', icon: 'trash', title: '移除标注', onClick: () => remove(ann) }),
        ]),
        h('div', { key: 'q', className: 'mw-quote' }, ann.quote),
      ])
    }) : h(EmptyState, { title: '尚无会议标注' }, '在会议记录中选中文字，使用浮动条或 Alt/Option + 1–4 快速标注。')
  ])
}


/* ---- 40-home-calendar.js ---- */
function MeetingInlineRow({ meeting, onOpen, showDate = true }) {
  const { date, title, location, status } = meeting
  const subtitle = showDate ? fmtTimeLabel(meeting) : meeting.endTime ? '至 ' + meeting.endTime : ''
  return Btn({ type: 'button', className: 'mw-home-row', onClick: () => onOpen(meeting.id), title },
    Span({ className: 'mw-dateblock' }, showDate ? fmtShortDate(date) : meeting.startTime || (meeting.allDay ? '全天' : '待定')),
    Span({ className: 'mw-list-main' },
      Span({ className: 'mw-list-title' }, title || '未命名会议'),
      Span({ className: 'mw-list-sub' }, [subtitle, location].filter(Boolean).join(' · '))),
    h(StatusBadge, { status }), h(Icon, { name: 'chevronRight', size: 14 }))
}

function HomeView({ meetings, followUps, onOpenMeeting, onGo, onNewMeeting, onCompleteFollowUp, today }) {
  const [selection, setSelection] = useState(null)
  const day = selection || today
  const date = new Date(day + 'T12:00:00')
  const offset = (date.getDay() + 6) % 7
  const relativeDay = n => localDateStr(new Date(date.getFullYear(), date.getMonth(), date.getDate() + n))
  const live = meetings.filter(m => !m.deletedAt && m.status !== 'archived').sort(compareMeetingStart)
  const days = new Map()
  for (const m of live) {
    if (!days.has(m.date)) days.set(m.date, [])
    days.get(m.date).push(m)
  }
  const agenda = days.get(day) || []
  const upcoming = live.filter(m => m.date > today)
  const currentTime = localDateTimeStr().slice(11)
  const pending = live.filter(m => {
    if (!m.date || m.date > today || m.hasMinutes || m.status === 'completed') return false
    if (m.date < today) return true
    if (m.endTime) return m.endTime <= currentTime
    return m.status === 'to-organize' || m.status === 'draft'
  }).reverse()
  const tasks = followUps.filter(f => !f.completed)
  function rows(list, showDate = true) {
    return list.map(m => h(MeetingInlineRow, {
      key: m.id, meeting: m, showDate,
      onOpen: id => onOpenMeeting(id, undefined, { fallbackTab: m.status === 'upcoming' && m.date > today ? 'info' : m.hasMinutes ? 'minutes' : 'record' }),
    }))
  }
  function heading(icon, title, count, action) {
    return D({ className: 'mw-home-head' }, h(Icon, { name: icon, size: 18 }), h('h3', null, title),
      Span({ className: 'mw-count' }, count), Span({ className: 'mw-grow' }), action)
  }
  function link(label, page) {
    return h(Button, { tone: 'ghost', size: 'sm', onClick: () => onGo(page) }, label, h(Icon, { name: 'chevronRight', size: 13 }))
  }
  return D({ className: 'mw-page mw-scroll' }, D({ className: 'mw-dashboard' },
    D({ className: 'mw-page-head' },
      D({ className: 'mw-grow' }, h('h1', { className: 'mw-page-title' }, '会议概览'),
        P({ className: 'mw-page-sub' }, fmtDateCN(today, true))),
      D({ className: 'mw-row' },
        h(Button, { onClick: () => onGo('import') }, h(Icon, { name: 'import' }), '导入日程'),
        h(Button, { tone: 'primary', onClick: () => onGo('record-quick') }, h(Icon, { name: 'edit' }), '快速记录'))),
    D({ className: 'mw-home-grid' },
      D({ className: 'mw-home-stack' },
        D({ className: 'mw-panel mw-home-panel' },
          heading('calendar', day === today ? '今日会议' : fmtShortDate(day) + ' 会议', agenda.length,
            D({ className: 'mw-row mw-gap4' },
              h(IconButton, { icon: 'chevronLeft', label: '上一周', onClick: () => setSelection(relativeDay(-7)) }),
              h(Button, { size: 'sm', onClick: () => setSelection(null), disabled: day === today }, '今天'),
              h(IconButton, { icon: 'chevronRight', label: '下一周', onClick: () => setSelection(relativeDay(7)) }))),
          D({ className: 'mw-week' }, Array.from('一二三四五六日', (label, i) => {
            const key = relativeDay(i - offset)
            const count = days.get(key)?.length || 0
            return Btn({ key, type: 'button', 'aria-pressed': key === day, 'aria-current': key === today ? 'date' : undefined,
              title: fmtDateCN(key, true) + ' · ' + count + ' 场会议', onClick: () => setSelection(key) },
              Span(null, '周' + label), h('b', null, Number(key.slice(-2))), h('i', { hidden: !count }))
          })),
          agenda.length ? rows(agenda, false) : D({ className: 'mw-agenda-empty' },
            Span({ className: 'mw-empty-icon' }, h(Icon, { name: 'calendar', size: 26 })),
            h('strong', null, day === today ? '今天暂无会议' : '当天暂无会议'),
            h(Button, { tone: 'ghost', onClick: () => onNewMeeting(day) }, h(Icon, { name: 'plus' }), '安排会议'))),
        D({ className: 'mw-panel mw-home-panel' },
          heading('clock', '即将召开', upcoming.length, link('全部会议', 'meetings')),
          upcoming.length ? rows(upcoming.slice(0, 6)) : D({ className: 'mw-empty-inline' }, '暂无后续会议安排'))),
      D({ className: 'mw-home-stack' },
        D({ className: 'mw-panel mw-home-panel' },
          heading('followup', '我的待跟进', tasks.length, link('查看全部', 'followups')),
          tasks.length ? tasks.slice(0, 8).map(f => {
            return D({ key: f.id, className: 'mw-home-row' },
              Inp({ type: 'checkbox', checked: false, 'aria-label': '完成跟进 ' + f.title, onChange: () => onCompleteFollowUp(f) }),
              Btn({ type: 'button', className: 'mw-list-main', title: f.title, onClick: () => f.meetingId ?
                onOpenMeeting(f.meetingId, f.sourceAnnotationId ? 'record' : 'followups') : onGo('followups') },
                Span({ className: 'mw-list-title' }, f.title || '未命名跟进事项'),
                Span({ className: 'mw-list-sub' }, f.meetingTitle || '未命名会议')))
          }) : D({ className: 'mw-empty-inline' }, '暂无待跟进事项。在记录中选中文字，标记为「需跟进事项」即可添加。')),
        h(PendingMinutes, { pending, heading, rows })))))
}

function PendingMinutes({ pending, heading, rows }) {
  const [expanded, setExpanded] = useState(false)
  return D({ className: 'mw-panel mw-home-panel' },
    heading('edit', '待整理纪要', pending.length, pending.length > 8 &&
      h(Button, { tone: 'ghost', size: 'sm', onClick: () => setExpanded(!expanded) }, expanded ? '收起' : '展开全部')),
    pending.length ? rows(expanded ? pending : pending.slice(0, 8)) : D({ className: 'mw-empty-inline' }, '暂无待整理的纪要'))
}

function calendarMonth(date, delta) {
  const year = date.getFullYear(), month = date.getMonth() + delta
  const last = new Date(year, month + 1, 0).getDate()
  return new Date(year, month, Math.min(date.getDate(), last))
}

function MonthPicker({ date, onPick }) {
  const [year, setYear] = useState(null)
  const wrap = useRef(null)
  const trigger = useRef(null)
  const open = year !== null
  useEffect(() => {
    if (!open) return
    const outside = e => { if (!wrap.current?.contains(e.target)) setYear(null) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  function close() {
    setYear(null)
    trigger.current.focus()
  }
  return D({ ref: wrap, className: 'mw-month-picker', onKeyDown: e => {
    if (open && e.key === 'Escape') { e.stopPropagation(); close() }
  } },
    Btn({ type: 'button', ref: trigger, className: 'mw-month-title', 'aria-expanded': open,
      title: '跳转到月份', onClick: () => setYear(open ? null : date.getFullYear()) },
      date.getFullYear() + '年' + (date.getMonth() + 1) + '月', h(Icon, { name: 'chevronDown' })),
    open && D({ className: 'mw-month-popup', role: 'group', 'aria-label': '选择月份' },
      D({ className: 'mw-row' },
        h(IconButton, { icon: 'chevronLeft', title: '上一年', disabled: year <= 1000, onClick: () => setYear(year - 1) }),
        h('strong', { className: 'mw-grow', 'aria-live': 'polite' }, year + '年'),
        h(IconButton, { icon: 'chevronRight', title: '下一年', disabled: year >= 9999, onClick: () => setYear(year + 1) })),
      D({ className: 'mw-month-options' }, Array.from({ length: 12 }, (_, i) =>
        Btn({ key: i, type: 'button', 'aria-pressed': year === date.getFullYear() && i === date.getMonth(),
          onClick: () => {
            onPick(calendarMonth(date, (year - date.getFullYear()) * 12 + i - date.getMonth()))
            close()
          } }, i + 1 + '月')))))
}

function CalendarView({ meetings, selectedDay, onSelectDay, onOpenMeeting, onNewMeeting }) {
  const today = localDateStr()
  const date = new Date(selectedDay + 'T12:00:00')
  const year = date.getFullYear(), month = date.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const eventLimit = 4
  const weeks = Math.ceil((offset + new Date(year, month + 1, 0).getDate()) / 7)
  const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const grid = useRef(null)
  const focusDay = useRef(false)
  const byDate = useMemo(() => {
    const map = new Map()
    for (const m of meetings) {
      if (m.deletedAt || !m.date) continue
      if (!map.has(m.date)) map.set(m.date, [])
      map.get(m.date).push(m)
    }
    for (const list of map.values()) list.sort(compareMeetingStart)
    return map
  }, [meetings])
  const agenda = byDate.get(selectedDay) || []
  const monthCount = [...byDate].reduce((n, [key, list]) => n + (key.slice(0, 7) === selectedDay.slice(0, 7) ? list.length : 0), 0)
  function select(target, focus = false) {
    if (target.getFullYear() < 1000 || target.getFullYear() > 9999) return
    const next = localDateStr(target)
    focusDay.current = focus && next !== selectedDay
    onSelectDay(next)
  }
  useLayoutEffect(() => {
    const active = grid.current.querySelector('.mw-cal-day[aria-pressed=true]')
    if (focusDay.current) active?.focus({ preventScroll: true })
    active?.parentElement.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    focusDay.current = false
  }, [selectedDay])
  function move(e, day) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    const col = (day.getDay() + 6) % 7
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -col, End: 6 - col }[e.key]
    if (delta !== undefined) {
      e.preventDefault()
      select(new Date(day.getFullYear(), day.getMonth(), day.getDate() + delta), true)
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault()
      select(calendarMonth(day, e.key === 'PageUp' ? -1 : 1), true)
    }
  }
  function open(m) {
    onSelectDay(m.date)
    onOpenMeeting(m.id)
  }
  function cell(i) {
    const day = new Date(year, month, 1 + i - offset)
    if (day.getFullYear() < 1000 || day.getFullYear() > 9999) {
      return D({ key: i, className: 'mw-cal-cell', 'aria-hidden': true })
    }
    const key = localDateStr(day)
    const list = byDate.get(key) || []
    const selected = key === selectedDay
    const label = fmtDateCN(key, true) + '，' + list.length + ' 场会议'
    return D({ key, className: 'mw-cal-cell', 'data-other': day.getMonth() !== month, 'data-selected': selected },
      Btn({ type: 'button', className: 'mw-cal-day', 'aria-label': label, title: label,
        'aria-current': key === today ? 'date' : undefined, 'aria-pressed': selected, tabIndex: selected ? 0 : -1,
        onClick: () => select(day), onKeyDown: e => move(e, day) },
        Span({ className: 'mw-cal-number' }, day.getDate()),
        list.length > 0 && Span({ className: 'mw-cal-count' }, list.length)),
      ...list.slice(0, eventLimit).map(m => Btn({ key: m.id, type: 'button', className: 'mw-cal-event', 'data-status': m.status,
        onClick: () => open(m), title: [fmtTimeLabel(m), m.title, m.location].filter(Boolean).join(' · ') },
        m.startTime && Span(null, m.startTime), Span({ className: 'mw-ellipsis' }, m.title || '未命名会议'))),
      list.length > eventLimit && Btn({ type: 'button', className: 'mw-cal-more', onClick: () => select(day) }, '另有 ' + (list.length - eventLimit) + ' 场'))
  }
  return D({ className: 'mw-calendar mw-scroll' },
    D({ className: 'mw-calendar-main' },
      D({ className: 'mw-calendar-head' },
        h(MonthPicker, { date, onPick: select }),
        Span({ className: 'mw-cal-total' }, monthCount + ' 场会议'),
        Span({ className: 'mw-grow' }),
        h(IconButton, { icon: 'chevronLeft', title: '上个月', onClick: () => select(calendarMonth(date, -1)) }),
        h(Button, { size: 'sm', onClick: () => onSelectDay(today), title: '回到今天' }, '今天'),
        h(IconButton, { icon: 'chevronRight', title: '下个月', onClick: () => select(calendarMonth(date, 1)) })),
      D({ className: 'mw-calendar-grid', ref: grid, role: 'group', 'aria-label': '会议日历，方向键切换日期，Page Up 和 Page Down 切换月份',
        style: { gridTemplateRows: '30px repeat(' + weeks + ', auto)', '--weeks': weeks } },
        ...weekdays.map(w => D({ key: w, className: 'mw-cal-weekday' }, w)),
        ...Array.from({ length: weeks * 7 }, (_, i) => cell(i)))),
    h('section', { className: 'mw-agenda', 'aria-label': '当日安排' },
      D({ className: 'mw-agenda-head' },
        D({ className: 'mw-grow', 'aria-live': 'polite' },
          h('h2', null, (month + 1) + '月' + date.getDate() + '日', Span(null, weekdays[(date.getDay() + 6) % 7])),
          Span({ className: 'mw-small mw-muted' }, (selectedDay === today ? '今天 · ' : '') + agenda.length + ' 场会议')),
        h(Button, { size: 'sm', onClick: () => onNewMeeting(selectedDay) }, h(Icon, { name: 'plus' }), '安排会议')),
      D({ key: selectedDay, className: 'mw-agenda-list mw-scroll' },
        agenda.length ? agenda.map(m => Btn({ key: m.id, type: 'button', className: 'mw-agenda-row', onClick: () => open(m) },
          Span({ className: 'mw-row' }, h(Icon, { name: 'clock', size: 14 }), fmtTimeLabel(m),
            Span({ className: 'mw-grow' }), h(StatusBadge, { status: m.status })),
          h('strong', null, m.title || '未命名会议'),
          m.location && Span({ className: 'mw-row mw-muted mw-small' }, h(Icon, { name: 'pin', size: 14 }), m.location))) :
          D({ className: 'mw-cal-empty' }, h(Icon, { name: 'calendar', size: 24 }), '当天暂无会议'))))
}

function filterMeetingList(meetings, query, status, from, to) {
  const q = query.trim().toLowerCase()
  return meetings.filter(m => {
    if (status === 'trash') { if (!m.deletedAt) return false }
    else {
      if (m.deletedAt) return false
      if (status === 'active') { if (m.status === 'archived') return false }
      else if (status === 'archived') { if (m.status !== 'archived') return false }
      else if (m.status !== status) return false
    }
    if (from && (!m.date || m.date < from)) return false
    if (to && (!m.date || m.date > to)) return false
    if (q && !`${m.title || ''}\n${m.searchText || ''}\n${m.location || ''}`.toLowerCase().includes(q)) return false
    return true
  }).sort(compareMeetingStart)
}

function MeetingsView({ meetings, onOpenMeeting, onDuplicate, onDelete, onRestore, onArchive, onNewMeeting, onGo, notify }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('active')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const hasFilters = query || from || to || status !== 'active'
  function resetFilters() { setQuery(''); setFrom(''); setTo(''); setStatus('active') }
  const filtered = useMemo(() => filterMeetingList(meetings, query, status, from, to),
    [meetings, query, status, from, to])

  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'left' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议管理'), h('p', { key: 's', className: 'mw-page-sub' }, '搜索会议名称、地点、记录或纪要。')]),
      D({ key: 'right', className: 'mw-grow mw-row mw-row-wrap', style: { justifyContent: 'flex-end' } }, [
        h(Button, { key: 'cal', onClick: () => onGo('calendar') }, [h(Icon, { key: 'i', name: 'calendar' }), '日历视图']),
      ]),
    ]),
    D({ key: 'filters', className: 'mw-panel mw-panel-pad' }, [
      D({ key: 'row1', className: 'mw-row mw-row-wrap mw-filters' }, [
        D({ key: 'search', className: 'mw-grow', style: { position: 'relative', minWidth: 220, flexBasis: 320 } }, [h(Icon, { name: 'search', style: { position: 'absolute', margin: '8px 0 0 8px', color: 'var(--dsw-alias-label-secondary)' } }), h('input', { className: 'mw-input', style: { paddingLeft: 28 }, type: 'search', 'aria-label': '搜索会议', value: query, placeholder: '搜索会议名称、会议记录或纪要正文…', onChange: e => setQuery(e.target.value) })]),
        h('select', { key: 'st', className: 'mw-select', 'aria-label': '会议状态', value: status, onChange: e => setStatus(e.target.value) }, [
          h('option', { key: 'a', value: 'active' }, '全部有效会议'), ...STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label)), h('option', { key: 't', value: 'trash' }, '回收站'),
        ]),
        h('label', { key: 'from', className: 'mw-row mw-xs mw-muted' }, ['从', h('input', { type: 'date', className: 'mw-input', value: from, onChange: e => setFrom(e.target.value) })]),
        h('label', { key: 'to', className: 'mw-row mw-xs mw-muted' }, ['到', h('input', { type: 'date', className: 'mw-input', value: to, onChange: e => setTo(e.target.value) })]),
      ]),
      D({ key: 'row2', className: 'mw-row mw-row-wrap', style: { marginTop: 8 } }, [
        h('span', { key: 'c', className: 'mw-small mw-muted', role: 'status' }, from && to && from > to ? '开始日期不能晚于结束日期' : `找到 ${filtered.length} 场会议`),
        hasFilters && h(Button, { key: 'reset', size: 'sm', tone: 'ghost', onClick: resetFilters }, '重置筛选'),
        h('span', { key: 'sp', className: 'mw-grow' }),
        h('input', { key: 'file', type: 'file', accept: '.ics,text/calendar', style: { display: 'none' }, id: 'mw-list-ics-file', onChange: async e => { const file = e.target.files?.[0]; if (!file) return; e.target.value = ''
          try {
            const text = await readFileAsText(file)
            if (!text.trim()) throw new Error('文件为空')
            onGo('import', { icsText: text, icsFileName: file.name })
          } catch (error) { notify('读取日历失败：' + errorMessage(error), 'error') }
         } }),
        h(Button, { key: 'ics', onClick: () => document.getElementById('mw-list-ics-file')?.click() }, [h(Icon, { key: 'i', name: 'upload' }), '导入 ICS 文件']),
      ]),
    ]),
    D({ key: 'list', className: 'mw-section' }, [
      filtered.length ? D({ className: 'mw-panel mw-meeting-list' }, h('table', { className: 'mw-table' }, [
        h('thead', { key: 'h' }, h('tr', null, [h('th', { key: 't' }, '会议'), h('th', { key: 'd' }, '时间'), h('th', { key: 's' }, '状态'), h('th', { key: 'c' }, '事项'), h('th', { key: 'a' }, '操作')])),
        h('tbody', { key: 'b' }, filtered.map(m => h('tr', { key: m.id }, [
          h('td', { key: 't', style: { minWidth: 220 } }, [h('button', { type: 'button', className: 'mw-btn mw-btn-ghost', style: { padding: 0, minHeight: 0, fontWeight: 600, textAlign: 'left', whiteSpace: 'normal' }, onClick: () => onOpenMeeting(m.id) }, m.title || '未命名会议'), h('div', { key: 'x', className: 'mw-xs mw-muted' }, m.location || '地点待定')]),
          h('td', { key: 'd' }, [h('div', { key: 'd' }, fmtDateCN(m.date)), h('div', { key: 't', className: 'mw-xs mw-muted' }, fmtTimeLabel(m))]),
          h('td', { key: 's' }, h(StatusBadge, { status: m.status })),
          h('td', { key: 'c', className: 'mw-xs mw-muted' }, [m.actionCount ? `${m.actionCount} 条行动事项` : null, m.followPending ? `${m.followPending} 条待跟进` : null].filter(Boolean).join(' · ') || '—'),
          h('td', { key: 'a' }, D({ className: 'mw-row mw-row-wrap', style: { gap: 4 } }, status === 'trash' ? [
            h(Button, { key: 'r', size: 'sm', tone: 'primary', onClick: () => onRestore(m.id) }, '恢复'),
          ] : [
            h(Button, { key: 'o', size: 'sm', onClick: () => onOpenMeeting(m.id) }, m.status === 'archived' ? '查看' : '打开'),
            h(Button, { key: 'dup', size: 'sm', title: '只复制基本信息和参会人员文本，不复制记录、纪要、行动事项及个人跟进', onClick: () => onDuplicate(m.id) }, '复制'),
            h(Button, { key: 'ar', size: 'sm', onClick: () => onArchive(m) }, m.status === 'archived' ? '取消归档' : '归档'),
            h(Button, { key: 'del', size: 'sm', tone: 'danger', onClick: () => onDelete(m) }, '删除'),
          ])),
        ]))),
      ])) : h(EmptyState, { title: status === 'trash' ? '回收站为空' : '没有符合条件的会议' }, status === 'trash' ? '删除的会议会先进入回收站，可在此恢复。' : '调整筛选条件，或直接新建一场会议。', h('div', { key: 'a' }, h(Button, { key: 'n', tone: 'primary', onClick: onNewMeeting }, '新建会议'))),
    ]),
  ])
}


/* ---- 49-snapshots.js ---- */
const SNAPSHOT_LABELS = {
  auto:'定时快照', edit:'开始编辑前', ai:'采用 AI 草稿前', rewrite:'AI 改写前',
  restore:'恢复版本前', recovery:'恢复本机草稿前',
}

function restoreSnapshotSection(current, saved, section) {
  const updatedAt = nowIso()
  if (section === 'record') {
    // Keep newer privacy/exclusion marks for review if the old text has no matching mark.
    const annotations = [...saved.annotations]
    for (const mark of current.annotations) {
      if (!['followup','irrelevant'].includes(mark.type)) continue
      if (annotations.some(a => a.quote === mark.quote && a.type === mark.type)) continue
      const id = annotations.some(a => a.id === mark.id) ? uid('annotation') : mark.id
      annotations.push({...mark, id, orphaned:true})
    }
    return {...current, annotations, record:{...current.record, ...saved.record, updatedAt}}
  }
  return {...current, status:['completed', 'archived'].includes(current.status) ? current.status : 'draft',
    minutes:{...current.minutes, ...saved.minutes, updatedAt}}
}

function SnapshotHistory({meeting, section, onBack, onClose, onCheckpoint, updateMeeting, notify}) {
  const record = section === 'record'
  const [list, setList] = useState(null)
  const [name, setName] = useState('')
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    mwApi('snapshot.list', {id:meeting.id}, signal).then(rows => {
      if (!signal.aborted) setList(rows.filter(row => row.sections.includes(record ? 'r' : 'm')))
    }).catch(e => { if (!signal.aborted) setError(errorMessage(e)) })
    return () => controller.abort()
  }, [meeting.id, record])
  useEffect(() => {
    if (!name) return
    const controller = new AbortController()
    const signal = controller.signal
    mwApi('snapshot.get', {id:meeting.id, name}, signal).then(value => {
      if (!signal.aborted) setPreview(value)
    }).catch(e => { if (!signal.aborted) setError(errorMessage(e)) })
    return () => controller.abort()
  }, [meeting.id, name])
  const text = !preview ? '' : record ? preview.record.plainText : minutesCompareText(preview.minutes.data)
  async function restore() {
    const scope = record ? '只恢复原始记录和关联标注，保留当前纪要、行动事项和个人跟进。请核对标注。'
      : '只将所选纪要恢复为草稿，保留原始记录、行动事项和个人跟进。'
    const blank = !text ? '该快照内容为空，恢复将清空当前正文。\n' : ''
    if (!window.confirm(blank + scope + '\n恢复前会先保存当前快照。继续吗？')) return
    setBusy(true)
    if (!await onCheckpoint(meeting, 'restore')) { setBusy(false); return }
    updateMeeting(m => restoreSnapshotSection(m, preview, section))
    onClose()
    notify(record ? '已恢复记录，正在保存。请核对关联标注。' : '已恢复纪要草稿，正在保存。')
  }
  async function copy() {
    try { await navigator.clipboard.writeText(text); notify('已复制快照内容。') }
    catch { notify('无法访问剪贴板，请在预览中选中文字复制。','error') }
  }
  return h(Modal, {
    title:(record ? '会议记录' : '正式纪要') + ' · 自动快照', width:900, onClose:busy ? undefined : onClose,
    footer:[
      h(Button,{key:'back',onClick:onBack,disabled:busy},'返回历史版本'),
      Span({key:'space',className:'mw-grow'}),
      h(Button,{key:'copy',onClick:copy,disabled:!text},'复制内容'),
      h(Button,{key:'restore',onClick:restore,disabled:!preview,busy,tone:'primary'},'恢复此版本'),
    ],
  }, [
    error && h(Notice,{key:'err',tone:'error'},error),
    D({key:'grid',className:'mw-grid2',style:{gridTemplateColumns:'minmax(180px, 1fr) minmax(0, 2fr)'}},[
      D({key:'list',className:'mw-panel mw-scroll',style:{maxHeight:420,overflow:'auto'}},
        !list ? (error ? null : h(Spinner)) : list.length ? list.map(row =>
          Btn({key:row.name,type:'button',className:'mw-list-row',disabled:busy,
            style:{width:'100%',textAlign:'left',cursor:'pointer',background:row.name===name?'var(--dsw-alias-bg-layer-2)':'transparent'},
            onClick:()=>{ if (name!==row.name) { setError(''); setPreview(null); setName(row.name) } }},
          D({className:'mw-list-main'},[D({key:'time'},fmtDateTime(new Date(row.time).toISOString())),
            D({key:'kind',className:'mw-list-sub'},SNAPSHOT_LABELS[row.kind])])))
        : D({className:'mw-empty-inline'},'暂无快照。内容变更后每 5 分钟自动保存。')),
      D({key:'preview',className:'mw-panel mw-panel-pad mw-scroll',style:{maxHeight:420,overflow:'auto'}},
        preview ? h('pre',{className:'mw-pre',style:{userSelect:'text'}},text || '（空白）')
        : name && !error ? h(Spinner) : '选择快照预览，可选中部分文字复制。'),
    ]),
  ])
}


/* ---- 50-record.js ---- */
function textOffsetRange(root, start, end) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let pos = 0
  let startNode = null, startOffset = 0, endNode = null, endOffset = 0
  let node
  while ((node = walker.nextNode())) {
    const len = node.nodeValue.length
    if (!startNode && start >= pos && start <= pos + len) { startNode = node; startOffset = start - pos }
    if (end >= pos && end <= pos + len) { endNode = node; endOffset = end - pos; if (!startNode) { startNode = node; startOffset = 0 } break }
    pos += len
  }
  if (!startNode || !endNode) return null
  try {
    const range = document.createRange()
    range.setStart(startNode, Math.max(0, Math.min(startOffset, startNode.nodeValue.length)))
    range.setEnd(endNode, Math.max(0, Math.min(endOffset, endNode.nodeValue.length)))
    return range
  } catch { return null }
}

function locateTextQuote(root, quote, hint = 0) {
  if (!root || !quote) return null
  const text = root.textContent || ''
  const positions = []
  let from = 0
  while (positions.length < 200) {
    const at = text.indexOf(quote, from)
    if (at < 0) break
    positions.push(at)
    from = at + Math.max(1, quote.length)
  }
  if (!positions.length) return null
  positions.sort((a, b) => Math.abs(a - hint) - Math.abs(b - hint))
  const start = positions[0]
  const range = textOffsetRange(root, start, start + quote.length)
  return range ? { start, end: start + quote.length, range } : null
}

function applyAnnotationHighlights(editor, annotations) {
  if (!editor || !globalThis.CSS || !globalThis.Highlight) return
  if (!CSS.highlights) return
  for (const type of Object.keys(ANN_META)) CSS.highlights.delete(`mw-${type}`)
  for (const type of Object.keys(ANN_META)) {
    const group = []
    for (const ann of annotations || []) {
      if (ann.type !== type || ann.orphaned || !ann.quote) continue
      const found = locateTextQuote(editor, ann.quote, Number(ann.start) || 0)
      if (found) group.push(found.range)
    }
    if (group.length) {
      const highlight = new Highlight()
      if (type === 'irrelevant') highlight.priority = 1
      group.forEach(range => { try { highlight.add(range) } catch {} })
      CSS.highlights.set(`mw-${type}`, highlight)
    }
  }
}

function selectRecordPreview(el) {
  const range = document.createRange()
  range.selectNodeContents(el)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
}

function buildRecordPreview(editor, preview, marks) {
  // Resolve every quote against the original offsets before removing overlapping ranges.
  const ranges = []
  let missing = 0
  for (const mark of marks) {
    const found = !mark.orphaned && locateTextQuote(editor, mark.quote, Number(mark.start) || 0)
    if (found) ranges.push([found.start, found.end])
    else missing++
  }
  const merged = []
  for (const [start, end] of ranges.sort((a, b) => a[0] - b[0])) {
    const last = merged.at(-1)
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else merged.push([start, end])
  }
  const copy = editor.cloneNode(true)
  const blocks = [...copy.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,ul,ol,blockquote,pre')]
    .filter(el => el.textContent.trim())
  for (const [start, end] of merged.reverse()) textOffsetRange(copy, start, end)?.deleteContents()
  for (const block of blocks) {
    if (!block.textContent.trim() && !block.querySelector('img,table,hr')) block.remove()
  }
  preview.replaceChildren(...copy.childNodes)
  return missing
}

function RichEditor({ meeting, updateMeeting, editorRef, annotations, onAnnotate, notify, tools, footer, zoom }) {
  const [previewId, setPreviewId] = useState(null)
  const previewing = previewId !== null && previewId === meeting.id
  const previewRef = useRef(null)
  const [missing, setMissing] = useState(0)
  const hiddenMarks = JSON.stringify((annotations || []).filter(a => a.type === 'irrelevant')
    .map(({ start, quote, orphaned }) => ({ start, quote, orphaned })))
  const [findOpen, setFindOpen] = useState(false)
  const [findText, setFindText] = useState('')
  const [replaceText, setReplaceText] = useState('')
  const [selection, setSelection] = useState(null)
  const selectionRef = useRef(null)
  const annotationsRef = useRef(annotations)
  const searchRef = useRef(null)
  const matchRef = useRef(null)
  const resumeAt = useRef(null)
  const [matchLabel, setMatchLabel] = useState('')
  const [format, setFormat] = useState({})
  function closeSearch() {
    setFindOpen(false)
    editorRef.current?.focus()
  }
  function searchKeys(e) {
    if (previewing) return
    if (e.nativeEvent.isComposing) return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault()
      setFindOpen(true)
      searchRef.current?.select()
    } else if (findOpen && e.key === 'Escape') {
      e.stopPropagation()
      closeSearch()
    }
  }
  annotationsRef.current = annotations
  selectionRef.current = selection

  const previousText = useRef('')
  const emit = useCallback(() => {
    const el = editorRef.current
    if (!el) return
    const before = previousText.current
    const after = el.textContent || ''
    previousText.current = after
    updateMeeting(m => {
      const annotations = reanchorMarks(m.annotations,before,after)
      const links = new Map(annotations.filter(a=>!a.orphaned).map(a=>[a.id,a.quote]))
      const beforeLinks = new Map(m.annotations.map(a => [a.id, a.quote]))
      const followUps = m.followUps.map(f => {
        const quote = links.get(f.sourceAnnotationId)
        const old = beforeLinks.get(f.sourceAnnotationId)
        return quote && old && quote !== old && f.title === old.trim() ? { ...f, title: quote.trim() } : f
      })
      let actionItems = m.actionItems
      for (const [i,a] of m.actionItems.entries()) {
        const quote = links.get(a.sourceAnnotationId)
        if (!quote || quote===a.sourceQuote) continue
        if (actionItems===m.actionItems) actionItems=[...m.actionItems]
        const compact = value => value.replace(/\s+/g,' ').trim()
        actionItems[i]={...a,sourceQuote:quote,desc:a.desc===compact(a.sourceQuote||'')?compact(quote):a.desc,updatedAt:nowIso()}
      }
      return {...m,annotations,followUps,actionItems,record:{...m.record,html:el.innerHTML,plainText:el.innerText || '',updatedAt:nowIso()}}
    })
  }, [editorRef, updateMeeting])

  useLayoutEffect(() => {
    const el = editorRef.current
    if (!el) return
    if (!meeting.record.html && meeting.record.plainText) el.textContent = meeting.record.plainText
    else if (el.innerHTML !== (meeting.record.html || '')) el.innerHTML = meeting.record.html || ''
    previousText.current = el.textContent || ''
    // Keep the browser selection when the editor is active.
  }, [meeting.id, meeting.record.html, meeting.record.plainText, editorRef])

  useEditorCaret(meeting.id + '.record.caret', editorRef)
  useReadingPosition(meeting.id + '.record', editorRef, !previewing)
  useLayoutEffect(() => {
    if (!previewing) return
    const preview = previewRef.current
    setMissing(buildRecordPreview(editorRef.current, preview, JSON.parse(hiddenMarks)))
    preview.focus({ preventScroll: true })
    selectRecordPreview(preview)
  }, [previewing, hiddenMarks, meeting.record.html, meeting.record.plainText, editorRef])

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    let timer = 0
    const paint = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => applyAnnotationHighlights(el, annotationsRef.current), 80)
    }
    paint()
    return () => clearTimeout(timer)
  }, [meeting.record.html, annotations, editorRef])

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    const onSelection = () => {
      const sel = window.getSelection()
      if (el.contains(sel?.anchorNode)) {
        const next = { block: document.queryCommandValue('formatBlock').toLowerCase() }
        for (const command of ['bold', 'insertOrderedList', 'insertUnorderedList']) next[command] = document.queryCommandState(command)
        setFormat(prev => Object.keys(next).every(k => next[k] === prev[k]) ? prev : next)
      }
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) { setSelection(null); return }
      const range = sel.getRangeAt(0)
      if (!el.contains(range.commonAncestorContainer)) { setSelection(null); return }
      const quote = range.toString()
      if (!quote.trim()) { setSelection(null); return }
      const before = document.createRange()
      before.selectNodeContents(el)
      try { before.setEnd(range.startContainer, range.startOffset) } catch { setSelection(null); return }
      const start = before.toString().length
      const rect = range.getBoundingClientRect()
      const bounds = el.getBoundingClientRect()
      if (rect.bottom < bounds.top || rect.top > bounds.bottom) { setSelection(null); return }
      setSelection({
        quote, start, end: start + quote.length,
        left: Math.max(bounds.left + 4, Math.min(bounds.right - 290, rect.left)),
        top: Math.max(8, rect.top - 44),
      })
    }
    document.addEventListener('selectionchange', onSelection)
    el.addEventListener('scroll', onSelection)
    return () => {
      document.removeEventListener('selectionchange', onSelection)
      el.removeEventListener('scroll', onSelection)
    }
  }, [meeting.id, editorRef])

  function chooseAnnotation(type) {
    const current = selectionRef.current
    if (!current || !current.quote.trim()) { notify?.('请先在会议记录中选中一段文字'); return }
    onAnnotate(type, current)
    window.getSelection()?.removeAllRanges()
    setSelection(null)
  }

  function onKeyDown(event) {
    const digit = event.code?.match(/^Digit([0-9])$/)?.[1] || event.key
    if (event.altKey && !event.ctrlKey && !event.metaKey && /^[1-3]$/.test(digit)) {
      const type = Object.keys(ANN_META).find(k => ANN_META[k].key === digit)
      if (type && selectionRef.current) { event.preventDefault(); chooseAnnotation(type) }
    }
  }

  function cmd(command, value = null) {
    const el = editorRef.current
    if (!el) return
    el.focus()
    try { document.execCommand(command, false, value) } catch {}
    emit()
  }
  function block(tag) {
    const el = editorRef.current
    if (!el) return
    el.focus()
    try { document.execCommand('formatBlock', false, tag) } catch {}
    emit()
  }
  function onPaste(event) {
    const text = event.clipboardData?.getData('text/plain')
    if (text === undefined) return
    event.preventDefault()
    try { document.execCommand('insertText', false, text) } catch {}
    emit()
  }
  // Keep the match separate from the browser selection while typing a replacement.
  useLayoutEffect(() => {
    matchRef.current = null
    setMatchLabel('')
    if (findOpen && findText && resumeAt.current != null) doFind(1, resumeAt.current)
    resumeAt.current = null
    return () => globalThis.CSS?.highlights?.delete('mw-search')
  }, [findOpen, findText, meeting.record.html])
  function doFind(direction = 1, from = null) {
    const el = editorRef.current
    if (!el || !findText) return
    const text = el.textContent
    const offsets = []
    for (let i = text.indexOf(findText); i >= 0; i = text.indexOf(findText, i + findText.length)) offsets.push(i)
    if (!offsets.length) { setMatchLabel('无匹配'); return }
    const previous = matchRef.current?.index ?? (direction === 1 ? -1 : 0)
    const index = from == null ? (previous + direction + offsets.length) % offsets.length :
      Math.max(0, offsets.findIndex(offset => offset >= from))
    const start = offsets[index]
    const range = textOffsetRange(el, start, start + findText.length)
    if (!range) return
    matchRef.current = { index, range, start }
    setMatchLabel(`${index + 1} / ${offsets.length}`)
    if (globalThis.CSS?.highlights) {
      const highlight = new Highlight(range)
      highlight.priority = 2
      CSS.highlights.set('mw-search', highlight)
    }
    else { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range) }
    const rect = range.getBoundingClientRect()
    el.scrollTop += (rect.top - el.getBoundingClientRect().top) / (zoom / 100) - el.clientHeight / 2
  }
  function doReplace() {
    const el = editorRef.current
    const range = matchRef.current?.range
    if (!range || !el.contains(range.commonAncestorContainer) || range.toString() !== findText) { doFind(); return }
    el.focus()
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(range)
    if (replaceText === findText) { doFind(); return }
    resumeAt.current = matchRef.current.start + replaceText.length
    if (!document.execCommand('insertText', false, replaceText)) {
      resumeAt.current = null
      notify?.('替换失败，请重新选择文字。', 'error')
      return
    }
    emit()
  }
  function clearFormat() {
    cmd('removeFormat')
    block('p')
  }
  function highlightSelection() {
    const el = editorRef.current
    if (!el) return
    el.focus()
    try {
      document.execCommand('hiliteColor', false, '#fff0a8')
      // Keep highlighted text readable in DSH dark mode as well as light mode.
      document.execCommand('foreColor', false, '#0f1115')
    } catch {}
    emit()
  }

  function tool(icon, label, command, action) {
    return Btn({ type: 'button', className: 'mw-toolbtn', title: label, 'aria-label': label,
      'aria-pressed': format[command], onClick: action || (() => cmd(command)) },
      icon === 'bold' ? h('b', null, 'B') : h(Icon, { name: icon, size: 16 }))
  }
  const divider = () => Span({ className: 'mw-toolsep' })
  return D({ className: 'mw-editor-wrap', onKeyDown: searchKeys },
    D({ className: 'mw-toolbar', role: 'group', 'aria-label': '记录工具',
      onMouseDown: e => { if (e.target.closest('button')) e.preventDefault() } },
      previewing ? D({ className: 'mw-format-tools mw-small', role: 'status' },
        missing ? `有 ${missing} 处「不相关」标注无法定位，复制前请核对` : '已隐藏「不相关」内容 · 只读，可复制') :
      D({ className: 'mw-format-tools' },
        tool('undo', '撤销', 'undo'), tool('redo', '重做', 'redo'), divider(),
        ...['p', 'h1', 'h2', 'h3'].map((tag, i) => Btn({ type: 'button', key: tag, className: 'mw-toolbtn',
          'aria-pressed': format.block === tag, onClick: () => block(tag), title: i ? i + ' 级标题' : '正文' }, i ? 'H' + i : '正文')),
        divider(), tool('bold', '加粗', 'bold'), tool('marker', '高亮文字', null, highlightSelection),
        tool('clear', '清除格式', null, clearFormat), divider(),
        tool('ordered', '有序列表', 'insertOrderedList'), tool('list', '无序列表', 'insertUnorderedList'),
        tool('outdent', '减少缩进', 'outdent'), tool('indent', '增加缩进', 'indent')),
      D({ className: 'mw-record-tools' },
        h(IconButton, { icon: previewing ? 'eye' : 'eyeOff', title: previewing ? '显示全部内容' : '隐藏不相关内容',
          onClick: () => {
            window.getSelection()?.removeAllRanges()
            setSelection(null)
            setFindOpen(false)
            setPreviewId(previewing ? null : meeting.id)
          } }),
        h(IconButton, { icon: 'search', title: '查找与替换', disabled: previewing, onClick: () => findOpen ? closeSearch() : setFindOpen(true) }), tools)),
    findOpen && D({ className: 'mw-find' },
      Inp({ ref: searchRef, type: 'search', autoFocus: true, className: 'mw-input', value: findText, placeholder: '查找', 'aria-label': '查找内容',
        onChange: e => setFindText(e.target.value), onKeyDown: e => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); doFind(e.shiftKey ? -1 : 1) }
        } }),
      Span({ role: 'status', className: 'mw-small mw-muted' }, matchLabel),
      h(IconButton, { icon: 'chevronUp', title: '上一个', disabled: !findText, onClick: () => doFind(-1) }),
      h(IconButton, { icon: 'chevronDown', title: '下一个', disabled: !findText, onClick: () => doFind() }),
      Inp({ className: 'mw-input', value: replaceText, placeholder: '替换为', 'aria-label': '替换为', onChange: e => setReplaceText(e.target.value),
        onKeyDown: e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) doReplace() } }),
      h(Button, { size: 'sm', disabled: !findText, onClick: doReplace }, '替换当前'),
      h(IconButton, { icon: 'close', title: '关闭查找', onClick: closeSearch })),
    h('div', {
      key: 'editor', ref: editorRef, className: 'mw-editor', contentEditable: true, suppressContentEditableWarning: true,
      hidden: previewing, style: { zoom: zoom / 100 },
      role: 'textbox', 'aria-multiline': 'true', 'aria-label': '原始会议记录',
      'data-placeholder': '开始记录…选中文字可标记行动、跟进、重点或不相关。',
      onInput: emit, onPaste, onKeyDown,
    }),
    previewing && D({ key: 'preview', ref: previewRef, className: 'mw-editor', tabIndex: 0,
      role: 'textbox', 'aria-readonly': true, 'aria-label': '筛选后的会议记录',
      'data-placeholder': '没有可复制的内容', style: { userSelect: 'text', zoom: zoom / 100 },
      onKeyDown: e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
          e.preventDefault()
          selectRecordPreview(e.currentTarget)
        }
      } }),
    footer,
    selection && !previewing && !findOpen ? D({ key: 'selbar', className: 'mw-selection-bar', style: { left: selection.left, top: selection.top }, role: 'toolbar', 'aria-label': '快速标注' }, [
      ...Object.entries(ANN_META).map(([type, meta]) => h('button', {
        key: type, type: 'button', className: 'mw-annbtn', title: `${meta.label}（Alt/Option+${meta.key}）`,
        onMouseDown: e => e.preventDefault(), onClick: () => chooseAnnotation(type),
      }, [h('span', { key: 'd', className: `mw-dot ${meta.tone}` }), meta.short])),
    ]) : null,
  )
}

function RecordWorkspace({ meetingSwitch, onCheckpoint, meeting, workspace, showAnnotations, updateMeeting, saveState, lastSavedAt, saveError, onSaveNow, onSwitchTab, notify, onFlush }) {
  const editorRef = useRef(null)
  const shell = useRef(null)
  const width = usePanelWidth(shell)
  const narrow = width < 800
  const [sideTab, setSideTab] = useViewSetting('record.tab', 'actions')
  const [sideChoice, setSideChoice] = useViewSetting('record.side', null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const sideOpen = narrow ? drawerOpen : (sideChoice ?? width >= 980)
  const setSideOpen = narrow ? setDrawerOpen : setSideChoice
  const [rightWidth, setRightWidth] = useViewSetting('record.width', () => {
    try { return Number(localStorage.getItem('mw.rightWidth')) || 360 } catch { return 360 }
  })
  const sideScroll = useRef(null)
  const [drag, setDrag] = useState(null)
  const [focusMode, setFocusMode] = useViewSetting('record.focus', false)
  const [zoom, setZoom] = useViewSetting('zoom.record', 100)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [previewVersion, setPreviewVersion] = useState(null)
  useReadingPosition(meeting.id + '.record.scroll.' + sideTab, sideScroll, sideOpen && !focusMode)
  useFieldPosition(meeting.id + '.record.field', shell, width > 0)
  useLayoutEffect(() => {
    if (!showAnnotations) return
    setFocusMode(false)
    setSideTab('annotations')
    setSideChoice(true)
    setDrawerOpen(true)
  }, [showAnnotations])
  useEffect(() => {
    if (!drag) return
    const move = event => {
      const dx = event.clientX - drag.startX
      if (drag.side === 'right') setRightWidth(Math.max(260, Math.min(560, drag.startWidth - dx)))
    }
    const up = () => setDrag(null)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up, { once: true })
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  }, [drag])
  useEffect(() => {
    if (!focusMode) return
    const onKey = e => { if (e.key === 'Escape' && !e.isComposing && !historyOpen) setFocusMode(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [focusMode, historyOpen])

  function annotate(type, selection) {
    const quote = String(selection.quote || '')
    if (!quote.trim()) return
    const now = nowIso()
    const ann = { id: uid('annotation'), type, quote, start: selection.start || 0, end: selection.end || 0, status: 'pending', createdAt: now, updatedAt: now }
    let message = ''
    updateMeeting(m => {
      const annotations = [...m.annotations, ann]
      let actionItems = type === 'action' ? [...m.actionItems] : m.actionItems
      let followUps = [...m.followUps]
      if (type === 'action') {
        actionItems.push({ id: uid('action'), desc: quote.replace(/\s+/g, ' ').trim(), plan: '', standard: '', deadline: '', owner: '', department: '', sourceAnnotationId: ann.id, sourceQuote: quote, order: actionItems.length, createdAt: now, updatedAt: now })
        message = '已加入行动事项，可在事项面板补充详情。'
      } else if (type === 'followup') {
        followUps.push({ id: uid('followup'), title: quote.trim(), meetingId: m.id, sourceAnnotationId: ann.id, completed: false })
        message = '已加入个人跟进事项。'
      } else message = `已标记为${ANN_META[type].label}。`
      return { ...m, annotations, actionItems, followUps }
    })
    if (type === 'action') setSideTab('actions')
    if (type === 'followup') setSideTab('followups')
    if (type === 'highlight' || type === 'irrelevant') setSideTab('annotations')
    if (!focusMode && !narrow) setSideOpen(true)
    notify?.(message)
  }

  function locateQuote(quote, hint) {
    const el = editorRef.current
    if (el?.hidden) { notify?.('请先点击「显示全部内容」再定位原文。'); return }
    const found = locateTextQuote(el, quote, hint || 0)
    if (!found) { notify?.('未在当前原文中定位到这段文字，可能已被修改或删除。关联事项仍然保留。'); return }
    if (narrow) setSideOpen(false)
    el.focus()
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(found.range)
    try { found.range.startContainer.parentElement?.scrollIntoView({ block: 'center', behavior: 'smooth' }) } catch {}
  }

  function saveRecordVersion(label = '') {
    const now = nowIso()
    updateMeeting(m => ({
      ...m,
      record: { ...m.record, versions: [...m.record.versions, {
        id: uid('record-version'), at: now, kind: 'manual', label: label || `手动保存 ${fmtDateTime(now)}`,
        html: m.record.html, plainText: m.record.plainText, chars: (m.record.plainText || '').length,
      }] },
    }))
    notify?.('已保存会议记录版本，可在「历史版本」中查看和恢复。')
  }

  async function restoreVersion(version) {
    if (!window.confirm(`恢复到 ${fmtDateTime(version.at)} 的会议记录版本？\n当前记录会先保存为一个历史版本，不会丢失。`)) return
    if (!await onCheckpoint(meeting, 'restore')) return
    const now = nowIso()
    updateMeeting(m => ({
      ...m,
      record: {
        ...m.record, html: version.html || '', plainText: version.plainText || '', updatedAt: now, saveRevision: (m.record.saveRevision || 0) + 1,
        versions: [...m.record.versions, { id: uid('record-version'), at: now, kind: 'restore', label: '恢复版本前自动保存', html: m.record.html, plainText: m.record.plainText, chars: (m.record.plainText || '').length }],
      },
      status: m.status === 'upcoming' ? 'recording' : m.status,
    }))
    setHistoryOpen(false); setPreviewVersion(null)
    notify?.('已恢复历史版本，当前记录也已保留为历史版本。')
  }

  const charCount = (meeting.record.plainText || '').length
  const saveMeta = saveState === 'saving' ? '正在保存…' : saveState === 'error' ? '保存失败，点击重试' : (lastSavedAt ? `已保存 ${fmtDateTime(lastSavedAt).slice(11)}` : '已保存')

  const tools = h(Fragment, null,
    h(IconButton, { icon: 'clock', title: '历史版本', onClick: () => setHistoryOpen(true) }),
    !focusMode && h(IconButton, { icon: 'expand', title: '专注记录', onClick: () => setFocusMode(true) }),
    !focusMode && Btn({ type: 'button', className: 'mw-toolbtn', 'aria-pressed': sideOpen,
      onClick: () => setSideOpen(!sideOpen), title: '事项面板' }, h(Icon, { name: 'panel' }), '事项'))
  const footer = D({ className: 'mw-editor-footer' },
    Span(null, charCount + ' 字'), Span({ className: 'mw-shortcuts' }, 'Alt / ⌥ + 1 行动 · 2 跟进 · 3 重点'),
    Span({ className: 'mw-grow' }),
    h(ViewZoom, { label: '会议记录', value: zoom, onChange: setZoom }),
    h(Button, { size: 'sm', tone: 'ghost', onClick: () => onSwitchTab('minutes') }, '整理纪要', h(Icon, { name: 'chevronRight' })))
  const center = D({ key: 'center', className: 'mw-center' },
    h(RichEditor, { meeting, updateMeeting, editorRef, annotations: meeting.annotations, onAnnotate: annotate, notify, tools, footer, zoom }))
  const panelWidth = narrow ? Math.min(width, 380) : Math.max(260, Math.min(rightWidth, width - 500))
  const side = sideOpen && !focusMode ? [
    narrow ? Btn({ key: 'mask', className: 'mw-drawer-mask', 'aria-label': '关闭事项面板', onClick: () => setSideOpen(false) }) :
    D({ key: 'resz', className: `mw-resizer ${drag?.side === 'right' ? 'mw-dragging' : ''}`, style: { width: 4 }, onPointerDown: e => { e.preventDefault(); setDrag({ side: 'right', startX: e.clientX, startWidth: panelWidth }) } }),
    D({ key: 'side', className: 'mw-side', style: { width: panelWidth } }, [
      D({ key: 'head', className: 'mw-side-head' }, [
        D({ key: 'tabs', className: 'mw-side-tabs' }, [
          ['actions', `行动事项 ${meeting.actionItems.length}`], ['followups', `需跟进 ${meeting.followUps.filter(f => !f.completed).length}`], ['annotations', `标注 ${meeting.annotations.length}`],
        ].map(([id, label]) => h('button', { key: id, type: 'button', 'aria-pressed': sideTab === id, className: `mw-side-tab ${sideTab === id ? 'mw-on' : ''}`, onClick: () => setSideTab(id) }, label))),
        h(IconButton, { key: 'x', icon: 'close', title: '收起事项面板', onClick: () => setSideOpen(false) }),
      ]),
      D({ key: 'scroll', ref: sideScroll, className: 'mw-side-scroll' }, [
        sideTab === 'actions' ? h(ActionItemsEditor, { meeting, updateMeeting, workspace, onLocate: locateQuote, notify, onFlush }) : null,
        sideTab === 'followups' ? h(MeetingFollowUpsTab, { key: 'fl', meeting, updateMeeting, compact: true }) : null,
        sideTab === 'annotations' ? h(AnnotationsPanel, { meeting, updateMeeting, onLocate: locateQuote, notify }) : null,
      ]),
      D({ key: 'foot', className: 'mw-side-foot' }, [
        sideTab === 'actions' ? h('span', { key: 'h', className: 'mw-xs mw-muted' }, '行动事项只用于正式纪要，不设进度或完成状态。') : null,
        h('span', { key: 'sp', className: 'mw-grow' }),
        sideTab !== 'annotations' ? h(Button, { key: 'all', size: 'sm', tone: 'ghost', onClick: () => onSwitchTab && onSwitchTab(sideTab === 'followups' ? 'followups' : 'actions') }, '展开全部') : null,
      ]),
    ]),
  ] : []

  const gridCols = sideOpen && !focusMode && !narrow ? `minmax(0, 1fr) 4px ${panelWidth}px` : 'minmax(0, 1fr)'

  const historyModal = historyOpen === 'auto' ? h(SnapshotHistory, {
    meeting, section:'record', updateMeeting, onCheckpoint, notify,
    onBack:()=>setHistoryOpen(true), onClose:()=>{ setHistoryOpen(false); setPreviewVersion(null) },
  }) : historyOpen ? h(Modal, {
    title: '会议记录历史版本', width: 880, onClose: () => { setHistoryOpen(false); setPreviewVersion(null) },
    footer: [
      h(Button, { key:'auto', onClick:()=>setHistoryOpen('auto') }, '自动快照'),
      h(Button, { key: 'save', onClick: () => { saveRecordVersion(); } }, '保存当前为历史版本'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      previewVersion ? h(Button, { key: 'restore', tone: 'primary', onClick: () => restoreVersion(previewVersion) }, '恢复此版本') : null,
    ],
  }, [
    D({ key: 'g', className: 'mw-grid2', style: { gridTemplateColumns: 'minmax(230px,.8fr) minmax(0,1.2fr)' } }, [
      D({ key: 'list', className: 'mw-panel', style: { maxHeight: 420, overflow: 'auto' } }, (meeting.record.versions || []).length ? [...meeting.record.versions].reverse().map(v => D({ key: v.id, className: 'mw-list-row', style: { cursor: 'pointer', background: previewVersion?.id === v.id ? 'var(--dsw-alias-bg-layer-2)' : undefined }, onClick: () => setPreviewVersion(v) }, [
        h(Icon, { key: 'i', name: 'clock', size: 13 }),
        D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-sub', style: { color: 'var(--dsw-alias-label-primary)' } }, fmtDateTime(v.at)), D({ key: 's', className: 'mw-list-sub' }, `${v.kind === 'restore' ? '恢复前自动保存' : v.kind || '手动'} · ${v.chars || (v.plainText || '').length} 字${v.label ? ' · ' + v.label : ''}`)]),
      ])) : h('div', { key: 'e', className: 'mw-empty-inline', style: { padding: 16 } }, '尚无历史版本。点击“保存当前为历史版本”即可建立第一个版本。')),
      D({ key: 'prev', className: 'mw-panel mw-panel-pad', style: { maxHeight: 420, overflow: 'auto' } }, previewVersion ? h('pre', { className: 'mw-pre' }, previewVersion.plainText || plainFromHtml(previewVersion.html)) : h('div', { className: 'mw-empty-inline' }, '选择左侧版本查看内容。恢复前的当前内容会自动另存，不会丢失。')),
    ]),
  ]) : null

  return D({ ref: shell, className: focusMode ? 'mw-focus-root' : 'mw-record-shell' }, [
      focusMode && D({ key: 'fh', className: 'mw-row mw-focus-head', style: { padding: '8px 14px', borderBottom: '1px solid var(--dsw-alias-border-l1)', background: 'var(--dsw-alias-bg-layer-1)' } }, [
        meetingSwitch,
        h('strong', { key: 't' }, meeting.title || '会议记录'),
        h('span', { key: 's', className: 'mw-xs mw-muted' }, `${fmtDateCN(meeting.date, true)} · ${fmtTimeLabel(meeting)}`),
        h('span', { key: 'sp', className: 'mw-grow' }),
        h('span', { key: 'sv', className: `mw-save-state ${saveState === 'error' ? 'error' : saveState === 'saving' ? 'saving' : ''}` }, [h('span', { key: 'd', className: 'mw-save-dot' }), saveMeta]),
        h(Button, { key: 'exit', size: 'sm', onClick: () => setFocusMode(false), title: '退出专注记录模式（Esc）' }, '退出专注记录'),
      ]),
      focusMode && saveState === 'error' ? h(Notice, { key: 'ferr', tone: 'error', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
        h('div', { key: 'm' }, saveError || '保存失败，内容仍在本机草稿中。'),
        D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
          h(Button, { key: 'retry', size: 'sm', tone: 'primary', onClick: onSaveNow }, '重试保存'),
        ]),
      ]) : null,
    D({ key: 'body', className: 'mw-record-body', style: { gridTemplateColumns: gridCols } }, [center, ...side]),
    historyModal,
  ])
}


/* ---- 58-source.js ---- */
const RECORD_PREVIEW_TAGS = new Set([
  'div', 'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote',
  'ol', 'ul', 'li', 'span', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'mark',
])

function recordPreviewContent(html) {
  if (!html) return null
  const template = document.createElement('template')
  template.innerHTML = html
  let hasText = false

  function renderNode(node, key) {
    if (node.nodeType === 3) {
      if (node.textContent.trim()) hasText = true
      return node.textContent
    }
    if (node.nodeType !== 1 || node.namespaceURI !== 'http://www.w3.org/1999/xhtml') return null
    const tag = node.localName
    if (['script', 'style', 'iframe', 'object'].includes(tag)) return null
    if (tag === 'br') return h('br', { key })

    const children = Array.from(node.childNodes, renderNode)
    if (!RECORD_PREVIEW_TAGS.has(tag) && tag !== 'font') return h(Fragment, { key }, children)

    // Copy only formatting properties. The parsed markup itself stays inert.
    const style = {
      color: node.style.color || (tag === 'font' ? node.getAttribute('color') || '' : ''),
      backgroundColor: node.style.backgroundColor,
      fontWeight: node.style.fontWeight,
      fontStyle: node.style.fontStyle,
      textDecorationLine: node.style.textDecorationLine,
    }
    const start = tag === 'ol' && /^-?\d+$/.test(node.getAttribute('start')) ? Number(node.getAttribute('start')) : undefined
    return h(tag === 'font' ? 'span' : tag, { key, style, start }, children)
  }

  const content = Array.from(template.content.childNodes, renderNode)
  return hasText ? content : null
}

// Work on a disposable copy of the sanitized preview. A hit can span inline styles.
function markSourceMatches(root, query) {
  if (!query) return []
  const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
  const hits = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes = []
  let text = '', previousBlock
  for (let node; (node = walker.nextNode());) {
    const block = node.parentElement.closest('p,div,li,blockquote,h1,h2,h3,h4,h5,h6')
    if (previousBlock !== block || node.previousSibling?.nodeName === 'BR') text += '\n'
    previousBlock = block
    nodes.push({ node, start: text.length })
    text += node.data
  }
  // Record offsets before changing the DOM, then split each affected node just once.
  let index = 0
  for (const match of text.matchAll(pattern)) {
    const end = match.index + match[0].length
    const parts = []
    while (index < nodes.length && nodes[index].start < end) {
      const entry = nodes[index]
      const left = Math.max(0, match.index - entry.start)
      const right = Math.min(entry.node.length, end - entry.start)
      if (right > left) {
        const mark = document.createElement('mark')
        mark.className = 'mw-match'
        mark.textContent = entry.node.data.slice(left, right)
        parts.push(mark)
        entry.output ??= document.createDocumentFragment()
        entry.output.append(entry.node.data.slice(entry.offset || 0, left), mark)
        entry.offset = right
      }
      if (right < entry.node.length) break
      index++
    }
    if (parts.length) hits.push(parts)
  }
  for (const { node, output, offset } of nodes) {
    if (output) node.replaceWith(output, node.data.slice(offset))
  }
  return hits
}

function SourcePanel({ meeting, open, paneWidth, close, edit }) {
  const { id, record, annotations } = meeting
  const [zoom, setZoom] = useViewSetting('zoom.source', 100)
  const [filtered, setFiltered] = useViewSetting('source.filtered', false)
  const [query, setQuery] = useState('')
  const [current, setCurrent] = useState(0)
  const [total, setTotal] = useState(0)
  const [missing, setMissing] = useState(0)
  const original = useRef(null)
  const content = useRef(null)
  const panel = useRef(null)
  const hits = useRef([])
  const preview = useMemo(() => recordPreviewContent(record.html), [record.html])
  const irrelevant = annotations.filter(a => a.type === 'irrelevant')
  const marks = JSON.stringify(irrelevant.map(({ quote, start, orphaned }) => ({ quote, start, orphaned })))
  const clean = useRef(null)
  const keyword = query.trim()
  useLayoutEffect(() => {
    clean.current = document.createElement('div')
    setMissing(buildRecordPreview(original.current, clean.current, filtered ? JSON.parse(marks) : []))
  }, [filtered, marks, record.html, record.plainText])
  useLayoutEffect(() => {
    const el = content.current
    const copy = clean.current.cloneNode(true)
    hits.current = markSourceMatches(copy, keyword)
    if (!copy.textContent.trim()) copy.textContent = filtered ? '没有可显示的内容' : '原始会议记录为空'
    el.replaceChildren(...copy.childNodes)
    setTotal(hits.current.length)
    setCurrent(0)
  }, [keyword, filtered, marks, record.html, record.plainText])
  useReadingPosition(id + '.source.' + filtered, panel, open)
  useLayoutEffect(() => {
    const parts = hits.current[current]
    if (!parts) return
    for (const mark of parts) mark.classList.add('mw-current')
    centerMatch(parts[0])
    return () => parts.forEach(mark => mark.classList.remove('mw-current'))
  }, [current, total, keyword, filtered, marks, record.html, record.plainText])
  function centerMatch(mark) {
    const box = panel.current
    const top = box.firstElementChild.getBoundingClientRect().bottom
    box.scrollTop += mark.getBoundingClientRect().top - (top + box.getBoundingClientRect().bottom) / 2
  }
  function jump(step) {
    if (total === 1) centerMatch(hits.current[0][0])
    else if (total) setCurrent(i => (i + total + step) % total)
  }
  return D({ ref: panel, className: 'mw-source mw-scroll' + (paneWidth ? ' mw-source-split' : ''),
    style: { width: paneWidth, display: open ? undefined : 'none' } },
    D({ className: 'mw-source-title' },
      D({ className: 'mw-row' }, h('strong', { className: 'mw-grow' }, '原始记录'),
        h(IconButton, { icon: 'edit', title: '编辑原始记录', onClick: edit }),
        h(IconButton, { icon: 'close', title: '收起原始记录', onClick: close })),
      D({ className: 'mw-row mw-source-search' },
        Inp({ type: 'search', className: 'mw-input', placeholder: '搜索原文', 'aria-label': '搜索原文',
          value: query, onChange: e => setQuery(e.target.value), onKeyDown: e => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Enter') { e.preventDefault(); jump(e.shiftKey ? -1 : 1) }
            if (e.key === 'Escape' && query) { e.preventDefault(); e.stopPropagation(); setQuery('') }
          } }),
        keyword && Span({ className: 'mw-xs', role: 'status' }, total ? (current + 1) + '/' + total : '0/0'),
        h(IconButton, { icon: 'chevronUp', title: '上一处', disabled: !total, onClick: () => jump(-1) }),
        h(IconButton, { icon: 'chevronDown', title: '下一处', disabled: !total, onClick: () => jump(1) })),
      D({ className: 'mw-row mw-row-wrap' },
        Btn({ type: 'button', className: 'mw-toolbtn', 'aria-pressed': filtered,
          title: filtered ? '显示全部内容' : '隐藏不相关内容', onClick: () => setFiltered(v => !v) },
          h(Icon, { name: filtered ? 'eye' : 'eyeOff' }), filtered ? '显示全部' : '隐藏不相关'),
        Span({ className: 'mw-grow' }), h(ViewZoom, { label: '原始记录', value: zoom, onChange: setZoom })),
      missing > 0 && Span({ className: 'mw-xs' }, missing + ' 处不相关标注无法定位')),
    D({ className: 'mw-xs mw-muted' }, (record.plainText || '').length + ' 字 · ' + annotations.length + ' 条标注 · ' + meeting.actionItems.length + ' 条行动事项'),
    D({ ref: original, hidden: true }, preview || record.plainText),
    D({ ref: content, className: 'mw-source-content', style: { zoom: zoom / 100 } }),
    !filtered && irrelevant.length > 0 && D({ className: 'mw-section' },
      D({ className: 'mw-section-title' }, '不相关标注'),
      ...irrelevant.map(a => D({ key: a.id, className: 'mw-small' }, clipText(a.quote, 100))),
      D({ className: 'mw-xs mw-muted' }, '生成纪要时会排除「不相关」的原文。若这类标注无法唯一定位，请在会议记录中核对。')))
}


/* ---- 59-resolutions.js ---- */
function resolutionPreview(body) {
  return D({ className: 'mw-body-prose' }, resolutionBlocks(body).map(({level, runs}, i) =>
    h(level ? 'h' + level : 'p', { key:i }, runs.map(({value,bold}, j) =>
      bold ? h('strong', {key:j}, value) : value))))
}

function renderResolutionEditor(root, body) {
  const nodes = resolutionBlocks(body).map(({level, runs}) => {
    const block = document.createElement(level ? 'h' + level : 'p')
    for (const {value,bold} of runs) {
      const run = document.createTextNode(value)
      if (bold) block.appendChild(document.createElement('b')).append(run)
      else block.append(run)
    }
    if (!runs.length) block.append(document.createElement('br'))
    return block
  })
  root.replaceChildren(...nodes)
}

// Only read text, headings, paragraph breaks and bold from the editing surface.
function readResolutionEditor(root) {
  const lines = []
  let line = null
  function flush() {
    if (line !== null) lines.push(line)
    line = null
  }
  function visit(node, bold = false) {
    if (node.nodeType === 3) {
      if (node.data) line = (line ?? '') + (bold ? '**' + node.data + '**' : node.data)
      return
    }
    const tag = node.nodeName
    if (tag === 'BR') {
      if (node.nextSibling) { line ??= ''; flush() }
      return
    }
    const block = /^(P|DIV|H[1-3]|LI)$/.test(tag)
    if (block) {
      flush()
      line = tag.startsWith('H') ? '#'.repeat(Number(tag[1])) + ' ' : ''
    }
    const weight = node.style?.fontWeight
    const strong = weight ? weight === 'bold' || Number(weight) >= 600 : bold || tag === 'B' || tag === 'STRONG'
    for (const child of node.childNodes) visit(child, strong)
    if (block) flush()
  }
  for (const child of root.childNodes) visit(child)
  flush()
  return lines.join('\n')
}

// Mark boundaries on a detached copy so opening the dialog leaves undo and IME untouched.
function selectedResolution(root, range) {
  const copy = root.cloneNode(true)
  function locate(node) {
    if (node === root) return copy
    const parent = node.parentNode
    return locate(parent).childNodes[Array.prototype.indexOf.call(parent.childNodes, node)]
  }
  const selected = document.createRange()
  selected.setStart(locate(range.startContainer), range.startOffset)
  selected.setEnd(locate(range.endContainer), range.endOffset)
  const start = '\uE000', end = '\uE001'
  if (root.textContent.includes(start) || root.textContent.includes(end)) return null
  for (const marker of [end, start]) {
    const edge = selected.cloneRange()
    edge.collapse(marker === start)
    if (edge.startContainer === copy) {
      const offset = edge.startOffset
      const node = copy.childNodes[marker === start ? offset : offset - 1]
      if (node?.nodeType === 1) {
        edge.selectNodeContents(node)
        edge.collapse(marker === start)
      }
    }
    edge.insertNode(document.createTextNode(marker))
  }
  // Keep formatting when editing a few words within a bold run.
  copy.normalize()
  const marked = readResolutionEditor(copy)
    .replace(/^(#{1,3} )\uE000/gm, start + '$1')
    .replace(/\*\*\uE000/g, start + '**').replace(/\uE001\*\*/g, '**' + end)
  const [before, part] = marked.split(start)
  const [text, after] = part.split(end)
  return {before,text,after}
}

function ResolutionEditor({meetingSwitch, meetingTitle, meetingId, body, onChange, onRewrite, notify, focused, setFocused, sourceOpen, toggleSource}) {
  const editor = useRef(null)
  const paperRef = useRef(null)
  const [zoom, setZoom] = useViewSetting('zoom.resolution', 100)
  const previous = useRef(null)
  const [active, setActive] = useState({})
  const savedScroll = useRef(null)

  function toggleFocus() {
    if (!focused) savedScroll.current = editor.current.closest('.mw-draft-scroll').scrollTop
    setFocused(!focused)
  }

  useLayoutEffect(() => {
    if (savedScroll.current === null) return
    const paper = editor.current.parentElement
    const scroller = focused ? paper : paper.closest('.mw-draft-scroll')
    if (!focused) {
      scroller.scrollTop = savedScroll.current
      savedScroll.current = null
    }
    editor.current.focus({ preventScroll: true })
    const range = selection()
    if (!range) return
    const caret = range.getBoundingClientRect()
    const viewport = scroller.getBoundingClientRect()
    const top = viewport.top + (focused ? 0 : paper.previousElementSibling.offsetHeight)
    if (caret.height && (caret.bottom < top || caret.top > viewport.bottom)) {
      scroller.scrollTop += caret.top - (top + viewport.bottom) / 2
    }
  }, [focused])
  const count = useMemo(() => resolutionBlocks(body).reduce(
    (sum, block) => sum + block.plain.replace(/\s/g, '').length, 0), [body])

  function selectedBlocks(range) {
    if (range.collapsed) {
      const start = range.startContainer
      const element = start.nodeType === 3 ? start.parentElement : start
      const block = element.closest('h1,h2,h3,p,div')
      return block && block !== editor.current ? [block] : []
    }
    return Array.from(editor.current.children).filter(node => range.intersectsNode(node))
  }

  function updateTools() {
    const range = selection()
    if (!range) {
      setActive(current => current.block ? {} : current)
      return
    }
    const blocks = selectedBlocks(range)
    const tags = new Set(blocks.map(node => node.tagName === 'DIV' ? 'P' : node.tagName))
    const next = {
      block: tags.size > 1 ? 'mixed' : tags.values().next().value || 'P',
      bold: tags.size <= 1 && document.queryCommandState('bold') && !document.queryCommandIndeterm('bold'),
      numbered: blocks.length > 0 && blocks.every(node => /^\d+\.\s/.test(node.textContent)),
      selected: range.toString().replace(/\s/g, '').length,
    }
    setActive(current => Object.keys(next).every(key => next[key] === current[key]) ? current : next)
  }

  useEffect(() => {
    document.addEventListener('selectionchange', updateTools)
    return () => document.removeEventListener('selectionchange', updateTools)
  }, [])

  useLayoutEffect(() => {
    if (previous.current !== body) renderResolutionEditor(editor.current, body)
    previous.current = body
  }, [body])
  useEditorCaret(meetingId + '.resolution.caret', editor)
  useReadingPosition(meetingId + '.resolution', paperRef, focused)
  function sync() {
    const value = readResolutionEditor(editor.current)
    if (previous.current === value) return
    previous.current = value
    onChange(value)
  }
  function selection() {
    const sel = window.getSelection()
    const range = sel?.rangeCount && sel.getRangeAt(0)
    return range && editor.current.contains(range.commonAncestorContainer) ? range : null
  }
  function format(command, value) {
    editor.current.focus()
    document.execCommand(command, false, value)
    sync()
    updateTools()
  }
  function number() {
    editor.current.focus()
    const range = selection()
    if (!range) return
    const picked = selectedBlocks(range)
    if (!picked.length) return format('insertText', '1. ')
    const prev = picked[0].previousElementSibling?.textContent.match(/^(\d+)\.\s/)
    let index = Number(prev?.[1] || 0)
    const remove = picked.every(node => /^\d+\.\s/.test(node.textContent))
    for (const node of picked) {
      const edge = document.createRange()
      edge.selectNodeContents(node)
      edge.collapse(true)
      const first = document.createTreeWalker(node, NodeFilter.SHOW_TEXT).nextNode()
      const prefix = first?.data.match(/^\d+\.\s/)
      if (prefix) edge.setEnd(first,prefix[0].length)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(edge)
      if (remove) format('delete')
      else format('insertText', ++index + '. ')
    }
  }
  function rewrite(selected) {
    const range = selection()
    const part = selected ? range && !range.collapsed && selectedResolution(editor.current, range)
      : {before:'', text:body, after:''}
    if (!part?.text.trim()) return notify?.(selected ? '请先选中需要修改的正文。' : '请先填写会议决议。','error')
    onRewrite({...part, body, label:selected ? '选中内容' : '会议决议全文'})
  }
  function tool(label, content, onClick, pressed) {
    return Btn({
      key: label, type: 'button', className: 'mw-toolbtn', title: label,
      'aria-label': label, 'aria-pressed': pressed,
      onMouseDown: event => event.preventDefault(), onClick,
    }, content)
  }
  function polish(selected) {
    const label = selected ? 'AI 润色选中内容' : 'AI 润色全文'
    const disabled = selected ? !active.selected : !count
    return Btn({
      type: 'button', className: 'mw-toolbtn', disabled, 'aria-label': label,
      title: selected && disabled ? '先选中要润色的文字' : label,
      onMouseDown: event => event.preventDefault(), onClick: () => rewrite(selected),
    }, selected ? (active.selected ? '润色选中 ' + active.selected + ' 字' : '润色选中内容') : '润色全文')
  }
  return D({ className: focused ? 'mw-body-edit mw-body-focus' : 'mw-body-edit' },
    D({ className: 'mw-body-heading mw-row' },
      focused && meetingSwitch,
      h('strong', { className: 'mw-ellipsis', title: focused ? meetingTitle : undefined },
        focused && meetingTitle ? meetingTitle + ' · 会议决议' : '会议决议'),
      Span({ className: 'mw-xs mw-muted mw-grow' }, count + ' 字'),
      h(ViewZoom, { label: '会议决议', value: zoom, onChange: setZoom }),
      focused && Btn({
        type: 'button', className: 'mw-toolbtn', 'aria-pressed': sourceOpen,
        onMouseDown: event => event.preventDefault(), onClick: toggleSource,
      }, h(Icon, {name: 'panel'}), '原始记录')),
    D({ className: 'mw-body-tools', role: 'group', 'aria-label': '会议决议编辑工具' },
      D({ className: 'mw-body-group' },
        ...['正文', '一级标题', '二级标题', '三级标题'].map((label, index) => {
          const tag = index ? 'H' + index : 'P'
          const content = index ? h(Fragment, null, Span({className:'mw-level-name'}, label),
            Span({className:'mw-level-short'}, tag)) : label
          return tool(label, content, () => format('formatBlock', tag.toLowerCase()), active.block === tag)
        })),
      D({ className: 'mw-body-group' },
        tool('加粗', h('b', {style:{fontSize:15}}, 'B'), () => format('bold'), !!active.bold),
        tool('编号', h(Icon, {name:'ordered', size:17}), number, !!active.numbered),
        Span({className:'mw-toolsep'}),
        tool('撤销', h(Icon, {name:'undo'}), () => format('undo')),
        tool('重做', h(Icon, {name:'redo'}), () => format('redo'))),
      D({ className: 'mw-body-group mw-body-actions' },
        Btn({
          type: 'button', className: 'mw-toolbtn', 'aria-expanded': focused,
          title: focused ? '退出专注编辑（Esc）' : '放大会议决议编辑框',
          onMouseDown: event => event.preventDefault(), onClick: toggleFocus,
        }, h(Icon, {name: focused ? 'shrink' : 'expand'}), focused ? '退出专注编辑' : '专注编辑'),
        D({ className: 'mw-body-group mw-body-ai' },
          h(Icon, {name:'sparkles', size:16}), 'AI',
          polish(true), polish(false)))),
    D({ref:paperRef, className:'mw-body-paper'},
      !count && !body && Span({className:'mw-body-placeholder', style:{zoom:zoom / 100}, 'aria-hidden':true}, '在这里输入或粘贴会议决议…'),
      D({
        ref: editor, className: 'mw-body-prose', style: { zoom: zoom / 100 }, role: 'textbox',
        'aria-label': '会议决议正文', 'aria-multiline': true,
        contentEditable: true, suppressContentEditableWarning: true, onInput: sync,
        onDrop: event => event.preventDefault(),
        onPaste: event => {
          event.preventDefault()
          format('insertText', event.clipboardData.getData('text/plain'))
        },
      })))
}


/* ---- 60-minutes.js ---- */
function formatChineseMeetingTime(meeting) {
  const date = meeting.date || ''
  if (!date) return meeting.startTime || ''
  const [y, m, d] = date.split('-').map(Number)
  const wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][new Date(y, m - 1, d).getDay()]
  const time = meeting.startTime && meeting.endTime ? ` ${meeting.startTime}-${meeting.endTime}` : meeting.startTime ? ` ${meeting.startTime}` : ''
  return `${y}年${m}月${d}日 ${wd}${time}`
}

function minutesPublicationDefaults(workspace, existing = {}) {
  const d = workspace.settings.defaultPublication || {}
  const has = key => existing && Object.prototype.hasOwnProperty.call(existing, key)
  return {
    主送: existing?.主送 || d.to || '与会人员',
    抄送: has('抄送') ? existing.抄送 || '' : (d.cc || ''),
    密级: existing?.密级 || d.classification || '机密',
    发布部门: existing?.发布部门 || d.department || '总裁办',
    发布日期: existing?.发布日期 || localDateStr().replaceAll('-', '.'),
    记录人: existing?.记录人 || d.recorder || '',
    签发人: existing?.签发人 || d.signer || '',
  }
}

function defaultMinutesData(meeting, workspace) {
  return {
    会议名称: meeting.title || '',
    会议时间: formatChineseMeetingTime(meeting),
    会议地点: meeting.location || '',
    会议主题: meeting.theme || '',
    参会人员: meetingParticipantLines(meeting, workspace),
    会议决议正文: '',
    ...minutesPublicationDefaults(workspace),
  }
}

function cloneMinutesData(data) {
  return data ? JSON.parse(JSON.stringify(data)) : data
}

function minutesCompareText(data,actions) {
  if (!data) return ''
  const lines = []
  lines.push('时间：'+data.会议时间,'地点：'+data.会议地点)
  lines.push(`会议名称：${data.会议名称 || ''}`)
  lines.push('会议决议：', ...resolutionBlocks(resolutionBody(data)).map(b => b.plain))
  lines.push('会议主题：'+data.会议主题,'参会人员：'+(data.参会人员||[]).join('、'))
  lines.push('主送：'+data.主送+'　抄送：'+data.抄送, '密级：'+data.密级+'　发布：'+data.发布部门+' '+data.发布日期,
    '记录：'+data.记录人+'　签发：'+data.签发人)
  if (actions) for (const a of actions) lines.push('行动事项 · '+ACTION_FIELD_KEYS.map(k=>a[k]).filter(Boolean).join(' / '))
  return lines.join('\n')
}

function MinutesPreview({ data, meeting }) {
  if (!data) return h('div', { className: 'mw-empty-inline' }, '尚无纪要内容。')
  return D({ className: 'mw-paper' }, [
    h('h2', { key: 'title', style: { textAlign: 'center', margin: '4px 0 18px', fontSize: 21 } }, data.会议名称 || meeting.title || '未命名会议'),
    D({ key: 'facts', className: 'mw-pre', style: { lineHeight: 2, marginBottom: 12 } }, [
      `会议时间：${data.会议时间 || '—'}`,
      `会议地点：${data.会议地点 || '—'}`,
      `会议主题：${data.会议主题 || '—'}`,
      `参会人员：${(data.参会人员 || []).join('\n          ') || '—'}`,
    ]),
    D({key:'content'}, h('strong',null,'会议决议'), resolutionPreview(resolutionBody(data))),
    D({ key: 'action-title', style: { fontWeight: 650, margin: '12px 0 5px' } }, '行动事项'),
    (meeting.actionItems || []).length ? D({ key: 'action-table', style: { overflowX: 'auto' } }, h('table', { className: 'mw-table' }, [
      h('thead', { key: 'h' }, h('tr', null, ['事项描述', '行动计划', '检查标准', '计划时间', '责任人', '责任部门'].map(t => h('th', { key: t }, t)))),
      h('tbody', { key: 'b' }, meeting.actionItems.map((a, i) => h('tr', { key: a.id || i }, [a.desc, a.plan, a.standard, a.deadline, a.owner, a.department].map((v, j) => h('td', { key: j }, v || '—'))))),
    ])) : D({ key: 'no-action', className: 'mw-empty-inline' }, '无行动事项（Word 模板将保留一行占位内容）。'),
    D({ key: 'pub', className: 'mw-pre', style: { marginTop: 14, lineHeight: 1.9, color: 'var(--dsw-alias-label-secondary)' } }, [
      `主送：${data.主送 || '—'}    抄送：${data.抄送 || '—'}    密级：${data.密级 || '—'}`,
      `发布部门：${data.发布部门 || '—'}    发布日期：${data.发布日期 || '—'}`,
      `记录人：${data.记录人 || '—'}    审核/签发人：${data.签发人 || '—'}`,
    ]),
  ])
}

function MinutesVersionModal({ onCheckpoint, onSnapshots, meeting, workspace, updateMeeting, onClose, notify }) {
  const [selectedId, setSelectedId] = useState('')
  const versions = meeting.minutes.versions || []
  const selected = versions.find(v => v.id === selectedId)
  async function restore() {
    if (!selected) return
    if (!window.confirm(`恢复这个纪要历史版本？${selected.actions ? '行动事项也会一起恢复。' : '旧版本未记录行动事项，将保留当前事项。'}\n当前纪要会先保存为一个新的历史版本，不会丢失。`)) return
    if (!await onCheckpoint(meeting, 'restore')) return
    const now = nowIso()
    updateMeeting(m => ({
      ...m, actionItems:selected.actions ? cloneMinutesData(selected.actions) : m.actionItems,
      status: ['completed', 'archived'].includes(m.status) ? m.status : 'draft',
      minutes: {
        ...m.minutes, sourceStamp:'', data: cloneMinutesData(selected.data), updatedAt: now,
        versions: [...m.minutes.versions, {
          id: uid('minutes-version'), at: now, kind: 'restore', label: '恢复版本前自动保存',
          ...archiveFields(m,workspace),
        }],
      },
    }))
    onClose && onClose()
    notify?.('已恢复选中的纪要版本。原纪要版本仍保留在历史中。')
  }
  return h(Modal, {
    title: '正式纪要历史版本', width: 960, onClose,
    footer: [
      h(Button, { key:'auto', onClick:onSnapshots }, '自动快照'),
      h(Button, { key: 'save', disabled:!meeting.minutes.data, onClick: () => {
        const now = nowIso()
        updateMeeting(m => ({ ...m, minutes: { ...m.minutes, versions: [...m.minutes.versions, { id: uid('minutes-version'), at: now, kind: 'manual', label: '手动保存版本', ...archiveFields(m,workspace) }] } }))
        notify?.('已保存当前纪要为历史版本。')
      } }, '保存当前为版本'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      selected ? h(Button, { key: 'restore', tone: 'primary', onClick: restore }, '恢复此版本') : null,
    ],
  }, [
    D({ key: 'body', className: 'mw-grid2', style: { gridTemplateColumns: 'minmax(220px,.66fr) minmax(0,1.34fr)' } }, [
      D({ key: 'list', className: 'mw-panel', style: { maxHeight: 460, overflow: 'auto' } }, versions.length ? [...versions].reverse().map(v => D({ key: v.id, className: 'mw-list-row', style: { cursor: 'pointer', background: selectedId === v.id ? 'var(--dsw-alias-bg-layer-2)' : undefined }, onClick: () => setSelectedId(v.id) }, [
        h(Icon, { key: 'i', name: 'clock', size: 13 }),
        D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-sub', style: { color: 'var(--dsw-alias-label-primary)' } }, fmtDateTime(v.at)), D({ key: 's', className: 'mw-list-sub' }, `${v.kind === 'final' ? '曾定稿' : v.kind === 'ai' ? 'AI 生成' : v.kind === 'restore' ? '恢复前自动保存' : '草稿'}${v.kind !== 'final' && v.label ? ' · ' + v.label : ''}`)]),
      ])) : h('div', { key: 'e', className: 'mw-empty-inline', style: { padding: 16 } }, '尚无纪要版本。')),
      D({ key: 'preview', style: { maxHeight: 460, overflow: 'auto' } }, selected ? D({ className: 'mw-grid2' }, [
        D({ key: 'old', className: 'mw-panel mw-panel-pad' }, [h('div', { key: 't', className: 'mw-xs mw-muted', style: { marginBottom: 5 } }, '选中版本'), h('pre', { key: 'p', className: 'mw-pre' }, minutesCompareText(selected.data,selected.actions))]),
        D({ key: 'new', className: 'mw-panel mw-panel-pad' }, [h('div', { key: 't', className: 'mw-xs mw-muted', style: { marginBottom: 5 } }, '当前版本'), h('pre', { key: 'p', className: 'mw-pre' }, minutesCompareText(meeting.minutes.data,meeting.actionItems))]),
      ]) : h('div', { key: 'e', className: 'mw-empty-inline' }, '选择一个版本，与当前内容对照。')),
    ]),
  ])
}

function ExportDialog({ meeting, workspace, onClose, onFlush, onExported, notify }) {
  const [precheck, setPrecheck] = useState(null)
  const [error, setError] = useState('')
  const [fileName, setFileName] = useState(`${(meeting.date || '').replaceAll('-', '') || '会议'}_${(meeting.title || '未命名会议')}_会议纪要.docx`)
  const [dir, setDir] = useState(workspace.settings.exportDir || '')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        await onFlush?.()
        const value = await mwApi('export.precheck', { id: meeting.id })
        if (active) setPrecheck(value)
      } catch (e) { if (active) setError(errorMessage(e)) }
    })()
    return () => { active = false }
  }, [meeting.id])
  async function choose() {
    try {
      const picked = await runtimeCtx.uiWorkspace?.pickDirectory?.()
      if (picked) setDir(picked)
    } catch (e) { notify?.('无法打开文件夹选择器：' + errorMessage(e)) }
  }
  async function doExport() {
    setBusy(true); setError('')
    try {
      const expectedRev = await onFlush?.()
      const value = await mwApi('export.word', { id: meeting.id, fileName, dir, expectedRevision:expectedRev })
      setResult(value)
      onExported?.(value)
      notify?.(`Word 已导出：${value.record.fileName}`)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy(false) }
  }
  async function open(action) {
    try { await mwApi('export.open', { id: meeting.id, exportId: result.record.id, action }); notify?.(action === 'reveal' ? '已在文件夹中显示导出文件。' : '已调用系统默认程序打开导出文件。') }
    catch (e) { notify?.('打开失败：' + errorMessage(e)) }
  }
  const errors = precheck?.errors || []
  const canExport = precheck?.ok && !busy
  return h(Modal, {
    title: result ? 'Word 导出完成' : '导出 Word 文档', width: 760, onClose,
    footer: result ? [
      h(Button, { key: 'again', onClick: () => setResult(null) }, '再次导出'),
      h(Button, { key: 'open', onClick: () => open('open') }, [h(Icon, { key: 'i', name: 'eye', size: 13 }), '打开文件']),
      h(Button, { key: 'folder', onClick: () => open('reveal') }, [h(Icon, { key: 'i', name: 'folder', size: 13 }), '打开所在目录']),
      h(Button, { key: 'close', tone: 'primary', onClick: onClose }, '关闭'),
    ] : [
      h(Button, { key: 'close', onClick: onClose }, '取消'),
      h(Button, { key: 'export', tone: 'primary', onClick: doExport, disabled: !canExport, busy }, [h(Icon, { key: 'i', name: 'download', size: 13 }), '导出 Word']),
    ],
  }, result ? [
    D({ key: 'ok', className: 'mw-notice', style: { marginBottom: 10 } }, [
      h('div', { key: 't', className: 'mw-bold' }, '原生 .docx 已生成'),
      h('div', { key: 'p', className: 'mw-mono', style: { marginTop: 4 } }, result.path),
      result.renamed ? h('div', { key: 'r', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, '同名文件已存在，为免覆盖已自动另存为新文件名。') : null,
    ]),
    D({ key: 'meta', className: 'mw-small' }, `模板：${result.record.templateName || workspace.settings.templateId} · ${(result.record.bytes / 1024).toFixed(1)} KB`),
    D({ key: 'hist', className: 'mw-section' }, [
      D({ key: 'h', className: 'mw-section-title' }, '历史导出版本'),
      (meeting.exports || []).length ? D({ key: 'l', className: 'mw-panel mw-list', style: { maxHeight: 180, overflow: 'auto' } }, meeting.exports.slice(0, 10).map(x => D({ key: x.id, className: 'mw-list-row' }, [
        D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-title', style: { fontSize: 12 } }, x.fileName), D({ key: 's', className: 'mw-list-sub' }, `${fmtDateTime(x.at)} · ${x.templateName || ''}`)]),
        h(Button, { key: 'o', size: 'sm', onClick: async () => { try { await mwApi('export.open', { id: meeting.id, exportId: x.id, action: 'open' }) } catch (e) { notify?.(errorMessage(e)) } } }, '打开'),
        h(Button, { key: 'r', size: 'sm', onClick: async () => { try { await mwApi('export.open', { id: meeting.id, exportId: x.id, action: 'reveal' }) } catch (e) { notify?.(errorMessage(e)) } } }, '目录'),
      ]))) : null,
    ]),
  ] : [
    error ? h(Notice, { key: 'err', tone: 'error', style: { marginBottom: 10 } }, error) : null,
    !precheck && !error ? D({ key: 'loading', className: 'mw-row' }, [h(Spinner, { key: 's' }), '正在检查导出条件…']) : null,
    errors.length ? D({ key: 'check', className: 'mw-notice error', style: { marginBottom: 8 } }, [
      h('div', { key: 't', className: 'mw-bold' }, '必须先处理以下错误'),
      ...errors.map((x, i) => h('div', { key: i }, '• ' + x.message)),
    ]) : null,
    D({ key: 'dest', className: 'mw-grid2', style: { marginTop: 12 } }, [
      h(Field, { key: 'name', label: '文件名称', hint: '无需填写 .docx 时会自动补上；默认文件名：日期_会议名称_会议纪要.docx' }, h('input', { className: 'mw-input', value: fileName, onChange: e => setFileName(e.target.value) })),
      h(Field, { key: 'dir', label: '保存文件夹', hint: '同名文件不会覆盖；会自动另存为带序号的副本。' }, D({ className: 'mw-row' }, [h('input', { key: 'i', className: 'mw-input', value: dir, onChange: e => setDir(e.target.value) }), h(Button, { key: 'b', onClick: choose }, '选择…')])),
    ]),
    D({ key: 'note', className: 'mw-xs mw-muted', style: { marginTop: 10, lineHeight: 1.7 } }, '会严格使用当前模板；导出使用当前纪要内容及行动事项。导出不会覆盖已有文件。'),
  ])
}

function MinutesRewriteDialog({ rewrite, onClose, onApply, onFlush, notify }) {
  const [mode, setMode] = useState(rewrite.mode || 'polish')
  const [instruction, setInstruction] = useState(rewrite.instruction || '')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  async function run() {
    setLoading(true); setError('')
    try {
      await onFlush?.()
      const value = await mwApi('ai.rewrite', { id:rewrite.meetingId, text: rewrite.text, mode, instruction })
      setResult(value.text)
    } catch (e) { setError(errorMessage(e)) } finally { setLoading(false) }
  }
  return h(Modal, {
    title: `AI 修改 · ${rewrite.label || '选中段落'}`, width: 860, onClose,
    footer: [
      h(Button, { key: 'cancel', onClick: onClose }, '取消'),
      result ? h(Button, { key: 'apply', tone: 'primary', onClick: async () => { if (await onApply(result)) onClose() } }, '应用修改') : h(Button, { key: 'run', tone: 'primary', onClick: run, busy: loading }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), '生成修改建议']),
    ],
  }, [
    error ? h(Notice, { key: 'e', tone: 'error', style: { marginBottom: 8 } }, error) : null,
    D({ key: 'modes', className: 'mw-row mw-row-wrap', style: { marginBottom: 8 } }, [
      ...[['polish', '润色'], ['concise', '精简'], ['formal', '正式公文表述']].map(([m, label]) => h(Button, { key: m, size: 'sm', tone: mode === m ? 'primary' : '', disabled: loading, onClick: () => { setMode(m); setResult('') } }, label)),
      h(Button, { key: 'custom', size: 'sm', tone: mode === 'custom' ? 'primary' : '', disabled: loading, onClick: () => { setMode('custom'); setResult('') } }, '自定义要求'),
    ]),
    mode === 'custom' ? h('input', { key: 'ins', className: 'mw-input', value: instruction, placeholder: '例如：合并重复意思，语气更克制，不改变事实与决策力度', onChange: e => { setInstruction(e.target.value); setResult('') }, disabled: loading, style: { marginBottom: 8 } }) : null,
    D({ key: 'cols', className: 'mw-grid2' }, [
      h(Field, { key: 'old', label: '修改前' }, h('div', { className: 'mw-panel mw-panel-pad' }, resolutionPreview(rewrite.text))),
      h(Field, { key: 'new', label: '修改后（可继续回到表单手动修改）' }, h('div', { className: 'mw-panel mw-panel-pad' }, result ? resolutionPreview(result) : h('div', { className: 'mw-empty-inline' }, loading ? '正在生成建议…' : '选择方式后点击“生成修改建议”。'))),
    ]),
    D({ key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 8 } }, 'AI 按当前正文或选区润色，不参考原始记录中的标注。点击「应用修改」后才会替换草稿。'),
  ])
}

function MinutesTab({ meetingSwitch, onCheckpoint, meeting, workspace, updateMeeting, onFlush, onSaveNow, onApplySaved, notify, onSwitchTab, onOpenExport, onReviewAnnotations }) {
  const shell = useRef(null)
  const draft = useRef(null)
  const width = usePanelWidth(shell)
  const narrow = width < 900
  const [sourceChoice, setSourceChoice] = useViewSetting('sourceOpen', null)
  const [focusChoice, setFocused] = useViewSetting('minutes.focus', false)
  const focused = focusChoice && !!meeting.minutes.data
  const [focusSource, setFocusSource] = useViewSetting('focusSource', false)
  const [sourceWidth, setSourceWidth] = useViewSetting('sourceWidth', 360)
  useReadingPosition(meeting.id + '.draft', draft, !focused)
  useFieldPosition(meeting.id + '.minutes.field', draft)
  const sourceOpen = focused ? focusSource : sourceChoice ?? !narrow
  const setSourceOpen = focused ? setFocusSource : setSourceChoice
  const drawer = focused ? width < 600 : narrow
  const split = focused && sourceOpen && !drawer
  const maxWidth = Math.max(220, width - 360)
  const paneWidth = Math.min(sourceWidth, maxWidth)
  function resizeSource(value) {
    setSourceWidth(Math.max(220, Math.min(value, maxWidth)))
  }
  useEffect(() => {
    if (!focused) return
    function exitOnEscape(event) {
      if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) return
      if (event.target.closest?.('[role="dialog"]')) return
      if (drawer && sourceOpen) setFocusSource(false)
      else setFocused(false)
    }
    document.addEventListener('keydown', exitOnEscape)
    return () => document.removeEventListener('keydown', exitOnEscape)
  }, [focused, drawer, sourceOpen])

  const [section, setSection] = useState('base')
  const focusNext = useRef(null)
  useLayoutEffect(() => {
    if (!focusNext.current) return
    draft.current.querySelector(focusNext.current)?.focus()
    focusNext.current = null
  }, [meeting.minutes.data])
  function jumpTo(id) {
    const el = draft.current.querySelector('[data-section="' + id + '"]')
    if (!el) return
    el.focus({ preventScroll: true })
    draft.current.scrollTop = el.offsetTop
    setSection(id)
  }
  function trackSection(event) {
    const el = event.currentTarget
    const sections = [...el.querySelectorAll('[data-section]')]
    const current = el.scrollTop > 0 && el.scrollHeight - el.scrollTop <= el.clientHeight + 2 ?
      sections.at(-1) : sections.filter(node => node.offsetTop <= el.scrollTop + 32).at(-1)
    setSection(current?.dataset.section || 'base')
  }
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [proposal,setProposal] = useState(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [rewrite, setRewrite] = useState(null)
  const data = meeting.minutes.data

  function editData(recipe) {
    updateMeeting(m => {
      if (!m.minutes.data) return m
      const next = cloneMinutesData(m.minutes.data)
      const result = recipe(next) || next
      return {
        ...m,
        minutes: { ...m.minutes, data: result, updatedAt: nowIso() },
      }
    })
  }
  function setField(key, value) { editData(d => { d[key] = value; return d }) }
  function initManual() {
    focusNext.current = '[data-section=base] input'
    updateMeeting(m => ({
      ...m, status: ['completed', 'archived'].includes(m.status) ? m.status : 'draft',
      minutes: { ...m.minutes, data: defaultMinutesData(m, workspace), sourceStamp:sourceStamp(m), updatedAt: nowIso(), warnings: [] },
    }))
  }
  function syncBasics() {
    if (!data) return
    if (!window.confirm('同步会替换草稿里的会议名称、时间、地点、主题和参会人员，保留决议和行动事项。继续吗？')) return
    editData(d => {
      d.会议名称 = meeting.title || d.会议名称
      d.会议时间 = formatChineseMeetingTime(meeting) || d.会议时间
      d.会议地点 = meeting.location || d.会议地点
      d.会议主题 = meeting.theme ?? ''
      d.参会人员 = meetingParticipantLines(meeting, workspace)
      return d
    })
    notify?.('已将会议名称、时间、地点、主题和实际参会人员同步到当前纪要草稿。')
  }
  const [annotationError, setAnnotationError] = useState(false)
  async function generate() {
    if (busy) return
    if (data && !window.confirm('将基于已保存的会议记录生成建议，核对后可选择采用。\n\n采用建议时会把原稿保存为历史版本；原始会议记录、行动事项和个人跟进事项不会被修改。确认继续？')) return
    setBusy('ai'); setError(''); setAnnotationError(false)
    try {
      const expected = await onFlush?.()
      const value = await mwApi('ai.minutes', { id: meeting.id, expectedRevision: expected })
      setProposal({...value,stamp:sourceStamp(meeting),before:JSON.stringify(data)})
    } catch (e) {
      setError(errorMessage(e))
      setAnnotationError(e.code === 'irrelevant_anchor')
    } finally { setBusy('') }
  }
  const stale = proposal && (proposal.meetingId !== meeting.id || proposal.revision !== meeting.revision ||
    proposal.stamp !== sourceStamp(meeting) || proposal.before !== JSON.stringify(data))
  async function applyProposal() {
    if (!proposal || stale) return
    if (!await onCheckpoint(meeting, 'ai')) return
    const at = nowIso()
    updateMeeting(m => {
      if (m.id !== proposal.meetingId || m.revision !== proposal.revision || proposal.stamp!==sourceStamp(m) || proposal.before!==JSON.stringify(m.minutes.data)) return m
      const versions = [...m.minutes.versions]
      if (m.minutes.data) versions.push({id:uid('minutes-version'),at,kind:'manual',label:'采用 AI 建议前',...archiveFields(m,workspace)})
      return {...m,status:['completed', 'archived'].includes(m.status) ? m.status : 'draft',minutes:{...m.minutes,versions,
        data:{...proposal.data, ...m.minutes.data, 会议主题:m.theme ?? '', 会议决议正文:proposal.data.会议决议正文},
        updatedAt:at,sourceStamp:sourceStamp(m),
        generatedAt:at,generatedBy:proposal.model,warnings:proposal.warnings || []}}
    })
    setProposal(null)
  }
  function saveVersion() {
    const now = nowIso()
    updateMeeting(m => ({ ...m, minutes: { ...m.minutes, versions: [...m.minutes.versions, { id: uid('minutes-version'), at: now, kind: 'manual', label: '手动保存版本', ...archiveFields(m,workspace) }] } }))
    notify?.('已保存纪要版本。')
  }
  async function applyRewrite(text) {
    if (rewrite.meetingId !== meeting.id || rewrite.body !== data?.会议决议正文)
      return notify?.('正文已变化，请重新选择并润色。','error')
    if (!await onCheckpoint(meeting, 'rewrite')) return false
    setField('会议决议正文', rewrite.before + text + rewrite.after)
    notify?.('已应用 AI 修改建议到当前纪要草稿。')
    return true
  }
  return D({ ref: shell, className: 'mw-minutes', onKeyDown: e => {
    if (!focused && e.key === 'Escape' && drawer && sourceOpen) setSourceChoice(false)
  } }, [
    D({ key: 'head', className: 'mw-minutes-bar' },
      Btn({ type: 'button', className: 'mw-toolbtn', 'aria-pressed': sourceOpen,
        onClick: () => setSourceChoice(!sourceOpen) }, h(Icon, { name: 'panel' }), '原始记录'),
      Span({ className: 'mw-grow' }),
      !data && h(Button, {size:'sm', onClick:()=>setHistoryOpen(true)}, '历史版本'),
      data && h(Fragment, null,
        h(Button, { size: 'sm', tone: 'ghost', onClick: generate, busy: busy === 'ai' }, h(RegenerateMinutesIcon), 'AI 重新生成'),
        h(IconButton, { icon: 'save', title: '保存版本', onClick: saveVersion }),
        h(IconButton, { icon: 'clock', title: '历史版本与对比', onClick: () => setHistoryOpen(true) }),
        Span({ className: 'mw-toolsep' }),
        h(Button, { size: 'sm', tone: 'ghost', onClick: () => setPreviewOpen(true) }, h(Icon, { name: 'eye' }), '预览'),
        h(CollectMinutes, { meeting, onFlush, notify }),
        h(Button, { size: 'sm', tone: 'primary', onClick: () => setExportOpen(true), disabled: !!busy },
          h(Icon, { name: 'download' }), '导出 Word'))),
    busy === 'ai' ? h(Notice, { key: 'busy', style: { marginBottom: 8 } }, [h('span', { key: 's', className: 'mw-spinner', style: { marginRight: 6 } }), 'AI 正在整理纪要与核查结构；原始会议记录、已有草稿备份和所有个人事项不受影响。']) : null,
    error ? h(Notice, { key: 'error', tone: 'error', style: { marginBottom: 8 } }, [h('div', { key: 'm' }, error), h(Button, { key: 'r', size: 'sm', onClick: annotationError ? onReviewAnnotations : generate, style: { marginTop: 5 }, disabled: busy === 'ai' }, annotationError ? '核对标注' : '重试 AI 生成')]) : null,
    proposal ? h(Modal,{key:'proposal',title:'核对 AI 纪要草稿',width:940,onClose:()=>setProposal(null),
      footer:[h(Button,{key:'close',onClick:()=>setProposal(null)},'保留原稿'),
        h(Button,{key:'accept',tone:'primary',disabled:!!stale,onClick:applyProposal},'采用草稿')]},[
      stale ? h(Notice,{key:'warn',tone:'warn'},'会议已有新编辑，请保留原稿后重新生成。') : null,
      D({ key: 'body' }, resolutionPreview(proposal.data.会议决议正文)),
      proposal.warnings?.length ? D({ key: 'notes', style: { marginTop: 16 } }, [
        h('strong', { key: 'title' }, '待核实'),
        h('ul', { key: 'items' }, proposal.warnings.map((note, i) => h('li', { key: i }, note))),
      ]) : null,
    ]) : null,
    D({ key: 'grid', className: 'mw-minutes-layout' }, [
      sourceOpen && drawer && Btn({ key: 'mask', className: 'mw-drawer-mask', 'aria-label': '关闭原始记录', onClick: () => setSourceOpen(false) }),
      h(SourcePanel, { key: 'left', meeting, open: sourceOpen, paneWidth: split ? paneWidth : undefined,
        close: () => setSourceOpen(false), edit: () => onSwitchTab('record') }),
      split && D({
        key: 'divider', className: 'mw-resizer mw-source-divider', role: 'separator', tabIndex: 0,
        'aria-label': '调整原始记录宽度', 'aria-orientation': 'vertical',
        'aria-valuemin': 220, 'aria-valuemax': maxWidth, 'aria-valuenow': paneWidth,
        onPointerDown: e => {
          if (e.button !== 0) return
          e.preventDefault()
          e.currentTarget.setPointerCapture(e.pointerId)
        },
        onPointerMove: e => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
          resizeSource(e.clientX - shell.current.getBoundingClientRect().left - 4)
        },
        onKeyDown: e => {
          if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
          e.preventDefault()
          resizeSource(paneWidth + (e.key === 'ArrowLeft' ? -20 : 20))
        },
      }),
      D({ key: 'right', className: 'mw-draft' },
        data && D({ className: 'mw-sections', role: 'navigation', 'aria-label': '纪要章节' },
          ...[['base', '基本信息'], ['res', '会议决议'], ['pub', '发布信息'], ['act', '行动事项']].map(([id, label]) =>
            Btn({ key: id, type: 'button', className: 'mw-toolbtn', 'aria-current': section === id ? 'location' : undefined,
              onClick: () => jumpTo(id) }, label))),
        D({ ref: draft, className: 'mw-draft-scroll mw-scroll', onScroll: trackSection }, data ? [
        D({ key: 'base', 'data-section': 'base', tabIndex: -1 }, [
          D({ key: 'top', className: 'mw-row mw-row-wrap mw-doc-heading' },
            h('strong', null, '基本信息'),
            Span({ className: 'mw-grow mw-small mw-muted mw-ellipsis', title: meeting.minutes.generatedBy?.model },
              [fmtDateTime(meeting.minutes.updatedAt), meeting.minutes.generatedBy?.model].filter(Boolean).join(' · ')),
          h(Button, { key: 'sync', size: 'sm', onClick: syncBasics, title: '把会议信息中的名称、时间、地点、主题和实际参会人员同步过来' }, '同步会议信息')),
          D({ key: 'g2', className: 'mw-grid2' }, [
            h(Field, { key: 'name', label: '会议名称（完整标题）' }, h('input', { className: 'mw-input', value: data.会议名称 || '', 'data-position': '会议名称', onChange: e => setField('会议名称', e.target.value), placeholder: '使用最终确认的完整标题，不要重复加“会议纪要”' })),
            h(Field, { key: 'time', label: '会议时间' }, h('input', { className: 'mw-input', value: data.会议时间 || '', 'data-position': '会议时间', onChange: e => setField('会议时间', e.target.value) })),
          ]),
          D({ key: 'g2b', className: 'mw-grid2', style: { marginTop: 8 } }, [
            h(Field, { key: 'loc', label: '会议地点' }, h('input', { className: 'mw-input', value: data.会议地点 || '', 'data-position': '会议地点', onChange: e => setField('会议地点', e.target.value) })),
            h(Field, { key: 'theme', label: '会议主题' }, h('input', { className: 'mw-input', value: data.会议主题 || '', 'data-position': '会议主题', onChange: e => setField('会议主题', e.target.value) })),
          ]),
          h(Field, { key: 'people', label: '参会人员', hint: '每行一个分组，按填写顺序输出。', style: { marginTop: 12 } }, h('textarea', { className: 'mw-textarea', rows: 4, value: (data.参会人员 || []).join('\n'), 'data-position': '参会人员', onChange: e => setField('参会人员', e.target.value.split(/\n/)) })),
        ]),
        D({ key: 'res', 'data-section': 'res', tabIndex: -1 }, [
          h(ResolutionEditor, {key:meeting.id, meetingSwitch, meetingTitle: meeting.title, meetingId:meeting.id, body:resolutionBody(data), notify,
            focused, setFocused, sourceOpen, toggleSource: () => setFocusSource(open => !open),
            onChange:value=>setField('会议决议正文',value),
            onRewrite:part=>setRewrite({...part,meetingId:meeting.id})}),
        ]),
        D({ key: 'pub', 'data-section': 'pub', tabIndex: -1 }, [
          D({ key: 'h', className: 'mw-section-title' }, '发布信息'),
          D({ key: 'g1', className: 'mw-grid3' }, [
            h(Field, { key: 'to', label: '主送' }, h('input', { className: 'mw-input', value: data.主送 || '', 'data-position': '主送', onChange: e => setField('主送', e.target.value) })),
            h(Field, { key: 'cc', label: '抄送' }, h('input', { className: 'mw-input', value: data.抄送 || '', 'data-position': '抄送', onChange: e => setField('抄送', e.target.value) })),
            h(Field, { key: 'level', label: '密级' }, h('input', { className: 'mw-input', value: data.密级 || '', 'data-position': '密级', onChange: e => setField('密级', e.target.value) })),
            h(Field, { key: 'dept', label: '发布部门' }, h('input', { className: 'mw-input', value: data.发布部门 || '', 'data-position': '发布部门', onChange: e => setField('发布部门', e.target.value) })),
            h(Field, { key: 'date', label: '发布日期' }, h('input', { className: 'mw-input', value: data.发布日期 || '', 'data-position': '发布日期', onChange: e => setField('发布日期', e.target.value) })),
            h(Field, { key: 'rec', label: '记录人' }, h('input', { className: 'mw-input', value: data.记录人 || '', 'data-position': '记录人', onChange: e => setField('记录人', e.target.value) })),
            h(Field, { key: 'sign', label: '审核 / 签发人' }, h('input', { className: 'mw-input', value: data.签发人 || '', 'data-position': '签发人', onChange: e => setField('签发人', e.target.value) })),
          ]),
          h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 8, lineHeight: 1.6 } }, '默认值来自设置；修改这里只影响当前纪要，不会改动设置，也不会修改已经生成的历史纪要。'),
        ]),
        D({ key: 'act', 'data-section': 'act', tabIndex: -1 }, [
          D({ key: 'h', className: 'mw-section-title' }, ['行动事项表', h('span', { key: 'c', className: 'mw-xs mw-muted' }, `${meeting.actionItems.length} 条 · 将自动写入 Word 表格`)]),
          h(ActionItemsEditor, { key: 'ed', meeting, updateMeeting, workspace, onLocate: undefined, notify, onFlush }),
        ]),
      ] : h(EmptyState, { key: 'empty', title: '创建会议纪要', children: '可从原始记录生成草稿，核对后再采用。也可以手动编写。', action: h('div', { key: 'btns', className: 'mw-row mw-row-wrap', style: { justifyContent: 'center' } }, [
        h(Button, { key: 'gen', tone: 'primary', onClick: generate, busy: busy === 'ai' }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), 'AI 生成草稿']),
        h(Button, { key: 'manual', onClick: initManual }, '手动编写'),
      ]) })),
    ),
      ]),
    historyOpen === 'auto' ? h(SnapshotHistory, {
      meeting, section:'minutes', updateMeeting, onCheckpoint, notify,
      onBack:()=>setHistoryOpen(true), onClose:()=>setHistoryOpen(false),
    }) : historyOpen ? h(MinutesVersionModal, { onCheckpoint, onSnapshots:()=>setHistoryOpen('auto'), key: 'hist', meeting, workspace, updateMeeting, onClose: () => setHistoryOpen(false), notify }) : null,
    exportOpen ? h(ExportDialog, { key: 'exp', meeting, workspace, onClose: () => setExportOpen(false), onFlush, notify, onExported: value => onOpenExport?.(value) }) : null,
    previewOpen ? h(Modal, { key: 'prev', title: '会议纪要预览', width: 900, onClose: () => setPreviewOpen(false), footer: h(Button, { key: 'x', onClick: () => setPreviewOpen(false) }, '关闭') }, h(MinutesPreview, { data, meeting })) : null,
    rewrite ? h(MinutesRewriteDialog, { key: 'rw', rewrite, onClose: () => setRewrite(null), onApply: applyRewrite, onFlush, notify }) : null,
  ])
}


/* ---- 65-followups.js ---- */
// Old recovery drafts may still contain the former follow-up form.
function simpleFollowUp(item, meetingId) {
  return {
    id: item.id, title: item.title || '', completed: !!item.completed, meetingId,
    ...(item.sourceAnnotationId ? { sourceAnnotationId: item.sourceAnnotationId } : {}),
  }
}

function FollowUpRow({ item, source, onOpen, onChange, onDelete, autoFocus }) {
  const title = item.title || ''
  return D({ className: 'mw-follow-row', 'data-done': !!item.completed },
    Inp({ type: 'checkbox', checked: !!item.completed,
      'aria-label': (item.completed ? '取消完成 ' : '完成 ') + (title || '未命名事项'),
      onChange: e => onChange({ completed: e.target.checked }) }),
    TA({ className: 'mw-follow-text', 'data-position': 'follow.' + item.id, 'aria-label': '事项内容', value: title, rows: 1,
      autoFocus, placeholder: '填写事项内容', onChange: e => onChange({ title: e.target.value }) }),
    onOpen ? Btn({ type: 'button', className: 'mw-follow-link', onClick: onOpen, title: source },
      h(Icon, { name: 'calendar', size: 14 }), Span({ className: 'mw-ellipsis' }, source), h(Icon, { name: 'chevronRight', size: 13 })) : null,
    onDelete && h(IconButton, { icon: 'trash', title: '删除跟进事项', onClick: onDelete }))
}

function MeetingFollowUpsTab({ meeting, updateMeeting, onGoFollowups, compact = false }) {
  const added = useRef(null)
  function add() {
    const item = simpleFollowUp({ id: uid('followup') }, meeting.id)
    added.current = item.id
    updateMeeting(m => ({ ...m, followUps: [...m.followUps, item] }))
  }
  function remove(id) {
    if (window.confirm('删除这条跟进事项？')) {
      updateMeeting(m => ({ ...m, followUps: m.followUps.filter(f => f.id !== id) }))
    }
  }
  return D({ className: 'mw-follow-local' },
    D({ className: 'mw-row mw-row-wrap' },
      !compact && h('h1', { className: 'mw-page-title' }, '需跟进事项'),
      Span({ className: 'mw-grow' }),
      onGoFollowups && h(Button, { tone: 'ghost', size: 'sm', onClick: onGoFollowups }, '我的跟进', h(Icon, { name: 'chevronRight' })),
      h(Button, { size: 'sm', tone: compact ? 'ghost' : 'primary', onClick: add }, h(Icon, { name: 'plus' }), '新增事项')),
    meeting.followUps.length ? meeting.followUps.map(item => h(FollowUpRow, {
      key: item.id, item, autoFocus: added.current === item.id,
      onChange: patch => updateMeeting(m => ({
        ...m, followUps: m.followUps.map(f => f.id === item.id ? { ...f, ...patch } : f),
      })),
      onDelete: () => remove(item.id),
    })) : h(EmptyState, { title: '暂无跟进事项' }, '选中记录中的文字并标记为「跟进」，或直接新增。'))
}

function FollowupsView({ followUps, onOpenMeeting, onPatch }) {
  return D({ className: 'mw-page mw-scroll mw-follow-page' },
    D({ className: 'mw-follow-sheet' },
      h('h1', { className: 'mw-page-title' }, '我的跟进'),
      followUps.length ? h(Fragment, null,
        D({ className: 'mw-follow-columns' }, Span(null, '完成'), Span(null, '事项内容'), Span(null, '来源会议')),
        followUps.map(item => h(FollowUpRow, {
          key: item.id, item, source: item.meetingTitle || '未命名会议',
          onOpen: () => onOpenMeeting(item.meetingId, 'followups'),
          onChange: patch => onPatch(item.id, item.meetingId, patch),
        }))) : h(EmptyState, { title: '暂无跟进事项' }, '在会议记录中选中文字并标记为「跟进」即可添加。')))
}


/* ---- 66-knowledge-dialogs.js ---- */
function KnowledgeEdit({ record, revision, onClose, onDone }) {
  const [form, setForm] = useState(record || { title: '', date: localDateStr(), body: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = useRef(null)
  const fields = useRef(null)
  useFieldPosition('knowledge.edit.' + record?.id, fields, !!record)
  const changed = ['title','date','body'].some(k => form[k] !== (record?.[k] ?? (k === 'date' ? localDateStr() : '')))
  function close() {
    if (!changed || window.confirm('放弃未保存的纪要修改？')) onClose()
  }
  async function save() {
    setBusy(true)
    try { onDone(await mwApi('knowledge.save', { record: form, id: record?.id, revision })) }
    catch (e) { setError(errorMessage(e)); setBusy(false) }
  }
  function field(key, label, props) {
    return h(Field, { label }, h(key === 'body' ? 'textarea' : 'input', {
      'data-position': key === 'date' ? undefined : key, className: key === 'body' ? 'mw-textarea' : 'mw-input', ...props,
      value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }),
    }))
  }
  return h(Modal, { title: record ? '编辑历史纪要' : '新增历史纪要', width: 780, initialFocus: title,
    onClose: busy ? null : close, footer: h(Fragment, null,
      h(Button, { disabled: busy, onClick: close }, '取消'),
      h(Button, { busy, tone: 'primary', onClick: save, disabled: !form.title.trim() || !form.date || !form.body.trim() }, '保存纪要')) },
    D({ ref: fields, className: 'mw-kb-form' },
      field('title', '会议名称', { ref: title }), field('date', '会议日期', { type: 'date' }),
      field('body', '纪要正文', { rows: 14 }), error && h(Notice, { tone: 'error' }, error)))
}

const KB_KINDS = { new: '可新增', duplicate: '完全重复', conflict: '同名同日', similar: '正文相同', invalid: '异常' }

function KnowledgeImport({ records, onClose, onDone }) {
  const [batch, setBatch] = useState(null)
  const [choices, setChoices] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  async function preview(files) {
    if (!files.length) return
    setBusy(true); setError(''); setBatch(null); setChoices([]); setFilter('')
    try {
      const rows = [], labels = [], issues = []
      for (const file of files) {
        let data
        try { data = JSON.parse((await file.text()).replace(/^\uFEFF/, '')) }
        catch { issues.push(file.name + ' 无法读取，请检查 JSON 格式。'); continue }
        if (!Array.isArray(data) || !data.length) { issues.push(file.name + ' 需要包含非空的纪要数组。'); continue }
        data.forEach((entry, i) => {
          const row = {}
          for (const k of ['title','date','body']) if (typeof entry?.[k] === 'string') row[k] = entry[k]
          rows.push(row)
          labels.push(file.name + ' · 第 ' + (i + 1) + ' 条')
        })
      }
      setError(issues.join(' '))
      if (!rows.length) return
      const result = await mwApi('knowledge.preview', { rows })
      setBatch({ ...result, rows, labels })
      setChoices(result.plan.map(item => item.kind === 'new' ? 'add' : 'skip'))
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }
  async function commit() {
    setBusy(true)
    try {
      onDone(await mwApi('knowledge.import', { rows: batch.rows, actions: choices, revision: batch.revision }))
    } catch (e) { setError(errorMessage(e)); setBusy(false) }
  }
  const count = choices.filter(v => v !== 'skip').length
  const updates = choices.filter(v => v === 'update').length
  return h(Modal, { title: '导入历史会议纪要', width: 900, onClose: busy ? null : onClose,
    footer: h(Fragment, null,
      Span({ className: 'mw-grow mw-muted' }, batch && ('新增 ' + (count - updates) + ' · 更新 ' + updates + ' · 跳过 ' + (choices.length - count))),
      h(Button, { onClick: onClose, disabled: busy }, '取消'),
      h(Button, { onClick: commit, tone: 'primary', busy, disabled: !count }, '导入 ' + count + ' 份')) },
    D({ className: 'mw-kb-form' },
      h(Field, { label: '选择一个或多个 JSON 文件', hint: '每个文件为数组，每条纪要需包含 title（会议名称）、date（日期）和 body（正文）。' },
        Inp({ type: 'file', multiple: true, accept: '.json,application/json', disabled: busy,
          onChange: e => { preview(Array.from(e.target.files)); e.target.value = '' } })),
      error && h(Notice, { tone: 'error' }, error),
      batch && D(null,
        D({ className: 'mw-row mw-row-wrap' },
          ...Object.entries({ '': '全部', ...KB_KINDS }).map(([kind, label]) =>
            Btn({ type: 'button', key: kind, className: 'mw-toolbtn' + (filter === kind ? ' mw-on' : ''),
              onClick: () => setFilter(kind) }, label + ' ' + batch.plan.filter(x => !kind || x.kind === kind).length)),
          Span({ className: 'mw-grow' }),
          h(Button, { size: 'sm', onClick: () => setChoices(batch.plan.map(() => 'skip')) }, '全部跳过'),
          h(Button, { size: 'sm', onClick: () => setChoices(batch.plan.map(x => x.kind === 'new' ? 'add' : 'skip')) }, '仅选新增')),
        D({ className: 'mw-kb-preview mw-scroll' }, ...batch.plan.map((item, i) => {
          if (filter && filter !== item.kind) return null
          const row = batch.rows[i]
          const old = item.target && records.find(r => r.id === item.target)
          return D({ className: 'mw-kb-import-row', key: i },
            h('details', null,
              h('summary', { title: batch.labels[i] }, (row.date || '日期缺失') + '　' + (row.title || '未命名')),
              D({ className: 'mw-xs mw-muted' }, batch.labels[i]),
              old && h('strong', null, '库中正文'), old && D({ className: 'mw-kb-text' }, old.body),
              h('strong', null, '待导入正文'), D({ className: 'mw-kb-text' }, row.body)),
            Span({ className: 'mw-xs' }, KB_KINDS[item.kind], item.message && D({ className: 'mw-muted' }, item.message)),
            Sel({ className: 'mw-select', value: choices[i], 'aria-label': '第 ' + (i + 1) + ' 条处理方式',
              disabled: busy || ['duplicate','invalid'].includes(item.kind),
              onChange: e => setChoices(choices.map((v, j) => i === j ? e.target.value : v)) },
              Opt({ value: 'skip' }, '跳过'), Opt({ value: 'add' }, item.kind === 'new' ? '新增' : '另存一份'),
              item.target && Opt({ value: 'update' }, '更新已有')))
        })))))
}

function CollectMinutes({ meeting, onFlush, notify }) {
  const [busy, setBusy] = useState(false)
  async function collect() {
    setBusy(true)
    try {
      const params = { id: meeting.id, expectedRevision: await onFlush() }
      let result = await mwApi('knowledge.collect', params)
      if (result.status === 'conflict') {
        if (!window.confirm('知识库中已有「' + result.title + '」（' + result.date + '）。是否用当前决议更新这份纪要？原版本将保留在本机。')) return
        result = await mwApi('knowledge.collect', { ...params, replaceId: result.id, revision: result.revision })
      }
      notify(result.status === 'duplicate' ? '知识库已收录相同纪要。' : '已收录到会议知识库。')
    } catch (e) { notify(errorMessage(e), 'error') }
    finally { setBusy(false) }
  }
  return h(Button, { size: 'sm', tone: 'ghost', busy, onClick: collect, title: '收录会议名称、日期和当前会议决议正文' },
    h(Icon, { name: 'book' }), '收录到知识库')
}


/* ---- 67-knowledge.js ---- */
function knowledgeResults(records, query, { from, to, mode, scope, order }) {
  const terms = [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))]
  const pattern = terms.length && new RegExp(terms.slice().sort((a,b) => b.length - a.length)
    .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi')
  const results = []
  for (const record of records) {
    if ((from && record.date < from) || (to && record.date > to)) continue
    const title = scope === 'body' ? '' : record.title
    const body = scope === 'title' ? '' : record.body
    const text = (title + '\n' + body).toLowerCase()
    if (terms.length && !terms[mode === 'any' ? 'some' : 'every'](term => text.includes(term))) continue
    const matches = value => pattern ? Array.from(value.matchAll(pattern), m => [m.index, m[0].length]) : []
    const heading = matches(title), content = matches(body)
    results.push({ record, heading, content, count: heading.length + content.length })
  }
  return results.sort((a, b) => {
    if (order === 'score' && a.count !== b.count) return b.count - a.count
    return a.record.date.localeCompare(b.record.date) * (order === 'asc' ? 1 : -1)
  })
}

function knowledgeText(value, hits, current, offset = 0) {
  if (!hits.length) return value
  const nodes = []
  let pos = 0
  hits.forEach(([index, length], i) => {
    nodes.push(value.slice(pos, index), h('mark', { key: i,
      className: current === i + offset ? 'mw-kb-hit' : undefined }, value.slice(index, index + length)))
    pos = index + length
  })
  nodes.push(value.slice(pos))
  return nodes
}

function KnowledgeDivider() {
  const handle = useRef(null)
  const [preferred, setPreferred] = useState(() => readViewSetting('knowledge.width', null))
  const [available, setAvailable] = useState(0)
  const [dragging, setDragging] = useState(false)
  useLayoutEffect(() => {
    const grid = handle.current.parentElement
    const measure = () => setAvailable(grid.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(grid)
    measure()
    return () => observer.disconnect()
  }, [])
  const min = 220
  const max = Math.max(min, available - 368)
  const initial = Math.max(260, Math.min(400, Math.round(available * 0.31)))
  const clamp = value => Math.round(Math.max(min, Math.min(max, value)))
  const width = clamp(preferred ?? initial)
  useLayoutEffect(() => {
    const grid = handle.current.parentElement
    grid.style.setProperty('--kb-width', width + 'px')
    return () => grid.style.removeProperty('--kb-width')
  }, [width])
  useEffect(() => {
    if (!dragging) writeViewSetting('knowledge.width', preferred)
  }, [preferred, dragging])
  return D({ ref: handle, className: 'mw-resizer mw-source-divider' + (dragging ? ' mw-dragging' : ''),
    role: 'separator', tabIndex: 0, 'aria-label': '调整纪要列表宽度', 'aria-orientation': 'vertical',
    'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': width,
    title: '拖动调整栏宽，双击恢复默认宽度',
    onPointerDown: e => {
      if (e.button !== 0 || !e.isPrimary) return
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      setDragging(true)
    },
    onPointerMove: e => {
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
      const grid = e.currentTarget.parentElement
      setPreferred(clamp(e.clientX - grid.getBoundingClientRect().left - grid.clientLeft - e.currentTarget.offsetWidth / 2))
    },
    onLostPointerCapture: () => setDragging(false),
    onDoubleClick: () => setPreferred(null),
    onKeyDown: e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
      e.preventDefault()
      setPreferred(clamp(width + (e.key === 'ArrowLeft' ? -20 : 20)))
    },
  })
}

function KnowledgeReader({ result, edit, remove, notify, back, compact, full, toggleFull }) {
  const { record, heading, content, count } = result
  const [zoom, setZoom] = useViewSetting('zoom.knowledge', 100)
  const [current, setCurrent] = useState(0)
  const scroll = useRef(null)
  useReadingPosition('knowledge.' + record.id, scroll, !count)
  function center() {
    const el = scroll.current
    const hit = el.querySelector('.mw-kb-hit')
    if (hit) el.scrollTop += hit.getBoundingClientRect().top - el.getBoundingClientRect().top - el.clientHeight / 3
  }
  useLayoutEffect(center, [current, result])
  function jump(step) {
    if (count === 1) center()
    else setCurrent(i => (i + count + step) % count)
  }
  async function copy() {
    try { await navigator.clipboard.writeText(record.body); notify('已复制纪要正文。') }
    catch { notify('复制失败，请选中正文后复制。', 'error') }
  }
  return D({ className: 'mw-kb-reader' },
    D({ className: 'mw-kb-tools mw-row mw-row-wrap' },
      compact && !full && h(IconButton, { icon: 'back', title: '返回纪要列表', onClick: back }),
      h(Button, { size: 'sm', tone: 'ghost', onClick: toggleFull,
        title: full ? '退出全屏阅读（Esc）' : '收起左栏，全屏阅读' },
        h(Icon, { name: full ? 'shrink' : 'expand' }), full ? '退出全屏' : '全屏阅读'),
      count > 0 && D({ className: 'mw-row' },
        Span({ className: 'mw-xs', role: 'status' }, (current + 1) + ' / ' + count),
        h(IconButton, { icon: 'chevronUp', title: '上一处', onClick: () => jump(-1) }),
        h(IconButton, { icon: 'chevronDown', title: '下一处', onClick: () => jump(1) })),
      Span({ className: 'mw-grow' }),
      h(ViewZoom, { label: '知识库正文', value: zoom, onChange: setZoom }),
      h(IconButton, { title: '复制正文', icon: 'copy', onClick: copy }),
      h(IconButton, { title: '编辑纪要', icon: 'edit', onClick: edit }),
      h(IconButton, { title: '删除纪要', icon: 'trash', onClick: remove })),
    D({ className: 'mw-scroll mw-kb-paper', ref: scroll },
      h('article', { style: { zoom: zoom / 100 } },
        h('h2', null, knowledgeText(record.title, heading, current)),
        D({ className: 'mw-muted mw-small' }, record.date + '　·　' + record.body.replace(/\s/g, '').length + ' 字'),
        D({ className: 'mw-kb-text' }, knowledgeText(record.body, content, current, heading.length)))))
}

const KB_DEFAULTS = { from: '', to: '', mode: 'all', scope: 'both', order: 'desc' }

function KnowledgeView({ notify }) {
  const shell = useRef(null)
  const width = usePanelWidth(shell)
  const compact = width > 0 && width < 720
  const [reading, setReading] = useViewSetting('knowledge.reading', false)
  const [lib, setLib] = useState(null)
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null)
  const [selected, select] = useViewSetting('knowledge.selection', '')
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(KB_DEFAULTS)
  const [expanded, setExpanded] = useState(false)
  const [reload, refresh] = useState(0)
  useEffect(() => {
    let active = true
    setError('')
    mwApi('knowledge.list').then(value => { if (active) setLib(value) })
      .catch(e => { if (active) setError(errorMessage(e)) })
    return () => { active = false }
  }, [reload])
  const results = useMemo(() => knowledgeResults(lib?.records || [], query, filters), [lib, query, filters])
  const result = results.find(x => x.record.id === selected) || results[0]
  const active = result?.record
  const list = useRef(null)
  const [full, setFull] = useState(false)
  const position = useRef(null)
  const toggleFull = useCallback(() => {
    // Keep the same part of a long document in view when lines reflow.
    const paper = shell.current.querySelector('.mw-kb-paper')
    if (paper) position.current = { paper, ratio: paper.scrollTop / paper.scrollHeight }
    setFull(value => !value)
  }, [])
  useLayoutEffect(() => {
    if (!position.current) return
    const { paper, ratio } = position.current
    paper.scrollTop = ratio * paper.scrollHeight
    position.current = null
  }, [full])
  useEffect(() => {
    if (!full || dialog) return
    function exit(event) {
      if (event.key === 'Escape' && !event.isComposing && !event.defaultPrevented) toggleFull()
    }
    document.addEventListener('keydown', exit)
    return () => document.removeEventListener('keydown', exit)
  }, [full, dialog, toggleFull])
  useLayoutEffect(() => {
    const el = list.current?.querySelector('[aria-current=true]')
    if (el) el.scrollIntoView({ block: 'nearest' })
  }, [active?.id, compact, reading, lib])
  function reset() { setQuery(''); setFilters(KB_DEFAULTS) }
  function done(value) {
    setDialog(null); setLib(value); setError('')
    if (value.selected) { select(value.selected); reset(); setReading(true) }
    notify(value.count ? '已导入 ' + value.count + ' 份纪要。' : '纪要已保存。')
  }
  async function remove() {
    if (!window.confirm('从知识库删除「' + active.title + '」（' + active.date + '）？此操作无法在界面中撤销，不影响原会议。')) return
    try {
      setLib(await mwApi('knowledge.delete', { revision: lib.revision, id: active.id }))
      setFull(false); select(''); setReading(false); notify('已从知识库删除。')
    } catch (e) { setError(errorMessage(e)) }
  }
  function control(key, label, options) {
    const props = { 'aria-label': label, title: label, value: filters[key],
      onChange: e => { setFilters({ ...filters, [key]: e.target.value }); setReading(false) } }
    return options ? Sel({ ...props, className: 'mw-select' }, ...Object.entries(options).map(([value, text]) =>
      Opt({ key: value, value }, text))) : Inp({ ...props, type: 'date', className: 'mw-input' })
  }
  const filtered = query.trim() || Object.keys(KB_DEFAULTS).some(k => filters[k] !== KB_DEFAULTS[k])
  const hits = results.reduce((sum, row) => sum + row.count, 0)
  return D({ className: full ? 'mw-kb mw-kb-full' : 'mw-kb', ref: shell },
    D({ className: 'mw-kb-head mw-row mw-row-wrap' },
      h('h1', { className: 'mw-page-title' }, '会议知识库'),
      Span({ className: 'mw-muted mw-small mw-grow' }, lib && lib.records.length + ' 份纪要'),
      h(IconButton, { icon: 'refresh', title: '刷新知识库', onClick: () => refresh(i => i + 1) }),
      h(Button, { disabled: !lib, onClick: () => setDialog('import') }, h(Icon, { name: 'upload' }), '导入 JSON'),
      h(Button, { disabled: !lib, tone: 'primary', onClick: () => setDialog('new') }, h(Icon, { name: 'plus' }), '新增纪要')),
    error && h(Notice, { tone: 'error' }, error),
    lib && D({ className: 'mw-kb-filters mw-row mw-row-wrap' },
      D({ className: 'mw-kb-search' }, h(Icon, { name: 'search' }),
        Inp({ type: 'search', className: 'mw-input', 'aria-label': '搜索会议知识库', placeholder: '搜索会议名称、正文，多个关键词用空格分隔',
          value: query, onChange: e => { setQuery(e.target.value); setReading(false) } })),
      control('order', '排序', { desc: '日期从新到旧', asc: '日期从旧到新', score: '匹配次数优先' }),
      Btn({ type: 'button', className: 'mw-btn', 'aria-expanded': expanded, onClick: () => setExpanded(!expanded) },
        h(Icon, { name: 'filter' }), expanded ? '收起筛选' : '筛选'),
      filtered && h(Button, { tone: 'ghost', onClick: reset }, '清空'),
      expanded && D({ className: 'mw-row mw-row-wrap', style: { width: '100%' } },
        control('scope', '搜索范围', { both: '名称和正文', title: '仅名称', body: '仅正文' }),
        control('mode', '多关键词', { all: '同时包含', any: '包含任意一个' }),
        control('from', '开始日期'), '至', control('to', '结束日期'),
        filters.from && filters.to && filters.from > filters.to && Span(null, '开始日期应早于或等于结束日期'))),
    !lib && !error && h(Spinner),
    lib && !lib.records.length && h(EmptyState, { title: '还没有历史纪要' }, '导入 JSON 文件，或从会议纪要输出页面收录正式纪要。'),
    lib?.records.length > 0 && D({ className: 'mw-kb-grid' },
      (!compact || !reading || !active) && D({ className: 'mw-kb-list' },
        D({ className: 'mw-kb-tools mw-small mw-muted' }, results.length + ' 份纪要' + (query.trim() ? ' · ' + hits + ' 处匹配' : '')),
        D({ className: 'mw-scroll', ref: list }, ...results.map(({ record, content, count, heading }) => {
          const start = Math.max(0, (content[0]?.[0] || 0) - 22)
          const excerpt = record.body.slice(start, start + 105)
          const marks = content.filter(([pos]) => pos >= start && pos < start + 105).map(([pos, len]) => [pos - start, len])
          return Btn({ type: 'button', key: record.id, className: 'mw-kb-row', 'aria-current': record === active,
            onClick: () => { select(record.id); setReading(true) } },
            D({ className: 'mw-row mw-xs mw-muted' }, Span({ className: 'mw-grow' }, record.date), count > 0 && Span(null, count + ' 处')),
            h('strong', null, knowledgeText(record.title, heading)),
            D({ className: 'mw-small mw-muted' }, start > 0 && '…', knowledgeText(excerpt, marks)))
        }))),
      !compact && active && h(KnowledgeDivider),
      !active ? h(EmptyState, { title: '没有匹配的纪要', action: h(Button, { onClick: reset }, '清空搜索条件') }) :
        (full || !compact || reading) && h(KnowledgeReader, { key: JSON.stringify([active.id, query, filters.scope, filters.mode]),
          result, notify, compact, full, toggleFull, back: () => setReading(false), edit: () => setDialog(active), remove })),
    dialog === 'import' ? h(KnowledgeImport, { records: lib.records, onClose: () => setDialog(null), onDone: done }) :
      dialog && h(KnowledgeEdit, { record: dialog === 'new' ? null : dialog, revision: lib.revision, onClose: () => setDialog(null), onDone: done }))
}


/* ---- 69-import.js ---- */
function addDaysToDateString(value, days) {
  const d = new Date(`${value}T00:00:00`)
  d.setDate(d.getDate() + days)
  return localDateStr(d)
}

function occurrenceKey(o) { return `${o.uid}|${o.occurrenceId}` }

const IMPORT_STATES = {
  new: ['可导入', 'green'], changed: ['有变更', 'orange'],
  imported: ['已导入', 'gray'], cancelled: ['已取消', 'gray'],
}

function importTime(item) {
  const end = item.endDate && item.endDate !== item.startDate ? fmtShortDate(item.endDate) : ''
  if (item.allDay) return end ? '全天至 ' + end : '全天'
  return [item.startTime || '时间待定', [end, item.endTime].filter(Boolean).join(' ')].filter(Boolean).join('–')
}

function CalendarChanges({ item }) {
  if (!item.changes?.length) return D({ className: 'mw-small mw-muted' }, '该日程已恢复。')
  return D({ className: 'mw-change-list' }, item.changes.map(c =>
    D({ key: c.field }, Span({ className: 'mw-muted' }, c.label),
      h('del', null, c.from || '空'), Span(null, '→'), Span(null, c.to || '空'))))
}

function ImportTitle({ item }) {
  const title = item.title || '未命名会议'
  return Span({ className: 'mw-import-text' },
    h('strong', { title }, title),
    item.location && Span({ className: 'mw-import-meta', title: item.location }, item.location),
    item.recurring && Span({ className: 'mw-small mw-muted' }, '周期会议'))
}

function ImportRow({ item, checked, onCheck, onUpdate, onOpen, disabled }) {
  const [label, tone] = IMPORT_STATES[item.importStatus]
  const title = item.title || '未命名会议'
  const selectable = item.importStatus === 'new'
  return D({ className: 'mw-import-row', 'data-checked': checked },
    h(selectable ? 'label' : 'div', { className: 'mw-import-main' },
      selectable ? Inp({ type: 'checkbox', checked, disabled, 'aria-label': '选择 ' + title,
        onChange: e => onCheck(e.target.checked) }) : Span({ className: 'mw-import-marker' },
        h(Icon, { name: item.importStatus === 'changed' ? 'refresh' : item.cancelled ? 'close' : 'check', size: 14 })),
      Span({ className: 'mw-import-time' }, importTime(item)),
      h(ImportTitle, { item })),
    D({ className: 'mw-import-actions' },
      h(Badge, { tone }, label),
      item.importStatus === 'changed' && h(Button, { size: 'sm', onClick: onUpdate, disabled }, '核对变更'),
      item.existingMeetingId && h(Button, { size: 'sm', tone: 'ghost', disabled, onClick: () => onOpen(item.existingMeetingId, 'info') },
        '打开', h(Icon, { name: 'chevronRight', size: 13 }))),
    item.description && h('details', { className: 'mw-import-description' },
      h('summary', null, '日程说明'), D({ className: 'mw-wrap' }, item.description)))
}

function ImportView({ coremail, onRefreshSummaries, onOpenMeeting, onGo, initialIcs }) {
  const today = localDateStr()
  const [source, setSource] = useState(initialIcs || !coremail?.hasSecret ? 'ics-file' : 'coremail')
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(() => addDaysToDateString(today, (Number(coremail?.defaultRangeDays) || 30) - 1))
  const [file, setFile] = useState(initialIcs || null)
  const [pasted, setPasted] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState(null)
  const [selected, setSelected] = useState(new Set())
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [review, setReview] = useState(null)
  const fileInput = useRef(null)
  const page = useRef(null)
  const isFile = source === 'ics-file'
  const invalid = !from || !to || from > to
  const items = preview?.occurrences || []
  const validation = preview?.validation
  const search = query.trim().toLowerCase()
  const matches = items.filter(o => !search || [o.title, o.location].some(v => v?.toLowerCase().includes(search)))
  const visible = matches.filter(o => status === 'all' || o.importStatus === status)
  const available = visible.filter(o => o.importStatus === 'new')
  const chosen = items.filter(o => selected.has(occurrenceKey(o)) && o.importStatus === 'new')
  const hidden = chosen.length - available.filter(o => selected.has(occurrenceKey(o))).length
  const days = new Map()
  for (const item of visible) {
    if (!days.has(item.startDate)) days.set(item.startDate, [])
    days.get(item.startDate).push(item)
  }
  function reset() {
    setFeedback(''); setPreview(null); setSelected(new Set()); setError(''); setQuery(''); setStatus('all')
  }
  function range(start, end) {
    if (start === from && end === to) return
    setFrom(start); setTo(end); reset()
  }
  function check(list, value) {
    setSelected(prev => {
      const next = new Set(prev)
      for (const o of list) {
        if (value) next.add(occurrenceKey(o))
        else next.delete(occurrenceKey(o))
      }
      return next
    })
  }
  async function read(input = file) {
    if (busy || invalid) return
    reset()
    setBusy('read')
    try {
      let value
      if (isFile) {
        if (!input) throw new Error('请选择 ICS 文件或粘贴日历文本。')
        const text = input instanceof File ? await readFileAsText(input) : input.text
        if (!text?.trim()) throw new Error('日历内容为空，请重新选择文件或粘贴文本。')
        value = await mwApi('ics.preview', { icsText: text, fileName: input.name, from, to })
      } else value = await mwApi('coremail.fetch', { from, to, query: '' })
      setPreview(value)
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy('') }
  }
  function chooseFile(input) {
    if (!input || busy) return
    reset()
    setFile(input)
    if (!invalid) void read(input)
  }
  useEffect(() => { if (initialIcs?.text) void read(initialIcs) }, [])
  async function commit() {
    if (busy || !review) return
    const change = review.change
    const list = change ? [change] : chosen
    if (!list.length) return
    setFeedback('')
    setBusy('commit')
    setError('')
    try {
      const result = await mwApi('import.commit', {
        occurrences: list, selectedKeys: list.map(occurrenceKey), sourceKind: source, applyChanges: !!change,
      })
      const imported = new Map([...result.created, ...result.updated].map(m => [m.key, m.id]))
      for (const skipped of result.skipped) {
        if (skipped.reason === 'already_imported') imported.set(skipped.key, skipped.meetingId)
      }
      setPreview(prev => ({ ...prev, occurrences: prev.occurrences.map(o => {
        const id = imported.get(occurrenceKey(o))
        return id ? { ...o, importStatus: 'imported', existingMeetingId: id, changes: [] } : o
      }) }))
      if (!change) setSelected(new Set())
      const kept = result.updated[0]?.manualProtected || []
      if (change && result.updated.length) {
        setFeedback(kept.length ? '已更新日历，保留手动修改的字段：' + kept.map(c => c.label).join('、') : '已更新会议，原始记录和纪要已保留。')
      } else if (!change && result.created.length) setFeedback('已导入 ' + result.created.length + ' 场会议。')
      if (result.skipped.length) setError(result.skipped.length + ' 条日程状态已变化，已跳过。请重新读取后核对。')
      try { await onRefreshSummaries() }
      catch { setError('导入操作已完成，会议列表刷新失败。请重新打开工作台查看。') }
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy(''); setReview(null); page.current?.scrollTo({ top: 0 }) }
  }
  const openSettings = () => onGo('settings', { section: 'coremail' })
  const connection = !coremail?.hasSecret ? '尚未配置连接' : coremail.lastTest?.ok ? '最近连接测试成功' :
    coremail.lastTest?.at ? '最近连接测试失败' : '已保存凭据，尚未测试'
  const action = (name, icon, onClick, primary = false) => h(Button, {
    size: 'sm', disabled: !!busy, tone: primary ? 'primary' : '', onClick,
  }, h(Icon, { name: icon }), name)
  const readButton = h(Button, { tone: 'primary', busy: busy === 'read', disabled: !!busy || invalid,
    onClick: () => read() }, !busy && h(Icon, { name: 'refresh' }),
    isFile ? '重新解析' : preview ? '重新读取' : '读取日历')
  return D({ className: 'mw-import' },
    D({ className: 'mw-import-scroll mw-scroll', ref: page },
      D({ className: 'mw-import-inner' },
        D({ className: 'mw-page-head' },
          D({ className: 'mw-grow' }, h('h1', { className: 'mw-page-title' }, '日历导入'),
            P({ className: 'mw-page-sub' }, '先预览日程，确认后只导入勾选的会议。')),
          h(Button, { size: 'sm', tone: 'ghost', disabled: !!busy, onClick: openSettings }, h(Icon, { name: 'settings' }), '连接设置')),
        D({ className: 'mw-import-setup' },
          D({ className: 'mw-row mw-row-wrap' },
            D({ className: 'mw-import-switch', role: 'group', 'aria-label': '日历来源' },
              ...[['coremail', 'Coremail', 'calendar'], ['ics-file', 'ICS 文件', 'upload']].map(([id, label, icon]) =>
                Btn({ key: id, type: 'button', disabled: !!busy, 'aria-pressed': id === source,
                  onClick: () => { if (id !== source) { reset(); setSource(id) } } }, h(Icon, { name: icon }), label))),
            !isFile && Span({ className: 'mw-connection', title: coremail?.lastTest?.message },
              h(Icon, { name: coremail?.lastTest?.ok ? 'check' : 'info' }), connection)),
          D({ className: 'mw-import-range' },
            D({ className: 'mw-import-dates' },
              Inp({ type: 'date', className: 'mw-input', 'aria-label': '开始日期', disabled: !!busy, value: from, onChange: e => range(e.target.value, to) }),
              Span({ className: 'mw-muted' }, '至'),
              Inp({ type: 'date', className: 'mw-input', 'aria-label': '结束日期', disabled: !!busy, value: to, onChange: e => range(from, e.target.value) })),
            D({ className: 'mw-row mw-gap4' }, ...[1, 7, 30].map(n =>
              Btn({ key: n, type: 'button', disabled: !!busy, className: 'mw-btn mw-btn-sm mw-btn-ghost',
                'aria-pressed': from === today && to === addDaysToDateString(today, n - 1),
                onClick: () => range(today, addDaysToDateString(today, n - 1)) }, n === 1 ? '今天' : '未来 ' + n + ' 天'))),
            !isFile && coremail?.hasSecret && readButton),
          invalid && D({ role: 'alert', className: 'mw-range-error' }, !from || !to ? '请补全起止日期。' : '开始日期不能晚于结束日期。'),
          !isFile && !coremail?.hasSecret && D({ className: 'mw-import-connect' },
            Span({ className: 'mw-grow' }, '请先连接 Coremail 或 CalDAV 日历，也可直接使用 ICS 文件。'),
            action('配置连接', 'settings', openSettings, true)),
          isFile && D({ className: 'mw-import-file', 'data-drag': dragging, 'data-loaded': !!file,
            onDragOver: e => { e.preventDefault(); if (!busy) setDragging(true) },
            onDragLeave: e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false) },
            onDrop: e => {
              e.preventDefault(); setDragging(false)
              if (busy) return
              if (e.dataTransfer.files.length !== 1) { setError('请每次拖入一个 ICS 文件。'); return }
              chooseFile(e.dataTransfer.files[0])
            } },
            Inp({ type: 'file', ref: fileInput, accept: '.ics,text/calendar', hidden: true,
              onChange: e => { const input = e.target.files?.[0]; e.target.value = ''; chooseFile(input) } }),
            D({ className: 'mw-import-filename' }, h(Icon, { name: 'calendar', size: file ? 17 : 26 }),
              Span({ className: 'mw-ellipsis', title: file?.name }, file?.name || '拖入 .ics 文件，或选择本地文件')),
            D({ className: 'mw-row mw-row-wrap' },
              action(file ? '更换文件' : '选择文件', 'upload', () => fileInput.current.click(), !file),
              action('粘贴文本', 'edit', () => setPasted(typeof file?.text === 'string' ? file.text : '')),
              file && readButton))),
        feedback && D({ className: 'mw-notice mw-row', role: 'status' }, h(Icon, { name: 'check' }),
          Span({ className: 'mw-grow' }, feedback), h(IconButton, { icon: 'close', title: '关闭提示', onClick: () => setFeedback('') })),
        error && D({ className: 'mw-notice error', role: 'alert' }, error),
        busy === 'read' && D({ className: 'mw-import-empty', role: 'status' }, h(Spinner), '正在读取并核对日程…'),
        !preview && !busy && !error && !isFile && coremail?.hasSecret &&
          D({ className: 'mw-import-empty' }, h(Icon, { name: 'calendar', size: 28 }), '选择日期范围，点击「读取日历」预览日程。'),
        preview && D({ className: 'mw-import-results' },
          D({ className: 'mw-row mw-row-wrap' }, h('h2', null, '日程预览'),
            Span({ className: 'mw-small mw-muted', role: 'status' },
              (validation ? '原始事件 ' + validation.returned + ' 条 · 解析 ' + validation.parsed + ' 条 · ' : '') + '范围内 ' + items.length + ' 场')),
          validation && !validation.ok && h(Notice, { tone: 'warn' }, validation.message),
          items.length ? h(Fragment, null,
            D({ className: 'mw-import-filters' },
              D({ className: 'mw-row mw-row-wrap mw-gap4' }, ...[['all', '全部'], ...Object.entries(IMPORT_STATES).map(([k, v]) => [k, v[0]])].map(([key, label]) =>
                Btn({ type: 'button', key, className: 'mw-btn mw-btn-sm mw-btn-ghost', 'aria-pressed': key === status,
                  onClick: () => setStatus(key) }, label, ' ', key === 'all' ? matches.length : matches.filter(o => o.importStatus === key).length))),
              D({ className: 'mw-import-search' }, h(Icon, { name: 'search' }),
                Inp({ type: 'search', className: 'mw-input', 'aria-label': '搜索日程', placeholder: '搜索会议或地点', value: query, onChange: e => setQuery(e.target.value) }))),
            ...[...days].map(([day, events]) => D({ key: day, className: 'mw-import-day' },
              D({ className: 'mw-import-day-title' }, fmtDateCN(day, true), Span(null, events.length + ' 场')),
              ...events.map(item => h(ImportRow, { key: occurrenceKey(item), item, checked: selected.has(occurrenceKey(item)),
                disabled: !!busy, onCheck: value => check([item], value), onUpdate: () => setReview({ change: item }), onOpen: onOpenMeeting })))),
            !visible.length && D({ className: 'mw-import-empty' }, '没有符合筛选条件的日程',
              h(Button, { size: 'sm', onClick: () => { setQuery(''); setStatus('all') } }, '重置筛选'))) :
            D({ className: 'mw-import-empty' }, '所选日期范围内没有日程，请调整日期后重新读取。')))),
    preview && items.length > 0 && D({ className: 'mw-import-footer' },
      D({ className: 'mw-import-inner mw-row mw-row-wrap' },
        h(Button, { size: 'sm', disabled: !!busy || !available.length, onClick: () => check(available, true) }, '全选当前可导入'),
        h(Button, { size: 'sm', tone: 'ghost', disabled: !!busy || !chosen.length, onClick: () => setSelected(new Set()) }, '清空选择'),
        Span({ className: 'mw-grow' }),
        Span({ className: 'mw-small mw-muted', role: 'status' }, '已选 ' + chosen.length + ' 场' + (hidden ? '，其中 ' + hidden + ' 场不在当前结果中' : '')),
        h(Button, { tone: 'primary', disabled: !chosen.length || !!busy, onClick: () => setReview({}) }, '核对并导入', h(Icon, { name: 'chevronRight' })))),
    pasted !== null && h(Modal, { title: '粘贴 ICS 文本', width: 560, onClose: () => setPasted(null),
      footer: h(Button, { tone: 'primary', disabled: !pasted.trim(), onClick: () => {
        chooseFile({ text: pasted, name: '粘贴的 ICS 文本' }); setPasted(null)
      } }, invalid ? '使用文本' : '预览日程') },
      TA({ autoFocus: true, className: 'mw-textarea mw-mono', rows: 10, 'aria-label': 'ICS 文本', placeholder: 'BEGIN:VCALENDAR',
        value: pasted, onChange: e => setPasted(e.target.value) })),
    review && h(Modal, { title: review.change ? '核对日历变更' : '确认导入 ' + chosen.length + ' 场会议', width: 540,
      onClose: busy ? undefined : () => setReview(null),
      footer: D({ className: 'mw-row' },
        h(Button, { disabled: !!busy, onClick: () => setReview(null) }, '取消'),
        h(Button, { tone: 'primary', busy: busy === 'commit', onClick: commit }, review.change ? '应用变更' : '确认导入')) },
      validation && !validation.ok && h(Notice, { tone: 'warn' }, validation.message),
      review.change ? D({ className: 'mw-import-review' },
        h('strong', null, review.change.existingTitle || review.change.title),
        h(CalendarChanges, { item: review.change }),
        Span({ className: 'mw-small mw-muted' }, '仅更新未手动修改的字段，会议记录、纪要和个人跟进保持不变。')) :
        chosen.map(o => D({ key: occurrenceKey(o), className: 'mw-import-review' },
          h(ImportTitle, { item: o }),
          Span({ className: 'mw-small mw-muted' }, [fmtDateCN(o.startDate, true), importTime(o)].filter(Boolean).join(' · '))))))
}


/* ---- 70-settings-import.js ---- */
const SETTINGS_SECTIONS = [
  ['coremail', 'Coremail 连接', 'calendar', '连接'],
  ['publication', '默认发布信息', 'followup', '发布'],
  ['ai', 'AI 写作偏好', 'sparkles', 'AI 写作'],
  ['template', 'Word 模板', 'copy', '模板'],
  ['data', '数据、快照与导出', 'folder', '数据与快照'],
]

function SettingsGroup({ title, hint, action, children }) {
  return h('section', { className: 'mw-pref-group' },
    D({ className: 'mw-pref-line' },
      D({ className: 'mw-grow' }, h('h3', null, title), hint && h('p', null, hint)), action),
    children)
}

function SettingsView({ workspace, templates, models, coremail, defaults, dataDir, loadWarnings, updateWorkspace, refreshData, initialSection, leaveRef }) {
  const [section, setSection] = useState(() => SETTINGS_SECTIONS.some(([id]) => id === initialSection) ? initialSection : 'coremail')
  const [drafts, setDrafts] = useState({})
  const [rewriteMode, setRewriteMode] = useState('polish')
  const [busy, setBusy] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [manual, setManual] = useState(coremail.provider === 'ics-url' && coremail.hasSecret)
  const upload = useRef(null)
  const scroll = useRef(null)
  const settings = workspace.settings
  const ai = settings.ai
  const saved = {
    coremail: {
      provider: coremail.provider, serverUrl: coremail.serverUrl || '', calendarUrl: coremail.calendarUrl || '',
      account: coremail.account || '', authType: coremail.authType, defaultRangeDays: String(coremail.defaultRangeDays || 30), secret: '',
    },
    publication: settings.defaultPublication,
    ai: { ...ai, apiKey: '' },
    data: { exportDir: settings.exportDir || '' },
  }
  const draft = drafts[section] || saved[section]
  const dirty = !!drafts[section]
  const pending = Object.keys(drafts).length > 0
  useLayoutEffect(() => {
    leaveRef.current = busy ? 'busy' : pending ? 'dirty' : ''
    return () => { leaveRef.current = '' }
  }, [busy, pending, leaveRef])
  function edit(patch) {
    setFeedback(null)
    setDrafts(prev => {
      const next = { ...prev }
      const value = { ...(prev[section] || saved[section]), ...patch }
      if (Object.keys(value).some(k => value[k] !== saved[section][k])) next[section] = value
      else delete next[section]
      return next
    })
  }
  function discard() {
    setDrafts(prev => { const next = { ...prev }; delete next[section]; return next })
    setFeedback(null)
  }
  async function run(name, action) {
    if (busy) return
    setBusy(name); setFeedback(null)
    try {
      const message = await action()
      if (message) setFeedback({ message })
    } catch (e) { setFeedback({ error: true, message: errorMessage(e) }) }
    finally { setBusy('') }
  }
  function ask(title, message, label, action, danger = false) {
    setConfirm({ title, message, label, action, danger })
  }
  const button = (label, onClick, tone = '', op = '', disabled = false, icon) =>
    h(Button, { onClick, tone, busy: !!op && busy === op, disabled: !!busy || disabled },
      icon && h(Icon, { name: icon }), label)
  const group = (title, hint, action, ...children) => h(SettingsGroup, { title, hint, action }, ...children)
  const grid = (...children) => D({ className: 'mw-grid2' }, ...children)
  const line = (...children) => D({ className: 'mw-pref-line' }, ...children)
  const field = (key, label, placeholder = '', attrs = {}) =>
    h(Field, { label }, h(attrs.rows ? 'textarea' : 'input', {
      className: attrs.rows ? 'mw-textarea' : 'mw-input', 'aria-label': label, value: draft[key] ?? '', placeholder,
      onChange: e => edit({ [key]: e.target.value }), ...attrs,
    }))
  const select = (key, label, options, change, disabled) =>
    h(Field, { label }, h('select', { className: 'mw-select', value: draft[key], disabled, 'aria-label': label,
      onChange: e => change ? change(e.target.value) : edit({ [key]: e.target.value }) },
      options.map(([value, text]) => h('option', { key: value, value }, text))))
  const cancel = () => dirty && button('撤销修改', discard, 'ghost')
  const status = feedback && D({ role: feedback.error ? 'alert' : 'status', className: 'mw-pref-feedback' },
    h(Icon, { name: feedback.error ? 'warning' : 'check' }), Span(null, feedback.message))
  function saveDefaults() {
    return run('save', async () => {
      if (section === 'ai' && Object.keys(defaults?.rewritePrompts || {}).some(k => !draft.rewritePrompts?.[k]?.trim()))
        throw new Error('会议决议编辑提示词不能为空，请填写内容或恢复默认。')
      const { apiKey, ...preferences } = draft
      const custom = section === 'ai' && draft.customEnabled
      if (custom && !draft.customModel.trim()) throw new Error('请填写模型 ID。')
      const patch = section === 'publication' ? { defaultPublication: draft } : section === 'data' ?
        { exportDir: draft.exportDir.trim() } :
        { ai: preferences }
      await updateWorkspace(ws => ({ ...ws, settings: { ...ws.settings, ...patch } }), custom ? apiKey : undefined)
      discard()
      return '已保存修改'
    })
  }
  function connection() {
    const last = coremail.lastTest
    const configured = coremail.hasSecret
    const caldav = draft.provider === 'caldav'
    const token = manual && draft.authType === 'bearer'
    const changed = ['account','provider','authType','serverUrl','calendarUrl'].some(k => draft[k] !== saved.coremail[k])
    const needsSecret = !manual || !configured || changed
    const switchMode = value => {
      if (manual === value) return
      const change = () => { discard(); setManual(value) }
      if (dirty) ask('切换连接方式？', '当前未保存的连接信息会被清空。', '切换', change)
      else change()
    }
    async function test() {
      try {
        const { test } = await mwApi('coremail.test')
        return test.message
      } finally { await refreshData() }
    }
    const disconnect = () => ask('断开 Coremail 连接？', '将删除已保存的密码或令牌，保留账号、服务地址和已导入的会议。', '断开连接',
      () => run('disconnect', async () => {
        await mwApi('coremail.save', { disconnect: true })
        discard(); await refreshData()
        return '已断开连接并清除凭据'
      }), true)
    function connect(verify) {
      return run(!manual ? 'discover' : verify ? 'verify' : 'save', async () => {
        const account = draft.account.trim()
        if (!manual) {
          await mwApi('coremail.discover', { account, secret: draft.secret })
          discard(); await refreshData()
          return '已验证并保存默认日历'
        }
        if (!draft.serverUrl.trim()) throw new Error('请填写服务地址。')
        const days = Number(draft.defaultRangeDays)
        if (!Number.isInteger(days) || days < 1 || days > 365) throw new Error('查询范围应为 1 到 365 之间的整数。')
        if (configured && changed && !draft.secret) throw new Error('连接信息已变更，请重新输入密码或令牌。')
        await mwApi('coremail.save', { ...draft, account, calendarUrl: caldav ? draft.calendarUrl : '' })
        discard()
        if (verify) return test()
        await refreshData()
        return '配置已保存，尚未测试连接'
      })
    }
    const canConnect = manual ? !!draft.serverUrl.trim() && (!needsSecret || !!draft.secret) : !!draft.account.trim() && !!draft.secret
    const account = field('account', '邮箱账号', 'name@example.com', { autoComplete: 'username', type: manual ? 'text' : 'email' })
    const secret = field('secret', token ? '授权令牌' : manual ? '密码或专用密码' : '客户端专用密码',
      !needsSecret ? '已安全保存，留空保持不变' : token ? '输入 Bearer 令牌' : '输入邮箱客户端专用密码',
      { type: 'password', autoComplete: 'off', onKeyDown: e => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing && canConnect && dirty) void connect(true)
      } })
    return h(React.Fragment, null,
      configured && group(coremail.account || '已保存的连接',
        [coremail.provider === 'ics-url' ? 'ICS 订阅' : 'CalDAV', coremail.serverUrl?.split('/')[2],
          last?.at && '上次测试 ' + fmtDateTime(last.at)].filter(Boolean).join(' · '),
        h(Badge, { tone: last?.ok ? 'green' : last ? 'red' : 'gray' }, last?.ok ? '测试通过' : last ? '测试失败' : '尚未测试'),
        last && !last.ok && !feedback && h(Notice, { tone: 'error' }, last.message),
        line(button('测试已保存连接', () => run('test', test), '', 'test', dirty, 'refresh'),
          button('断开连接', disconnect, 'ghost', 'disconnect', dirty))),
      group(configured ? '更改连接' : '连接日历', '连接后可在「日历导入」中预览并选择会议。',
        D({ className: 'mw-import-switch' }, ...[false, true].map(value =>
          Btn({ type: 'button', 'aria-pressed': manual === value, onClick: () => switchMode(value) }, value ? '手动配置' : '自动发现'))),
        manual && grid(select('provider', '接入方式', [['caldav','CalDAV'],['ics-url','ICS 订阅（只读）']]),
          select('authType', '授权方式', [['basic','Basic · 账号和密码'],['bearer','Bearer · 授权令牌']])),
        manual && field('serverUrl', caldav ? '服务地址' : 'ICS 订阅地址', caldav ? 'https://mail.example.com/dav/' : 'https://example.com/calendar.ics'),
        manual && caldav && field('calendarUrl', '日历集合地址（可选）', '与服务地址不同时填写，读取时优先使用'),
        grid(account, secret),
        manual && configured && changed && !draft.secret && h('p', null, '更改账号、地址或授权方式后，请重新输入密码或令牌。'),
        manual && field('defaultRangeDays', '默认查询天数', '1 – 365', { type: 'number', min: 1, max: 365 }),
        h('p', null, !manual ? '验证默认日历可读取后才会保存连接。' : '保存并测试会先写入配置，测试失败时仍保留新配置。',
          '密码和令牌仅存入 DSH 凭据存储。'),
        coremail.credentialWritable === false && needsSecret && h(Notice, { tone: 'warn' }, '当前环境无法写入凭据，仍可导入本地 ICS 文件。'),
        line(cancel(), manual && button('保存配置', () => connect(false), '', 'save', !dirty || (configured && changed && !draft.secret)),
          button(!manual ? '自动发现并连接' : '保存并测试', () => connect(true), 'primary', manual ? 'verify' : 'discover', !dirty || !canConnect))))
  }
  function publication() {
    return h(React.Fragment, null,
      group('收件范围', '仅用于新生成的纪要，单场会议可另行修改。', null,
        grid(field('to', '主送', '与会人员'), field('cc', '抄送', '可留空'))),
      group('发布与签发', null, null,
        grid(field('department', '发布部门'), field('classification', '密级'),
          field('recorder', '记录人', '可留空'), field('signer', '审核 / 签发人', '可留空'))))
  }
  function writing() {
    const list = models?.models || []
    const current = list.find(m => m.provider === draft.provider && m.model === draft.model)
    const key = m => m.provider && m.model ? m.provider + '||' + m.model : ''
    const efforts = current?.reasoningEfforts || []
    const modelSelect = h(Field, { label: '纪要整理模型' },
      h('select', { className: 'mw-select', value: draft.customEnabled ? 'custom' : key(draft), onChange: e => {
        if (e.target.value === 'custom') return edit({ customEnabled: true })
        const m = list.find(item => key(item) === e.target.value)
        edit({ customEnabled: false, apiKey: '', provider: m?.provider || '', model: m?.model || '', reasoningEffort: m?.defaultReasoningEffort || '' })
      } }, h('option', { value: '' }, '沿用 DSH 默认模型'),
      h('option', { value: 'custom' }, '自定义 · OpenAI / 兼容接口'),
      !current && key(draft) && h('option', { value: key(draft) }, draft.model + '（当前设置）'),
      list.map(m => h('option', { key: key(m), value: key(m) }, (m.providerName || m.provider) + ' / ' + (m.name || m.model)))))
    const modes = { polish: '润色', concise: '精简', formal: '正式公文表述', custom: '自定义要求' }
    const rules = draft.rewritePrompts || defaults?.rewritePrompts || {}
    function editRule(name, value) {
      const next = { ...rules, [name]: value }
      const unchanged = Object.keys(next).every(k => next[k] === saved.ai.rewritePrompts?.[k])
      edit({ rewritePrompts: unchanged ? saved.ai.rewritePrompts : next })
    }
    function ruleEditor(name, label, rows) {
      const original = defaults?.rewritePrompts?.[name]
      const restore = () => ask('恢复「' + label + '」默认提示词？', '只替换这一项，保存修改后生效。', '恢复默认', () => editRule(name, original))
      return D({ key: name, className: 'mw-rewrite-rule' },
        line(h('strong', { className: 'mw-grow' }, label),
          button('恢复默认', restore, 'ghost', '', !original || rules[name] === original)),
        h('textarea', { className: 'mw-textarea', rows, 'aria-label': label + '提示词',
          value: rules[name] ?? '', onChange: e => editRule(name, e.target.value) }))
    }
    const reset = () => ask('恢复默认提示词？', '这会替换当前编辑的提示词，保存修改后生效。', '恢复默认', () => edit({ prompt: defaults.aiPrompt }))
    return h(React.Fragment, null,
      group('模型', '用于纪要、行动事项和文字修改。', null,
        grid(modelSelect, !draft.customEnabled && select('reasoningEffort', '推理强度', [['','模型默认'],
          ...Array.from(new Set([...efforts, draft.reasoningEffort].filter(Boolean)), e => [e,e])], null, !efforts.length && !draft.reasoningEffort)),
        draft.customEnabled && h(React.Fragment, null,
          field('customUrl', 'Base URL', 'https://api.openai.com/v1', { type: 'url', autoComplete: 'off' }),
          grid(field('customModel', '模型 ID', '例如 gpt-4.1'),
            field('customLimit', '纪要输出上限（Tokens）', '留空使用服务默认值', { type: 'number', min: 1, step: 1 })),
          field('apiKey', 'API Key', '首次使用或更换地址时必填，其余情况留空保留', { type: 'password', autoComplete: 'new-password' }),
          h('p', null, '仅支持 HTTPS Chat Completions，自动追加 /chat/completions。密钥保存在 DSH 凭据库，保存新密钥会替换旧密钥。'),
          h(Notice, { tone: 'warn' }, '使用 AI 时，会议资料会直接发送到上方地址。请确认服务可信且获准处理这些资料。')),
        ai.customEnabled && !dirty && button('测试已保存模型', () => run('probe', async () => {
          await mwApi('ai.testCustom')
          return '模型连接成功'
        }), '', 'probe'),
        ai.customModel && !dirty && button('删除已保存的 API Key', () => ask('删除自定义模型密钥？', '删除后需重新填写才能使用自定义模型。', '删除', () => run('clearKey', async () => {
          await mwApi('ai.clearKey')
          return '密钥已删除'
        }), true), 'ghost', 'clearKey'),
        !draft.customEnabled && !!models?.failures?.length && h(Notice, { tone: 'warn' }, models.failures.map(f => (f.name || f.id) + ' · ' + f.message).join('\n'))),
      h('details', { className: 'mw-pref-advanced' }, h('summary', null, '生成会议纪要提示词'),
        group('纪要整理规则', '提示词将与会议标题、会议日期和过滤后的原始记录一起发送。系统自动指定输出格式。',
          button('恢复默认提示词', reset, '', '', !defaults?.aiPrompt || draft.prompt === defaults.aiPrompt),
          h('textarea', { className: 'mw-textarea', 'aria-label': '生成会议纪要提示词', rows: 12, value: draft.prompt, onChange: e => edit({ prompt: e.target.value }) }))),
      h('details', { className: 'mw-pref-advanced' }, h('summary', null, '会议决议编辑提示词'),
        group('全文与选区润色', '全文和选区共用以下规则。每次只使用通用规则和当前模式的提示词。工作台自动附加返回格式。', null,
          ruleEditor('common', '通用规则', 5),
          D({ className: 'mw-row mw-row-wrap mw-gap4' },
            ...Object.entries(modes).map(([id, label]) => Btn({ key: id, type: 'button',
              className: 'mw-btn ' + (rewriteMode === id ? 'mw-btn-primary' : ''),
              'aria-pressed': rewriteMode === id, onClick: () => setRewriteMode(id) }, label))),
          ruleEditor(rewriteMode, modes[rewriteMode], 3),
          rewriteMode === 'custom' && h('p', null, '编辑时输入的本次要求会追加在这条提示词之后，不会改写这里的设置。'))))
  }
  function word() {
    const active = templates.find(t => t.active)
    function mutate(op, method, params, message) {
      return run(op, async () => { await mwApi(method, params); await refreshData(); return message })
    }
    const activate = t => mutate('use-' + t.id, 'template.activate', { id: t.id }, '已切换至「' + t.name + '」')
    const remove = t => ask('删除「' + t.name + '」？',
      (t.active ? '将恢复内置默认模板。' : '') + '已导出的 Word 文件不受影响。',
      '删除模板', () => mutate('delete-' + t.id, 'template.delete', { id: t.id }, '已删除模板'), true)
    const test = () => run('test', async () => {
      const result = await mwApi('template.test', { id: active.id })
      return h('details', null, h('summary', null, '测试通过 · 已用示例数据生成 Word 文档，查看 ' + result.fields.length + ' 个字段'),
        result.report?.legacy ? h('p', null, '当前为旧版模板，建议将三个决议占位段替换为单独一段 {{会议决议正文}}。') : null, h('p', null, result.fields.join('、')))
    })
    function uploadFile(file) {
      if (!file) return
      run('upload', async () => {
        const base64 = await readFileAsBase64(file)
        await mwApi('template.upload', { name: file.name.replace(/\.[^.]+$/, ''), base64 })
        await refreshData()
        return '模板已通过字段检查并启用'
      })
    }
    return h(React.Fragment, null,
      group('当前模板', '导出时沿用模板的页面设置、页眉页脚和表格样式。', null,
        D({ className: 'mw-pref-line mw-pref-surface' }, h(Icon, { name: 'copy', size: 18 }),
          D({ className: 'mw-grow' }, h('strong', null, active?.name || '未找到模板'),
            h('p', null, active?.source === 'builtin' ? '内置默认模板' : active?.fileName)),
          button('测试兼容性', test, '', 'test', !active))),
      group('模板库', '支持 .docx 和 .dotx，上传后检查必需字段，通过后自动启用。',
        button('上传模板', () => upload.current.click(), 'primary', 'upload', false, 'upload'),
        Inp({ type: 'file', hidden: true, ref: upload, accept: '.dotx,.docx', onChange: e => {
          uploadFile(e.target.files?.[0]); e.target.value = ''
        } }),
        templates.map(t => D({ className: 'mw-pref-line mw-pref-template', key: t.id },
          D({ className: 'mw-grow' }, h('strong', null, t.name),
            h('p', null, t.source === 'builtin' ? '内置模板' : [fmtDateTime(t.uploadedAt), (t.size / 1024).toFixed(1) + ' KB', t.fileName].join(' · '))),
          t.active ? h(Badge, { tone: 'green' }, '使用中') :
            button(t.source === 'builtin' ? '恢复默认模板' : '使用', () => activate(t), '', 'use-' + t.id),
          t.source !== 'builtin' && button('删除', () => remove(t), 'ghost', 'delete-' + t.id)))))
  }
  function storage() {
    const choose = () => run('choose', async () => {
      const picked = await runtimeCtx.uiWorkspace.pickDirectory()
      if (picked) edit({ exportDir: picked })
    })
    const open = () => run('open', async () => { await mwApi('data.openDir', {}) })
    return h(React.Fragment, null,
      group('自动快照', h(React.Fragment, null,
        '记录或纪要有改动时，每 5 分钟在本机保存一次快照，最长保留 30 天。采用 AI 修改前也会备份。',
        h('br'), '在「会议记录」或「会议纪要输出」中打开「历史版本 → 自动快照」，即可预览、复制或恢复。')),
      group('Word 导出', '每次导出前仍可修改位置。同名文件会自动添加序号。', null,
        field('exportDir', '默认导出文件夹', '留空使用默认导出目录'),
        runtimeCtx.uiWorkspace?.pickDirectory && line(button('选择文件夹', choose, '', 'choose', false, 'folder'))),
      group('本地数据', '会议按文件保存在本机，并保留备份。普通日志不记录会议正文或邮箱凭据。', null,
        D({ className: 'mw-pref-line mw-pref-surface' }, D({ className: 'mw-grow mw-mono' }, dataDir),
          button('打开数据目录', open, '', 'open', false, 'folder')),
        !!loadWarnings?.length && h(Notice, { tone: 'warn' }, loadWarnings.join('\n'))))
  }
  const render = { coremail: connection, publication, ai: writing, template: word, data: storage }
  const showSave = section !== 'template' && section !== 'coremail'
  return D({ className: 'mw-settings mw-scroll', ref: scroll },
    D({ className: 'mw-pref-layout' },
      h('nav', { className: 'mw-pref-nav', 'aria-label': '设置分组' },
        h('h1', { className: 'mw-page-title' }, '设置'),
        SETTINGS_SECTIONS.map(([id, label, icon, short]) =>
          Btn({ type: 'button', key: id, disabled: !!busy, 'aria-label': label, 'aria-current': section === id ? 'page' : undefined,
            onClick: e => {
              if (section === id) return
              setSection(id); setFeedback(null); scroll.current.scrollTop = 0
              e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
            } }, h(Icon, { name: icon, size: 16 }), Span({ className: 'mw-pref-label' }, label), Span({ className: 'mw-pref-short' }, short),
          drafts[id] && Span({ className: 'mw-pref-dot', title: '有未保存的修改', 'aria-label': '有未保存的修改' })))),
      h('main', { className: 'mw-pref-body', key: section },
        h('h2', null, SETTINGS_SECTIONS.find(([id]) => id === section)[1]),
        h('fieldset', { disabled: !!busy }, render[section]()),
        (showSave || status) && D({ className: 'mw-pref-footer mw-pref-line' },
          D({ className: 'mw-grow' }, status || (dirty && Span({ className: 'mw-muted' }, '有未保存的修改'))),
          showSave && cancel(), showSave && button('保存修改', saveDefaults, 'primary', 'save', !dirty)))),
    confirm && h(Modal, { width: 420, title: confirm.title, onClose: () => setConfirm(null),
      footer: line(button('取消', () => setConfirm(null)), button(confirm.label, () => {
        setConfirm(null); confirm.action()
      }, confirm.danger ? 'danger' : 'primary')) }, confirm.message))
}


/* ---- 75-meeting-detail.js ---- */
function SaveIndicator({ state, lastSavedAt, error }) {
  const label = state === 'saving' ? '正在保存…' : state === 'error' ? '保存失败' : (lastSavedAt ? `已保存 ${fmtDateTime(lastSavedAt).slice(11)}` : '已保存')
  return Span({ role: 'status', className: `mw-save-state ${state === 'error' ? 'error' : state === 'saving' ? 'saving' : ''}`, title: error || '' }, [
    h('span', { key: 'd', className: 'mw-save-dot' }),
    label,
  ])
}

function adjacentMeetings(meetings, current) {
  // Include unsaved changes to the current meeting's date, time or archive status.
  const rows = meetings.map(row => row.id === current.id ? current : row)
  const status = current.status === 'archived' ? 'archived' : 'active'
  const ordered = filterMeetingList(rows, '', status)
  const index = ordered.findIndex(row => row.id === current.id)
  if (index < 0) return {}
  return { previous: ordered[index - 1], next: ordered[index + 1] }
}

function MeetingSwitch({ previous, next, onOpen }) {
  const [pending, setPending] = useState(false)
  function arrow(target, label, icon) {
    const title = target ? [label, target.date, fmtTimeLabel(target), target.title || '未命名会议'].filter(Boolean).join(' · ') : '没有' + label
    return h(IconButton, { icon, label, title, disabled: pending || !target, onClick: async () => {
      setPending(true)
      try { await onOpen(target.id) }
      finally { setPending(false) }
    } })
  }
  return D({ className: 'mw-meeting-switch', role: 'group', 'aria-label': '切换会议' },
    arrow(previous, '上一场会议', 'chevronLeft'), arrow(next, '下一场会议', 'chevronRight'))
}

function MeetingDetail({ meeting, workspace, meetings, tab, onSetTab, updateMeeting, onOpenMeeting, fromCalendar, onBack, onSaveNow, onFlush, onCheckpoint, saveState, lastSavedAt, saveError, onReloadActive, recovery, onRestoreRecovery, onDiscardRecovery, onApplySaved, notify, onGo, updateWorkspace }) {
  const neighbors = useMemo(() => adjacentMeetings(meetings, meeting),
    [meetings, meeting.id, meeting.date, meeting.startTime, meeting.status, meeting.deletedAt])
  const meetingSwitch = h(MeetingSwitch, { key: 'switch', ...neighbors, onOpen: id => onOpenMeeting(id, tab) })
  const [showAnnotations, setShowAnnotations] = useState(false)
  const page = useRef(null)
  useReadingPosition(meeting.id + '.page.' + tab, page)
  useFieldPosition(meeting.id + '.field.' + tab, page)
  const tabs = [
    { id: 'info', label: '会议信息' }, { id: 'record', label: '会议记录' },
    { id: 'actions', label: '行动事项', badge: meeting.actionItems.length },
    { id: 'followups', label: '需跟进事项', badge: meeting.followUps.filter(f => !f.completed).length },
    { id: 'minutes', label: '会议纪要输出', badge: meeting.minutes.data ? '已有纪要' : undefined },
  ]
  function setTitle(value) { updateMeeting(m => ({ ...m, title: value })) }
  function setStatus(value) {
    updateMeeting(m => ({ ...m, status: value, ...(value === 'archived' ? { archivedAt: m.archivedAt || nowIso(), archivedFrom: m.status === 'archived' ? m.archivedFrom : m.status } : {}) }))
  }
  return D({ className: 'mw-root mw-detail' }, [
    D({ key: 'head', className: 'mw-record-head' },
      D({ className: 'mw-record-title-row' }, [
        h(IconButton, { key: 'back', icon: 'back', title: fromCalendar ? '返回会议日历' : '返回会议管理', onClick: onBack }),
        meetingSwitch,
        h('input', { key: 'title', className: 'mw-record-title', value: meeting.title || '', placeholder: '未命名会议', 'aria-label': '会议名称', onChange: e => setTitle(e.target.value) }),
        h('select', { key: 'status', className: 'mw-select', style: { width: 112, minHeight: 28 }, value: meeting.status, onChange: e => setStatus(e.target.value), title: '会议状态' }, STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label))),
        h(SaveIndicator, { key: 'sv', state: saveState, lastSavedAt, error: saveError }),
        h(Button, { key: 'save', size: 'sm', onClick: onSaveNow, disabled: saveState === 'saving' }, '立即保存'),
      ])),
    h(Tabs, { key: 'tabs', value: tab, onChange: next => { setShowAnnotations(false); onSetTab(next) }, items: tabs, className: 'mw-detail-tabs', style: { margin: 0 } }),
    saveState === 'error' ? h(Notice, { key: 'saveerr', tone: 'error', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
      h('div', { key: 'm' }, saveError || '保存失败，内容仍在当前页面和本机草稿中。'),
      D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
        h(Button, { key: 'retry', size: 'sm', tone: 'primary', onClick: onSaveNow }, '重试保存'),
        h(Button, { key: 'reload', size: 'sm', onClick: onReloadActive }, '载入最新版本'),
      ]),
    ]) : null,
    recovery ? h(Notice, { key: 'recovery', tone: 'warn', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
      h('div', { key: 'm' }, `发现一份本机未同步草稿（保存于 ${fmtDateTime(recovery.savedAt)}），与当前已保存内容不同。`),
      D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
        h(Button, { key: 'r', size: 'sm', tone: 'primary', onClick: onRestoreRecovery }, '恢复本机草稿'),
        h(Button, { key: 'd', size: 'sm', onClick: onDiscardRecovery }, '丢弃本机草稿'),
      ]),
    ]) : null,
    h('div', { key: 'body', style: { flex: '1 1 auto', minHeight: 0, display: 'flex', flexDirection: 'column' } }, [
      tab === 'record' ? h(RecordWorkspace, { onCheckpoint, key: 'record', meetingSwitch, meeting, workspace, showAnnotations, updateMeeting, saveState, lastSavedAt, saveError, onSaveNow, onSwitchTab: onSetTab, notify, onFlush }) : null,
      tab === 'info' ? h('div', { key: 'info', ref: page, className: 'mw-page mw-scroll' }, [
        h(MeetingInfoForm, { key: 'form', meeting, updateMeeting, workspace, updateWorkspace, summaries: meetings, notify }),
      ]) : null,
      tab === 'actions' ? h('div', { key: 'actions', ref: page, className: 'mw-page mw-scroll mw-actions-page' }, [
        D({ key: 'h', className: 'mw-page-head' }, [D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '行动事项'), h('p', { key: 's', className: 'mw-page-sub' }, '按清单顺序写入正式纪要。个人待办请在「我的跟进」中管理。')])]),
        h(ActionItemsEditor, { key: 'ed', standalone: true, meeting, updateMeeting, workspace, onLocate: undefined, notify, onFlush }),
      ]) : null,
      tab === 'followups' ? h('div', { key: 'followups', ref: page, className: 'mw-page mw-scroll' }, [
        h(MeetingFollowUpsTab, { key: 'fl', meeting, workspace, updateMeeting, notify, onGoFollowups: () => onGo('followups') }),
      ]) : null,
      tab === 'minutes' ? h(MinutesTab, {
        key: 'minutes', meetingSwitch, meeting, workspace, updateMeeting, onFlush, onCheckpoint, onSaveNow,
        onApplySaved, notify, onSwitchTab: onSetTab,
        onReviewAnnotations: () => { setShowAnnotations(true); onSetTab('record') },
        onOpenExport: value => { onApplySaved?.(value.fullMeeting, value.meeting); },
      }) : null,
    ]),
  ])
}


/* ---- 80-app.js ---- */
function recoveryComparable(m) {
  if (!m) return ''
  return JSON.stringify({
    title: m.title, date: m.date, startTime: m.startTime, endTime: m.endTime,
    location: m.location, theme: m.theme, remarks: m.remarks, status: m.status === 'finalized' ? 'completed' : m.status,
    participantText: m.participantText || '', materials: m.materials,
    record: { html: m.record?.html || '', plainText: m.record?.plainText || '' },
    annotations: m.annotations || [], actionItems: m.actionItems || [], followUps: m.followUps || [],
    minutes: { data: m.minutes?.data || null },
  })
}

// Each open editor owns its key. A successful save must not erase another editor's draft.
function recoverySession(saved) {
  const key = `mw.draft.${saved.id}.${uid('editor')}`
  let restored = null
  function pending(section, meeting) {
    const known = new Set(saved[section].versions.map(v => v.id))
    return meeting[section].versions.filter(v => !known.has(v.id))
  }
  function write(meeting) {
    try {
      const copy = { ...meeting, exports: [] }
      for (const section of ['record', 'minutes']) {
        copy[section] = { ...meeting[section], versions: pending(section, meeting) }
      }
      localStorage.setItem(key, JSON.stringify({ savedAt: nowIso(), meeting: copy }))
      return true
    } catch { return false }
  }
  function find() {
    const prefix = `mw.draft.${saved.id}`
    let latest = null
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const name = localStorage.key(i)
        if (name === key || (name !== prefix && !name?.startsWith(prefix + '.'))) continue
        const raw = localStorage.getItem(name)
        try {
          const { meeting, savedAt } = JSON.parse(raw)
          if (meeting?.id !== saved.id || !meeting.record || !meeting.minutes) continue
          if (recoveryComparable(meeting) === recoveryComparable(saved) &&
              !pending('record', meeting).length && !pending('minutes', meeting).length) continue
          if (!latest || savedAt > latest.savedAt) latest = { name, raw, meeting, savedAt }
        } catch {}
      }
    } catch {}
    return latest
  }
  function discard(draft) {
    try {
      if (localStorage.getItem(draft.name) === draft.raw) localStorage.removeItem(draft.name)
    } catch {}
  }
  function commit(meeting, clean) {
    saved = meeting
    if (!clean) return
    try { localStorage.removeItem(key) } catch {}
    if (restored) discard(restored)
    restored = null
  }
  return { key, write, find, discard, commit, pending, restoring(draft) { restored = draft } }
}

function readSavedNavigation() {
  try { return JSON.parse(localStorage.getItem('mw.nav') || 'null') || null } catch { return null }
}

function saveNavigation(view) {
  try {
    if (view.page === 'meeting') writeViewSetting(view.id + '.tab', view.tab)
    const safe = { ...view }
    delete safe.initialIcs
    delete safe.nonce
    localStorage.setItem('mw.nav', JSON.stringify(safe))
  } catch {}
}

const MW_PAGE_IDS = ['home', 'meetings', 'knowledge', 'calendar', 'import', 'followups', 'settings']

function MeetingWorkbenchApp() {
  const [loadingBoot, setLoadingBoot] = useState(true)
  const [bootError, setBootError] = useState('')
  const [workspace, setWorkspace] = useState(null)
  const [meetings, setMeetings] = useState([])
  const [followUps, setFollowUps] = useState([])
  const [templates, setTemplates] = useState([])
  const [models, setModels] = useState({ models: [], default: null, failures: [] })
  const [coremail, setCoremail] = useState(null)
  const [defaults, setDefaults] = useState(null)
  const [dataDir, setDataDir] = useState('')
  const [loadWarnings, setLoadWarnings] = useState([])
  const [today, setToday] = useState(localDateStr())
  const [calendarDay, setCalendarDay] = useState(() => localDateStr())
  const [view, setView] = useState({ page: 'home' })
  const [active, setActive] = useState(null)
  const [meetingLoading, setMeetingLoading] = useState(false)
  const [saveState, setSaveState] = useState('saved')
  const [lastSavedAt, setLastSavedAt] = useState(null)
  const [saveError, setSaveError] = useState('')
  const [recovery, setRecovery] = useState(null)
  const [toast, setToast] = useState(null)
  const [createSeed, setCreateSeed] = useState(null)

  const viewRef = useRef(view)
  const settingsLeave = useRef('')
  function canLeaveSettings() {
    if (settingsLeave.current === 'busy') { notify('请等待当前设置操作完成。'); return false }
    return !settingsLeave.current || window.confirm('设置中有未保存的修改。放弃修改并离开？')
  }
  const workspaceRef = useRef(workspace)
  const activeRef = useRef(active)
  const dirtyRef = useRef(false)
  const editSeqRef = useRef(0)
  const saveTimerRef = useRef(null)
  const saveInFlightRef = useRef(null)
  const saveNowRef = useRef(null)
  const saveBlockedRef = useRef(false)
  const drafts = useRef(null)
  const openSeq = useRef(0)
  const toastIdRef = useRef(0)
  const initializedViewRef = useRef(false)
  const followupPendingRef = useRef(new Map())
  const followupTimersRef = useRef(new Map())
  const followupWrites = useRef(new Map())
  viewRef.current = view
  workspaceRef.current = workspace

  const notify = useCallback((message, tone = 'info', duration = 4800) => {
    toastIdRef.current += 1
    setToast({ id: toastIdRef.current, message, tone, duration })
  }, [])
  const clearToast = useCallback(() => setToast(null), [])

  function applyBootstrapData(data) {
    workspaceRef.current = data.workspace
    setWorkspace(data.workspace)
    setMeetings(data.meetings || [])
    setFollowUps(data.followUps || [])
    setTemplates(data.templates || [])
    setModels(data.models || { models: [], default: null, failures: [] })
    setCoremail(data.coremail || null)
    setDefaults(data.defaults || null)
    setDataDir(data.dataDir || '')
    setLoadWarnings(data.loadWarnings || [])
    setToday(data.today || localDateStr())
  }

  function upsertSummary(summary) {
    if (!summary || !summary.id) return
    setMeetings(prev => {
      const idx = prev.findIndex(x => x.id === summary.id)
      if (idx < 0) return [...prev, summary]
      const next = [...prev]
      next[idx] = summary
      return next
    })
  }

  const saveNow = useCallback(async function saveActiveNow() {
    clearTimeout(saveTimerRef.current)
    if (!activeRef.current) return { ok: true, revision: 0 }
    while (saveInFlightRef.current) {
      try { await saveInFlightRef.current } catch {}
    }
    if (!activeRef.current) return { ok: true, revision: 0 }
    if (!dirtyRef.current) return { ok: true, revision: activeRef.current.revision }
    if (saveBlockedRef.current) return { ok: false, revision: activeRef.current.revision, error: new Error(saveError || '保存已暂停，请处理冲突后重试。') }
    const snapshot = activeRef.current
    const seq = editSeqRef.current
    setSaveState('saving'); setSaveError('')
    const session = drafts.current
    session.write(snapshot)
    const promise = (async () => {
      try {
        const res = await mwApi('meeting.save', { meeting: snapshot, expectedRevision: snapshot.revision, editor: session.key })
        upsertSummary(res.summary)
        if (Array.isArray(res.followUps)) setFollowUps(res.followUps)
        if (drafts.current === session && activeRef.current?.id === snapshot.id) {
          const savedIrrelevantIds = new Set(res.meeting.annotations.filter(a => a.type === 'irrelevant').map(a => a.id))
          if (snapshot.annotations.some(a => a.type === 'irrelevant' && !savedIrrelevantIds.has(a.id))) {
            // A running older host may save the record while dropping annotations it cannot read.
            activeRef.current = { ...activeRef.current, revision: res.meeting.revision }
            setActive(activeRef.current)
            const error = new Error('后台未能保存「不相关」标注。请检查 DSH 版本。')
            error.code = 'annotation_not_saved'
            throw error
          }
          if (editSeqRef.current === seq) {
            activeRef.current = res.meeting
            setActive(res.meeting)
            dirtyRef.current = false
            setSaveState('saved')
            setLastSavedAt(res.meeting.updatedAt)
            session.commit(res.meeting, true)
          } else {
            // New typing happened while the request was in flight. Keep the new
            // content and only lift the server-assigned revision.
            const current = { ...activeRef.current, revision: res.meeting.revision }
            activeRef.current = current
            setActive(current)
            session.commit(res.meeting, false)
            session.write(current)
            dirtyRef.current = true
            setSaveState('saving')
            setTimeout(() => { void saveNowRef.current?.() }, 80)
          }
        }
        return { ok: true, revision: activeRef.current?.revision ?? res.meeting.revision }
      } catch (error) {
        if (drafts.current === session && activeRef.current?.id === snapshot.id) {
          setSaveState('error')
          const message = error?.code === 'conflict'
            ? '会议已在其他窗口更新，当前编辑没有覆盖较新内容。请“载入最新版本”后合并你的修改。'
            : error?.code === 'annotation_not_saved' ? error.message
              : `保存失败：${errorMessage(error)}。请检查本地服务或 DSH 连接后重试。`
          setSaveError(message + (session.write(activeRef.current) ? ' 已保留本机草稿。' : ' 本机草稿也写入失败，请勿关闭页面，请先复制内容。'))
          if (['conflict', 'annotation_not_saved'].includes(error?.code)) saveBlockedRef.current = true
        }
        return { ok: false, revision: activeRef.current?.revision || 0, error }
      } finally {
        saveInFlightRef.current = null
      }
    })()
    saveInFlightRef.current = promise
    return await promise
  }, [saveError])

  useEffect(() => { saveNowRef.current = saveNow }, [saveNow])

  const scheduleAutoSave = useCallback(() => {
    clearTimeout(saveTimerRef.current)
    if (!drafts.current.write(activeRef.current)) {
      setSaveState('error')
      setSaveError('本机草稿写入失败，仍会尝试保存到 DSH。保存成功前请勿关闭页面。')
    }
    saveTimerRef.current = setTimeout(() => { void saveNowRef.current?.() }, 850)
  }, [])

  const mutateActive = useCallback((recipe, options = {}) => {
    const current = activeRef.current
    if (!current) return
    const next = typeof recipe === 'function' ? recipe(current) : recipe
    if (!next || next === current) return
    activeRef.current = next
    setActive(next)
    if (options.save === false) return
    editSeqRef.current += 1
    dirtyRef.current = true
    if (!saveBlockedRef.current) setSaveState('saving')
    scheduleAutoSave()
  }, [scheduleAutoSave])

  const flushActive = useCallback(async () => {
    clearTimeout(saveTimerRef.current)
    while (saveInFlightRef.current) {
      try { await saveInFlightRef.current } catch {}
    }
    if (!activeRef.current) return 0
    if (dirtyRef.current) {
      if (saveBlockedRef.current) throw new Error(saveError || '存在未解决的保存冲突，请先载入最新版本。')
      const result = await saveNowRef.current?.()
      if (!result?.ok) throw result?.error || new Error(saveError || '保存失败')
      if (dirtyRef.current) throw new Error('有新输入正在保存，请稍后重试。')
    }
    return activeRef.current?.revision || 0
  }, [saveError])

  async function checkpoint(meeting, kind) {
    const seq = editSeqRef.current
    const session = drafts.current
    try {
      if (activeRef.current !== meeting) throw new Error('当前内容已更新，请核对后重试。')
      const expectedRevision = await flushActive()
      await mwApi('snapshot.create', { id:meeting.id, expectedRevision, kind })
      if (drafts.current !== session || editSeqRef.current !== seq ||
          activeRef.current?.revision !== expectedRevision || activeRef.current?.id !== meeting.id)
        throw new Error('备份期间会议已变化，请核对后重试。')
      return true
    } catch (e) {
      notify('未替换当前内容。' + errorMessage(e), 'error')
      return false
    }
  }

  function adoptServerMeeting(meeting, summary) {
    if (!meeting || activeRef.current?.id !== meeting.id || meeting.revision < activeRef.current.revision) return
    if (dirtyRef.current) {
      const current = activeRef.current
      if (meeting.revision === current.revision + 1) {
        activeRef.current = {...current,revision:meeting.revision,exports:meeting.exports}
        setActive(activeRef.current)
      }
      return
    }
    activeRef.current = meeting
    setActive(meeting)
    dirtyRef.current = false
    saveBlockedRef.current = false
    editSeqRef.current += 1
    setSaveState('saved'); setSaveError('')
    setLastSavedAt(meeting.updatedAt)
    drafts.current.commit(meeting, true)
    if (summary) upsertSummary(summary)
  }

  async function refreshData() {
    const data = await mwApi('bootstrap')
    applyBootstrapData(data)
    return data
  }
  const refreshDataRef = useRef(null)
  refreshDataRef.current = refreshData
  const refreshDataStable = useCallback(async () => await refreshDataRef.current(), [])
  const updateWorkspace = useCallback(async (updater, customKey) => {
    const current = workspaceRef.current
    const next = typeof updater === 'function' ? updater(current) : updater
    const res = await mwApi('workspace.save', { workspace: next, customKey })
    workspaceRef.current = res.workspace
    setWorkspace(res.workspace)
    if (res.templates) setTemplates(res.templates)
    return res.workspace
  }, [])

  function calendarOrigin() {
    const current = viewRef.current
    return current.page === 'calendar' || (current.page === 'meeting' && current.fromCalendar)
  }
  function ensureDraft() {
    if (!dirtyRef.current || drafts.current.write(activeRef.current)) return true
    notify('本机草稿写入失败，已暂停离开。请先复制内容或重试保存。', 'error')
    return false
  }
  async function openMeeting(id, tab, options = {}) {
    if (followupPendingRef.current.size || followupWrites.current.size) {
      try { await flushFollowupEdits() } catch {return false}
    }
    if (viewRef.current.page === 'meeting' && activeRef.current?.id === id && !options.force) {
      if (tab) setView(v => ({ ...v, tab }))
      return true
    }
    if (!options.skipFlush && viewRef.current.page === 'meeting' && activeRef.current) {
      try { await flushActive() }
      catch (error) {
        if (!ensureDraft()) return false
        if (!window.confirm(`切换会议前保存失败：${errorMessage(error)}\n\n仍要切换吗？未保存内容已留在本机草稿，可在下次打开该会议时恢复。`)) return false
      }
    }
    if (viewRef.current.page === 'meeting') {
      activeRef.current = null; setActive(null); dirtyRef.current = false
      clearTimeout(saveTimerRef.current)
    }
    const request = ++openSeq.current
    setMeetingLoading(true); setSaveError(''); setRecovery(null)
    try {
      const data = await mwApi('meeting.get', { id })
      if (request !== openSeq.current) return false
      const meeting = data.meeting
      activeRef.current = meeting
      setActive(meeting)
      dirtyRef.current = false
      saveBlockedRef.current = false
      setSaveState('saved'); setLastSavedAt(meeting.updatedAt)
      const last = readViewSetting(id + '.tab', null)
      const restored = ['info', 'record', 'minutes', 'actions', 'followups'].includes(last) && last
      const defaultTab = tab || restored || options.fallbackTab || (meeting.minutes?.data ? 'minutes' : (meeting.record?.plainText ? 'record' : (meeting.status === 'recording' || meeting.status === 'to-organize' ? 'record' : 'info')))
      setView({ page: 'meeting', id, tab: defaultTab, fromCalendar: calendarOrigin() })
      drafts.current = recoverySession(meeting)
      setRecovery(drafts.current.find())
      setMeetingLoading(false)
      return true
    } catch (error) {
      if (request !== openSeq.current) return false
      setMeetingLoading(false)
      notify(`打开会议失败：${errorMessage(error)}`)
      setView({ page: calendarOrigin() ? 'calendar' : 'meetings' })
      return false
    }
  }

  async function navigate(page, payload = {}) {
    if (viewRef.current.page === 'settings' && page === 'settings' && !payload.section) return
    if (page !== 'record-quick' && !canLeaveSettings()) return
    if (followupPendingRef.current.size || followupWrites.current.size) {
      try {await flushFollowupEdits()} catch {return}
    }
    if (page === 'record-quick') {
      setCreateSeed({ initial: {}, quick: true })
      return
    }
    if (page === 'meeting') { await openMeeting(payload.id, payload.tab); return }
    if (viewRef.current.page === 'meeting' && activeRef.current) {
      try { await flushActive() }
      catch (error) {
        if (!ensureDraft()) return
        if (!window.confirm(`离开会议前保存失败：${errorMessage(error)}\n\n仍要离开吗？未保存内容已留在本机草稿。`)) return
      }
      activeRef.current = null; setActive(null); dirtyRef.current = false
      clearTimeout(saveTimerRef.current)
      setSaveState('saved'); setSaveError(''); setRecovery(null)
    }
    openSeq.current++
    setMeetingLoading(false)
    if (!MW_PAGE_IDS.includes(page)) { setView({ page: 'home' }); return }
    const next = { page }
    if (page === 'settings' && payload.section) next.section = payload.section
    if (page === 'import' && payload.icsText) { next.initialIcs = { text: payload.icsText, name: payload.icsFileName || '导入的 ICS 文件' }; next.nonce = Date.now() }
    setView(next)
  }
  async function reloadActiveFromServer() {
    const current = activeRef.current
    if (!current) return
    if (!ensureDraft()) return
    if (!window.confirm('载入服务器上最新保存的版本？\n当前未保存的修改仍保留在本机草稿中；载入后可在提示条中选择恢复。')) return
    dirtyRef.current = false; saveBlockedRef.current = false
    setSaveError(''); setSaveState('saved')
    const id = current.id
    const tab = viewRef.current.tab || 'record'
    await openMeeting(id, tab, { force: true, skipFlush: true })
  }

  async function loadInitial() {
    setLoadingBoot(true); setBootError('')
    try {
      const data = await mwApi('bootstrap')
      applyBootstrapData(data)
      const nav = readSavedNavigation()
      let restored = false
      if (nav?.page === 'meeting' && nav.id) {
        restored = await openMeeting(nav.id, nav.tab || undefined, { skipFlush: true, restoreGuard: true })
      }
      if (!restored) {
        if (nav && MW_PAGE_IDS.includes(nav.page)) setView(nav.page === 'settings' && nav.section ? { page: 'settings', section: nav.section } : { page: nav.page })
        else setView({ page: 'home' })
      }
      if (data.loadWarnings?.length) notify(`数据加载提示：${data.loadWarnings.join('；')}`, 'info', 7000)
    } catch (error) {
      setBootError(errorMessage(error))
    } finally { setLoadingBoot(false) }
  }
  useEffect(() => { void loadInitial() }, [])
  useEffect(() => { if (!loadingBoot && workspace) saveNavigation(view) }, [view, loadingBoot, workspace])
  useEffect(() => {
    const unload = event => {
      if (settingsLeave.current) { event.preventDefault(); event.returnValue = '' }
      if (dirtyRef.current) {
        drafts.current.write(activeRef.current)
        event.preventDefault(); event.returnValue = ''
      }
    }
    const pagehide = () => { if (dirtyRef.current) { drafts.current.write(activeRef.current); void saveNowRef.current?.() } }
    const visibility = () => { if (document.visibilityState === 'hidden' && dirtyRef.current) void saveNowRef.current?.() }
    window.addEventListener('beforeunload', unload)
    window.addEventListener('pagehide', pagehide)
    document.addEventListener('visibilitychange', visibility)
    return () => { window.removeEventListener('beforeunload', unload); window.removeEventListener('pagehide', pagehide); document.removeEventListener('visibilitychange', visibility) }
  }, [])

  function handleNewMeeting(seed = {}) { setCreateSeed(seed) }
  async function createMeeting(fields, mode) {
    if (!canLeaveSettings()) throw new Error('已取消新建会议。')
    await flushActive()
    const res = await mwApi('meeting.create', { meeting: fields })
    upsertSummary(res.summary)
    if (res.followUps) setFollowUps(res.followUps)
    if (dirtyRef.current) {
      setCreateSeed(null)
      notify('已创建会议。当前修改尚未保存，请稍后从会议管理打开新会议。')
      return
    }
    openSeq.current++
    setMeetingLoading(false)
    drafts.current = recoverySession(res.meeting)
    activeRef.current = res.meeting
    setActive(res.meeting)
    dirtyRef.current = false; saveBlockedRef.current = false
    setSaveState('saved'); setSaveError(''); setLastSavedAt(res.meeting.updatedAt)
    setRecovery(null)
    const fromCalendar = calendarOrigin()
    if (fromCalendar && res.meeting.date) setCalendarDay(res.meeting.date)
    setView({ page: 'meeting', id: res.meeting.id, fromCalendar, tab: mode === 'record' ? 'record' : 'info' })
    setCreateSeed(null)
    notify?.(mode === 'record' ? '会议已创建，可以直接开始记录。' : '会议已创建，可以在“会议信息”中继续完善或直接进入会议记录。')
  }
  function handleCreateSeedClose() { setCreateSeed(null) }

  async function duplicateMeeting(id) {
    try {
      await flushActive()
      const res = await mwApi('meeting.duplicate', { id })
      upsertSummary(res.summary)
      await openMeeting(res.meeting.id, 'info')
      notify('已创建会议副本：只复用了基本信息、人员（实际参会已重置）和资料名称，未复制会议记录、正式纪要、行动事项或个人跟进。')
    } catch (error) { notify(`复制会议失败：${errorMessage(error)}`, 'error') }
  }
  async function deleteMeeting(summary) {
    if (!window.confirm(`删除“${summary.title || '未命名会议'}”？\n会议会进入回收站，可稍后恢复；不会永久删除数据文件。`)) return
    try { const res = await mwApi('meeting.delete', { id: summary.id }); upsertSummary(res.summary); notify('会议已移入回收站，可在会议管理的“回收站”中恢复。') }
    catch (error) { notify(`删除失败：${errorMessage(error)}`, 'error') }
  }
  async function restoreMeeting(id) {
    try { const res = await mwApi('meeting.restore', { id }); upsertSummary(res.summary); notify('会议已从回收站恢复。') }
    catch (error) { notify(`恢复失败：${errorMessage(error)}`, 'error') }
  }
  async function toggleArchive(summary) {
    try {
      const got = await mwApi('meeting.get', { id: summary.id })
      const m = got.meeting; const now = nowIso()
      if (m.status === 'archived') { m.status = m.archivedFrom || (m.minutes.data ? 'draft' : 'to-organize'); m.archivedAt = null; m.archivedFrom = null; m.updatedAt = now }
      else { m.archivedFrom = m.status; m.status = 'archived'; m.archivedAt = now; m.updatedAt = now }
      const res = await mwApi('meeting.save', { meeting: m, expectedRevision: m.revision })
      upsertSummary(res.summary); if (res.followUps) setFollowUps(res.followUps)
      notify(m.status === 'archived' ? '会议已归档。归档会议中的个人跟进事项仍可继续处理。' : '会议已取消归档。')
    } catch (error) { notify(`归档操作失败：${errorMessage(error)}`, 'error') }
  }

  function patchFollowupOptimistic(id, meetingId, patch, immediate = false) {
    setFollowUps(prev => prev.map(f => f.id === id ? {
      ...f, ...patch,
    } : f))
    const old = followupPendingRef.current.get(id) || {}
    followupPendingRef.current.set(id, { ...old, ...patch })
    clearTimeout(followupTimersRef.current.get(id))
    const send = () => {
      followupTimersRef.current.delete(id)
      void saveFollowup(id, meetingId).catch(() => {})
    }
    if (immediate || 'completed' in patch) send()
    else followupTimersRef.current.set(id, setTimeout(send, 500))
  }
  // Serialize edits to each item before opening its source meeting.
  const saveFollowup = useCallback(async (id, meetingId) => {
    const writes = followupWrites.current
    const pending = followupPendingRef.current
    while (writes.has(id)) await writes.get(id)
    const patch = pending.get(id)
    if (!patch) return
    pending.delete(id)
    const write = mwApi('followup.patch', { id, meetingId, patch }).then(res => {
      if (res.meeting) upsertSummary(res.meeting)
      const saved = res.followUp || res.followUps?.find(x => x.id === id)
      if (saved) setFollowUps(prev => prev.map(f => f.id === id ? { ...saved, ...pending.get(id) } : f))
    }).catch(error => {
      pending.set(id, { ...patch, ...pending.get(id) })
      notify('跟进事项尚未保存，修改后或离开页面时将重试。' + errorMessage(error), 'error')
      throw error
    }).finally(() => writes.delete(id))
    writes.set(id, write)
    await write
  }, [notify])
  const patchFollowupStable = useCallback((id, meetingId, patch, immediate = false) => patchFollowupOptimistic(id, meetingId, patch, immediate), [saveFollowup])
  const flushFollowupEdits = useCallback(async () => {
    for (const timer of followupTimersRef.current.values()) clearTimeout(timer)
    followupTimersRef.current.clear()
    const ids = new Set([...followupPendingRef.current.keys(), ...followupWrites.current.keys()])
    await Promise.all([...ids].map(id => {
      const found = followUps.find(f => f.id === id)
      if (found) return saveFollowup(id, found.meetingId)
    }))
  }, [followUps, saveFollowup])
  useEffect(() => () => { for (const timer of followupTimersRef.current.values()) clearTimeout(timer) }, [])

  async function completeFollowupFromHome(f) {
    patchFollowupOptimistic(f.id, f.meetingId, { completed: true }, true)
  }
  async function restoreRecovery() {
    if (!recovery?.meeting) return
    const current = activeRef.current
    if (!current || current.id !== recovery.meeting.id) return
    if (drafts.current.find()?.raw !== recovery.raw) {
      setRecovery(drafts.current.find())
      return notify('其他窗口已更新草稿，请重新核对。')
    }
    if (dirtyRef.current) return notify('请先保存当前修改，再恢复草稿。', 'error')
    if (!window.confirm('恢复将用本机草稿替换整场会议，包括会议信息、标注和跟进事项。当前原始记录和已有纪要会保留为历史版本。继续吗？')) return
    if (!await checkpoint(current, 'recovery')) return
    const restored = cloneMeetingForEdit(recovery.meeting)
    const at = nowIso()
    const snapshot = { at, kind: 'restore', label: '恢复本机草稿前' }
    const { html, plainText } = current.record
    restored.record.versions = [...current.record.versions, ...drafts.current.pending('record', restored)]
    restored.minutes.versions = [...current.minutes.versions, ...drafts.current.pending('minutes', restored)]
    if ((html || plainText) && (html !== restored.record.html || plainText !== restored.record.plainText))
      restored.record.versions.push({ ...snapshot, id: uid('record-version'), html, plainText, chars: plainText.length })
    if (current.minutes.data && JSON.stringify([current.minutes.data,current.actionItems]) !== JSON.stringify([restored.minutes.data,restored.actionItems]))
      restored.minutes.versions.push({ ...snapshot, id: uid('minutes-version'), ...archiveFields(current, workspace) })
    drafts.current.restoring(recovery)
    restored.exports = current.exports
    if (restored.status === 'finalized') restored.status = 'completed'
    if (restored.archivedFrom === 'finalized') restored.archivedFrom = 'completed'
    delete restored.minutes.finalizedAt
    delete restored.minutes.templateId
    restored.followUps = (restored.followUps || []).map(f => simpleFollowUp(f, current.id))
    restored.id = current.id
    restored.revision = current.revision
    activeRef.current = restored
    setActive(restored)
    dirtyRef.current = true; saveBlockedRef.current = false
    editSeqRef.current += 1
    setSaveState('saving'); setSaveError('')
    setRecovery(null)
    scheduleAutoSave()
    notify('已恢复本机未同步草稿，将重新保存。')
  }
  function discardRecovery() {
    if (!recovery || !window.confirm('确定丢弃这份未同步的本机草稿？')) return
    drafts.current.discard(recovery)
    setRecovery(drafts.current.find())
  }

  if (loadingBoot) {
    return D({ className: 'mw-root' }, [
      h('style', { key: 'style' }, MW_STYLE),
      D({ key: 'loading', style: { margin: 'auto', padding: 30, textAlign: 'center' } }, [h(Spinner, { key: 's' }), D({ key: 't', style: { marginTop: 8 } }, '正在载入会议工作台…')]),
    ])
  }
  if (bootError || !workspace) {
    return D({ className: 'mw-root' }, [
      h('style', { key: 'style' }, MW_STYLE),
      D({ key: 'err', style: { margin: 'auto', maxWidth: 500, textAlign: 'center', padding: 24 } }, [
        h('h2', { key: 't' }, '会议工作台暂时无法载入'),
        h('p', { key: 'm', className: 'mw-muted' }, bootError || '无法读取工作区数据。'),
        D({ key: 'b', className: 'mw-row', style: { justifyContent: 'center', marginTop: 12 } }, [h(Button, { key: 'r', tone: 'primary', onClick: () => void loadInitial() }, '重试')]),
      ]),
    ])
  }

  const activePageNav = view.page === 'meeting' ? (view.fromCalendar ? 'calendar' : 'meetings') : view.page
  const navItems = [
    { id: 'home', label: '首页', page: 'home', icon: 'home' },
    { id: 'meetings', label: '会议管理', page: 'meetings', icon: 'list' },
    { id: 'knowledge', label: '会议知识库', page: 'knowledge', icon: 'book' },
    { id: 'calendar', label: '会议日历', page: 'calendar', icon: 'calendar' },
    { id: 'import', label: '日历导入', page: 'import', icon: 'import' },
    { id: 'followups', label: '我的跟进', page: 'followups', icon: 'followup' },
    { id: 'settings', label: '设置', page: 'settings', icon: 'settings' },
  ]

  let content = null
  if (meetingLoading) {
    content = D({ key: 'ml', className: 'mw-page', style: { display: 'grid', placeItems: 'center' } }, [h(Spinner, { key: 's' }), D({ key: 't', style: { marginTop: 8 } }, '正在打开会议…')])
  } else if (view.page === 'meeting') {
    if (!active) content = D({ key: 'ml', className: 'mw-page', style: { display: 'grid', placeItems: 'center' } }, '未找到可编辑的会议。')
    else content = h(MeetingDetail, {
      key: active.id, meeting: active, workspace, meetings, tab: view.tab || 'info',
      onSetTab: tab => setView(v => ({ ...v, tab })), updateMeeting: mutateActive, onOpenMeeting: openMeeting,
      fromCalendar: view.fromCalendar, onBack: () => { void navigate(view.fromCalendar ? 'calendar' : 'meetings') }, onSaveNow: () => { saveBlockedRef.current = false; void saveNow() }, onFlush: flushActive, onCheckpoint: checkpoint,
      saveState, lastSavedAt, saveError, onReloadActive: reloadActiveFromServer,
      recovery, onRestoreRecovery: restoreRecovery, onDiscardRecovery: discardRecovery,
      onApplySaved: adoptServerMeeting, notify, onGo: (page, payload) => void navigate(page, payload),
      updateWorkspace,
    })
  } else if (view.page === 'meetings') {
    content = h(MeetingsView, { key: 'meetings', meetings, onOpenMeeting: openMeeting, onDuplicate: duplicateMeeting, onDelete: deleteMeeting, onRestore: restoreMeeting, onArchive: toggleArchive, onNewMeeting: () => handleNewMeeting({}), onGo: (page, payload) => void navigate(page, payload), notify })
  } else if (view.page === 'knowledge') {
    content = h(KnowledgeView, { key: 'knowledge', notify })
  } else if (view.page === 'calendar') {
    content = h(CalendarView, { key: 'calendar', meetings, selectedDay: calendarDay, onSelectDay: setCalendarDay, onOpenMeeting: openMeeting, onNewMeeting: date => handleNewMeeting({ initial: { date } }) })
  } else if (view.page === 'import') {
    content = h(ImportView, { key: `import-${view.nonce || 0}`, coremail, onRefreshSummaries: refreshDataStable, onOpenMeeting: openMeeting, onGo: (page, payload) => void navigate(page, payload), initialIcs: view.initialIcs })
  } else if (view.page === 'followups') {
    content = h(FollowupsView, { key: 'followups', followUps, onOpenMeeting: openMeeting, onPatch: patchFollowupStable })
  } else if (view.page === 'settings') {
    content = h(SettingsView, { key: `settings-${view.section || ''}`, workspace, templates, models, coremail, defaults, dataDir, loadWarnings, updateWorkspace, refreshData: refreshDataStable, leaveRef: settingsLeave, initialSection: view.section })
  } else {
    content = h(HomeView, { key: 'home', meetings, followUps, onOpenMeeting: openMeeting, onGo: (page, payload) => void navigate(page, payload), onNewMeeting: date => handleNewMeeting({ initial: { date } }), onCompleteFollowUp: completeFollowupFromHome, today })
  }

  return D({ className: 'mw-root' }, [
    h('style', { key: 'style' }, MW_STYLE),
    D({ key: 'topbar', className: 'mw-topbar' }, [
      D({ key: 'brand', className: 'mw-brand' }, [h('span', { key: 'm', className: 'mw-brand-mark' }, h(SidebarPanelIcon, { size: 18 })), h('span', { key: 't' }, '会议工作台')]),
      D({ key: 'nav', className: 'mw-nav', role: 'navigation', 'aria-label': '会议工作台导航' }, navItems.map(item => Btn({ key: item.id, type: 'button', 'aria-current': activePageNav === item.id ? 'page' : undefined, className: `mw-navbtn ${activePageNav === item.id ? 'mw-active' : ''}`, onClick: () => void navigate(item.page) }, [h('span', { key: 'i', style: { marginRight: 4, verticalAlign: 'middle' } }, h(Icon, { name: item.icon, size: 16 })), item.label]))),
      h('span', { key: 'sp', className: 'mw-topspacer' }),
      h(Button, { key: 'new', tone: 'primary', onClick: () => handleNewMeeting(view.page === 'calendar' ? { initial: { date: calendarDay } } : {}) }, [h(Icon, { key: 'i', name: 'plus', size: 13 }), '新建会议']),
    ]),
    D({ key: 'content', style: { flex: '1 1 auto', minHeight: 0, display: 'flex', flexDirection: 'column' } }, content),
    h(Toast, { key: 'toast', value: toast, onClose: clearToast }),
    createSeed ? h(CreateMeetingModal, { key: 'create-modal', onClose: handleCreateSeedClose, onCreate: createMeeting, quick: createSeed.quick, initial: createSeed.initial || {}, notify }) : null,
  ])
}

class MeetingWorkbenchErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return D({ className: 'mw-root' }, [
        h('style', { key: 'style' }, MW_STYLE),
        D({ key: 'e', style: { margin: 'auto', padding: 24, maxWidth: 560, textAlign: 'center' } }, [
          h('h2', { key: 't' }, '会议工作台界面遇到错误'),
          h('p', { key: 'm', className: 'mw-muted' }, '请重新加载界面并核对最近的修改和本机草稿。若问题持续，请查看 DSH 日志。'),
          h('pre', { key: 'p', className: 'mw-pre', style: { marginTop: 10, textAlign: 'left' } }, String(this.state.error?.message || this.state.error)),
          h('button', { key: 'r', type: 'button', className: 'mw-btn mw-btn-primary', style: { marginTop: 12 }, onClick: () => window.location.reload() }, '重新加载界面'),
        ]),
      ])
    }
    return this.props.children
  }
}

function MeetingWorkbenchRoot() { return h(MeetingWorkbenchErrorBoundary, null, h(MeetingWorkbenchApp, null)) }

function apply(ctx) {
  runtimeCtx = ctx
  ctx.effect(() => {
    const offMain = ctx.slots.inject('main', () => ctx.slots.register({
      name: 'main', key: 'meeting-workbench',
    }, MeetingWorkbenchRoot))
    const offSide = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
      name: 'sidebar.panellist', id: 'meeting-workbench', order: 20,
      label: () => '会议工作台',
    }, SidebarPanelIcon))
    return () => { offMain(); offSide() }
  }, 'meeting-workbench: main and sidebar entries')
}

module.exports = { inject: ['slots', 'locale', 'uiWorkspace'], apply }

    return module.exports;
  }
});
