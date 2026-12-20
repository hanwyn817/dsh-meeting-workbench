window.__ModuleLoader__.load({
  id: "dsh-meeting-workbench",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;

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

function useViewportWidth() {
  const [width, setWidth] = useState(() => (typeof window === 'undefined' ? 1440 : window.innerWidth))
  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return width
}

let runtimeCtx = null
let appNotify = () => {}

const STATUS_META = {
  upcoming: { label: '待召开', tone: 'idle' },
  recording: { label: '记录中', tone: 'blue' },
  'to-organize': { label: '待整理', tone: 'yellow' },
  draft: { label: '纪要草稿', tone: 'orange' },
  finalized: { label: '已定稿', tone: 'green' },
  archived: { label: '已归档', tone: 'gray' },
}
const STATUS_ORDER = ['upcoming', 'recording', 'to-organize', 'draft', 'finalized', 'archived']
const ANN_META = {
  action: { label: '行动事项', short: '行动', tone: 'blue', key: '1' },
  followup: { label: '需跟进事项', short: '跟进', tone: 'orange', key: '2' },
  highlight: { label: '重点内容', short: '重点', tone: 'yellow', key: '3' },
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

function fmtDateTimeShort(value) {
  if (!value) return ''
  const text = fmtDateTime(value)
  return text.length > 16 ? text.slice(5, 16) : text
}

function cnNum(i) {
  const digits = '零一二三四五六七八九'
  if (i < 10) return digits[i]
  if (i >= 100) return String(i)
  return (i >= 20 ? digits[Math.floor(i / 10)] : '') + '十' + (i % 10 ? digits[i % 10] : '')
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
    const wrapped = new Error('无法连接会议工作台的本地服务。请确认 DSH 正在运行；你的内容和本地草稿仍在。')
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

const MW_STYLE = `
.mw-root, .mw-root * { box-sizing: border-box; }
.mw-root {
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
  padding: 10px 16px; border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.mw-brand { display: flex; align-items: center; gap: 8px; font-weight: 650; font-size: 15px; letter-spacing: .02em; margin-right: 6px; white-space: nowrap; }
.mw-brand-mark { width: 26px; height: 26px; display: grid; place-items: center; border-radius: 7px; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-brand small { font-weight: 400; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.mw-nav { display: flex; flex-wrap: wrap; gap: 2px; align-items: center; }
.mw-navbtn { display:inline-flex;align-items:center;gap:2px;
  border: 0; background: transparent; border-radius: 6px; padding: 5px 10px; white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
}
.mw-navbtn svg { display:block; }
.mw-root .mw-item-head { flex-wrap:wrap; }
.mw-root .mw-field, .mw-root .mw-item-card { min-width:0; }
.mw-root .mw-quote { overflow-wrap:anywhere; }
.mw-root button:focus-visible { outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px; }
@media (max-width:1120px) { .mw-brand small {display:none} .mw-root .mw-navbtn {padding:5px 6px} }
.mw-navbtn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mw-navbtn.mw-active { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); font-weight: 600; }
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
.mw-btn-sm { min-height: 24px; padding: 2px 7px; font-size: 11px; }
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
.mw-home-grid { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, .92fr); gap: 16px; align-items: start; }
.mw-home-stack { display: flex; flex-direction: column; gap: 16px; }
.mw-home-panel { padding: 14px 16px; min-width: 0; }
.mw-home-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.mw-home-head h3 { margin: 0; font-size: 14px; }
.mw-home-row { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-top: 1px solid var(--dsw-alias-border-l1); cursor: pointer; }
.mw-home-row:first-of-type { border-top: 0; }
.mw-home-row:hover .mw-list-title { color: var(--dsw-alias-brand-primary); }
.mw-dateblock { flex: 0 0 auto; width: 42px; text-align: center; line-height: 1.2; }
.mw-dateblock b { display: block; font-size: 19px; }
.mw-dateblock span { font-size: 10px; color: var(--dsw-alias-label-secondary); }
.mw-quickbar { display: flex; flex-wrap: wrap; gap: 6px; }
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
.mw-record-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-top: 3px; font-size: 11px; color: var(--dsw-alias-label-secondary); }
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
.mw-editor { flex: 1 1 auto; min-height: 160px; overflow: auto; padding: 18px 24px 80px; outline: none; font-size: 14px; line-height: 1.85; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-editor:empty::before { content: attr(data-placeholder); color: var(--dsw-alias-state-idle-primary); pointer-events: none; }
.mw-editor h1 { font-size: 21px; line-height: 1.4; margin: 14px 0 7px; }
.mw-editor h2 { font-size: 18px; line-height: 1.4; margin: 13px 0 6px; }
.mw-editor h3 { font-size: 15px; line-height: 1.4; margin: 12px 0 5px; }
.mw-editor p { margin: 0 0 6px; }
.mw-editor ul, .mw-editor ol { padding-left: 25px; margin: 5px 0 9px; }
.mw-editor li { margin: 2px 0; }
.mw-editor blockquote { margin: 8px 0; padding: 4px 12px; border-left: 3px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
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
.mw-modal-body { padding: 14px 15px; overflow: auto; min-height: 0; }
.mw-modal-foot { padding: 10px 15px; border-top: 1px solid var(--dsw-alias-border-l1); display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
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
.mw-calendar-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); border-left: 1px solid var(--dsw-alias-border-l1); border-top: 1px solid var(--dsw-alias-border-l1); }
.mw-cal-weekday, .mw-cal-cell { border-right: 1px solid var(--dsw-alias-border-l1); border-bottom: 1px solid var(--dsw-alias-border-l1); min-width: 0; }
.mw-cal-weekday { padding: 7px 8px; font-size: 11px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }
.mw-cal-cell { min-height: 104px; padding: 5px; background: var(--dsw-alias-bg-layer-1); }
.mw-cal-cell.other { background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 60%, transparent); color: var(--dsw-alias-state-idle-primary); }
.mw-cal-cell.today { box-shadow: inset 0 0 0 2px var(--dsw-alias-brand-primary); }
.mw-cal-day { font-size: 11px; color: var(--dsw-alias-label-secondary); display: flex; justify-content: space-between; align-items: center; }
.mw-cal-event { display: block; width: 100%; border: 0; text-align: left; padding: 2px 4px; margin-top: 3px; border-radius: 4px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); font-size: 10px; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-cal-event:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent); }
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
.mw-root ::highlight(mw-highlight) { background-color: rgba(232, 197, 62, .33); }
@media (max-width: 1050px) {
  .mw-home-grid { grid-template-columns: minmax(0, 1fr); }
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
`


/* ---- 20-ui.js ---- */
const ICON_PATHS = {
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

function Button({ children, onClick, tone = '', size = '', disabled = false, title, type = 'button', style, className, busy = false }) {
  return Btn({
    type, onClick, disabled: disabled || busy, title,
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

function Modal({ title, onClose, children, footer, width = 680, className = '' }) {
  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') { event.stopPropagation(); onClose && onClose() } }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onClose])
  return D({ className: 'mw-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget) onClose && onClose() } },
    D({ className: `mw-modal ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title, style: { width } }, [
      D({ key: 'head', className: 'mw-modal-head' }, [
        h('h2', { key: 't' }, typeof title === 'function' ? title() : title),
        h('button', { key: 'x', type: 'button', className: 'mw-iconbtn', 'aria-label': '关闭', onClick: onClose }, h(Icon, { name: 'close' })),
      ]),
      D({ key: 'body', className: 'mw-modal-body' }, children),
      footer ? D({ key: 'foot', className: 'mw-modal-foot' }, footer) : null,
    ]))
}

function Tabs({ value, onChange, items, className = '', style = undefined }) {
  return D({ className: `mw-tabstrip ${className}`, style }, items.filter(Boolean).map(item =>
    Btn({ key: item.id, type: 'button', className: `mw-tab ${value === item.id ? 'mw-active' : ''}`, onClick: () => onChange(item.id) },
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

function formatReminderState(remindAt, completed) {
  if (completed) return { label: '', tone: 'gray', text: '' }
  if (!remindAt) return { label: '', tone: 'gray', text: '' }
  const at = new Date(remindAt)
  const now = new Date()
  if (Number.isNaN(at.getTime())) return { label: '', tone: 'gray', text: '' }
  const diff = at.getTime() - now.getTime()
  if (diff < 0) return { label: '已到期', tone: 'red', text: `已到提醒时间：${fmtDateTime(remindAt)}` }
  if (diff < 24 * 3600 * 1000) return { label: '即将到期', tone: 'orange', text: `提醒：${fmtDateTime(remindAt)}` }
  return { label: '', tone: 'gray', text: `提醒：${fmtDateTime(remindAt)}` }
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
      h('input', { key: 'i', className: 'mw-input', style: { fontSize: 17, fontWeight: 600, minHeight: 36 }, value: meeting.title || '', placeholder: '请输入会议名称', onChange: e => field('title', e.target.value) }),
    ]),
    D({ key: 'time', className: 'mw-grid4', style: { marginTop: 10 } }, [
      h(Field, { key: 'd', label: '会议日期' }, h('input', { className: 'mw-input', type: 'date', value: meeting.date || '', onChange: e => field('date', e.target.value) })),
      h(Field, { key: 's', label: '开始时间' }, h('input', { className: 'mw-input', type: 'time', value: meeting.startTime || '', onChange: e => field('startTime', e.target.value) })),
      h(Field, { key: 'e', label: '结束时间' }, h('input', { className: 'mw-input', type: 'time', value: meeting.endTime || '', onChange: e => field('endTime', e.target.value) })),
      h(Field, { key: 'l', label: '会议地点' }, [h('input', { key: 'i', className: 'mw-input', list: 'mw-location-list', value: meeting.location || '', placeholder: '例如：一号会议室', onChange: e => field('location', e.target.value) }), h('datalist', { key: 'd', id: 'mw-location-list' }, locations.map(x => h('option', { key: x, value: x })))]),
    ]),
    D({ key: 'status', style: { maxWidth: 260, marginTop: 10 } }, [
      h(Field, { key: 'st', label: '会议状态', hint: '状态仅用于辨识整理进度，可手动调整。' }, h('select', { className: 'mw-select', value: meeting.status || 'upcoming', onChange: e => field('status', e.target.value) }, STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label)))),
    ]),
    h(Field, { key: 'theme', label: '会议主题', style: { marginTop: 10 } }, h('textarea', { className: 'mw-textarea', rows: 2, value: meeting.theme || '', placeholder: '可多行输入会议主题 / 议题背景', onChange: e => field('theme', e.target.value) })),
    h(Field, { key: 'participants', label: '参会人员（直接输入文本）', hint: '每行一组，按需填写，例如：组长、XXX、XXX / 项目组：XXX、XXX。正式纪要和 AI 整理直接使用这段文本。', style: { marginTop: 14 } }, h('textarea', {
      className: 'mw-textarea', rows: 5, value: meeting.participantText || '',
      placeholder: '组长、XXX、XXX\n项目组：XXX、XXX\n运营组：XXX',
      onChange: e => field('participantText', e.target.value),
    })),
    h('div', { key: 'mat' }, h(MaterialsEditor, { meeting, updateMeeting })),
    h(Field, { key: 'remarks', label: '备注（仅内部使用）', hint: '备注只用于你自己，不会发送给 AI，也不会进入正式纪要或 Word。', style: { marginTop: 14 } }, h('textarea', { className: 'mw-textarea', rows: 2, value: meeting.remarks || '', onChange: e => field('remarks', e.target.value) })),
  ])
}

function CreateMeetingModal({ onClose, onCreate, initial = {}, notify }) {
  const [title, setTitle] = useState(initial.title || '')
  const [date, setDate] = useState(initial.date || localDateStr())
  const [startTime, setStartTime] = useState(initial.startTime || '')
  const [endTime, setEndTime] = useState(initial.endTime || '')
  const [location, setLocation] = useState(initial.location || '')
  const [theme, setTheme] = useState(initial.theme || '')
  const [busy, setBusy] = useState(false)
  const [more, setMore] = useState(false)
  async function submit(mode) {
    if (!title.trim()) { notify?.('请先填写会议名称'); return }
    setBusy(true)
    try {
      await onCreate({
        title: title.trim(), date, startTime, endTime, location: location.trim(), theme,
        remarks: initial.remarks || '', status: 'upcoming', source: initial.source || null,
        participantText: initial.participantText || '', materials: initial.materials || [],
      }, mode)
      onClose && onClose()
    } finally { setBusy(false) }
  }
  return h(Modal, {
    title: '新建会议', onClose, width: 600,
    footer: [
      h(Button, { key: 'cancel', onClick: onClose }, '取消'),
      h(Button, { key: 'quick', onClick: () => submit('record'), busy }, '只填名称，快速开始记录'),
      h(Button, { key: 'create', tone: 'primary', onClick: () => submit('info'), busy }, '创建并完善信息'),
    ],
  }, [
    D({ key: 'main' }, [
      h(Field, { key: 'title', label: '会议名称' }, h('input', { className: 'mw-input', autoFocus: true, value: title, placeholder: '例如：项目评审会', onChange: e => setTitle(e.target.value), onKeyDown: e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit('record') } })),
      D({ key: 'time', className: 'mw-grid4', style: { marginTop: 10 } }, [
        h(Field, { key: 'd', label: '日期' }, h('input', { className: 'mw-input', type: 'date', value: date, onChange: e => setDate(e.target.value) })),
        h(Field, { key: 's', label: '开始' }, h('input', { className: 'mw-input', type: 'time', value: startTime, onChange: e => setStartTime(e.target.value) })),
        h(Field, { key: 'e', label: '结束' }, h('input', { className: 'mw-input', type: 'time', value: endTime, onChange: e => setEndTime(e.target.value) })),
        h(Field, { key: 'l', label: '地点' }, h('input', { className: 'mw-input', value: location, onChange: e => setLocation(e.target.value) })),
      ]),
      h('button', { key: 'more', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', style: { marginTop: 8 }, onClick: () => setMore(v => !v) }, more ? '收起可选信息' : '展开主题等可选信息'),
      more ? D({ key: 'extra', style: { marginTop: 8 } }, [
        h(Field, { key: 'theme', label: '会议主题', style: { marginTop: 8 } }, h('textarea', { className: 'mw-textarea', rows: 2, value: theme, onChange: e => setTheme(e.target.value) })),
      ]) : null,
      h(Notice, { key: 'hint', tone: 'info', style: { marginTop: 12 } }, '会议创建后，参会人员、主题、资料等都可以在「会议信息」中继续补充。会议开始后直接进入记录，不需要先填完整表单。'),
    ]),
  ])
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
    templateId:m.minutes.templateId || workspace.settings.templateId}
}


/* ---- 35-items.js ---- */
function actionMissing(a) {
  return ACTION_FIELD_KEYS.filter(k => !String(a[k] || '').trim()).map(k => ACTION_FIELD_LABELS[k])
}

function ActionItemsEditor({ meeting, updateMeeting, workspace, compact = false, onLocate, notify, onFlush, readOnly = false }) {
  const [extract, setExtract] = useState({ loading: false, result: null, candidates: [], error: '' })
  const [dragId, setDragId] = useState(null)
  const [dragOverId, setDragOverId] = useState(null)
  const items = [...(meeting.actionItems || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const missingCount = items.filter(a => actionMissing(a).length).length

  function updateOne(id, patch) {
    updateMeeting(m => ({ ...m, actionItems: m.actionItems.map(a => a.id === id ? { ...a, ...patch, updatedAt: nowIso() } : a) }))
  }
  function addBlank() {
    updateMeeting(m => ({ ...m, actionItems: [...m.actionItems, {
      id: uid('action'), desc: '', plan: '', standard: '', deadline: '', owner: '', department: '',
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
  async function runExtract(target = null) {
    if (!items.includes(target)) target = null
    if (extract.loading) return
    setExtract({ loading: true, result: null, candidates: [], error: '' })
    try {
      await onFlush?.()
      const result = await mwApi(target ? 'ai.structure-action' : 'ai.extract-actions', { id: meeting.id, actionId:target?.id })
      if (target) result.target = target
      setExtract({ loading: false, result, candidates: result.items.map(item => ({ ...item, checked: true })), error: '' })
    } catch (error) {
      setExtract({ loading: false, result: null, candidates: [], error: errorMessage(error) })
    }
  }
  function updateCandidate(index, key, value) {
    setExtract(prev => ({ ...prev, candidates: prev.candidates.map((c, i) => i === index ? { ...c, [key]: value } : c) }))
  }
  function toggleCandidate(index, checked) {
    setExtract(prev => ({ ...prev, candidates: prev.candidates.map((c, i) => i === index ? { ...c, checked } : c) }))
  }
  function confirmCandidates() {
    const picked = extract.candidates.filter(c => c.checked && (c.desc || '').trim())
    if (!picked.length) { notify?.('请至少勾选一条行动事项。'); return }
    const target = extract.result?.target
    if (target) {
      if (picked.length !== 1) return notify?.('请选择一条建议。')
      if (items.find(a=>a.id===target.id)?.updatedAt !== target.updatedAt) return notify?.('原事项已更新，请重新整理。')
      const patch = {}
      for (const key of ACTION_FIELD_KEYS) {
        if (!target[key] || (key==='desc' && target.desc === target.sourceQuote.replace(/\s+/g,' ').trim()))
          patch[key] = picked[0][key] || target[key]
      }
      updateOne(target.id,patch)
      setExtract({loading:false,result:null,candidates:[],error:''})
      return notify?.('已采用建议，手动填写的字段已保留。')
    }
    let added = 0
    updateMeeting(m => {
      const list = [...m.actionItems]
      const existing = new Set(list.map(a => String(a.desc || '').replace(/\s+/g, '').toLowerCase()).filter(Boolean))
      let order = list.reduce((max, a) => Math.max(max, a.order || 0), -1) + 1
      for (const c of picked) {
        const norm = String(c.desc || '').replace(/\s+/g, '').toLowerCase()
        if (existing.has(norm)) continue
        existing.add(norm)
        list.push({
          id: uid('action'), desc: c.desc || '', plan: c.plan || '', standard: c.standard || '',
          deadline: c.deadline || '', owner: c.owner || '', department: c.department || '',
          sourceAnnotationId: null, sourceQuote: c.sourceQuote || '', order: order++, createdAt: nowIso(), updatedAt: nowIso(),
        })
        added++
      }
      return { ...m, actionItems: list }
    })
    setExtract({ loading: false, result: null, candidates: [], error: '' })
    notify?.(`已加入 ${added} 条 AI 提取的行动事项。所有字段仍可继续修改。`)
  }
  const ExtractingModal = extract.result ? h(Modal, {
    title: extract.result.target ? '整理此项 · 仅补空字段和原始描述' : 'AI 提取的行动事项 — 请确认', width: 920, onClose: () => setExtract(prev => ({ ...prev, result: null, candidates: [] })),
    footer: [
      h(Button, { key: 'cancel', onClick: () => setExtract(prev => ({ ...prev, result: null, candidates: [] })) }, '取消，不添加'),
      h(Button, { key: 'add', tone: 'primary', onClick: confirmCandidates }, extract.result.target ? '采用所选建议' : `添加已勾选的 ${extract.candidates.filter(c => c.checked).length} 条`),
    ],
  }, [
    D({ key: 'warn', className: 'mw-notice warn', style: { marginBottom: 8 } }, [
      ...(extract.result.warnings || []).map((w, i) => h('div', { key: i }, w)),
      extract.result.duplicates?.length ? h('div', { key: 'd' }, `已自动排除 ${extract.result.duplicates.length} 条与现有行动事项重复的结果。`) : null,
    ]),
    extract.candidates.length ? D({ key: 'list' }, extract.candidates.map((c, i) => D({ key: i, className: 'mw-item-card' }, [
      D({ key: 'h', className: 'mw-item-head' }, [
        h('input', { key: 'c', type: 'checkbox', checked: c.checked, onChange: e => toggleCandidate(i, e.target.checked) }),
        h('span', { key: 'i', className: 'mw-item-index' }, `候选 ${i + 1}`),
        c.missingFields?.length ? h(Badge, { key: 'm', tone: 'yellow' }, `待补：${c.missingFields.join('、')}`) : h(Badge, { key: 'm', tone: 'green' }, '字段完整'),
        h('span', { key: 's', className: 'mw-grow' }),
        h(Button, { key: 'del', size: 'sm', onClick: () => setExtract(prev => ({ ...prev, candidates: prev.candidates.filter((_, j) => j !== i) })) }, '不采用'),
      ]),
      D({ key: 'g', className: 'mw-grid3' }, ACTION_FIELD_KEYS.map(key => h('label', { key, className: 'mw-field' }, [
        h('span', { key: 'l', className: 'mw-field-title' }, ACTION_FIELD_LABELS[key]),
        key === 'plan' || key === 'standard'
          ? h('textarea', { className: 'mw-textarea', rows: 2, value: c[key] || '', onChange: e => updateCandidate(i, key, e.target.value) })
          : h('input', { className: 'mw-input', value: c[key] || '', onChange: e => updateCandidate(i, key, e.target.value) }),
      ]))),
      c.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, `来源：${c.sourceQuote}`) : null,
      c.confirmations?.length ? h('div', { key: 'cf', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `请确认：${c.confirmations.join('；')}`) : null,
    ]))) : h('div', { key: 'empty', className: 'mw-empty-inline' }, '没有发现需要新增的、与现有事项不重复的行动事项。'),
  ]) : null

  return D({ className: 'mw-action-editor' }, [
    D({ key: 'top', className: 'mw-row mw-row-wrap', style: { marginBottom: 6 } }, [
      h('span', { key: 'c', className: 'mw-xs mw-muted' }, `${items.length} 条行动事项${missingCount ? ` · ${missingCount} 条有缺失字段` : ''}`),
      h('span', { key: 'g', className: 'mw-grow' }),
      !readOnly ? h(Button, { key: 'extract', size: 'sm', onClick: runExtract, busy: extract.loading, title: 'AI 只从正式记录中提取候选，不直接写入，须由你确认' }, [h(Icon, { key: 'i', name: 'sparkles', size: 12 }), extract.loading ? '识别中…' : 'AI 提取']) : null,
      !readOnly ? h(Button, { key: 'add', size: 'sm', onClick: addBlank }, '+ 手动新增') : null,
    ]),
    extract.error ? h(Notice, { key: 'err', tone: 'error', style: { marginBottom: 6 } }, [
      D({ key: 'm' }, `AI 提取失败：${extract.error}`),
      h(Button, { key: 'retry', size: 'sm', onClick: runExtract, style: { marginTop: 4 } }, '重试'),
    ]) : null,
    items.length ? items.map((a, i) => {
      const missing = actionMissing(a)
      return D({
        key: a.id, className: `mw-item-card ${dragOverId === a.id ? 'mw-drop-target' : ''}`,
        onDragOver: !readOnly ? e => { e.preventDefault(); setDragOverId(a.id) } : undefined,
        onDragLeave: !readOnly ? () => setDragOverId(prev => prev === a.id ? null : prev) : undefined,
        onDrop: !readOnly ? e => { e.preventDefault(); reorderByDrag(dragId, a.id); setDragId(null); setDragOverId(null) } : undefined,
      }, [
        D({ key: 'h', className: 'mw-item-head' }, [
          !readOnly ? h('span', { key: 'dh', className: 'mw-drag-handle', draggable: true, title: '拖动调整顺序', onDragStart: e => { setDragId(a.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', a.id) }, onDragEnd: () => { setDragId(null); setDragOverId(null) } }, '⠿') : null,
          h('span', { key: 'i', className: 'mw-item-index' }, String(i + 1)),
          missing.length ? h(Badge, { key: 'm', tone: 'yellow' }, `缺：${missing.join('、')}`) : h(Badge, { key: 'm', tone: 'green' }, '六字段完整'),
          h('span', { key: 'sp', className: 'mw-grow' }),
          !readOnly && a.sourceQuote ? h(Button,{key:'structure',size:'sm',disabled:extract.loading,onClick:()=>runExtract(a)},'AI 整理此项') : null,
          !readOnly ? h(IconButton, { key: 'up', icon: 'chevronLeft', size: 12, title: '上移', disabled: i === 0, onClick: () => move(i, -1) }) : null,
          !readOnly ? h(IconButton, { key: 'dn', icon: 'chevronRight', size: 12, title: '下移', disabled: i === items.length - 1, onClick: () => move(i, 1) }) : null,
          !readOnly ? h(IconButton, { key: 'del', icon: 'trash', size: 13, title: '删除行动事项', onClick: () => { if (window.confirm('删除这条行动事项？原始会议记录不会被删除。')) remove(a.id) } }) : null,
        ]),
        D({ key: 'fields', className: 'mw-action-fields' }, [
          D({ key: 'top', className: 'mw-action-top-grid', style: { gridTemplateColumns: compact ? 'minmax(0, 1fr)' : 'minmax(0, .8fr) minmax(0, 1.4fr)' } }, [
            h('label', { key: 'desc', className: 'mw-field' }, [
              h('span', { key: 'l', className: 'mw-compact-label' }, `事项描述${missing.includes(ACTION_FIELD_LABELS.desc) ? ' · 待补' : ''}`),
              h('input', { key: 'i', className: 'mw-input', value: a.desc || '', readOnly, onChange: e => updateOne(a.id, { desc: e.target.value }) }),
            ]),
            h('label', { key: 'plan', className: 'mw-field' }, [
              h('span', { key: 'l', className: 'mw-compact-label' }, `行动计划${missing.includes(ACTION_FIELD_LABELS.plan) ? ' · 待补' : ''}`),
              h('textarea', {
                key: 'i', className: 'mw-textarea mw-action-plan', value: a.plan || '', readOnly,
                rows: Math.max(1, Math.min(4, Math.ceil((a.plan || '').length / (compact ? 26 : 65)))),
                placeholder: '可填写几十个字的行动计划…', onChange: e => updateOne(a.id, { plan: e.target.value }),
              }),
            ]),
          ]),
          D({ key: 'short', className: 'mw-action-short-grid', style: { gridTemplateColumns: compact ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1.45fr) minmax(86px, .85fr) minmax(72px, .7fr) minmax(102px, 1fr)' } },
            ['standard', 'deadline', 'owner', 'department'].map(key =>
              h('label', { key, className: 'mw-field' }, [
                h('span', { key: 'l', className: 'mw-compact-label' }, `${ACTION_FIELD_LABELS[key]}${missing.includes(ACTION_FIELD_LABELS[key]) ? ' · 待补' : ''}`),
                h('input', { key: 'i', className: 'mw-input', value: a[key] || '', readOnly, onChange: e => updateOne(a.id, { [key]: e.target.value }) }),
              ]))),
        ]),
        a.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, [
          `来源原文：${clipText(a.sourceQuote, compact ? 120 : 260)}`,
          onLocate ? h('button', { key: 'l', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', style: { marginLeft: 4 }, onClick: () => onLocate(a.sourceQuote, 0) }, '定位原文') : null,
        ]) : null,
      ])
    }) : h(EmptyState, { title: '尚无行动事项' }, '可在会议记录中选中文字后点击「行动事项」，也可以手动新增，或让 AI 提取候选后再确认。'),
    ExtractingModal,
  ])
}

function FollowUpFields({ follow, categories, onChange, showDetail = true, onGenerated, meeting, compact = false }) {
  const cat = categories.find(c => c.id === follow.categoryId)
  const isMeetingCategory = cat && cat.name === '会议安排'
  return D({ className: compact ? '' : 'mw-item-card' }, [
    D({ key: 't', className: 'mw-field' }, [
      h('span', { key: 'l', className: 'mw-compact-label' }, '跟进事项标题'),
      h('input', { key: 'i', className: 'mw-input', value: follow.title || '', placeholder: '例如：安排产品专题讨论会', onChange: e => onChange({ title: e.target.value }) }),
    ]),
    D({ key: 'meta', className: 'mw-grid2', style: { marginTop: 5 } }, [
      h('label', { key: 'cat', className: 'mw-field' }, [
        h('span', { key: 'l', className: 'mw-compact-label' }, '分类'),
        h('select', { key: 's', className: 'mw-select', value: follow.categoryId || 'cat-other', onChange: e => onChange({ categoryId: e.target.value }) }, categories.map(c => h('option', { key: c.id, value: c.id }, c.name))),
      ]),
      h('label', { key: 'rem', className: 'mw-field' }, [
        h('span', { key: 'l', className: 'mw-compact-label' }, '提醒时间'),
        h('input', { key: 'i', className: 'mw-input', type: 'datetime-local', value: follow.remindAt || '', onChange: e => onChange({ remindAt: e.target.value }) }),
      ]),
    ]),
    showDetail ? h('label', { key: 'd', className: 'mw-field', style: { marginTop: 5 } }, [
      h('span', { key: 'l', className: 'mw-compact-label' }, '详细说明'),
      h('textarea', { key: 'i', className: 'mw-textarea', rows: compact ? 2 : 3, value: follow.detail || '', onChange: e => onChange({ detail: e.target.value }) }),
    ]) : null,
    follow.completed ? h('label', { key: 'r', className: 'mw-field', style: { marginTop: 5 } }, [
      h('span', { key: 'l', className: 'mw-compact-label' }, '处理结果 / 备注'),
      h('textarea', { key: 'i', className: 'mw-textarea', rows: 2, value: follow.result || '', onChange: e => onChange({ result: e.target.value }) }),
    ]) : null,
    onGenerated ? h('div', { key: 'ai', className: 'mw-row', style: { marginTop: 5 } }, [
      h(Button, { key: 'a', size: 'sm', onClick: onGenerated, busy: false }, [h(Icon, { key: 'i', name: 'sparkles', size: 12 }), 'AI 完善建议']),
      isMeetingCategory ? h('span', { key: 'h', className: 'mw-xs mw-muted' }, '「会议安排」类事项可一键创建会议草稿') : null,
    ]) : null,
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
    D({ key: 'hint', className: 'mw-xs mw-muted', style: { marginBottom: 8, lineHeight: 1.65 } }, '标注只保留行动、跟进和重点。蓝色“行动”、黄色“重点”会进入整理参考；橙色“需跟进”在程序侧不进入 AI 输入，也不导出 Word。'),
    annotations.length ? annotations.map(ann => {
      const meta = ANN_META[ann.type] || ANN_META.highlight
      const source = plain.replace(/\s/g,'')
      const quote = ann.quote.replace(/\s/g,'')
      const found = !ann.orphaned && quote && source.includes(quote)
      const ambiguous = ann.type==='followup' && found && source.indexOf(quote)!==source.lastIndexOf(quote)
      return D({ key: ann.id, className: 'mw-item-card' }, [
        D({ key: 'h', className: 'mw-item-head' }, [
          h('span', { key: 'd', className: `mw-dot ${meta.tone}` }),
          h('select', { key: 't', className: 'mw-select', style: { width: 132, minHeight: 25, padding: '2px 6px', fontSize: 11 }, value: ann.type, onChange: e => {
            if (ann.type === 'followup' && !window.confirm('更改后这段原文可能进入正式纪要，确认继续？')) return
            update(ann.id, { type: e.target.value })
          } }, Object.entries(ANN_META).map(([k, v]) => h('option', { key: k, value: k }, v.label))),
          (!found || ambiguous) ? h(Badge, { key: 'o', tone: 'yellow' }, ambiguous ? '原文重复，请重新标注完整句子' : '原文未定位') : null,
          h('span', { key: 'sp', className: 'mw-grow' }),
          h(IconButton, { key: 'loc', icon: 'eye', title: '定位原文', onClick: () => onLocate && onLocate(ann.quote, ann.start || 0) }),
          h(IconButton, { key: 'x', icon: 'trash', title: '移除标注', onClick: () => remove(ann) }),
        ]),
        h('div', { key: 'q', className: 'mw-quote' }, ann.quote),
      ])
    }) : h(EmptyState, { title: '尚无会议标注' }, '在会议记录中选中文字，使用浮动条或 Alt/Option + 1–3 快速标注。')
  ])
}


/* ---- 40-home-calendar.js ---- */
function MeetingInlineRow({ meeting, onOpen, showDate = true }) {
  return D({ className: 'mw-home-row', role: 'button', tabIndex: 0, onClick: () => onOpen && onOpen(meeting.id, meeting._openTab), onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen && onOpen(meeting.id, meeting._openTab) } } }, [
    showDate ? D({ key: 'd', className: 'mw-dateblock' }, [
      h('b', { key: 'd' }, meeting.date ? meeting.date.slice(8, 10) : '—'),
      h('span', { key: 'm' }, meeting.date ? `${Number(meeting.date.slice(5, 7))}月 ${meeting.date <= localDateStr() ? '已到' : '待到'}` : '待定'),
    ]) : h(Icon, { key: 'i', name: 'calendar', size: 16 }),
    D({ key: 'm', className: 'mw-list-main' }, [
      D({ key: 't', className: 'mw-list-title' }, meeting.title || '未命名会议'),
      D({ key: 's', className: 'mw-list-sub' }, `${fmtDateCN(meeting.date, true)} · ${fmtTimeLabel(meeting)}${meeting.location ? ' · ' + meeting.location : ''}`),
    ]),
    h(StatusBadge, { key: 's', status: meeting.status }),
  ])
}

function HomeView({ meetings, followUps, onOpenMeeting, onGo, onNewMeeting, onCompleteFollowUp, today }) {
  const live = meetings.filter(m => !m.deletedAt)
  const todayList = live.filter(m => m.date === today && m.status !== 'archived').sort(compareMeetingStart)
  const upcoming = live.filter(m => m.date > today && m.status !== 'archived').sort(compareMeetingStart).slice(0, 6)
  const pending = live.filter(m => m.date && m.date <= today && m.status !== 'archived' && m.status !== 'finalized').sort((a, b) => compareMeetingStart(b, a)).slice(0, 8)
  const pendingFollow = followUps.filter(f => !f.completed).sort((a, b) => {
    const ax = a.remindAt || '9999'
    const bx = b.remindAt || '9999'
    return ax.localeCompare(bx) || a.createdAt.localeCompare(b.createdAt)
  }).slice(0, 8)

  function openWhere(id, tab) {
    const meeting = meetings.find(m => m.id === id)
    if (!meeting) return
    onOpenMeeting(id, tab || (meeting.status === 'upcoming' && meeting.date > today ? 'info' : (meeting.hasMinutes ? 'minutes' : 'record')))
  }
  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'left' }, [
        h('h1', { key: 't', className: 'mw-page-title' }, '会议工作台'),
        h('p', { key: 's', className: 'mw-page-sub' }, `${fmtDateCN(today, true)} · 记录、整理、跟进，在同一处完成`),
      ]),
      D({ key: 'right', className: 'mw-grow mw-row mw-row-wrap', style: { justifyContent: 'flex-end' } }, [
        h(Button, { key: 'new', tone: 'primary', onClick: onNewMeeting }, [h(Icon, { key: 'i', name: 'plus', size: 14 }), '新建会议']),
        h(Button, { key: 'rec', onClick: () => onGo('record-quick') }, [h(Icon, { key: 'i', name: 'edit', size: 14 }), '快速开始记录']),
        h(Button, { key: 'import', onClick: () => onGo('import') }, [h(Icon, { key: 'i', name: 'import', size: 14 }), '从 Coremail 导入']),
      ]),
    ]),
    D({ key: 'grid', className: 'mw-home-grid' }, [
      D({ key: 'left', className: 'mw-home-stack' }, [
        D({ key: 'today', className: 'mw-panel mw-home-panel' }, [
          D({ key: 'h', className: 'mw-home-head' }, [h('h3', { key: 't' }, '今日会议'), h('span', { key: 'c', className: 'mw-xs mw-muted' }, `${todayList.length} 场`)]),
          todayList.length ? todayList.map(m => h(MeetingInlineRow, { key: m.id, meeting: m, onOpen: openWhere })) : h(EmptyState, { title: '今天暂时没有会议' }, '可以手动新建会议，或从 Coremail 导入已安排的行程。', h('div', { key: 'a', style: { marginTop: 8 } }, h(Button, { tone: 'primary', onClick: onNewMeeting }, '新建今日会议'))),
        ]),
        D({ key: 'upcoming', className: 'mw-panel mw-home-panel' }, [
          D({ key: 'h', className: 'mw-home-head' }, [h('h3', { key: 't' }, '即将召开'), h('button', { key: 'all', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', onClick: () => onGo('meetings') }, '查看会议管理')]),
          upcoming.length ? upcoming.map(m => h(MeetingInlineRow, { key: m.id, meeting: m, onOpen: openWhere })) : h('div', { className: 'mw-empty-inline' }, '近期没有已纳入工作台的会议。'),
        ]),
        D({ key: 'pending', className: 'mw-panel mw-home-panel' }, [
          D({ key: 'h', className: 'mw-home-head' }, [h('h3', { key: 't' }, '待整理纪要'), h('span', { key: 'c', className: 'mw-xs mw-muted' }, `${pending.length} 场`)]),
          pending.length ? pending.map(m => h(MeetingInlineRow, { key: m.id, meeting: { ...m, _openTab: m.hasMinutes ? 'minutes' : 'record' }, onOpen: openWhere })) : h('div', { className: 'mw-empty-inline' }, '已召开的会议都已定稿或归档。'),
        ]),
      ]),
      D({ key: 'right', className: 'mw-home-stack' }, [
        D({ key: 'follow', className: 'mw-panel mw-home-panel' }, [
          D({ key: 'h', className: 'mw-home-head' }, [h('h3', { key: 't' }, '我的待跟进'), h('button', { key: 'all', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', onClick: () => onGo('followups') }, '查看全部')]),
          pendingFollow.length ? pendingFollow.map(f => {
            const state = formatReminderState(f.remindAt, f.completed)
            return D({ key: f.id, className: 'mw-home-row' }, [
              h('input', { key: 'c', type: 'checkbox', checked: false, title: '标记为已完成', onChange: () => onCompleteFollowUp(f) }),
              D({ key: 'm', className: 'mw-list-main' }, [
                D({ key: 't', className: 'mw-list-title', title: f.title }, f.title || '未命名跟进事项'),
                D({ key: 's', className: 'mw-list-sub' }, `${f.meetingTitle || '未关联会议'}${state.text ? ' · ' + state.text : ' · 未设提醒'}`),
              ]),
              state.label ? h(Badge, { key: 'b', tone: state.tone }, state.label) : null,
            ])
          }) : h(EmptyState, { title: '没有待处理的个人跟进事项' }, '会议记录中选中一段话，点击「需跟进事项」即可加入这里。'),
        ]),
        D({ key: 'quick', className: 'mw-panel mw-home-panel' }, [
          D({ key: 'h', className: 'mw-home-head' }, h('h3', null, '快捷操作')),
          D({ key: 'b', className: 'mw-quickbar' }, [
            h(Button, { key: 'n', onClick: onNewMeeting }, [h(Icon, { key: 'i', name: 'plus' }), '新建会议']),
            h(Button, { key: 'i', onClick: () => onGo('import') }, [h(Icon, { key: 'i', name: 'import' }), '从 Coremail 导入']),
            h(Button, { key: 'r', onClick: () => onGo('record-quick') }, [h(Icon, { key: 'i', name: 'edit' }), '快速开始记录']),
            h(Button, { key: 'h', onClick: () => onGo('meetings') }, [h(Icon, { key: 'i', name: 'list' }), '历史会议']),
            h(Button, { key: 'f', onClick: () => onGo('followups') }, [h(Icon, { key: 'i', name: 'followup' }), '我的跟进']),
          ]),
          h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 10, lineHeight: 1.7 } }, '模型辅助不会自动写入任何结论。所有 AI 结果都要经你确认；原始会议记录始终单独保留。'),
        ]),
      ]),
    ]),
  ])
}

function CalendarView({ meetings, onOpenMeeting }) {
  const now = new Date()
  const [cursor, setCursor] = useState(new Date(now.getFullYear(), now.getMonth(), 1))
  const [selectedDay, setSelectedDay] = useState(localDateStr())
  const live = meetings.filter(m => !m.deletedAt)
  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const first = new Date(year, month, 1)
  const startOffset = (first.getDay() + 6) % 7
  const start = new Date(year, month, 1 - startOffset)
  const cells = Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    return { date, key: localDateStr(date), inMonth: date.getMonth() === month }
  })
  const byDate = new Map()
  for (const m of live) {
    if (!m.date) continue
    if (!byDate.has(m.date)) byDate.set(m.date, [])
    byDate.get(m.date).push(m)
  }
  for (const list of byDate.values()) list.sort(compareMeetingStart)
  function shift(n) { setCursor(new Date(year, month + n, 1)) }
  const dayList = (byDate.get(selectedDay) || []).sort(compareMeetingStart)
  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议日历'), h('p', { key: 's', className: 'mw-page-sub' }, '查看已纳入工作台的会议，点击会议进入详情。')]),
      D({ key: 'r', className: 'mw-grow mw-row', style: { justifyContent: 'flex-end', flexWrap: 'wrap' } }, [
        h(Button, { key: 'p', onClick: () => shift(-1) }, [h(Icon, { key: 'i', name: 'chevronLeft', size: 13 }), '上个月']),
        h('strong', { key: 'm', style: { fontSize: 15, minWidth: 100, textAlign: 'center' } }, `${year}年${month + 1}月`),
        h(Button, { key: 'n', onClick: () => shift(1) }, ['下个月', h(Icon, { key: 'i', name: 'chevronRight', size: 13 })]),
        h(Button, { key: 't', onClick: () => { setCursor(new Date(now.getFullYear(), now.getMonth(), 1)); setSelectedDay(localDateStr()) } }, '回到今天'),
      ]),
    ]),
    D({ key: 'cal', className: 'mw-calendar-grid' }, [
      ...['周一', '周二', '周三', '周四', '周五', '周六', '周日'].map(w => h('div', { key: w, className: 'mw-cal-weekday' }, w)),
      ...cells.map(cell => {
        const dayMeetings = byDate.get(cell.key) || []
        return D({ key: cell.key, className: `mw-cal-cell ${cell.inMonth ? '' : 'other'} ${cell.key === localDateStr() ? 'today' : ''}`, onClick: () => setSelectedDay(cell.key), role: 'button', tabIndex: 0, onKeyDown: e => { if (e.key === 'Enter') setSelectedDay(cell.key) } }, [
          D({ key: 'd', className: 'mw-cal-day' }, [h('span', { key: 'n' }, String(cell.date.getDate())), dayMeetings.length ? h('span', { key: 'c' }, `${dayMeetings.length} 场`) : null]),
          ...dayMeetings.slice(0, 3).map(m => h('button', { key: m.id, type: 'button', className: 'mw-cal-event', title: `${m.title} ${fmtTimeLabel(m)}`, onClick: e => { e.stopPropagation(); onOpenMeeting(m.id) } }, `${m.startTime ? m.startTime + ' ' : ''}${m.title || '未命名会议'}`)),
          dayMeetings.length > 3 ? h('div', { key: 'more', className: 'mw-xs mw-muted', style: { marginTop: 2 } }, `+${dayMeetings.length - 3} 场`) : null,
        ])
      }),
    ]),
    D({ key: 'day', className: 'mw-section' }, [
      D({ key: 'h', className: 'mw-section-title' }, `${fmtDateCN(selectedDay, true)} 的会议`),
      dayList.length ? D({ key: 'p', className: 'mw-panel mw-list' }, dayList.map(m => D({ key: m.id, className: 'mw-list-row' }, [
        D({ key: 't', className: 'mw-list-main' }, [D({ key: 'a', className: 'mw-list-title' }, m.title || '未命名会议'), D({ key: 'b', className: 'mw-list-sub' }, `${fmtTimeLabel(m)}${m.location ? ' · ' + m.location : ''}`)]),
        h(StatusBadge, { key: 's', status: m.status }),
        h(Button, { key: 'o', size: 'sm', onClick: () => onOpenMeeting(m.id) }, '打开'),
      ]))) : h('div', { key: 'e', className: 'mw-empty-inline' }, '这一天没有已纳入工作台的会议。'),
    ]),
  ])
}

function MeetingsView({ meetings, onOpenMeeting, onDuplicate, onDelete, onRestore, onArchive, onNewMeeting, onGo, notify }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('active')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [mode, setMode] = useState('list')
  const filtered = useMemo(() => {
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
    }).sort((a, b) => compareMeetingStart(b, a))
  }, [meetings, query, status, from, to])

  if (mode === 'calendar') return D({ className: 'mw-root' }, [
    D({ key: 'bar', className: 'mw-page-head', style: { padding: '14px 24px 0', marginBottom: 0, flex: '0 0 auto' } }, [
      h('div', { key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议日历'), h('p', { key: 's', className: 'mw-page-sub' }, '按月查看全部已纳入的会议。')]),
      D({ key: 'r', className: 'mw-grow mw-row', style: { justifyContent: 'flex-end' } }, [h(Button, { key: 'v', onClick: () => setMode('list') }, [h(Icon, { key: 'i', name: 'list' }), '切换到列表'])]),
    ]),
    D({ key: 'cal', className: 'mw-grow mw-scroll' }, h(CalendarView, { meetings, onOpenMeeting })),
  ])

  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'left' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议管理'), h('p', { key: 's', className: 'mw-page-sub' }, '查找、复用、归档或删除会议。搜索覆盖会议名称、原始记录与正式纪要正文。')]),
      D({ key: 'right', className: 'mw-grow mw-row mw-row-wrap', style: { justifyContent: 'flex-end' } }, [
        h(Button, { key: 'new', tone: 'primary', onClick: onNewMeeting }, [h(Icon, { key: 'i', name: 'plus' }), '新建会议']),
        h(Button, { key: 'cal', onClick: () => setMode('calendar') }, [h(Icon, { key: 'i', name: 'calendar' }), '日历视图']),
      ]),
    ]),
    D({ key: 'filters', className: 'mw-panel mw-panel-pad' }, [
      D({ key: 'row1', className: 'mw-row mw-row-wrap' }, [
        D({ key: 'search', className: 'mw-grow', style: { position: 'relative', minWidth: 220, flexBasis: 320 } }, [h(Icon, { name: 'search', style: { position: 'absolute', margin: '8px 0 0 8px', color: 'var(--dsw-alias-label-secondary)' } }), h('input', { className: 'mw-input', style: { paddingLeft: 28 }, value: query, placeholder: '搜索会议名称、会议记录或纪要正文…', onChange: e => setQuery(e.target.value) })]),
        h('select', { key: 'st', className: 'mw-select', style: { width: 150 }, value: status, onChange: e => setStatus(e.target.value) }, [
          h('option', { key: 'a', value: 'active' }, '全部有效会议'), ...STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label)), h('option', { key: 't', value: 'trash' }, '回收站'),
        ]),
        h('label', { key: 'from', className: 'mw-row mw-xs mw-muted' }, ['从', h('input', { type: 'date', className: 'mw-input', style: { width: 128 }, value: from, onChange: e => setFrom(e.target.value) })]),
        h('label', { key: 'to', className: 'mw-row mw-xs mw-muted' }, ['到', h('input', { type: 'date', className: 'mw-input', style: { width: 128 }, value: to, onChange: e => setTo(e.target.value) })]),
      ]),
      D({ key: 'row2', className: 'mw-row mw-row-wrap', style: { marginTop: 8 } }, [
        h('span', { key: 'c', className: 'mw-xs mw-muted' }, `找到 ${filtered.length} 场会议`),
        h('span', { key: 'sp', className: 'mw-grow' }),
        h('input', { key: 'file', type: 'file', accept: '.ics,text/calendar', style: { display: 'none' }, id: 'mw-list-ics-file', onChange: async e => { const file = e.target.files?.[0]; if (!file) return; const text = await readFileAsText(file); onGo && onGo('import', { icsText: text, icsFileName: file.name }); e.target.value = '' } }),
        h('label', { key: 'ics', htmlFor: 'mw-list-ics-file', className: 'mw-btn' }, [h(Icon, { key: 'i', name: 'upload' }), '导入 ICS 文件']),
      ]),
    ]),
    D({ key: 'list', className: 'mw-section' }, [
      filtered.length ? D({ className: 'mw-panel' }, h('table', { className: 'mw-table' }, [
        h('thead', { key: 'h' }, h('tr', null, [h('th', { key: 't' }, '会议'), h('th', { key: 'd' }, '时间'), h('th', { key: 's' }, '状态'), h('th', { key: 'c' }, '事项'), h('th', { key: 'a' }, '操作')])),
        h('tbody', { key: 'b' }, filtered.map(m => h('tr', { key: m.id }, [
          h('td', { key: 't', style: { minWidth: 220 } }, [h('button', { type: 'button', className: 'mw-btn mw-btn-ghost', style: { padding: 0, minHeight: 0, fontWeight: 600, textAlign: 'left', whiteSpace: 'normal' }, onClick: () => onOpenMeeting(m.id) }, m.title || '未命名会议'), h('div', { key: 'x', className: 'mw-xs mw-muted' }, m.location || '地点待定')]),
          h('td', { key: 'd' }, [h('div', { key: 'd' }, fmtDateCN(m.date)), h('div', { key: 't', className: 'mw-xs mw-muted' }, fmtTimeLabel(m))]),
          h('td', { key: 's' }, h(StatusBadge, { status: m.status })),
          h('td', { key: 'c', className: 'mw-xs mw-muted' }, [m.actionCount ? `${m.actionCount} 条行动事项` : null, m.followPending ? `${m.followPending} 条待跟进` : null].filter(Boolean).join(' · ') || '—'),
          h('td', { key: 'a' }, D({ className: 'mw-row mw-row-wrap', style: { gap: 4 } }, status === 'trash' ? [
            h(Button, { key: 'r', size: 'sm', tone: 'primary', onClick: () => onRestore(m.id) }, '恢复'),
          ] : [
            h(Button, { key: 'o', size: 'sm', onClick: () => onOpenMeeting(m.id) }, m.status === 'finalized' || m.status === 'archived' ? '查看' : '打开'),
            h(Button, { key: 'dup', size: 'sm', title: '只复制基本信息和参会人员文本，不复制记录、纪要、行动事项及个人跟进', onClick: () => onDuplicate(m.id) }, '复制'),
            h(Button, { key: 'ar', size: 'sm', onClick: () => onArchive(m) }, m.status === 'archived' ? '取消归档' : '归档'),
            h(Button, { key: 'del', size: 'sm', tone: 'danger', onClick: () => onDelete(m) }, '删除'),
          ])),
        ]))),
      ])) : h(EmptyState, { title: status === 'trash' ? '回收站为空' : '没有符合条件的会议' }, status === 'trash' ? '删除的会议会先进入回收站，可在此恢复。' : '调整筛选条件，或直接新建一场会议。', h('div', { key: 'a' }, h(Button, { key: 'n', tone: 'primary', onClick: onNewMeeting }, '新建会议'))),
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
  for (const type of ['highlight','action','followup']) {
    const group = []
    for (const ann of annotations || []) {
      if (ann.type !== type || ann.orphaned || !ann.quote) continue
      const found = locateTextQuote(editor, ann.quote, Number(ann.start) || 0)
      if (found) group.push(found.range)
    }
    if (group.length) {
      const highlight = new Highlight()
      group.forEach(range => { try { highlight.add(range) } catch {} })
      CSS.highlights.set(`mw-${type}`, highlight)
    }
  }
}

function RichEditor({ meeting, updateMeeting, editorRef, annotations, onAnnotate, notify }) {
  const [findOpen, setFindOpen] = useState(false)
  const [findText, setFindText] = useState('')
  const [replaceText, setReplaceText] = useState('')
  const [selection, setSelection] = useState(null)
  const selectionRef = useRef(null)
  const annotationsRef = useRef(annotations)
  const findState = useRef({ query: '', index: 0 })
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
      const followUps = m.followUps.map(f=>{
        const quote = links.get(f.sourceAnnotationId)
        if (!quote || quote === f.sourceQuote) return f
        const title = text => text.replace(/\s+/g,' ').trim().slice(0,120)
        return {...f,sourceQuote:quote,detail:f.detail===f.sourceQuote?quote:f.detail,
          title:f.title===title(f.sourceQuote || '')?title(quote):f.title}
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
    if (el.innerHTML !== (meeting.record.html || '')) el.innerHTML = meeting.record.html || ''
    previousText.current = el.textContent || ''
    // Keep the browser selection when the editor is active.
  }, [meeting.id, meeting.record.html, editorRef])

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
      setSelection({
        quote, start, end: start + quote.length,
        left: Math.max(8, Math.min((window.innerWidth || 1200) - 450, rect.left)),
        top: Math.max(8, (rect.top || 0) - 46),
      })
    }
    document.addEventListener('selectionchange', onSelection)
    return () => document.removeEventListener('selectionchange', onSelection)
  }, [meeting.id, editorRef])

  function chooseAnnotation(type) {
    const current = selectionRef.current
    if (!current || !current.quote.trim()) { notify?.('请先在会议记录中选中一段文字'); return }
    onAnnotate(type, current)
    window.getSelection()?.removeAllRanges()
    setSelection(null)
  }

  function onKeyDown(event) {
    const digit = event.code?.match(/^Digit([123])$/)?.[1] || event.key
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
  function doFind() {
    const el = editorRef.current
    const query = findText
    if (!el || !query) return
    const text = el.textContent || ''
    const state = findState.current
    let index = state.query === query ? state.index : 0
    const from = index >= 0 ? text.indexOf(query, index) : -1
    const at = from >= 0 ? from : text.indexOf(query)
    if (at < 0) { notify?.('未找到匹配文字'); return }
    const range = textOffsetRange(el, at, at + query.length)
    if (!range) { notify?.('未找到匹配文字'); return }
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(range)
    findState.current = { query, index: at + query.length }
    try { range.startContainer.parentElement?.scrollIntoView({ block: 'center' }) } catch {}
  }
  function doReplace() {
    const el = editorRef.current
    if (!el || !findText) return
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0 || sel.toString() !== findText) { doFind(); return }
    try { document.execCommand('insertText', false, replaceText) } catch {}
    emit()
    findState.current = { query: findText, index: 0 }
    doFind()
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

  const q = selection ? selection.quote : ''
  return D({ className: 'mw-editor-wrap' }, [
    D({ key: 'toolbar', className: 'mw-toolbar', onMouseDown: e => { if (e.target.closest('button')) e.preventDefault() } }, [
      h(Button, { key: 'undo', size: 'sm', tone: 'ghost', title: '撤销', onClick: () => cmd('undo') }, '↶'),
      h(Button, { key: 'redo', size: 'sm', tone: 'ghost', title: '重做', onClick: () => cmd('redo') }, '↷'),
      h('span', { key: 's1', className: 'mw-toolsep' }),
      h(Button, { key: 'b', size: 'sm', tone: 'ghost', title: '加粗', onClick: () => cmd('bold'), style: { fontWeight: 700 } }, 'B'),
      h(Button, { key: 'h1', size: 'sm', tone: 'ghost', title: '一级标题', onClick: () => block('h1') }, 'H1'),
      h(Button, { key: 'h2', size: 'sm', tone: 'ghost', title: '二级标题', onClick: () => block('h2') }, 'H2'),
      h(Button, { key: 'h3', size: 'sm', tone: 'ghost', title: '三级标题', onClick: () => block('h3') }, 'H3'),
      h(Button, { key: 'p', size: 'sm', tone: 'ghost', title: '正文段落', onClick: () => block('p') }, '正文'),
      h('span', { key: 's2', className: 'mw-toolsep' }),
      h(Button, { key: 'ol', size: 'sm', tone: 'ghost', title: '有序列表', onClick: () => cmd('insertOrderedList') }, '1.'),
      h(Button, { key: 'ul', size: 'sm', tone: 'ghost', title: '无序列表', onClick: () => cmd('insertUnorderedList') }, '•'),
      h(Button, { key: 'ind', size: 'sm', tone: 'ghost', title: '增加缩进', onClick: () => cmd('indent') }, '→'),
      h(Button, { key: 'out', size: 'sm', tone: 'ghost', title: '减少缩进', onClick: () => cmd('outdent') }, '←'),
      h('span', { key: 's3', className: 'mw-toolsep' }),
      h(Button, { key: 'hl', size: 'sm', tone: 'ghost', title: '高亮（使用文字标记）', onClick: highlightSelection }, '高亮'),
      h(Button, { key: 'cf', size: 'sm', tone: 'ghost', title: '清除文字格式', onClick: clearFormat }, '清除格式'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      h(Button, { key: 'find', size: 'sm', tone: 'ghost', onClick: () => setFindOpen(v => !v) }, '查找 / 替换'),
    ]),
    findOpen ? D({ key: 'find', className: 'mw-panel mw-panel-pad', style: { margin: '6px 10px 0', display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' } }, [
      h('input', { key: 'q', className: 'mw-input', style: { width: 180 }, value: findText, placeholder: '查找内容', onChange: e => setFindText(e.target.value), onKeyDown: e => { if (e.key === 'Enter') { e.preventDefault(); doFind() } } }),
      h('input', { key: 'r', className: 'mw-input', style: { width: 180 }, value: replaceText, placeholder: '替换为', onChange: e => setReplaceText(e.target.value), onKeyDown: e => { if (e.key === 'Enter') { e.preventDefault(); doReplace() } } }),
      h(Button, { key: 'f', size: 'sm', onClick: doFind }, '查找下一个'),
      h(Button, { key: 'rep', size: 'sm', onClick: doReplace }, '替换当前'),
      h(Button, { key: 'x', size: 'sm', tone: 'ghost', onClick: () => setFindOpen(false) }, '收起'),
    ]) : null,
    h('div', {
      key: 'editor', ref: editorRef, className: 'mw-editor', contentEditable: true, suppressContentEditableWarning: true,
      role: 'textbox', 'aria-multiline': 'true', 'aria-label': '原始会议记录',
      'data-placeholder': '在这里开始记录会议内容…\n可以粘贴文本；选中文字后使用浮动条或 Alt/Option + 1–6 快速标注。',
      onInput: emit, onPaste, onKeyDown,
      onBlur: () => {},
    }),
    selection ? D({ key: 'selbar', className: 'mw-selection-bar', style: { left: selection.left, top: selection.top }, role: 'toolbar', 'aria-label': '快速标注' }, [
      h('span', { key: 'label', className: 'mw-xs mw-muted', style: { padding: '0 4px' } }, '标注选中文字：'),
      ...Object.entries(ANN_META).map(([type, meta]) => h('button', {
        key: type, type: 'button', className: 'mw-annbtn', title: `${meta.label}（Alt/Option+${meta.key}）`,
        onMouseDown: e => e.preventDefault(), onClick: () => chooseAnnotation(type),
      }, [h('span', { key: 'd', className: `mw-dot ${meta.tone}` }), meta.short])),
    ]) : null,
  ])
}

function normalizeAnnCategory(text, categories) {
  const name = /会议|安排|组织|邀请|专题讨论|协调时间/.test(text) ? '会议安排'
    : /核实|确认|数据|销售额|药品.*名称|进度/.test(text) ? '信息核实'
    : /资料|材料|进度表|汇报|索取/.test(text) ? '资料收集'
    : /联系|沟通|协调/.test(text) ? '沟通协调'
    : /纪要|表述|原意|决议/.test(text) ? '纪要确认' : '其他事项'
  return categories.find(c => c.name === name)?.id || categories.find(c => c.name === '其他事项')?.id || categories[0]?.id || 'cat-other'
}

function RecordWorkspace({ meeting, workspace, updateMeeting, saveState, lastSavedAt, saveError, onSaveNow, onSwitchTab, notify, onFlush }) {
  const editorRef = useRef(null)
  const viewportWidth = useViewportWidth()
  const [sideTab, setSideTab] = useState('actions')
  const [sideOpen, setSideOpen] = useState(() => window.innerWidth >= 1080)
  const [rightWidth, setRightWidth] = useState(() => { try { return Number(localStorage.getItem('mw.rightWidth')) || 360 } catch { return 360 } })
  const [drag, setDrag] = useState(null)
  const [focusMode, setFocusMode] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [previewVersion, setPreviewVersion] = useState(null)
  useEffect(() => { try { localStorage.setItem('mw.rightWidth', String(rightWidth)) } catch {} }, [rightWidth])
  useEffect(() => {
    // Narrow windows collapse the side panel so the record editor keeps room.
    // The user can still reopen it manually from the toolbar.
    if (viewportWidth < 1080) setSideOpen(false)
  }, [viewportWidth])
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
    const onKey = e => { if (e.key === 'Escape') setFocusMode(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [focusMode])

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
        message = '已加入行动事项，请在右侧补充六个字段。'
      } else if (type === 'followup') {
        followUps.push({ id: uid('followup'), title: quote.replace(/\s+/g, ' ').trim().slice(0, 120), detail: quote, categoryId: normalizeAnnCategory(quote, workspace.categories), meetingId: m.id, sourceAnnotationId: ann.id, sourceQuote: quote, remindAt: '', completed: false, createdAt: now, completedAt: null, result: '', dshScheduleId: null })
        message = '已加入个人跟进事项，不会进入正式纪要或 Word。'
      } else message = `已标记为${ANN_META[type].label}。`
      return { ...m, annotations, actionItems, followUps }
    })
    if (type === 'action') setSideTab('actions')
    if (type === 'followup') setSideTab('followups')
    if (type === 'highlight') setSideTab('annotations')
    setSideOpen(true)
    notify?.(message)
  }

  function locateQuote(quote, hint) {
    const el = editorRef.current
    const found = locateTextQuote(el, quote, hint || 0)
    if (!found) { notify?.('未在当前原文中定位到这段文字，可能已被修改或删除。关联事项仍然保留。'); return }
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

  function restoreVersion(version) {
    if (!window.confirm(`恢复到 ${fmtDateTime(version.at)} 的会议记录版本？\n当前记录会先保存为一个历史版本，不会丢失。`)) return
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

  function addBlankFollowUp() {
    const now = nowIso()
    updateMeeting(m => ({ ...m, followUps: [...m.followUps, {
      id: uid('followup'), title: '', detail: '', categoryId: 'cat-other', meetingId: m.id, sourceAnnotationId: null,
      sourceQuote: '', remindAt: '', completed: false, createdAt: now, completedAt: null, result: '', dshScheduleId: null,
    }] }))
    setSideTab('followups'); setSideOpen(true)
  }
  function updateFollowUp(id, patch) { updateMeeting(m => ({ ...m, followUps: m.followUps.map(f => f.id === id ? { ...f, ...patch } : f) })) }
  function deleteFollowUp(id) { if (!window.confirm('删除这条个人跟进事项？')) return; updateMeeting(m => ({ ...m, followUps: m.followUps.filter(f => f.id !== id) })) }

  const charCount = (meeting.record.plainText || '').length
  const saveMeta = saveState === 'saving' ? '正在保存…' : saveState === 'error' ? '保存失败，点击重试' : (lastSavedAt ? `已保存 ${fmtDateTime(lastSavedAt).slice(11)}` : '已保存')

  const center = D({ key: 'center', className: 'mw-center' }, [
    D({ key: 'bar', className: 'mw-row mw-row-wrap', style: { padding: '5px 10px', borderBottom: '1px solid var(--dsw-alias-border-l1)', background: 'var(--dsw-alias-bg-layer-1)' } }, [
      h(Button, { key: 'r', size: 'sm', tone: 'ghost', onClick: () => setSideOpen(v => !v), title: '显示/隐藏右侧事项面板' }, sideOpen ? '收起事项面板' : '事项面板'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      h('span', { key: 'cc', className: 'mw-xs mw-muted' }, `${charCount} 字`),
      h(Button, { key: 'hist', size: 'sm', tone: 'ghost', onClick: () => setHistoryOpen(true) }, [h(Icon, { key: 'i', name: 'clock', size: 13 }), '历史版本']),
      h(Button, { key: 'min', size: 'sm', tone: 'ghost', onClick: () => onSwitchTab && onSwitchTab('minutes') }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), '整理正式纪要']),
      h(Button, { key: 'foc', size: 'sm', onClick: () => setFocusMode(true), title: '隐藏周边内容，只保留记录编辑区' }, [h(Icon, { key: 'i', name: 'eye', size: 13 }), '专注记录']),
    ]),
    h('div', { key: 'rh', className: 'mw-row mw-xs mw-muted', style: { padding: '4px 14px', borderBottom: '1px solid var(--dsw-alias-border-l1)' } }, [
      h('span', { key: 'hint' }, '快捷键：Alt/Option + 1 行动 · 2 跟进 · 3 重点'),
    ]),
    h(RichEditor, { key: 'editor', meeting, updateMeeting, editorRef, annotations: meeting.annotations, onAnnotate: annotate, notify }),
  ])

  const side = sideOpen ? [
    D({ key: 'resz', className: `mw-resizer ${drag?.side === 'right' ? 'mw-dragging' : ''}`, style: { width: 4 }, onPointerDown: e => { e.preventDefault(); setDrag({ side: 'right', startX: e.clientX, startWidth: rightWidth }) } }),
    D({ key: 'side', className: 'mw-side', style: { width: rightWidth } }, [
      D({ key: 'head', className: 'mw-side-head' }, [
        D({ key: 'tabs', className: 'mw-side-tabs' }, [
          ['actions', `行动事项 ${meeting.actionItems.length}`], ['followups', `需跟进 ${meeting.followUps.filter(f => !f.completed).length}`], ['annotations', `标注 ${meeting.annotations.length}`],
        ].map(([id, label]) => h('button', { key: id, type: 'button', className: `mw-side-tab ${sideTab === id ? 'mw-on' : ''}`, onClick: () => setSideTab(id) }, label))),
        h(IconButton, { key: 'x', icon: 'close', title: '收起事项面板', onClick: () => setSideOpen(false) }),
      ]),
      D({ key: 'scroll', className: 'mw-side-scroll' }, [
        sideTab === 'actions' ? h(ActionItemsEditor, { meeting, updateMeeting, workspace, compact: true, onLocate: locateQuote, notify, onFlush }) : null,
        sideTab === 'followups' ? D({ key: 'fl' }, [
          (meeting.followUps || []).length ? meeting.followUps.map(f => D({ key: f.id, className: 'mw-item-card' }, [
            D({ key: 'h', className: 'mw-row', style: { marginBottom: 5 } }, [
              h('input', { key: 'c', type: 'checkbox', checked: f.completed, title: '标记完成', onChange: e => updateFollowUp(f.id, { completed: e.target.checked, completedAt: e.target.checked ? nowIso() : null }) }),
              h('span', { key: 'l', className: 'mw-xs mw-muted' }, f.completed ? '已完成' : '待处理'),
              h('span', { key: 'sp', className: 'mw-grow' }),
              h(IconButton, { key: 'x', icon: 'trash', title: '删除跟进事项', onClick: () => deleteFollowUp(f.id) }),
            ]),
            h(FollowUpFields, { key: 'fields', follow: f, categories: workspace.categories, onChange: patch => updateFollowUp(f.id, patch), compact: true }),
            f.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, [f.sourceQuote, h('button', { key: 'l', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', onClick: () => locateQuote(f.sourceQuote, 0) }, '定位原文')]) : null,
            f.completed ? h('div', { key: 'done', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `已完成 ${fmtDateTime(f.completedAt)}`) : null,
          ])) : h(EmptyState, { title: '尚无个人跟进事项' }, '选中记录中的一段话后点“需跟进事项”。它们独立管理，不会进入正式纪要。'),
        ]) : null,
        sideTab === 'annotations' ? h(AnnotationsPanel, { meeting, updateMeeting, onLocate: locateQuote, notify }) : null,
      ]),
      D({ key: 'foot', className: 'mw-side-foot' }, [
        sideTab === 'followups' ? h(Button, { key: 'add', size: 'sm', onClick: addBlankFollowUp }, '+ 手动新增跟进') : null,
        sideTab === 'actions' ? h('span', { key: 'h', className: 'mw-xs mw-muted' }, '行动事项只用于正式纪要，不设进度或完成状态。') : null,
        h('span', { key: 'sp', className: 'mw-grow' }),
        sideTab !== 'annotations' ? h(Button, { key: 'all', size: 'sm', tone: 'ghost', onClick: () => onSwitchTab && onSwitchTab(sideTab === 'followups' ? 'followups' : 'actions') }, '展开全部') : null,
      ]),
    ]),
  ] : []

  const gridCols = sideOpen ? `minmax(0, 1fr) 4px ${rightWidth}px` : 'minmax(0, 1fr)'

  const historyModal = historyOpen ? h(Modal, {
    title: '会议记录历史版本', width: 880, onClose: () => { setHistoryOpen(false); setPreviewVersion(null) },
    footer: [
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

  if (focusMode) {
    return D({ className: 'mw-focus-root' }, [
      D({ key: 'fh', className: 'mw-row', style: { padding: '8px 14px', borderBottom: '1px solid var(--dsw-alias-border-l1)', background: 'var(--dsw-alias-bg-layer-1)' } }, [
        h('strong', { key: 't' }, meeting.title || '会议记录'),
        h('span', { key: 's', className: 'mw-xs mw-muted' }, `${fmtDateCN(meeting.date, true)} · ${fmtTimeLabel(meeting)}`),
        h('span', { key: 'sp', className: 'mw-grow' }),
        h('span', { key: 'sv', className: `mw-save-state ${saveState === 'error' ? 'error' : saveState === 'saving' ? 'saving' : ''}` }, [h('span', { key: 'd', className: 'mw-save-dot' }), saveMeta]),
        h(Button, { key: 'exit', size: 'sm', onClick: () => setFocusMode(false), title: '退出专注记录模式（Esc）' }, '退出专注记录'),
      ]),
      saveState === 'error' ? h(Notice, { key: 'ferr', tone: 'error', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
        h('div', { key: 'm' }, saveError || '保存失败，内容仍在本机草稿中。'),
        D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
          h(Button, { key: 'retry', size: 'sm', tone: 'primary', onClick: onSaveNow }, '重试保存'),
        ]),
      ]) : null,
      h('div', { key: 'body', style: { flex: '1 1 auto', minHeight: 0, display: 'flex', flexDirection: 'column' } }, center),
      historyModal,
    ])
  }

  return D({ className: 'mw-record-shell' }, [
    D({ key: 'body', className: 'mw-record-body', style: { gridTemplateColumns: gridCols } }, [center, ...side]),
    historyModal,
  ])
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
    决议概述: '',
    会议决议: [{ 议题: '会议议题', 条目: [''] }],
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
  lines.push(`会议决议：${data.决议概述 || ''}`)
  for (const [i, group] of (data.会议决议 || []).entries()) {
    lines.push(`${cnNum(i + 1)}、${group.议题 || '（未填写议题）'}`)
    for (const [j, item] of (group.条目 || []).entries()) lines.push(`${j + 1}. ${item || ''}`)
  }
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
    D({ key: 'content', className: 'mw-pre', style: { lineHeight: 1.9, marginBottom: 14 } }, [
      data.决议概述 || '',
      ...(data.会议决议 || []).flatMap((group, i) => [
        `${cnNum(i + 1)}、${group.议题 || ''}`,
        ...(group.条目 || []).map((item, j) => `    ${j + 1}. ${item || ''}`),
      ]),
    ]),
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

function MinutesVersionModal({ meeting, workspace, updateMeeting, onClose, notify }) {
  const [selectedId, setSelectedId] = useState('')
  const versions = meeting.minutes.versions || []
  const selected = versions.find(v => v.id === selectedId)
  function restore() {
    if (!selected) return
    if (!window.confirm(`恢复这个纪要历史版本？${selected.actions ? '行动事项也会一起恢复。' : '旧版本未记录行动事项，将保留当前事项。'}\n当前纪要会先保存为一个新的历史版本，不会丢失。`)) return
    const now = nowIso()
    updateMeeting(m => ({
      ...m, actionItems:selected.actions ? cloneMinutesData(selected.actions) : m.actionItems,
      status: m.status === 'archived' ? m.status : 'draft',
      minutes: {
        ...m.minutes, templateId:selected.templateId || '', sourceStamp:'', data: cloneMinutesData(selected.data), updatedAt: now, finalizedAt: null,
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
      h(Button, { key: 'save', onClick: () => {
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
        D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-sub', style: { color: 'var(--dsw-alias-label-primary)' } }, fmtDateTime(v.at)), D({ key: 's', className: 'mw-list-sub' }, `${v.kind === 'final' ? '已定稿' : v.kind === 'ai' ? 'AI 生成' : v.kind === 'restore' ? '恢复前自动保存' : '草稿'}${v.label ? ' · ' + v.label : ''}`)]),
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
  const [ack, setAck] = useState(false)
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
  const warnings = precheck?.warnings || []
  const canExport = precheck && precheck.ok && (warnings.length === 0 || ack) && !busy
  return h(Modal, {
    title: result ? 'Word 导出完成' : '导出 Word 文档', width: 760, onClose,
    footer: result ? [
      h(Button, { key: 'again', onClick: () => { setResult(null); setAck(false) } }, '再次导出'),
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
    D({ key: 'check', style: { marginTop: 8 } }, result.precheck?.warnings?.length ? h(Notice, { tone: 'warn' }, `导出时仍有 ${result.precheck.warnings.length} 条提醒：${result.precheck.warnings.map(w => w.message).join('；')}`) : null),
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
    !precheck && !error ? D({ key: 'loading', className: 'mw-row' }, [h(Spinner, { key: 's' }), '正在检查会议基本信息、待核实内容、行动事项和 Word 模板…']) : null,
    precheck ? D({ key: 'check' }, [
      precheck.errors.length ? D({ key: 'e', className: 'mw-notice error', style: { marginBottom: 8 } }, [
        h('div', { key: 't', className: 'mw-bold' }, '必须先处理以下错误'),
        ...precheck.errors.map((x, i) => h('div', { key: i }, '• ' + x.message)),
      ]) : h(Notice, { key: 'eok', style: { marginBottom: 8 } }, '未发现阻塞导出的错误。模板标记、结构字段和隐私隔离检查将在实际生成时再次验证。'),
      precheck.warnings.length ? D({ key: 'w', className: 'mw-notice warn', style: { marginBottom: 8 } }, [
        h('div', { key: 't', className: 'mw-bold' }, `导出前提醒（${precheck.warnings.length}）`),
        ...precheck.warnings.map((x, i) => h('div', { key: i }, '• ' + x.message)),
        h('label', { key: 'a', className: 'mw-check-row', style: { marginTop: 8 } }, [h('input', { type: 'checkbox', checked: ack, onChange: e => setAck(e.target.checked) }), '我已核对以上内容，确认对本次会议确实不适用或愿意暂留空。']),
      ]) : null,
    ]) : null,
    D({ key: 'dest', className: 'mw-grid2', style: { marginTop: 12 } }, [
      h(Field, { key: 'name', label: '文件名称', hint: '无需填写 .docx 时会自动补上；默认文件名：日期_会议名称_会议纪要.docx' }, h('input', { className: 'mw-input', value: fileName, onChange: e => setFileName(e.target.value) })),
      h(Field, { key: 'dir', label: '保存文件夹', hint: '同名文件不会覆盖；会自动另存为带序号的副本。' }, D({ className: 'mw-row' }, [h('input', { key: 'i', className: 'mw-input', value: dir, onChange: e => setDir(e.target.value) }), h(Button, { key: 'b', onClick: choose }, '选择…')])),
    ]),
    D({ key: 'note', className: 'mw-xs mw-muted', style: { marginTop: 10, lineHeight: 1.7 } }, '会严格使用当前模板；个人跟进事项不会进入导出数据。导出不会覆盖已有文件。'),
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
      if (rewrite.target==='group' && value.text.trim().split(/\n+/).length !== rewrite.text.trim().split(/\n+/).length)
        throw new Error('返回条目数有变化，请重试或逐条修改。')
      setResult(value.text)
    } catch (e) { setError(errorMessage(e)) } finally { setLoading(false) }
  }
  return h(Modal, {
    title: `AI 局部修改 · ${rewrite.label || '选中段落'}`, width: 860, onClose,
    footer: [
      h(Button, { key: 'cancel', onClick: onClose }, '取消'),
      result ? h(Button, { key: 'apply', tone: 'primary', onClick: () => { onApply(result); onClose() } }, '应用修改') : h(Button, { key: 'run', tone: 'primary', onClick: run, busy: loading }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), '生成修改建议']),
    ],
  }, [
    error ? h(Notice, { key: 'e', tone: 'error', style: { marginBottom: 8 } }, error) : null,
    D({ key: 'modes', className: 'mw-row mw-row-wrap', style: { marginBottom: 8 } }, [
      ...[['polish', '润色'], ['concise', '精简'], ['formal', '正式公文表述']].map(([m, label]) => h(Button, { key: m, size: 'sm', tone: mode === m ? 'primary' : '', onClick: () => { setMode(m); setResult('') } }, label)),
      mode === 'custom' ? null : h(Button, { key: 'custom', size: 'sm', tone: mode === 'custom' ? 'primary' : '', onClick: () => { setMode('custom'); setResult('') } }, '自定义要求'),
    ]),
    mode === 'custom' ? h('input', { key: 'ins', className: 'mw-input', value: instruction, placeholder: '例如：合并重复意思，语气更克制，不改变事实与决策力度', onChange: e => setInstruction(e.target.value), style: { marginBottom: 8 } }) : null,
    D({ key: 'cols', className: 'mw-grid2' }, [
      h(Field, { key: 'old', label: '修改前' }, h('div', { className: 'mw-panel mw-panel-pad' }, h('pre', { className: 'mw-pre' }, rewrite.text))),
      h(Field, { key: 'new', label: '修改后（可继续回到表单手动修改）' }, h('div', { className: 'mw-panel mw-panel-pad' }, result ? h('pre', { className: 'mw-pre' }, result) : h('div', { className: 'mw-empty-inline' }, loading ? '正在生成建议…' : '选择方式后点击“生成修改建议”。'))),
    ]),
    D({ key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 8 } }, 'AI 仅返回文字建议；不应用就不会修改当前纪要，也不会修改原始会议记录。'),
  ])
}

function MinutesTab({ meeting, workspace, updateMeeting, onFlush, onSaveNow, onApplySaved, notify, onSwitchTab, onOpenExport }) {
  const viewportWidth = useViewportWidth()
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [proposal,setProposal] = useState(null)
  const [notice, setNotice] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [rewrite, setRewrite] = useState(null)
  const data = meeting.minutes.data
  const revisedAfterFinal = !!data && !meeting.minutes.finalizedAt && (meeting.minutes.versions || []).some(v => v.kind === 'final')
  const stackColumns = viewportWidth < 1100

  function editData(recipe) {
    updateMeeting(m => {
      if (!m.minutes.data) return m
      const next = cloneMinutesData(m.minutes.data)
      const result = recipe(next) || next
      return {
        ...m,
        status: m.status === 'finalized' ? 'draft' : m.status,
        minutes: { ...m.minutes, data: result, updatedAt: nowIso(), finalizedAt: null, templateId:'' },
      }
    })
  }
  function setField(key, value) { editData(d => { d[key] = value; return d }) }
  function setResolution(g, i, value) { editData(d => { d.会议决议[g].条目[i] = value; return d }) }
  function addTopic() { editData(d => { d.会议决议.push({ 议题: '', 条目: [''] }); return d }) }
  function addItem(g) { editData(d => { d.会议决议[g].条目.push(''); return d }) }
  function removeItem(g, i) { editData(d => { d.会议决议[g].条目.splice(i, 1); if (!d.会议决议[g].条目.length) d.会议决议[g].条目.push(''); return d }) }
  function removeTopic(g) {
    if (window.confirm('删除这个议题及其中全部条目？'))
      editData(d => { d.会议决议.splice(g, 1); if (!d.会议决议.length) d.会议决议.push({ 议题: '', 条目: [''] }); return d })
  }
  function moveTopic(g, delta) {
    editData(d => { const n = g + delta; if (n < 0 || n >= d.会议决议.length) return d; ;[d.会议决议[g], d.会议决议[n]] = [d.会议决议[n], d.会议决议[g]]; return d })
  }
  function moveItem(g, i, delta) {
    editData(d => { const n = i + delta; if (n < 0 || n >= d.会议决议[g].条目.length) return d; ;[d.会议决议[g].条目[i], d.会议决议[g].条目[n]] = [d.会议决议[g].条目[n], d.会议决议[g].条目[i]]; return d })
  }
  function initManual() {
    updateMeeting(m => ({
      ...m, status: m.status === 'archived' ? m.status : 'draft',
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
      d.会议主题 = meeting.theme || d.会议主题
      d.参会人员 = meetingParticipantLines(meeting, workspace)
      return d
    })
    notify?.('已将会议名称、时间、地点、主题和实际参会人员同步到当前纪要草稿。')
  }
  async function generate() {
    if (busy) return
    if (data && !window.confirm('将基于已保存的会议记录生成建议，核对后可选择采用。\n\n采用建议时会把原稿保存为历史版本；原始会议记录、行动事项和个人跟进事项不会被修改。确认继续？')) return
    setBusy('ai'); setError(''); setNotice('')
    try {
      const expected = await onFlush?.()
      const value = await mwApi('ai.minutes', { id: meeting.id, expectedRevision: expected })
      setProposal({...value,stamp:sourceStamp(meeting),before:JSON.stringify(data)})
      setNotice(`已生成待核对建议${value.excludedPersonalCount ? `，并在送入 AI 前由程序排除了 ${value.excludedPersonalCount} 段个人内容` : ''}。请人工审核修改后再定稿。`)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  const stale = proposal && (proposal.meetingId !== meeting.id || proposal.revision !== meeting.revision ||
    proposal.stamp !== sourceStamp(meeting) || proposal.before !== JSON.stringify(data))
  function applyProposal() {
    if (!proposal || stale) return
    const at = nowIso()
    updateMeeting(m => {
      if (m.id !== proposal.meetingId || m.revision !== proposal.revision || proposal.stamp!==sourceStamp(m) || proposal.before!==JSON.stringify(m.minutes.data)) return m
      const versions = [...m.minutes.versions]
      if (m.minutes.data) versions.push({id:uid('minutes-version'),at,kind:'manual',label:'采用 AI 建议前',...archiveFields(m,workspace)})
      return {...m,status:m.status==='archived'?'archived':'draft',minutes:{...m.minutes,versions,
        data:proposal.data,finalizedAt:null,templateId:'',updatedAt:at,sourceStamp:sourceStamp(m),
        generatedAt:at,generatedBy:proposal.model,warnings:proposal.warnings || []}}
    })
    setProposal(null)
  }
  function saveVersion() {
    const now = nowIso()
    updateMeeting(m => ({ ...m, minutes: { ...m.minutes, versions: [...m.minutes.versions, { id: uid('minutes-version'), at: now, kind: 'manual', label: '手动保存版本', ...archiveFields(m,workspace) }] } }))
    notify?.('已保存纪要版本。')
  }
  async function finalize() {
    if (!data) return
    if (meeting.minutes.sourceStamp && meeting.minutes.sourceStamp!==sourceStamp(meeting) && !window.confirm('原始资料有变更。已核对会议时间、参会人员、决议和行动事项？')) return
    if (!window.confirm('确认定稿？\n定稿后会保存一个正式纪要版本；之后仍可继续编辑并创建新的修订版本。')) return
    try {
      await onFlush?.()
      const check = await mwApi('export.precheck',{id:meeting.id})
      if (!check.ok) return notify?.(check.errors.map(e=>e.message).join(' '),'error')
    } catch (e) {return notify?.(errorMessage(e),'error')}
    const now = nowIso()
    updateMeeting(m => m.id!==meeting.id ? m : ({
      ...m, status: m.status === 'archived' ? m.status : 'finalized',
      minutes: { ...m.minutes, sourceStamp:sourceStamp(m), finalizedAt: now, updatedAt: now, versions: [...m.minutes.versions, { id: uid('minutes-version'), at: now, kind: 'final', label: '确认定稿', ...archiveFields(m,workspace) }] },
    }))
    try {await onFlush?.()} catch(e) {return notify?.(errorMessage(e),'error')}
    notify?.('已确认定稿。你仍可在历史版本中查看或恢复，也可修订后重新定稿。')
  }
  async function applyRewrite(text) {
    if (!rewrite) return
    editData(d => {
      if (rewrite.target === 'group') {
        d.会议决议[rewrite.gi].条目 = text.split(/\n+/).map(t=>t.trim().replace(/^\d+[.、]\s*/, '')).filter(Boolean)
      }
      if (rewrite.target === 'summary') d.决议概述 = text
      else if (rewrite.target === 'item') d.会议决议[rewrite.gi].条目[rewrite.ii] = text
      return d
    })
    notify?.('已应用 AI 修改建议到当前纪要草稿。')
  }
  function openRewrite(target, label, text) {
    setRewrite({ meetingId:meeting.id, target, ...target === 'item' ? { gi: null, ii: null } : {}, label, text })
  }
  function startItemRewrite(gi, ii, text) { setRewrite({ meetingId:meeting.id, target: 'item', gi, ii, label: `议题 ${cnNum(gi + 1)} · 条目 ${ii + 1}`, text }) }
  const actionSummary = `${(meeting.actionItems || []).length} 条行动事项`
  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '正式会议纪要'), h('p', { key: 's', className: 'mw-page-sub' }, '左栏是原始依据，右栏是独立保存的正式草稿。采用 AI 新稿时会自动保存旧稿。')]),
      D({ key: 'r', className: 'mw-grow mw-row mw-row-wrap', style: { justifyContent: 'flex-end' } }, [
        h(Button, { key: 'save', onClick: onSaveNow }, [h(Icon, { key: 'i', name: 'save', size: 13 }), '立即保存']),
        h(Button, { key: 'gen', tone: data ? '' : 'primary', busy: busy === 'ai', onClick: generate }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), data ? 'AI 重新生成' : 'AI 生成正式纪要']),
        data ? h(Button, { key: 'hist', onClick: () => setHistoryOpen(true) }, [h(Icon, { key: 'i', name: 'clock', size: 13 }), '历史版本']) : null,
        data ? h(Button, { key: 'prev', onClick: () => setPreviewOpen(true) }, [h(Icon, { key: 'i', name: 'eye', size: 13 }), '预览']) : null,
        h(Button, { key: 'final', tone: data ? 'primary' : '', onClick: finalize, disabled: !data }, [h(Icon, { key: 'i', name: 'check', size: 13 }), '确认定稿']),
        h(Button, { key: 'export', onClick: () => setExportOpen(true), disabled: !data || busy === 'ai' }, [h(Icon, { key: 'i', name: 'download', size: 13 }), '导出 Word']),
      ]),
    ]),
    busy === 'ai' ? h(Notice, { key: 'busy', style: { marginBottom: 8 } }, [h('span', { key: 's', className: 'mw-spinner', style: { marginRight: 6 } }), 'AI 正在整理纪要与核查结构；原始会议记录、已有草稿备份和所有个人事项不受影响。']) : null,
    error ? h(Notice, { key: 'error', tone: 'error', style: { marginBottom: 8 } }, [h('div', { key: 'm' }, error), h(Button, { key: 'r', size: 'sm', onClick: generate, style: { marginTop: 5 }, disabled: busy === 'ai' }, '重试 AI 生成')]) : null,
    notice ? h(Notice, { key: 'notice', style: { marginBottom: 8 } }, notice) : null,
    proposal ? h(Modal,{key:'proposal',title:'核对 AI 纪要草稿',width:940,onClose:()=>setProposal(null),
      footer:[h(Button,{key:'close',onClick:()=>setProposal(null)},'保留原稿'),
        h(Button,{key:'accept',tone:'primary',disabled:!!stale,onClick:applyProposal},'采用草稿')]},[
      stale ? h(Notice,{key:'warn',tone:'warn'},'会议已有新编辑，请保留原稿后重新生成。') : null,
      D({key:'compare',className:'mw-grid2'},[D({key:'before'},['当前纪要',h('pre',{key:'old',className:'mw-pre'},minutesCompareText(data)||'暂无')]),
        D({key:'after'},['AI 建议',h('pre',{key:'new',className:'mw-pre'},minutesCompareText(proposal.data))])]),
      ...(proposal.warnings||[]).map((w,i)=>h(Notice,{key:i,tone:'warn'},w))
    ]) : null,
    data && meeting.minutes.sourceStamp && meeting.minutes.sourceStamp!==sourceStamp(meeting) ?
      h(Notice,{key:'changed',tone:'warn'},'会议资料有变化。请核对原文、参会名单和行动事项，按需同步基本信息或重新生成。') : null,
    revisedAfterFinal ? h(Notice, { key: 'revised', tone: 'warn', style: { marginBottom: 8 } }, [
      h('div', { key: 'm' }, '已定稿的纪要已被修改为修订草稿；原定稿仍保存在历史版本中。修改完成后请重新“确认定稿”，否则导出前会提醒尚未定稿。'),
    ]) : null,
    (meeting.minutes.warnings || []).length ? h(Notice, { key: 'warn', tone: 'warn', style: { marginBottom: 8 } }, [
      h('div', { key: 't', className: 'mw-bold' }, '上次生成留下的待核对提示（不会写入 Word 正文）'),
      ...meeting.minutes.warnings.map((w, i) => h('div', { key: i }, '• ' + w)),
    ]) : null,
    D({ key: 'grid', className: 'mw-minutes-layout', style: { display: 'grid', gridTemplateColumns: stackColumns ? 'minmax(0,1fr)' : 'minmax(270px,.70fr) minmax(0,1.30fr)', gap: 14, alignItems: 'start' } }, [
      D({ key: 'left', className: 'mw-panel mw-panel-pad', style: { position: stackColumns ? 'static' : 'sticky', top: 0, maxHeight: stackColumns ? 'none' : '72vh', overflow: 'auto' } }, [
        D({ key: 'h', className: 'mw-row', style: { marginBottom: 8 } }, [h('strong', { key: 't' }, '原始会议记录'), h('span', { key: 's', className: 'mw-grow' }), h(Button, { key: 'r', size: 'sm', tone: 'ghost', onClick: () => onSwitchTab && onSwitchTab('record') }, '去编辑')]),
        D({ key: 'meta', className: 'mw-xs mw-muted', style: { marginBottom: 8 } }, `${meeting.record.plainText ? meeting.record.plainText.length : 0} 字 · ${(meeting.annotations || []).length} 条标注 · ${actionSummary}`),
        meeting.record.plainText ? h('pre', { key: 't', className: 'mw-pre', style: { whiteSpace: 'pre-wrap', fontSize: 12, lineHeight: 1.8 } }, meeting.record.plainText) : h('div', { key: 'e', className: 'mw-empty-inline' }, '原始会议记录为空。可以返回“会议记录”开始记录。'),
        D({ key: 'ann', className: 'mw-section' }, [
          D({ key: 'at', className: 'mw-section-title' }, '人工标注依据'),
          ...(meeting.annotations || []).slice(0, 30).map(a => D({ key: a.id, className: 'mw-row', style: { alignItems: 'flex-start', marginTop: 3 } }, [
            h(Badge, { key: 'b', tone: ANN_META[a.type]?.tone || 'gray' }, ANN_META[a.type]?.short || a.type),
            h('span', { key: 'q', className: 'mw-small', style: { whiteSpace: 'normal' } }, clipText(a.quote, 100)),
          ])),
          !(meeting.annotations || []).length ? h('div', { key: 'e', className: 'mw-empty-inline' }, '没有人工标注。AI 会仅根据原始记录整理。') : null,
        ]),
        D({ key: 'priv', className: 'mw-xs mw-muted', style: { marginTop: 12, lineHeight: 1.7, paddingTop: 8, borderTop: '1px solid var(--dsw-alias-border-l1)' } }, '隐私隔离：生成纪要时排除个人跟进原文。若标注无法定位或出现重复，请先在记录中核对。'),
      ]),
      D({ key: 'right' }, data ? [
        D({ key: 'top', className: 'mw-row mw-row-wrap', style: { marginBottom: 6 } }, [
          h('span', { key: 's', className: 'mw-xs mw-muted' }, `草稿更新：${fmtDateTime(meeting.minutes.updatedAt) || '尚未保存'}${meeting.minutes.generatedBy ? ` · ${meeting.minutes.generatedBy.provider}/${meeting.minutes.generatedBy.model}` : ''}`),
          h('span', { key: 'sp', className: 'mw-grow' }),
          h(Button, { key: 'sync', size: 'sm', onClick: syncBasics, title: '把会议信息中的名称、时间、地点、主题和实际参会人员同步过来' }, '同步会议信息'),
        ]),
        D({ key: 'base', className: 'mw-panel mw-panel-pad' }, [
          D({ key: 'g2', className: 'mw-grid2' }, [
            h(Field, { key: 'name', label: '会议名称（完整标题）' }, h('input', { className: 'mw-input', value: data.会议名称 || '', onChange: e => setField('会议名称', e.target.value), placeholder: '使用最终确认的完整标题，不要重复加“会议纪要”' })),
            h(Field, { key: 'time', label: '会议时间' }, h('input', { className: 'mw-input', value: data.会议时间 || '', onChange: e => setField('会议时间', e.target.value) })),
          ]),
          D({ key: 'g2b', className: 'mw-grid2', style: { marginTop: 8 } }, [
            h(Field, { key: 'loc', label: '会议地点' }, h('input', { className: 'mw-input', value: data.会议地点 || '', onChange: e => setField('会议地点', e.target.value) })),
            h(Field, { key: 'theme', label: '会议主题' }, h('input', { className: 'mw-input', value: data.会议主题 || '', onChange: e => setField('会议主题', e.target.value) })),
          ]),
          h(Field, { key: 'people', label: '参会人员（每行一个分组，顺序即输出顺序）', hint: '正式纪要使用实际参会人员；允许按公司习惯不显示部门。' }, h('textarea', { className: 'mw-textarea', rows: 4, value: (data.参会人员 || []).join('\n'), onChange: e => setField('参会人员', e.target.value.split(/\n/)) })),
        ]),
        D({ key: 'res', className: 'mw-panel mw-panel-pad', style: { marginTop: 10 } }, [
          D({ key: 'h', className: 'mw-row', style: { marginBottom: 6 } }, [h('strong', { key: 't' }, '会议决议'), h('span', { key: 's', className: 'mw-xs mw-muted' }, '编号由程序生成'), h('span', { key: 'sp', className: 'mw-grow' }), h(Button, { key: 'add', size: 'sm', onClick: addTopic }, '+ 添加议题')]),
          h(Field, { key: 'summary', label: '决议概述' }, [
            h('textarea', { key: 'i', className: 'mw-textarea', rows: 2, value: data.决议概述 || '', onChange: e => setField('决议概述', e.target.value) }),
            h('button', { key: 'ai', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', style: { alignSelf: 'flex-start' }, onClick: () => setRewrite({ meetingId:meeting.id, target: 'summary', label: '决议概述', text: data.决议概述 || '（空，请基于会议记录撰写）' }) }, [h(Icon, { key: 'x', name: 'sparkles', size: 12 }), 'AI 润色此段']),
          ]),
          D({ key: 'groups', style: { marginTop: 8 } }, (data.会议决议 || []).map((group, gi) => D({ key: gi, className: 'mw-item-card' }, [
            D({ key: 'gh', className: 'mw-item-head' }, [
              h('strong', { key: 'n', style: { minWidth: 30 } }, `${cnNum(gi + 1)}、`),
              h('input', { key: 't', className: 'mw-input mw-grow', value: group.议题 || '', placeholder: '一级议题名称', onChange: e => editData(d => { d.会议决议[gi].议题 = e.target.value; return d }) }),
              h(Button,{key:'polish',size:'sm',disabled:!group.条目.some(t=>t.trim()),onClick:()=>setRewrite({
                meetingId:meeting.id,target:'group',gi,label:group.议题,mode:'custom',
                instruction:'只润色当前议题。每条一行，保持条数、原意、专业名称、数据和决策力度，不加标题或序号。',
                text:group.条目.filter(t=>t.trim()).join('\n')
              })},'润色本议题'),
              h(IconButton, { key: 'up', icon: 'chevronLeft', size: 12, title: '上移议题', disabled: gi === 0, onClick: () => moveTopic(gi, -1) }),
              h(IconButton, { key: 'dn', icon: 'chevronRight', size: 12, title: '下移议题', disabled: gi === data.会议决议.length - 1, onClick: () => moveTopic(gi, 1) }),
              h(IconButton, { key: 'del', icon: 'trash', size: 13, title: '删除议题', onClick: () => removeTopic(gi) }),
            ]),
            (group.条目 || []).map((item, ii) => D({ key: ii, className: 'mw-row', style: { alignItems: 'flex-start', marginTop: 5 } }, [
              h('span', { key: 'n', className: 'mw-small mw-muted', style: { minWidth: 20, paddingTop: 6 } }, `${ii + 1}.`),
              h('textarea', { key: 'i', className: 'mw-textarea', rows: Math.max(1, Math.ceil((item || '').length / 45)), value: item || '', placeholder: '具体条目；不要手写编号', onChange: e => setResolution(gi, ii, e.target.value) }),
              D({ key: 'ops', className: 'mw-row mw-gap4' }, [
                h(IconButton, { key: 'up', icon: 'chevronLeft', size: 11, title: '上移条目', disabled: ii === 0, onClick: () => moveItem(gi, ii, -1) }),
                h(IconButton, { key: 'dn', icon: 'chevronRight', size: 11, title: '下移条目', disabled: ii === group.条目.length - 1, onClick: () => moveItem(gi, ii, 1) }),
                h(IconButton, { key: 'ai', icon: 'sparkles', size: 12, title: 'AI 局部修改此条', onClick: () => startItemRewrite(gi, ii, item || '（空，请基于会议记录撰写）') }),
                h(IconButton, { key: 'del', icon: 'trash', size: 12, title: '删除条目', onClick: () => removeItem(gi, ii) }),
              ]),
            ])),
            h(Button, { key: 'add', size: 'sm', onClick: () => addItem(gi), style: { marginTop: 5 } }, '+ 添加条目'),
          ]))),
        ]),
        D({ key: 'pub', className: 'mw-panel mw-panel-pad', style: { marginTop: 10 } }, [
          D({ key: 'h', className: 'mw-section-title' }, '发布信息'),
          D({ key: 'g1', className: 'mw-grid3' }, [
            h(Field, { key: 'to', label: '主送' }, h('input', { className: 'mw-input', value: data.主送 || '', onChange: e => setField('主送', e.target.value) })),
            h(Field, { key: 'cc', label: '抄送' }, h('input', { className: 'mw-input', value: data.抄送 || '', onChange: e => setField('抄送', e.target.value) })),
            h(Field, { key: 'level', label: '密级' }, h('input', { className: 'mw-input', value: data.密级 || '', onChange: e => setField('密级', e.target.value) })),
            h(Field, { key: 'dept', label: '发布部门' }, h('input', { className: 'mw-input', value: data.发布部门 || '', onChange: e => setField('发布部门', e.target.value) })),
            h(Field, { key: 'date', label: '发布日期' }, h('input', { className: 'mw-input', value: data.发布日期 || '', onChange: e => setField('发布日期', e.target.value) })),
            h(Field, { key: 'rec', label: '记录人' }, h('input', { className: 'mw-input', value: data.记录人 || '', onChange: e => setField('记录人', e.target.value) })),
            h(Field, { key: 'sign', label: '审核 / 签发人' }, h('input', { className: 'mw-input', value: data.签发人 || '', onChange: e => setField('签发人', e.target.value) })),
          ]),
          h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 8, lineHeight: 1.6 } }, '默认值来自设置；修改这里只影响当前纪要，不会改动设置，也不会修改已经生成的历史纪要。'),
        ]),
        D({ key: 'act', className: 'mw-panel mw-panel-pad', style: { marginTop: 10 } }, [
          D({ key: 'h', className: 'mw-section-title' }, ['行动事项表', h('span', { key: 'c', className: 'mw-xs mw-muted' }, `${meeting.actionItems.length} 条 · 将自动写入 Word 表格`)]),
          h(ActionItemsEditor, { key: 'ed', meeting, updateMeeting, workspace, onLocate: undefined, notify, onFlush }),
        ]),
        D({ key: 'tail', className: 'mw-row mw-row-wrap', style: { marginTop: 12 } }, [
          h(Button, { key: 'save', onClick: saveVersion }, [h(Icon, { key: 'i', name: 'save', size: 13 }), '保存版本']),
          h(Button, { key: 'hist', onClick: () => setHistoryOpen(true) }, '历史版本 / 对比'),
          h(Button, { key: 'final', onClick: finalize }, '确认定稿'),
          h(Button, { key: 'export', onClick: () => setExportOpen(true), tone: 'primary' }, [h(Icon, { key: 'i', name: 'download', size: 13 }), '导出前检查并导出 Word']),
        ]),
      ] : h(EmptyState, { key: 'empty', title: '尚无正式会议纪要', children: '可以手动建立一份空白纪要逐项编辑，或让 DSH 已配置的 AI 先整理一份结构化草稿。原始会议记录会始终独立保存。', action: h('div', { key: 'btns', className: 'mw-row mw-row-wrap', style: { justifyContent: 'center' } }, [
        h(Button, { key: 'gen', tone: 'primary', onClick: generate, busy: busy === 'ai' }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), 'AI 生成正式纪要']),
        h(Button, { key: 'manual', onClick: initManual }, '手动创建空白纪要'),
      ]) }),
    ),
      ]),
    historyOpen ? h(MinutesVersionModal, { key: 'hist', meeting, workspace, updateMeeting, onClose: () => setHistoryOpen(false), notify }) : null,
    exportOpen ? h(ExportDialog, { key: 'exp', meeting, workspace, onClose: () => setExportOpen(false), onFlush, notify, onExported: value => onOpenExport?.(value) }) : null,
    previewOpen ? h(Modal, { key: 'prev', title: '正式会议纪要预览', width: 900, onClose: () => setPreviewOpen(false), footer: h(Button, { key: 'x', onClick: () => setPreviewOpen(false) }, '关闭') }, h(MinutesPreview, { data, meeting })) : null,
    rewrite ? h(MinutesRewriteDialog, { key: 'rw', rewrite, onClose: () => setRewrite(null), onApply: applyRewrite, onFlush, notify }) : null,
  ])
}


/* ---- 65-followups.js ---- */
function MeetingFollowUpsTab({ meeting, workspace, updateMeeting, notify, onGoFollowups }) {
  function update(id, patch) { updateMeeting(m => ({ ...m, followUps: m.followUps.map(f => f.id === id ? { ...f, ...patch } : f) })) }
  function add() {
    const now = nowIso()
    updateMeeting(m => ({ ...m, followUps: [...m.followUps, {
      id: uid('followup'), title: '', detail: '', categoryId: 'cat-other', meetingId: m.id, sourceAnnotationId: null,
      sourceQuote: '', remindAt: '', completed: false, createdAt: now, completedAt: null, result: '', dshScheduleId: null,
    }] }))
  }
  return D({ className: 'mw-section' }, [
    D({ key: 'h', className: 'mw-row', style: { marginBottom: 9 } }, [
      h('span', { key: 't', style: { fontWeight: 650 } }, `当前会议的个人跟进事项（${meeting.followUps.length}）`),
      h('span', { key: 'sp', className: 'mw-grow' }),
      h(Button, { key: 'all', size: 'sm', onClick: onGoFollowups }, '在“我的跟进”集中查看'),
      h(Button, { key: 'add', size: 'sm', tone: 'primary', onClick: add }, '+ 新增跟进事项'),
    ]),
    h(Notice, { key: 'n', style: { marginBottom: 9 } }, '这些是用户本人在会后需要处理的事项，独立于正式纪要。它们不会进入 AI 输入和 Word 导出；归档会议后仍可继续处理。'),
    meeting.followUps.length ? meeting.followUps.map(f => D({ key: f.id, className: 'mw-panel mw-panel-pad', style: { marginBottom: 8 } }, [
      D({ key: 'hash', className: 'mw-row' }, [
        h('input', { key: 'c', type: 'checkbox', checked: f.completed, onChange: e => update(f.id, { completed: e.target.checked, completedAt: e.target.checked ? nowIso() : null }) }),
        h('span', { key: 'l', className: 'mw-bold' }, f.completed ? '已完成' : '待处理'),
        h('span', { key: 'sp', className: 'mw-grow' }),
        h(Button, { key: 's', size: 'sm', tone: 'ghost', onClick: () => { if (window.confirm('删除这条个人跟进事项？')) updateMeeting(m => ({ ...m, followUps: m.followUps.filter(x => x.id !== f.id) })) } }, '删除'),
      ]),
      h(FollowUpFields, { key: 'fields', follow: f, categories: workspace.categories, onChange: patch => update(f.id, patch), meeting, compact: false }),
      f.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, `来源记录：${f.sourceQuote}`) : null,
      f.dshScheduleId ? D({ key: 'sch', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `已同步 DSH 定时提醒：${f.dshScheduleId}`) : null,
    ])) : h(EmptyState, { key: 'e', title: '本场会议还没有个人跟进事项' }, '在会议记录中选中文字后点击“需跟进事项”，或手动新增。'),
  ])
}

function CategoryManager({ workspace, updateWorkspace, followUps, notify, onClose }) {
  const categories = [...(workspace.categories || [])].sort((a, b) => a.order - b.order)
  const [newName, setNewName] = useState('')
  async function save(next) {
    const clean = next.map((c, i) => ({ ...c, order: i }))
    await updateWorkspace(ws => ({ ...ws, categories: clean }))
  }
  async function add() {
    const name = newName.trim()
    if (!name) return
    if (categories.some(c => c.name === name)) { notify?.('已有同名分类'); return }
    await save([...categories, { id: uid('category'), name, order: categories.length, builtin: false }])
    setNewName(''); notify?.('已添加分类')
  }
  async function rename(category) {
    const name = window.prompt('修改分类名称', category.name)
    if (!name || !name.trim()) return
    await save(categories.map(c => c.id === category.id ? { ...c, name: name.trim() } : c))
  }
  async function remove(category) {
    const used = followUps.filter(f => f.categoryId === category.id).length
    if (used) { notify?.(`“${category.name}”下仍有 ${used} 条跟进事项，请先修改这些事项的分类再删除。`); return }
    if (!window.confirm(`删除分类“${category.name}”？`)) return
    if (categories.length <= 1) { notify?.('至少保留一个分类。'); return }
    await save(categories.filter(c => c.id !== category.id))
  }
  async function move(index, delta) {
    const next = [...categories]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    await save(next)
  }
  return h(Modal, { title: '分类管理', width: 580, onClose, footer: h(Button, { key: 'close', onClick: onClose }, '完成') }, [
    D({ key: 'add', className: 'mw-row', style: { marginBottom: 10 } }, [
      h('input', { key: 'i', className: 'mw-input', value: newName, placeholder: '新分类名称', onChange: e => setNewName(e.target.value), onKeyDown: e => { if (e.key === 'Enter') add() } }),
      h(Button, { key: 'b', tone: 'primary', onClick: add }, '新增分类'),
    ]),
    D({ key: 'list', className: 'mw-panel mw-list' }, categories.map((c, i) => D({ key: c.id, className: 'mw-list-row' }, [
      h('span', { key: 'h', className: 'mw-drag-handle', draggable: true, title: '拖到其他行上可调整顺序', onDragStart: e => e.dataTransfer.setData('text/plain', String(i)) }, '⠿'),
      D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-title' }, c.name), D({ key: 's', className: 'mw-list-sub' }, `${followUps.filter(f => f.categoryId === c.id).length} 条跟进事项`)]),
      h(IconButton, { key: 'up', icon: 'chevronLeft', size: 12, title: '上移', disabled: i === 0, onClick: () => move(i, -1) }),
      h(IconButton, { key: 'dn', icon: 'chevronRight', size: 12, title: '下移', disabled: i === categories.length - 1, onClick: () => move(i, 1) }),
      h(Button, { key: 'e', size: 'sm', onClick: () => rename(c) }, '改名'),
      h(IconButton, { key: 'x', icon: 'trash', title: '删除分类', onClick: () => remove(c) }),
    ]))),
    h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 8 } }, '分类的顺序同时用于会议详情和“我的跟进”的展示。'),
  ])
}

function FollowupsView({ followUps, workspace, onOpenMeeting, onPatch, onCreateMeetingFromFollowup, onScheduleReminder, updateWorkspace, notify }) {
  const [tab, setTab] = useState('pending')
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [meetingId, setMeetingId] = useState('')
  const [sort, setSort] = useState('remind')
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [busyId, setBusyId] = useState('')
  const meetings = [...new Map(followUps.map(f => [f.meetingId, { id: f.meetingId, title: f.meetingTitle || '未命名会议' }])).values()].filter(x => x.id)
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const today = localDateStr(), limit = new Date()
    limit.setDate(limit.getDate()+6)
    let list = followUps.filter(f => {
      if (tab !== 'completed' && f.completed) return false
      const day = f.remindAt?.slice(0,10)
      if (tab==='today' && day!==today) return false
      if (tab==='week' && (!day || day<today || day>localDateStr(limit))) return false
      if (tab==='none' && day) return false
      if (tab === 'completed' && !f.completed) return false
      if (categoryId && f.categoryId !== categoryId) return false
      if (meetingId && f.meetingId !== meetingId) return false
      if (q && !`${f.title}\n${f.detail}\n${f.result}\n${f.sourceQuote}\n${f.meetingTitle}`.toLowerCase().includes(q)) return false
      return true
    })
    list.sort((a, b) => {
      if (sort === 'created') return b.createdAt.localeCompare(a.createdAt)
      if (sort === 'title') return a.title.localeCompare(b.title)
      const ax = a.remindAt || '9999-12-31T23:59'
      const bx = b.remindAt || '9999-12-31T23:59'
      return ax.localeCompare(bx) || a.createdAt.localeCompare(b.createdAt)
    })
    return list
  }, [followUps, tab, query, categoryId, meetingId, sort])
  const pendingCount = followUps.filter(f => !f.completed).length
  const completedCount = followUps.length - pendingCount

  async function complete(f, checked) {
    await onPatch(f.id, f.meetingId, { completed: checked, ...(checked ? {} : { completedAt: null }) })
  }
  async function aiFill(f) {
    setBusyId(f.id)
    try {
      if (!window.confirm('将把这条个人跟进的原文和会议名称发送给 DSH 当前配置的模型，用于建议分类和提醒时间。是否继续？')) return
      const suggestion = await mwApi('ai.suggest-followup', {
        quote: f.sourceQuote || f.detail || f.title, meetingTitle: f.meetingTitle, meetingDate: f.meetingDate,
      })
      const text = `AI 建议：\n\n事项名称：${suggestion.title}\n分类：${workspace.categories.find(c => c.id === suggestion.categoryId)?.name || '其他事项'}\n提醒时间：${suggestion.remindAt || '未确定'}${suggestion.reason ? '\n说明：' + suggestion.reason : ''}\n\n是否采用这些建议？原分类、提醒时间、标题和详细说明将被更新；不会自动发送任何通知或邮件。`
      if (window.confirm(text)) await onPatch(f.id, f.meetingId, {
        title: suggestion.title, detail: suggestion.detail, categoryId: suggestion.categoryId,
        ...(suggestion.remindAt ? { remindAt: suggestion.remindAt } : {}),
      })
    } catch (e) { notify?.(`AI 完善失败：${errorMessage(e)}`) } finally { setBusyId('') }
  }
  async function createMeeting(f) {
    setBusyId(f.id)
    try { await onCreateMeetingFromFollowup(f) } catch (e) { notify?.(`创建会议失败：${errorMessage(e)}`) } finally { setBusyId('') }
  }
  async function schedule(f) {
    setBusyId(f.id)
    try {
      const result = await onScheduleReminder(f)
      notify?.('已创建 DSH 定时提醒。到期时 DSH 会发送一条本地提醒，不会自动通知其他人员。')
    } catch (e) { notify?.(errorMessage(e)) } finally { setBusyId('') }
  }
  const categoryName = id => workspace.categories.find(c => c.id === id)?.name || '未分类'

  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '我的跟进'), h('p', { key: 's', className: 'mw-page-sub' }, '只管理本人会后需要安排、核实、沟通或处理的事项。不进入正式纪要，不导出 Word，不自动发给任何人。')]),
      D({ key: 'r', className: 'mw-grow mw-row', style: { justifyContent: 'flex-end' } }, [
        h(Button, { key: 'cat', onClick: () => setCategoryOpen(true) }, [h(Icon, { key: 'i', name: 'list', size: 13 }), '分类管理']),
      ]),
    ]),
    h(Tabs, { key: 'tabs', value: tab, onChange: setTab, items: [
      { id: 'pending', label: '待处理', badge: pendingCount }, { id: 'completed', label: '已完成', badge: completedCount },
      {id:'today',label:'今天'},{id:'week',label:'未来 7 天'},{id:'none',label:'未设提醒'},
    ] }),
    [
      D({ key: 'filters', className: 'mw-panel mw-panel-pad' }, [
        D({ key: 'r1', className: 'mw-row mw-row-wrap' }, [
          D({ key: 'q', style: { position: 'relative', flex: '1 1 240px' } }, [h(Icon, { name: 'search', style: { position: 'absolute', margin: '8px 0 0 8px', color: 'var(--dsw-alias-label-secondary)' } }), h('input', { className: 'mw-input', style: { paddingLeft: 28 }, value: query, placeholder: '搜索跟进事项、说明、处理结果…', onChange: e => setQuery(e.target.value) })]),
          h('select', { key: 'c', className: 'mw-select', style: { width: 140 }, value: categoryId, onChange: e => setCategoryId(e.target.value) }, [h('option', { key: 'a', value: '' }, '全部分类'), ...workspace.categories.map(c => h('option', { key: c.id, value: c.id }, c.name))]),
          h('select', { key: 'm', className: 'mw-select', style: { width: 180 }, value: meetingId, onChange: e => setMeetingId(e.target.value) }, [h('option', { key: 'a', value: '' }, '全部来源会议'), ...meetings.map(m => h('option', { key: m.id, value: m.id }, clipText(m.title, 24)))]),
          h('select', { key: 's', className: 'mw-select', style: { width: 126 }, value: sort, onChange: e => setSort(e.target.value) }, [h('option', { key: 'remind', value: 'remind' }, '按提醒时间'), h('option', { key: 'created', value: 'created' }, '按创建时间'), h('option', { key: 'title', value: 'title' }, '按事项名称')]),
        ]),
        D({ key: 'c', className: 'mw-xs mw-muted', style: { marginTop: 6 } }, `共 ${visible.length} 条${tab === 'completed' ? '已完成' : '待处理'}事项`),
      ]),
      visible.length ? D({ key: 'list', className: 'mw-section' }, visible.map(f => {
        const state = formatReminderState(f.remindAt, f.completed)
        const canCreateMeeting = categoryName(f.categoryId) === '会议安排' && !f.completed
        return D({ key: f.id, className: 'mw-panel mw-panel-pad', style: { marginBottom: 8 } }, [
          D({ key: 'h', className: 'mw-row mw-row-wrap' }, [
            h('input', { key: 'c', type: 'checkbox', checked: f.completed, title: f.completed ? '恢复为待处理' : '标记为已完成', onChange: e => complete(f, e.target.checked) }),
            h('span', { key: 't', className: 'mw-bold mw-grow', style: { whiteSpace: 'normal' } }, f.title || '未命名跟进事项'),
            h(Badge, { key: 'cat', tone: 'gray' }, categoryName(f.categoryId)),
            state.label ? h(Badge, { key: 'st', tone: state.tone }, state.label) : null,
            f.completed ? h(Badge, { key: 'done', tone: 'green' }, '已完成') : h(Badge, { key: 'p', tone: 'yellow' }, '待处理'),
          ]),
          f.meetingTitle ? D({ key: 'src', className: 'mw-row mw-row-wrap mw-xs mw-muted', style: { marginTop: 3 } }, [h('span', { key: 's' }, `来源：${f.meetingTitle}${f.meetingDate ? ' · ' + fmtDateCN(f.meetingDate) : ''}`), h(Button, { key: 'o', size: 'sm', tone: 'ghost', onClick: () => onOpenMeeting(f.meetingId, f.sourceAnnotationId ? 'record' : 'followups') }, '回到来源会议')]) : null,
          !f.completed && !f.dshScheduleId ? D({key:'quick',className:'mw-row',style:{marginTop:6}},
            (new Date().getDay()===0 ? ['明天'] : ['明天','下周一']).map((label,i)=>h(Button,{key:label,size:'sm',onClick:()=>{
              const date=new Date()
              date.setDate(date.getDate()+(i?8-(date.getDay()||7):1))
              date.setHours(9,0,0,0)
              onPatch(f.id,f.meetingId,{remindAt:localDateTimeStr(date)},true)
            }},label+' 09:00'))) : null,
          f.dshScheduleId ? D({ key: 'sch', className: 'mw-xs mw-muted', style: { marginTop: 3 } }, `已同步 DSH 定时提醒 ${f.dshScheduleId}`) : null,
          D({ key: 'fields', style: { marginTop: 8 } }, h(FollowUpFields, { key: 'f', follow: f, categories: workspace.categories, onChange: patch => onPatch(f.id, f.meetingId, patch), compact: false })),
          f.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, `来源原文：${f.sourceQuote}`) : null,
          D({ key: 'ops', className: 'mw-row mw-row-wrap', style: { marginTop: 8 } }, [
            h(Button, { key: 'ai', size: 'sm', onClick: () => aiFill(f), busy: busyId === f.id }, [h(Icon, { key: 'i', name: 'sparkles', size: 12 }), 'AI 完善建议']),
            canCreateMeeting ? h(Button, { key: 'm', size: 'sm', onClick: () => createMeeting(f), busy: busyId === f.id }, [h(Icon, { key: 'i', name: 'calendar', size: 12 }), '创建会议草稿']) : null,
            f.remindAt && !f.completed && !f.dshScheduleId ? h(Button, { key: 'rem', size: 'sm', onClick: () => schedule(f), busy: busyId === f.id }, [h(Icon, { key: 'i', name: 'clock', size: 12 }), '同步为 DSH 定时提醒']) : null,
            h('span', { key: 'sp', className: 'mw-grow' }),
            f.completed ? h(Button, { key: 'undo', size: 'sm', onClick: () => complete(f, false) }, '恢复为待处理') : null,
          ]),
        ])
      })) : h(EmptyState, { key: 'empty', title: tab === 'completed' ? '还没有已完成的跟进事项' : '没有待处理的个人跟进事项' }, '会议记录中选中文字后点“需跟进事项”，即可用最短路径记下来，稍后再补充分类和提醒时间。'),
    ],
    categoryOpen ? h(CategoryManager, { key: 'catm', workspace, updateWorkspace, followUps, notify, onClose: () => setCategoryOpen(false) }) : null,
  ])
}


/* ---- 70-settings-import.js ---- */
function addDaysToDateString(value, days) {
  const d = new Date(`${value}T00:00:00`)
  d.setDate(d.getDate() + days)
  return localDateStr(d)
}

function occurrenceKey(o) { return `${o.uid}|${o.occurrenceId}` }

function ImportOccurrenceTable({ items, selected, setSelected, sourceKind, onCommitSelected, onApplyChange, onOpenMeeting, busy, query, notify }) {
  const visible = items.filter(o => !query.trim() || `${o.title}\n${o.location}\n${o.organizer}`.toLowerCase().includes(query.trim().toLowerCase()))
  function toggle(key, checked) {
    setSelected(prev => { const next = new Set(prev); if (checked) next.add(key); else next.delete(key); return next })
  }
  const newVisible = visible.filter(o => o.importStatus === 'new')
  const selectedCount = [...selected].filter(key => items.some(o => occurrenceKey(o) === key && o.importStatus === 'new')).length
  return D({ className: 'mw-section' }, [
    D({ key: 'head', className: 'mw-row mw-row-wrap', style: { marginBottom: 8 } }, [
      h('strong', { key: 't' }, `可导入行程（${visible.length}）`),
      h('span', { key: 'c', className: 'mw-xs mw-muted' }, `已选择 ${selectedCount} 项 · 未选中的行程不会创建为会议`),
      h('span', { key: 'sp', className: 'mw-grow' }),
      h(Button, { key: 'all', size: 'sm', onClick: () => setSelected(new Set(newVisible.map(occurrenceKey))) }, '全选新增'),
      h(Button, { key: 'none', size: 'sm', onClick: () => setSelected(new Set()) }, '清空选择'),
      h(Button, { key: 'imp', size: 'sm', tone: 'primary', disabled: !selectedCount, busy: busy === 'commit', onClick: () => onCommitSelected(visible) }, `导入所选 ${selectedCount} 条`),
    ]),
    visible.length ? D({ key: 'list', className: 'mw-panel mw-list' }, visible.map(o => {
      const key = occurrenceKey(o)
      const status = o.importStatus
      const statusMeta = status === 'new' ? ['green', '可导入'] : status === 'changed' ? ['orange', '日历有变更'] : status === 'cancelled' ? ['red', '日历中已取消'] : ['gray', '已导入']
      return D({ key, className: 'mw-list-row', style: { alignItems: 'flex-start', flexWrap: 'wrap' } }, [
        status === 'new' ? h('input', { key: 'c', type: 'checkbox', checked: selected.has(key), onChange: e => toggle(key, e.target.checked), style: { marginTop: 3 } }) : h('span', { key: 'c', style: { width: 13 } }),
        D({ key: 'm', className: 'mw-grow', style: { flexBasis: 280 } }, [
          D({ key: 't', className: 'mw-row mw-row-wrap' }, [h('strong', { key: 't', style: { fontSize: 13 } }, o.title || '未命名会议'), h(Badge, { key: 'b', tone: statusMeta[0] }, statusMeta[1]), o.recurring ? h(Badge, { key: 'r', tone: 'gray' }, '周期会议 · 单次') : null, o.cancelled ? h(Badge, { key: 'x', tone: 'red' }, 'CANCELLED') : null]),
          D({ key: 's', className: 'mw-list-sub' }, `${fmtDateCN(o.startDate, true)} · ${o.allDay ? '全天' : (o.startTime || '时间待定') + (o.endTime ? '–' + o.endTime : '')}${o.location ? ' · ' + o.location : ''}${o.organizer ? ' · 组织人：' + o.organizer : ''}`),
          o.changes?.length ? h('div', { key: 'chg', className: 'mw-notice warn', style: { marginTop: 5, padding: '4px 7px' } }, o.changes.map((c, i) => h('div', { key: i }, `${c.label}：${c.from || '（空）'} → ${c.to || '（空）'}`))) : null,
          o.description ? h('div', { key: 'd', className: 'mw-xs mw-muted', style: { marginTop: 3, whiteSpace: 'pre-wrap' } }, clipText(o.description, 180)) : null,
        ]),
        D({ key: 'a', className: 'mw-row', style: { flexWrap: 'wrap' } }, [
          status === 'changed' ? h(Button, { key: 'ap', size: 'sm', tone: 'primary', onClick: () => onApplyChange(o) }, '应用日历更新…') : null,
          o.existingMeetingId ? h(Button, { key: 'o', size: 'sm', onClick: () => onOpenMeeting(o.existingMeetingId, 'info') }, '打开已导入会议') : null,
          status === 'cancelled' ? h('span', { key: 'c', className: 'mw-xs mw-muted' }, '日历源已取消，不会自动删除或覆盖你的人工记录。') : null,
        ]),
      ])
    })) : h(EmptyState, { key: 'e', title: '没有匹配的日历行程' }, '可调整日期范围、清除名称搜索，或使用下方 ICS 文件手动导入。'),
    sourceKind ? h('div', { key: 'source', className: 'mw-xs mw-muted', style: { marginTop: 6 } }, `当前列表来源：${sourceKind === 'coremail' ? 'Coremail / CalDAV 日历' : 'ICS 文件'} · 只导入你勾选的“可导入”会议`) : null,
  ])
}

function ImportView({ workspace, coremail, meetings, notify, onRefresh, onRefreshSummaries, onOpenMeeting, onGo, initialIcs }) {
  const today = localDateStr()
  const initialDays = Number(coremail?.defaultRangeDays) || 30
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(addDaysToDateString(today, initialDays - 1))
  const [query, setQuery] = useState('')
  const [items, setItems] = useState([])
  const [sourceKind, setSourceKind] = useState('')
  const [selected, setSelected] = useState(new Set())
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [fileName, setFileName] = useState('')

  function showCalendarResult(value) {
    const check = value.validation
    const summary = check?.ok ? check.message : ''
    setError(check && !check.ok ? check.message : '')
    setInfo(summary + value.range.from + ' 至 ' + value.range.to + ' 范围内有 ' +
      value.occurrences.length + ' 条日程。' + (value.occurrences.length ? '请勾选需要导入的会议。' : ''))
  }

  async function doFetch() {
    if (!from || !to || from > to) { notify?.('请填写有效的日期范围（开始日期不能晚于结束日期）。'); return }
    if (!coremail?.hasSecret) { setError('尚未配置并保存 Coremail 日历凭据。请先在设置中完成连接；也可以用下方 ICS 文件手动导入。'); return }
    setSelected(new Set()); setItems([])
    setBusy('fetch'); setError(''); setInfo('')
    try {
      const value = await mwApi('coremail.fetch', { from, to, query: '' })
      setItems(value.occurrences || [])
      setSourceKind('coremail')
      setSelected(new Set())
      showCalendarResult(value)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function previewIcs(text, name) {
    setSelected(new Set()); setItems([])
    setBusy('ics'); setError(''); setInfo('')
    try {
      const value = await mwApi('ics.preview', { icsText: text, fileName: name, from: from || today, to: to || addDaysToDateString(today, 89) })
      setItems(value.occurrences || []); setSourceKind('ics-file'); setFileName(name || 'ICS 文件')
      setSelected(new Set())
      setInfo(`已解析 ${value.occurrences.length} 条日历行程（${name || 'ICS 文件'}）。请选择要导入的会议。`)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function onFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try { await previewIcs(await readFileAsText(file), file.name) } catch (e) { setError(errorMessage(e)) }
    e.target.value = ''
  }
  useEffect(() => {
    if (initialIcs?.text) previewIcs(initialIcs.text, initialIcs.name || '粘贴的 ICS 内容')
  }, [])
  async function commitSelected(visible) {
    const keys = [...selected].filter(key => items.some(o => occurrenceKey(o) === key && o.importStatus === 'new'))
    if (!keys.length) { notify?.('请先勾选至少一场可导入的会议。'); return }
    setBusy('commit'); setError('')
    try {
      const result = await mwApi('import.commit', { occurrences: items, selectedKeys: keys, sourceKind: sourceKind || 'ics-file', applyChanges: false })
      const createdByKey = new Map((result.created || []).map(x => [x.key, x.id]))
      setItems(prev => prev.map(o => createdByKey.has(occurrenceKey(o)) ? { ...o, importStatus: 'imported', existingMeetingId: createdByKey.get(occurrenceKey(o)), changes: [] } : o))
      setSelected(new Set())
      await onRefreshSummaries?.()
      notify?.(`已导入 ${result.created.length} 场会议。未选择的行程没有导入；已导入的会议会出现在会议管理中。`)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function applyChange(occ) {
    if (!window.confirm(`应用日历变更到“${occ.existingTitle || occ.title}”？\n只更新仍与上次导入一致的字段；你手动改过的字段会被保留，并显示跳过提示。`)) return
    setBusy('commit'); setError('')
    try {
      const result = await mwApi('import.commit', { occurrences: [occ], selectedKeys: [occurrenceKey(occ)], sourceKind: sourceKind || 'ics-file', applyChanges: true })
      const skipped = result.updated?.[0]?.manualProtected || []
      await onRefreshSummaries?.()
      await doFetchSilently()
      notify?.(skipped.length ? `已应用未被人工修改的日历字段；以下人工修改字段已保留：${skipped.map(x => x.label).join('、')}。` : '已应用日历更新，会议记录、行动事项和个人跟进事项均未改变。')
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function doFetchSilently() {
    setSelected(new Set())
    if (sourceKind !== 'coremail') return
    try {
      const value = await mwApi('coremail.fetch', { from, to, query: '' })
      setItems(value.occurrences || []); setSelected(new Set())
      showCalendarResult(value)
    } catch (e) { setInfo(''); setError(errorMessage(e)) }
  }
  const statusText = coremail?.lastTest?.ok ? `上次测试成功：${coremail.lastTest.message}` : coremail?.lastTest && coremail.lastTest.at ? `上次测试失败：${coremail.lastTest.message}` : '尚未测试连接'
  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '日历导入'), h('p', { key: 's', className: 'mw-page-sub' }, '从 Coremail 日历选择性导入会议，或使用 ICS 文件作为备用方案。读取不等于导入，未选择的行程不会创建到工作台。')]),
      D({ key: 'r', className: 'mw-grow mw-row', style: { justifyContent: 'flex-end' } }, [h(Button, { key: 's', onClick: () => onGo('settings', { section: 'coremail' }) }, [h(Icon, { key: 'i', name: 'settings', size: 13 }), 'Coremail 连接设置'])]),
    ]),
    D({ key: 'conn', className: 'mw-panel mw-panel-pad', style: { marginBottom: 12 } }, [
      D({ key: 'h', className: 'mw-row mw-row-wrap' }, [
        h('strong', { key: 't' }, 'Coremail / CalDAV 连接'), h('span', { key: 'sp', className: 'mw-grow' }), h(Badge, { key: 'b', tone: coremail?.hasSecret ? 'green' : 'gray' }, coremail?.hasSecret ? '凭据已保存' : '尚未配置凭据'),
        coremail?.lastTest?.ok ? h(Badge, { key: 't', tone: 'green' }, '最近测试成功') : coremail?.lastTest?.at ? h(Badge, { key: 't', tone: 'red' }, '最近测试失败') : null,
      ]),
      D({ key: 's', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, statusText),
      !coremail?.hasSecret ? h(Notice, { key: 'n', tone: 'warn', style: { marginTop: 8 } }, '当前还没有可用于读取日历的凭据。请在设置中输入公司邮箱和客户端专用密码，点击「自动发现并连接」；本页下方仍可直接使用 ICS 文件。') : null,
      D({ key: 'range', className: 'mw-row mw-row-wrap', style: { marginTop: 10 } }, [
        h('label', { key: 'f', className: 'mw-row mw-xs mw-muted' }, ['从', h('input', { type: 'date', className: 'mw-input', style: { width: 138 }, value: from, onChange: e => setFrom(e.target.value) })]),
        h('label', { key: 't', className: 'mw-row mw-xs mw-muted' }, ['到', h('input', { type: 'date', className: 'mw-input', style: { width: 138 }, value: to, onChange: e => setTo(e.target.value) })]),
        D({ key: 'q', style: { position: 'relative', flex: '1 1 200px' } }, [h(Icon, { name: 'search', style: { position: 'absolute', margin: '8px 0 0 8px', color: 'var(--dsw-alias-label-secondary)' } }), h('input', { className: 'mw-input', style: { paddingLeft: 28 }, value: query, placeholder: '按会议名称 / 地点 / 组织人筛选', onChange: e => setQuery(e.target.value) })]),
        h(Button, { key: 'fetch', tone: 'primary', busy: busy === 'fetch', onClick: doFetch, disabled: !coremail?.hasSecret }, [h(Icon, { key: 'i', name: 'refresh', size: 13 }), '读取日历']),
      ]),
      error ? h(Notice, { key: 'err', tone: 'error', style: { marginTop: 8 } }, [h('div', { key: 'm' }, error), !coremail?.hasSecret ? h(Button, { key: 's', size: 'sm', onClick: () => onGo('settings', { section: 'coremail' }), style: { marginTop: 5 } }, '前往设置') : null]) : null,
      info ? h(Notice, { key: 'info', style: { marginTop: 8 } }, info) : null,
    ]),
    sourceKind === 'coremail' && items.length ? h(ImportOccurrenceTable, { key: 'coremail-list', items, selected, setSelected, sourceKind, onCommitSelected: commitSelected, onApplyChange: applyChange, onOpenMeeting, busy, query, notify }) : null,
    D({ key: 'ics', className: 'mw-panel mw-panel-pad', style: { marginTop: 14 } }, [
      D({ key: 'h', className: 'mw-section-title' }, 'ICS 文件导入（备用方案）'),
      D({ key: 'desc', className: 'mw-small mw-muted', style: { lineHeight: 1.7 } }, '无需配置邮箱连接。可从 Coremail 日历导出 .ics 文件，或粘贴 ICS 文本。导入前同样会按你选择的日期范围解析、筛选和去重。'),
      D({ key: 'row', className: 'mw-row mw-row-wrap', style: { marginTop: 8 } }, [
        h('label', { key: 'file', className: 'mw-btn' }, [h(Icon, { key: 'i', name: 'upload', size: 13 }), '选择 .ics 文件', h('input', { type: 'file', accept: '.ics,text/calendar', style: { display: 'none' }, onChange: onFileChange })]),
        h('input', { key: 'y', type: 'date', className: 'mw-input', style: { width: 138 }, value: from, onChange: e => setFrom(e.target.value), title: '解析起始日期' }),
        h('span', { key: 'to', className: 'mw-xs mw-muted' }, '至'),
        h('input', { key: 'z', type: 'date', className: 'mw-input', style: { width: 138 }, value: to, onChange: e => setTo(e.target.value), title: '解析结束日期' }),
        h(Button, { key: 'fetch', busy: busy === 'fetch', onClick: doFetch, disabled: !coremail?.hasSecret }, '重新读取 Coremail'),
      ]),
    ]),
    sourceKind === 'ics-file' && items.length ? h(ImportOccurrenceTable, { key: 'ics-list', items, selected, setSelected, sourceKind, fileName, onCommitSelected: commitSelected, onApplyChange: applyChange, onOpenMeeting, busy, query, notify }) : null,
  ])
}

function CoremailSettings({ coremail, onRefresh, notify }) {
  const [manual, setManual] = useState(coremail.provider === 'ics-url' && coremail.hasSecret)
  const [provider, setProvider] = useState(coremail.provider || 'caldav')
  const [serverUrl, setServerUrl] = useState(coremail.serverUrl || '')
  const [calendarUrl, setCalendarUrl] = useState(coremail.calendarUrl || '')
  const [account, setAccount] = useState(coremail.account || '')
  const [authType, setAuthType] = useState(coremail.authType || 'basic')
  const [defaultRangeDays, setDefaultRangeDays] = useState(String(coremail.defaultRangeDays || 30))
  const [secret, setSecret] = useState('')
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => {
    setProvider(coremail.provider || 'caldav'); setServerUrl(coremail.serverUrl || ''); setCalendarUrl(coremail.calendarUrl || '')
    setAccount(coremail.account || ''); setAuthType(coremail.authType || 'basic'); setDefaultRangeDays(String(coremail.defaultRangeDays || 30)); setSecret('')
  }, [coremail])
  async function discover() {
    if (busy || !account.trim() || !secret) return
    setBusy('discover'); setMessage('')
    try {
      const result = await mwApi('coremail.discover', { account:account.trim(), secret })
      setSecret('')
      setMessage('已找到并保存默认日历。'+result.coremail.lastTest.message)
      await onRefresh?.()
    } catch (e) {
      setMessage(errorMessage(e))
    } finally { setBusy('') }
  }
  async function testSaved() {
    setBusy('test'); setMessage('')
    try {
      const result = await mwApi('coremail.test')
      notify?.(result.test.message)
    } catch (e) { setMessage(errorMessage(e)) }
    finally { await onRefresh?.().catch(()=>{}); setBusy('') }
  }
  async function save(silent = false) {
    if (!secret && coremail.hasSecret && (serverUrl.trim()!==coremail.serverUrl || calendarUrl.trim()!==coremail.calendarUrl ||
        account.trim()!==coremail.account || authType!==coremail.authType || provider!==coremail.provider)) {
      setMessage('连接地址或账号已变更，请重新输入专用密码或令牌。');return false
    }
    if (!serverUrl.trim()) { setMessage('请填写服务地址或日历地址。'); return false }
    setBusy('save'); setMessage('')
    try {
      const value = await mwApi('coremail.save', { provider, serverUrl, calendarUrl, account, authType, defaultRangeDays, ...(secret ? { secret } : {}) })
      setSecret('')
      await onRefresh?.()
      if (!silent) { notify?.('已保存 Coremail 配置；保存配置不等于连接成功，请点击“测试连接”。'); setMessage('已保存。请点击“测试连接”验证真实连接。') }
      return true
    } catch (e) { setMessage(errorMessage(e)); return false } finally { setBusy('') }
  }
  async function test() {
    setBusy('test'); setMessage('')
    const saved = await save(true)
    if (!saved) { setBusy(''); return }
    try {
      const value = await mwApi('coremail.test', {})
      await onRefresh?.()
      setBusy('')
      if (value.test?.ok) notify?.(value.test.message)
      else setMessage(value.test?.message || '连接测试未通过')
    } catch (e) {
      await onRefresh?.().catch(() => {})
      setBusy(''); setMessage(errorMessage(e))
    }
  }
  async function disconnect() {
    if (!window.confirm('断开 Coremail 连接并删除安全凭据存储中的密码/令牌？\n服务器地址和账号会保留；已导入的会议和会议记录不会受影响。')) return
    setBusy('disconnect')
    try { await mwApi('coremail.save', { disconnect: true }); await onRefresh?.(); setMessage('已断开连接并清除保存的密码/令牌。'); notify?.('已断开 Coremail 连接。') }
    catch (e) { setMessage(errorMessage(e)) } finally { setBusy('') }
  }
  const last = coremail.lastTest
  return D({ className: 'mw-panel mw-panel-pad' }, [
    D({ key: 'h', className: 'mw-section-title' }, ['Coremail 连接', h(Badge, { key: 'b', tone: coremail.hasSecret ? 'green' : 'gray' }, coremail.hasSecret ? '凭据已保存' : '未保存凭据')]),
    D({key:'mode', className:'mw-row mw-row-wrap',style:{marginBottom:14}},[
      ...[false,true].map(value=>h(Button,{key:String(value),tone:manual===value?'primary':'ghost',disabled:!!busy,
        onClick:()=>{setManual(value);setMessage('');setSecret('');setAccount(coremail.account || '')}},
        value?'手动配置':'自动发现'))
    ]),
    !manual ? D({key:'auto',style:{maxWidth:820}},[
      D({key:'hint',className:'mw-small mw-muted',style:{marginBottom:12}},'输入公司邮箱和客户端专用密码。找到默认日历并验证读取成功后，才会保存连接。'),
      D({key:'fields',className:'mw-grid2'},[
        h(Field,{key:'account',label:'邮箱账号'},h('input',{className:'mw-input',type:'email',autoComplete:'username',
          value:account,disabled:!!busy,placeholder:'name@example.invalid',onChange:e=>setAccount(e.target.value)})),
        h(Field,{key:'secret',label:'客户端专用密码'},h('input',{className:'mw-input',type:'password',autoComplete:'off',
          disabled:!!busy,value:secret,placeholder:'由公司邮箱生成的专用密码',onChange:e=>setSecret(e.target.value),
          onKeyDown:e=>{if(e.key==='Enter' && !e.nativeEvent.isComposing) void discover()}}))
      ]),
      D({key:'ops',className:'mw-row mw-row-wrap',style:{marginTop:14}},[
        h(Button,{key:'go',tone:'primary',busy:busy==='discover',disabled:!!busy || !account.trim() || !secret,onClick:discover},
          busy==='discover'?'正在查找并测试…':'自动发现并连接'),
        coremail.hasSecret ? h(Button,{key:'verify',disabled:!!busy,busy:busy==='test',onClick:testSaved},'测试已保存连接') : null,
        coremail.hasSecret ? h(Button,{key:'disconnect',disabled:!!busy,tone:'ghost',onClick:disconnect},'断开连接') : null,
      ]),
      coremail.hasSecret ? D({key:'saved',className:'mw-small mw-muted mw-wrap',style:{marginTop:14}},
        '当前连接 · '+coremail.account+'  /  '+(coremail.provider==='ics-url'?'ICS 订阅':'CalDAV')+'  /  '+(coremail.serverUrl || '').split('/')[2]) : null,
      D({key:'tip',className:'mw-xs mw-muted',style:{marginTop:8}},'密码仅保存在 DSH 凭据存储中。特殊服务器地址、ICS 订阅和查询天数可在手动配置中设置。')
    ]) : [
    D({ key: 'g', className: 'mw-grid2' }, [
      h(Field, { key: 'p', label: '接入方式' }, h('select', { className: 'mw-select', value: provider, onChange: e => setProvider(e.target.value) }, [h('option', { key: 'caldav', value: 'caldav' }, 'CalDAV 日历接口（推荐先验证）'), h('option', { key: 'ics', value: 'ics-url' }, 'ICS 订阅地址（只读 ICS）')])),
      h(Field, { key: 's', label: '服务器或服务地址', hint: 'CalDAV：填写管理员提供的日历集合 URL；ICS 订阅：填写完整的 .ics 地址。' }, h('input', { className: 'mw-input', value: serverUrl, placeholder: 'https://…', onChange: e => setServerUrl(e.target.value) })),
      h(Field, { key: 'c', label: 'CalDAV 日历集合 URL（可选）', hint: '若日历集合与基础服务地址不同，可在此单独填写；它优先于上方服务地址。' }, h('input', { className: 'mw-input', value: calendarUrl, placeholder: 'https://…/calendar/', onChange: e => setCalendarUrl(e.target.value) })),
      h(Field, { key: 'a', label: '邮箱账号' }, h('input', { className: 'mw-input', value: account, placeholder: 'name@example.invalid', onChange: e => setAccount(e.target.value) })),
      h(Field, { key: 't', label: '授权方式' }, h('select', { className: 'mw-select', value: authType, onChange: e => setAuthType(e.target.value) }, [h('option', { key: 'b', value: 'basic' }, 'Basic：账号 + 密码 / 应用专用密码'), h('option', { key: 'b2', value: 'bearer' }, 'Bearer：授权令牌')])),
      h(Field, { key: 'r', label: '默认日历查询范围（天）' }, h('input', { className: 'mw-input', type: 'number', min: 1, max: 365, value: defaultRangeDays, onChange: e => setDefaultRangeDays(e.target.value) })),
    ]),
    D({ key: 'secret', className: 'mw-row mw-row-wrap', style: { marginTop: 10, alignItems: 'flex-end' } }, [
      D({ key: 'i', className: 'mw-grow', style: { flexBasis: 280 } }, h(Field, { label: authType === 'bearer' ? '授权令牌' : '密码 / 应用专用密码' }, h('input', { className: 'mw-input', type: 'password', autoComplete: 'off', value: secret, placeholder: coremail.hasSecret ? '已安全保存；留空表示不修改' : '仅保存在 DSH 系统凭据存储中', onChange: e => setSecret(e.target.value) }))),
      h(Button, { key: 'save', onClick: () => save(false), busy: busy === 'save' }, '保存配置'),
      h(Button, { key: 'test', tone: 'primary', onClick: test, busy: busy === 'test' }, '测试连接'),
      h(Button, { key: 'disconnect', tone: 'danger', onClick: disconnect, busy: busy === 'disconnect', disabled: !coremail.hasSecret }, '断开连接'),
    ]),
    ],
    message ? h(Notice, { key: 'msg', tone: /失败|错误|请|必须/.test(message) ? 'warn' : 'info', style: { marginTop: 8 } }, message) : null,
    !message && last ? h(Notice, { key: 'last', tone: last.ok ? 'info' : 'error', style: { marginTop: 8 } }, `${last.ok ? '连接测试成功' : '连接测试失败'}：${last.message}（${fmtDateTime(last.at)}）`) : message ? null : h('div', { key: 'notest', className: 'mw-xs mw-muted', style: { marginTop: 8 } }, '尚未测试连接。未进行真实连接测试前，本插件不会把配置状态当作已连接。'),
    manual ? h('div', { key: 'simple', className: 'mw-xs mw-muted', style: { marginTop: 8, lineHeight: 1.7 } }, '公司 Coremail 部署差异较大：如管理员确认 CalDAV 地址与授权方式，请按实际信息填写并点“测试连接”。测试失败会保留原因，不会退回模拟成功。无法连接时，仍可在“日历导入”使用 ICS 文件功能。') : null,
  ])
}

function moveArray(list, index, delta) {
  const next = [...list]
  const target = index + delta
  if (target < 0 || target >= next.length) return list
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

function PublicationSettings({ workspace, updateWorkspace, notify }) {
  const [draft, setDraft] = useState(() => ({ ...(workspace.settings.defaultPublication || {}) }))
  const [busy, setBusy] = useState(false)
  const field = (key, value) => setDraft(prev => ({ ...prev, [key]: value }))
  async function save() {
    setBusy(true)
    try { await updateWorkspace(ws => ({ ...ws, settings: { ...ws.settings, defaultPublication: draft } })); notify?.('已保存默认发布信息。只影响今后生成的纪要。') }
    catch (e) { notify?.(errorMessage(e)) } finally { setBusy(false) }
  }
  return D({ className: 'mw-panel mw-panel-pad' }, [
    D({ key: 'h', className: 'mw-row' }, [h('strong', { key: 't' }, '默认发布信息'), h('span', { key: 'sp', className: 'mw-grow' }), h(Button, { key: 's', tone: 'primary', onClick: save, busy }, '保存默认发布信息')]),
    h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { margin: '6px 0 10px' } }, '修改默认值不会改动已经生成的会议纪要。纪要中的发布信息始终可以在单场纪要里单独修改。'),
    D({ key: 'g', className: 'mw-grid3' }, [
      h(Field, { key: 'to', label: '默认主送' }, h('input', { className: 'mw-input', value: draft.to || '', onChange: e => field('to', e.target.value) })),
      h(Field, { key: 'cc', label: '默认抄送' }, h('input', { className: 'mw-input', value: draft.cc || '', onChange: e => field('cc', e.target.value) })),
      h(Field, { key: 'cl', label: '默认密级' }, h('input', { className: 'mw-input', value: draft.classification || '', onChange: e => field('classification', e.target.value) })),
      h(Field, { key: 'd', label: '默认发布部门' }, h('input', { className: 'mw-input', value: draft.department || '', onChange: e => field('department', e.target.value) })),
      h(Field, { key: 'r', label: '默认记录人' }, h('input', { className: 'mw-input', value: draft.recorder || '', placeholder: '可留空', onChange: e => field('recorder', e.target.value) })),
      h(Field, { key: 's', label: '默认审核 / 签发人' }, h('input', { className: 'mw-input', value: draft.signer || '', placeholder: '可留空', onChange: e => field('signer', e.target.value) })),
    ]),
  ])
}

function AiSettings({ workspace, models, defaults, updateWorkspace, notify }) {
  const ai = workspace.settings.ai
  const [provider, setProvider] = useState(ai.provider || '')
  const [model, setModel] = useState(ai.model || '')
  const [effort, setEffort] = useState(ai.reasoningEffort || '')
  const [prompt, setPrompt] = useState(ai.prompt || '')
  const [style, setStyle] = useState(ai.style || '')
  const [terminology, setTerminology] = useState(() => (ai.terminology || []).join('\n'))
  const [departmentNames, setDepartmentNames] = useState(() => (ai.departmentNames || []).join('\n'))
  const [styleReference, setStyleReference] = useState(ai.styleReference || '')
  const [useHistoricalStyle, setUseHistoricalStyle] = useState(!!ai.useHistoricalStyle)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    setProvider(ai.provider || ''); setModel(ai.model || ''); setEffort(ai.reasoningEffort || ''); setPrompt(ai.prompt || ''); setStyle(ai.style || '')
    setTerminology((ai.terminology || []).join('\n')); setDepartmentNames((ai.departmentNames || []).join('\n')); setStyleReference(ai.styleReference || ''); setUseHistoricalStyle(!!ai.useHistoricalStyle)
  }, [workspace.settings.ai])
  const modelList = models?.models || []
  const currentKey = provider && model ? `${provider}||${model}` : ''
  const selectedModelInfo = modelList.find(m => m.provider === provider && m.model === model)
  function selectModel(value) {
    if (!value) { setProvider(''); setModel(''); setEffort(''); return }
    const info = modelList.find(m => `${m.provider}||${m.model}` === value)
    if (!info) return
    setProvider(info.provider); setModel(info.model); setEffort(info.defaultReasoningEffort || '')
  }
  async function save() {
    setBusy(true)
    try {
      const next = {
        ...ai, provider, model, reasoningEffort: effort, prompt, style,
        terminology: terminology.split(/\n/).map(x => x.trim()).filter(Boolean),
        departmentNames: departmentNames.split(/\n/).map(x => x.trim()).filter(Boolean),
        styleReference, useHistoricalStyle,
      }
      await updateWorkspace(ws => ({ ...ws, settings: { ...ws.settings, ai: next } }))
      notify?.('已保存 AI 写作偏好。新生成的纪要会立即使用这些设置。')
    } catch (e) { notify?.(errorMessage(e)) } finally { setBusy(false) }
  }
  return D({ className: 'mw-panel mw-panel-pad' }, [
    D({ key: 'h', className: 'mw-row' }, [h('strong', { key: 't' }, 'AI 写作偏好'), h('span', { key: 'sp', className: 'mw-grow' }), h(Button, { key: 's', tone: 'primary', onClick: save, busy }, '保存写作偏好')]),
    h(Notice, { key: 'n', style: { margin: '8px 0 10px' } }, '会议工作台只调用 DSH 已配置并允许使用的模型服务，不新增外部 AI 账号，也不会把真实会议数据发往 DSH 之外的临时服务。未配置或模型不可用时，仍可手动记录、编辑和导出 Word。'),
    D({ key: 'model', className: 'mw-grid2' }, [
      h(Field, { key: 'm', label: '会议纪要整理使用的模型', hint: '留空表示使用 DSH 当前默认模型；此处仅显示 DSH 模型目录中允许选择的模型。' }, h('select', { className: 'mw-select', value: currentKey, onChange: e => selectModel(e.target.value) }, [
        h('option', { key: 'default', value: '' }, '沿用 DSH 默认模型'),
        ...(currentKey && !selectedModelInfo ? [h('option', { key: currentKey, value: currentKey }, `${provider} / ${model}（当前设置）`)] : []),
        ...modelList.map(m => h('option', { key: `${m.provider}||${m.model}`, value: `${m.provider}||${m.model}` }, `${m.providerName || m.provider} / ${m.name || m.model}`)),
      ])),
      h(Field, { key: 'e', label: '推理强度', hint: '部分模型可能不支持手动选择；留空使用模型默认值。' }, h('select', { className: 'mw-select', value: effort, onChange: e => setEffort(e.target.value) }, [
        h('option', { key: 'default', value: '' }, '模型默认'),
        ...(selectedModelInfo?.reasoningEfforts || []).map(e => h('option', { key: e, value: e }, e)),
        ...(effort && !(selectedModelInfo?.reasoningEfforts || []).includes(effort) ? [h('option', { key: 'cur', value: effort }, effort)] : []),
      ])),
    ]),
    models?.failures?.length ? h(Notice, { key: 'f', tone: 'warn', style: { marginTop: 8 } }, ['部分模型提供方不可用：', ...models.failures.map(f => `${f.name || f.id}：${f.message}`)].join('\n')) : null,
    D({ key: 'prompt', style: { marginTop: 10 } }, [
      D({ key: 'h', className: 'mw-row' }, [h('span', { key: 't', className: 'mw-section-title', style: { margin: 0 } }, '会议纪要 AI 系统提示词'), h('span', { key: 'sp', className: 'mw-grow' }), h(Button, { key: 'reset', size: 'sm', onClick: () => { if (window.confirm('恢复默认 AI 系统提示词？当前编辑的提示词会被替换。')) setPrompt(defaults?.aiPrompt || '') } }, '恢复默认提示词')]),
      h('textarea', { key: 'i', className: 'mw-textarea', rows: 15, value: prompt, onChange: e => setPrompt(e.target.value), style: { fontFamily: 'inherit', lineHeight: 1.75 } }),
      h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 4, lineHeight: 1.7 } }, '这里可独立维护写作角色、语言风格和准确性规则。程序会固定附加 JSON 输出契约、编号生成、字段校验和模板填充，不依赖提示词保证格式。'),
    ]),
    D({ key: 'style', className: 'mw-grid2', style: { marginTop: 10 } }, [
      h(Field, { key: 's', label: '正式公文写作风格' }, h('textarea', { className: 'mw-textarea', rows: 3, value: style, onChange: e => setStyle(e.target.value) })),
      h(Field, { key: 't', label: '常用专业术语 / 药品及产品名称（每行一个）', hint: '会要求模型原样保留这些名称。' }, h('textarea', { className: 'mw-textarea', rows: 3, value: terminology, placeholder: '示例产品\n用户体验\n试运行\n…', onChange: e => setTerminology(e.target.value) })),
      h(Field, { key: 'd', label: '常用部门名称（每行一个）', hint: '用于统一部门名称的规范写法。' }, h('textarea', { className: 'mw-textarea', rows: 3, value: departmentNames, placeholder: '设计组\n项目组\n…', onChange: e => setDepartmentNames(e.target.value) })),
      h('div', { key: 'hist' }, [
        h('label', { key: 'c', className: 'mw-check-row' }, [h('input', { type: 'checkbox', checked: useHistoricalStyle, onChange: e => setUseHistoricalStyle(e.target.checked) }), '授权使用以下历史写作风格参考']),
        h('textarea', { key: 'i', className: 'mw-textarea', rows: 3, value: styleReference, disabled: !useHistoricalStyle, placeholder: '粘贴用户授权的优秀历史纪要表达片段。仅借鉴格式和表达风格，不得引入具体会议事实。', onChange: e => setStyleReference(e.target.value) }),
      ]),
    ]),
    D({ key: 'warn', className: 'mw-xs mw-muted', style: { marginTop: 10, lineHeight: 1.7 } }, '历史风格参考只会在你主动勾选后加入提示词；提示词会明确要求不得把历史会议中的具体决议、人员、数据或行动事项带入本次纪要。'),
  ])
}

function TemplateSettings({ workspace, templates, refreshData, notify }) {
  const [busy, setBusy] = useState('')
  const [testResult, setTestResult] = useState(null)
  const [error, setError] = useState('')
  async function upload(file) {
    if (!file) return
    setBusy('upload'); setError(''); setTestResult(null)
    try {
      const base64 = await readFileAsBase64(file)
      await mwApi('template.upload', { name: file.name.replace(/\.[^.]+$/, ''), base64 })
      await refreshData?.()
      notify?.('已上传并激活 Word 模板；已检查必需字段。建议点击“用示例数据测试”。')
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function activate(t) {
    if (t.active) return
    setBusy('activate'); setError('')
    try { await mwApi('template.activate', { id: t.id }); await refreshData?.(); notify?.(`已切换到模板：${t.name}`); setTestResult(null) }
    catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function remove(t) {
    if (t.source === 'builtin') return
    if (!window.confirm(`删除模板“${t.name}”？已导出的 Word 文件不受影响。`)) return
    setBusy('delete'); setError('')
    try { await mwApi('template.delete', { id: t.id }); await refreshData?.(); notify?.('已删除模板') }
    catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function test() {
    setBusy('test'); setError(''); setTestResult(null)
    try { const value = await mwApi('template.test', {}); setTestResult(value) }
    catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function reset() {
    if (!window.confirm('恢复为默认会议纪要模板？')) return
    setBusy('reset')
    try { await mwApi('template.activate', { id: 'builtin' }); await refreshData?.(); notify?.('已恢复默认模板'); setTestResult(null) }
    catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  const active = templates.find(t => t.active) || templates.find(t => t.id === workspace.settings.templateId)
  return D({ className: 'mw-panel mw-panel-pad' }, [
    D({ key: 'h', className: 'mw-row mw-row-wrap' }, [
      h('strong', { key: 't' }, '会议纪要 Word 模板'),
      h(Badge, { key: 'b', tone: 'green' }, active ? `当前：${active.name}` : '未找到模板'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      h('label', { key: 'u', className: 'mw-btn' }, [h(Icon, { key: 'i', name: 'upload', size: 13 }), '上传并更换模板', h('input', { type: 'file', accept: '.dotx,.docx', style: { display: 'none' }, onChange: e => { upload(e.target.files?.[0]); e.target.value = '' } })]),
      h(Button, { key: 'test', onClick: test, busy: busy === 'test' }, '检查兼容性 / 示例测试'),
      h(Button, { key: 'reset', onClick: reset, busy: busy === 'reset' }, '恢复默认模板'),
    ]),
    h(Notice, { key: 'n', style: { marginTop: 8 } }, '必须保留模板中的原有版式：Logo、页眉页脚、页面设置、字体字号、表格合并、边框、底色与签发信息布局。程序只按模板中的示例段落/行动事项样板行复制并填充，不使用 HTML、截图或重新排版。'),
    error ? h(Notice, { key: 'error', tone: 'error', style: { marginTop: 8 } }, error) : null,
    testResult ? h(Notice, { key: 'test', style: { marginTop: 8 } }, [
      h('div', { key: 't' }, `模板测试通过：${(testResult.fields || []).length} 个模板字段全部存在，用示例数据生成 ${testResult.bytes} 字节 .docx。`),
      h('div', { key: 'f', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `字段：${(testResult.fields || []).join('、')}`),
    ]) : null,
    h('div', { key: 'list', className: 'mw-panel mw-list', style: { marginTop: 10 } }, templates.map(t => D({ key: t.id, className: 'mw-list-row' }, [
      D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-title' }, `${t.name}${t.active ? ' · 当前使用' : ''}`), D({ key: 's', className: 'mw-list-sub' }, `${t.source === 'builtin' ? '内置默认模板' : `上传于 ${fmtDateTime(t.uploadedAt)} · ${(t.size / 1024).toFixed(1)} KB`}${t.fileName ? ' · ' + t.fileName : ''}`)]),
      !t.active ? h(Button, { key: 'a', size: 'sm', onClick: () => activate(t), busy: busy === 'activate' }, '使用') : null,
      t.source !== 'builtin' ? h(Button, { key: 'x', size: 'sm', tone: 'danger', onClick: () => remove(t), busy: busy === 'delete' }, '删除') : null,
    ]))),
    h('div', { key: 'h2', className: 'mw-xs mw-muted', style: { marginTop: 8, lineHeight: 1.7 } }, `上传模板时会检查 ${21} 个必需占位符（会议名称、决议概述、议题、决议内容、行动事项六列、发布信息等），并保存为一个新的模板版本。不兼容模板会被拒绝，不会静默生成缺字段文件。`),
  ])
}

function DataSettings({ workspace, dataDir, loadWarnings, updateWorkspace, notify }) {
  const [exportDir, setExportDir] = useState(workspace.settings.exportDir || '')
  const [busy, setBusy] = useState(false)
  async function choose() {
    try { const picked = await runtimeCtx.uiWorkspace?.pickDirectory?.(); if (picked) setExportDir(picked) }
    catch (e) { notify?.(errorMessage(e)) }
  }
  async function save() {
    setBusy(true)
    try { await updateWorkspace(ws => ({ ...ws, settings: { ...ws.settings, exportDir } })); notify?.('已保存默认导出文件夹。') }
    catch (e) { notify?.(errorMessage(e)) } finally { setBusy(false) }
  }
  async function openData() {
    try { await mwApi('data.openDir', {}); notify?.('已在系统文件管理器中显示数据目录。') }
    catch (e) { notify?.(`打开数据目录失败：${errorMessage(e)}；目录路径为：${dataDir}`) }
  }
  return D({ className: 'mw-panel mw-panel-pad' }, [
    D({ key: 'h', className: 'mw-row' }, [h('strong', { key: 't' }, '本地数据与导出文件夹'), h('span', { key: 'sp', className: 'mw-grow' }), h(Button, { key: 'open', onClick: openData }, [h(Icon, { key: 'i', name: 'folder', size: 13 }), '打开数据目录'])]),
    D({ key: 'p', className: 'mw-xs mw-muted mw-mono', style: { marginTop: 6, wordBreak: 'break-all' } }, `数据目录：${dataDir}`),
    D({ key: 'p2', className: 'mw-xs mw-muted', style: { marginTop: 6, lineHeight: 1.7 } }, '会议数据仅写入本机 DSH 数据目录：每场会议独立 JSON 文件，写入采用临时文件、fsync 和原子重命名，并保留 .bak。数据和日志分离；普通日志不会记录会议正文或邮箱凭据。Coremail 密码/令牌只保存在系统凭据存储中。'),
    loadWarnings?.length ? h(Notice, { key: 'w', tone: 'warn', style: { marginTop: 8 } }, ['数据加载提示：', ...loadWarnings].join('\n')) : null,
    D({ key: 'exp', className: 'mw-section' }, [
      D({ key: 'h', className: 'mw-section-title' }, '默认 Word 导出文件夹'),
      D({ key: 'row', className: 'mw-row' }, [h('input', { key: 'i', className: 'mw-input mw-grow', value: exportDir, onChange: e => setExportDir(e.target.value) }), h(Button, { key: 'c', onClick: choose }, '选择文件夹…'), h(Button, { key: 's', tone: 'primary', onClick: save, busy }, '保存导出文件夹')]),
      h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 5 } }, '每场会议导出前仍可修改文件名和保存文件夹。同名文件不会覆盖，会自动保存为带序号的副本。'),
    ]),
  ])
}

function SettingsView({ workspace, templates, models, coremail, defaults, dataDir, loadWarnings, updateWorkspace, refreshData, notify, initialSection }) {
  const sections = ['coremail', 'publication', 'ai', 'template', 'data']
  const sectionOrDefault = value => sections.includes(value) ? value : 'coremail'
  const [section, setSection] = useState(() => sectionOrDefault(initialSection))
  useEffect(() => { if (initialSection) setSection(sectionOrDefault(initialSection)) }, [initialSection])
  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议工作台设置'), h('p', { key: 's', className: 'mw-page-sub' }, '连接、发布默认值、AI 写作偏好与 Word 模板。修改默认值不会改动已经生成的会议纪要。')])]),
    h(Tabs, { key: 'tabs', value: section, onChange: setSection, items: [
      { id: 'coremail', label: 'Coremail 连接' },
      { id: 'publication', label: '默认发布信息' }, { id: 'ai', label: 'AI 写作偏好' },
      { id: 'template', label: 'Word 模板' }, { id: 'data', label: '数据与导出' },
    ] }),
    section === 'coremail' ? h(CoremailSettings, { key: 'c', coremail, onRefresh: refreshData, notify }) : null,
    section === 'publication' ? h(PublicationSettings, { key: 'pub', workspace, updateWorkspace, notify }) : null,
    section === 'ai' ? h(AiSettings, { key: 'ai', workspace, models, defaults, updateWorkspace, notify }) : null,
    section === 'template' ? h(TemplateSettings, { key: 'tpl', workspace, templates, refreshData, notify }) : null,
    section === 'data' ? h(DataSettings, { key: 'd', workspace, dataDir, loadWarnings, updateWorkspace, notify }) : null,
  ])
}


/* ---- 75-meeting-detail.js ---- */
function SaveIndicator({ state, lastSavedAt, error }) {
  const label = state === 'saving' ? '正在保存…' : state === 'error' ? '保存失败' : (lastSavedAt ? `已保存 ${fmtDateTime(lastSavedAt).slice(11)}` : '已保存')
  return Span({ className: `mw-save-state ${state === 'error' ? 'error' : state === 'saving' ? 'saving' : ''}`, title: error || '' }, [
    h('span', { key: 'd', className: 'mw-save-dot' }),
    label,
  ])
}

function MeetingDetail({ meeting, workspace, meetings, tab, onSetTab, updateMeeting, onOpenMeeting, onBack, onSaveNow, onFlush, saveState, lastSavedAt, saveError, onReloadActive, recovery, onRestoreRecovery, onDiscardRecovery, onApplySaved, notify, onGo, updateWorkspace }) {
  const tabs = [
    { id: 'info', label: '会议信息' }, { id: 'record', label: '会议记录' },
    { id: 'actions', label: '行动事项', badge: meeting.actionItems.length },
    { id: 'followups', label: '需跟进事项', badge: meeting.followUps.filter(f => !f.completed).length },
    { id: 'minutes', label: '正式会议纪要', badge: meeting.minutes.data ? (meeting.minutes.finalizedAt ? '已定稿' : '草稿') : undefined },
  ]
  function setTitle(value) { updateMeeting(m => ({ ...m, title: value })) }
  function setStatus(value) {
    updateMeeting(m => ({ ...m, status: value, ...(value === 'archived' ? { archivedAt: m.archivedAt || nowIso(), archivedFrom: m.status === 'archived' ? m.archivedFrom : m.status } : {}) }))
  }
  return D({ className: 'mw-root' }, [
    D({ key: 'head', className: 'mw-record-head' }, [
      D({ key: 'r1', className: 'mw-record-title-row' }, [
        h(IconButton, { key: 'back', icon: 'back', title: '返回会议管理', onClick: onBack }),
        h('input', { key: 'title', className: 'mw-record-title', value: meeting.title || '', placeholder: '未命名会议', 'aria-label': '会议名称', onChange: e => setTitle(e.target.value) }),
        h('select', { key: 'status', className: 'mw-select', style: { width: 112, minHeight: 28 }, value: meeting.status, onChange: e => setStatus(e.target.value), title: '会议状态' }, STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label))),
        h(SaveIndicator, { key: 'sv', state: saveState, lastSavedAt, error: saveError }),
        h(Button, { key: 'save', size: 'sm', onClick: onSaveNow, disabled: saveState === 'saving' }, '立即保存'),
      ]),
      D({ key: 'r2', className: 'mw-record-meta' }, [
        h(Icon, { key: 'c', name: 'calendar', size: 12 }),
        h('span', { key: 'd' }, fmtDateCN(meeting.date, true) || '日期待定'),
        h('span', { key: 't' }, fmtTimeLabel(meeting)),
        meeting.location ? h('span', { key: 'l' }, '· ' + meeting.location) : null,
        h('span', { key: 'sp', className: 'mw-grow' }),
        h('span', { key: 'a' }, `${meeting.actionItems.length} 条行动事项`),
        h('span', { key: 'f' }, `${meeting.followUps.filter(x => !x.completed).length} 条待跟进`),
      ]),
    ]),
    h(Tabs, { key: 'tabs', value: tab, onChange: onSetTab, items: tabs, className: 'mw-detail-tabs', style: { margin: 0 } }),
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
      tab === 'record' ? h(RecordWorkspace, { key: 'record', meeting, workspace, updateMeeting, saveState, lastSavedAt, saveError, onSaveNow, onSwitchTab: onSetTab, notify, onFlush }) : null,
      tab === 'info' ? h('div', { key: 'info', className: 'mw-page mw-scroll' }, [
        h(MeetingInfoForm, { key: 'form', meeting, updateMeeting, workspace, updateWorkspace, summaries: meetings, notify }),
      ]) : null,
      tab === 'actions' ? h('div', { key: 'actions', className: 'mw-page mw-scroll' }, [
        D({ key: 'h', className: 'mw-page-head' }, [D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '行动事项'), h('p', { key: 's', className: 'mw-page-sub' }, '行动事项只用于正式会议纪要的行动事项表，随会议保存，没有进度、完成状态、督办或催办。')])]),
        h(ActionItemsEditor, { key: 'ed', meeting, updateMeeting, workspace, onLocate: undefined, notify, onFlush }),
      ]) : null,
      tab === 'followups' ? h('div', { key: 'followups', className: 'mw-page mw-scroll' }, [
        h(MeetingFollowUpsTab, { key: 'fl', meeting, workspace, updateMeeting, notify, onGoFollowups: () => onGo('followups') }),
      ]) : null,
      tab === 'minutes' ? h(MinutesTab, {
        key: 'minutes', meeting, workspace, updateMeeting, onFlush, onSaveNow,
        onApplySaved, notify, onSwitchTab: onSetTab,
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
    location: m.location, theme: m.theme, remarks: m.remarks, status: m.status,
    participantText: m.participantText || '', materials: m.materials,
    record: { html: m.record?.html || '', plainText: m.record?.plainText || '' },
    annotations: m.annotations || [], actionItems: m.actionItems || [], followUps: m.followUps || [],
    minutes: { data: m.minutes?.data || null, finalizedAt: m.minutes?.finalizedAt || null },
  })
}

function draftStorageKey(id) { return `mw.draft.${id}` }

function writeRecoveryDraft(meeting) {
  if (!meeting || !meeting.id) return
  try {
    const copy = cloneMeetingForEdit(meeting)
    if (copy.record) copy.record.versions = []
    if (copy.minutes) copy.minutes.versions = []
    copy.exports = []
    localStorage.setItem(draftStorageKey(meeting.id), JSON.stringify({ savedAt: nowIso(), meeting: copy }))
  } catch {}
}

function clearRecoveryDraft(id) {
  try { localStorage.removeItem(draftStorageKey(id)) } catch {}
}

function readRecoveryDraft(id) {
  try {
    const raw = localStorage.getItem(draftStorageKey(id))
    if (!raw) return null
    const value = JSON.parse(raw)
    if (!value || !value.meeting || typeof value.meeting !== 'object') return null
    return value
  } catch { return null }
}

function readSavedNavigation() {
  try { return JSON.parse(localStorage.getItem('mw.nav') || 'null') || null } catch { return null }
}

function saveNavigation(view) {
  try {
    const safe = { ...view }
    delete safe.initialIcs
    delete safe.nonce
    localStorage.setItem('mw.nav', JSON.stringify(safe))
  } catch {}
}

const MW_PAGE_IDS = ['home', 'meetings', 'calendar', 'import', 'followups', 'settings']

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
  const workspaceRef = useRef(workspace)
  const activeRef = useRef(active)
  const dirtyRef = useRef(false)
  const editSeqRef = useRef(0)
  const saveTimerRef = useRef(null)
  const saveInFlightRef = useRef(null)
  const saveNowRef = useRef(null)
  const saveBlockedRef = useRef(false)
  const recoveryRef = useRef(null)
  const toastIdRef = useRef(0)
  const initializedViewRef = useRef(false)
  const followupPendingRef = useRef(new Map())
  const followupTimersRef = useRef(new Map())
  const followupFlushRef = useRef(null)
  viewRef.current = view
  workspaceRef.current = workspace
  activeRef.current = active
  recoveryRef.current = recovery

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
    if (saveInFlightRef.current) {
      try { await saveInFlightRef.current } catch {}
    }
    if (!activeRef.current) return { ok: true, revision: 0 }
    if (!dirtyRef.current) return { ok: true, revision: activeRef.current.revision }
    if (saveBlockedRef.current) return { ok: false, revision: activeRef.current.revision, error: new Error(saveError || '保存已暂停，请处理冲突后重试。') }
    const snapshot = activeRef.current
    const seq = editSeqRef.current
    setSaveState('saving'); setSaveError('')
    writeRecoveryDraft(snapshot)
    const promise = (async () => {
      try {
        const res = await mwApi('meeting.save', { meeting: snapshot, expectedRevision: snapshot.revision })
        upsertSummary(res.summary)
        if (Array.isArray(res.followUps)) setFollowUps(res.followUps)
        if (activeRef.current?.id === snapshot.id) {
          if (editSeqRef.current === seq) {
            activeRef.current = res.meeting
            setActive(res.meeting)
            dirtyRef.current = false
            setSaveState('saved')
            setLastSavedAt(res.meeting.updatedAt)
            setRecovery(null)
            clearRecoveryDraft(snapshot.id)
          } else {
            // New typing happened while the request was in flight. Keep the new
            // content and only lift the server-assigned revision.
            const current = { ...activeRef.current, revision: res.meeting.revision }
            if (snapshot.minutes.finalizedAt && res.meeting.minutes.finalizedAt) {
              const frozen = res.meeting.minutes.versions.find(v=>v.at===snapshot.minutes.finalizedAt && v.kind==='final')
              if (frozen) current.minutes = {...current.minutes,versions:current.minutes.versions.map(v=>v.id===frozen.id?frozen:v)}
            }
            activeRef.current = current
            setActive(current)
            dirtyRef.current = true
            setSaveState('saving')
            setTimeout(() => { void saveNowRef.current?.() }, 80)
          }
        }
        return { ok: true, revision: activeRef.current?.revision ?? res.meeting.revision }
      } catch (error) {
        if (activeRef.current?.id === snapshot.id) {
          setSaveState('error')
          const message = error?.code === 'conflict'
            ? '会议已在其他窗口更新，当前编辑没有覆盖较新内容。请“载入最新版本”后合并你的修改（本机草稿仍保留）。'
            : `保存失败：${errorMessage(error)}。内容仍在页面和本机草稿中；请检查本地服务或 DSH 连接后重试。`
          setSaveError(message)
          writeRecoveryDraft(activeRef.current)
          if (error?.code === 'conflict') saveBlockedRef.current = true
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
    writeRecoveryDraft(activeRef.current)
    saveTimerRef.current = setTimeout(() => { void saveNowRef.current?.() }, 850)
  }, [])

  const mutateActive = useCallback((recipe, options = {}) => {
    const current = activeRef.current
    if (!current) return
    let next = typeof recipe === 'function' ? recipe(current) : recipe
    if (!next || next === current) return
    if (next.status==='finalized' && !next.minutes.finalizedAt) {
      notify('请在正式会议纪要中点击“确认定稿”，以保存完整版本。')
      next = {...next,status:current.status==='finalized'?'draft':current.status}
    }
    if (current.minutes.finalizedAt && next.minutes.finalizedAt === current.minutes.finalizedAt &&
      ((next.status!==current.status && next.status!=='archived' && next.status!=='finalized') ||
       current.actionItems !== next.actionItems || current.minutes.data !== next.minutes.data ||
       ['title','date','startTime','endTime','location','theme','participantText'].some(k=>current[k]!==next[k]))) {
      next = {...next,status:next.status==='archived'?'archived':'draft',minutes:{...next.minutes,finalizedAt:null,templateId:''}}
    }
    activeRef.current = next
    setActive(next)
    if (options.save === false) return
    editSeqRef.current += 1
    dirtyRef.current = true
    setSaveState('saving')
    scheduleAutoSave()
  }, [scheduleAutoSave])

  const flushActive = useCallback(async () => {
    clearTimeout(saveTimerRef.current)
    if (saveInFlightRef.current) {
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

  function adoptServerMeeting(meeting, summary) {
    if (!meeting || activeRef.current?.id !== meeting.id) return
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
    setRecovery(null)
    clearRecoveryDraft(meeting.id)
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
  const updateWorkspace = useCallback(async updater => {
    const current = workspaceRef.current
    const next = typeof updater === 'function' ? updater(current) : updater
    const res = await mwApi('workspace.save', { workspace: next })
    workspaceRef.current = res.workspace
    setWorkspace(res.workspace)
    if (res.templates) setTemplates(res.templates)
    return res.workspace
  }, [])

  async function openMeeting(id, tab, options = {}) {
    if (followupPendingRef.current.size) {
      try { await flushFollowupEdits() } catch {return false}
    }
    if (viewRef.current.page === 'meeting' && activeRef.current?.id === id && !options.force) {
      if (tab) setView(v => ({ ...v, tab }))
      return true
    }
    if (!options.skipFlush && viewRef.current.page === 'meeting' && activeRef.current) {
      try { await flushActive() }
      catch (error) {
        if (!window.confirm(`切换会议前保存失败：${errorMessage(error)}\n\n仍要切换吗？未保存内容已留在本机草稿，可在下次打开该会议时恢复。`)) return false
      }
    }
    if (viewRef.current.page === 'meeting') {
      activeRef.current = null; setActive(null); dirtyRef.current = false
      clearTimeout(saveTimerRef.current)
    }
    setMeetingLoading(true); setSaveError(''); setRecovery(null)
    try {
      const data = await mwApi('meeting.get', { id })
      const meeting = data.meeting
      activeRef.current = meeting
      setActive(meeting)
      dirtyRef.current = false
      saveBlockedRef.current = false
      setSaveState('saved'); setLastSavedAt(meeting.updatedAt)
      const defaultTab = tab || (meeting.minutes?.data ? 'minutes' : (meeting.record?.plainText ? 'record' : (meeting.status === 'recording' || meeting.status === 'to-organize' ? 'record' : 'info')))
      setView({ page: 'meeting', id, tab: defaultTab })
      const local = readRecoveryDraft(id)
      if (local && local.meeting && recoveryComparable(local.meeting) !== recoveryComparable(meeting)) {
        setRecovery({ id, savedAt: local.savedAt, meeting: local.meeting })
      } else if (local) clearRecoveryDraft(id)
      setMeetingLoading(false)
      return true
    } catch (error) {
      setMeetingLoading(false)
      notify(`打开会议失败：${errorMessage(error)}`)
      setView({ page: 'meetings' })
      return false
    }
  }

  async function navigate(page, payload = {}) {
    if (followupPendingRef.current.size) {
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
        if (!window.confirm(`离开会议前保存失败：${errorMessage(error)}\n\n仍要离开吗？未保存内容已留在本机草稿。`)) return
      }
      activeRef.current = null; setActive(null); dirtyRef.current = false
      clearTimeout(saveTimerRef.current)
      setSaveState('saved'); setSaveError(''); setRecovery(null)
    }
    if (!MW_PAGE_IDS.includes(page)) { setView({ page: 'home' }); return }
    const next = { page }
    if (page === 'settings' && payload.section) next.section = payload.section
    if (page === 'import' && payload.icsText) { next.initialIcs = { text: payload.icsText, name: payload.icsFileName || '导入的 ICS 文件' }; next.nonce = Date.now() }
    setView(next)
  }
  async function reloadActiveFromServer() {
    const current = activeRef.current
    if (!current) return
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
      if (dirtyRef.current) {
        writeRecoveryDraft(activeRef.current)
        event.preventDefault(); event.returnValue = ''
      }
    }
    const pagehide = () => { if (dirtyRef.current) { writeRecoveryDraft(activeRef.current); void saveNowRef.current?.() } }
    const visibility = () => { if (document.visibilityState === 'hidden' && dirtyRef.current) void saveNowRef.current?.() }
    window.addEventListener('beforeunload', unload)
    window.addEventListener('pagehide', pagehide)
    document.addEventListener('visibilitychange', visibility)
    return () => { window.removeEventListener('beforeunload', unload); window.removeEventListener('pagehide', pagehide); document.removeEventListener('visibilitychange', visibility) }
  }, [])

  function handleNewMeeting(seed = {}) { setCreateSeed(seed) }
  async function createMeeting(fields, mode) {
    await flushActive()
    const res = await mwApi('meeting.create', { meeting: fields })
    upsertSummary(res.summary)
    if (res.followUps) setFollowUps(res.followUps)
    activeRef.current = res.meeting
    setActive(res.meeting)
    dirtyRef.current = false; saveBlockedRef.current = false
    setSaveState('saved'); setSaveError(''); setLastSavedAt(res.meeting.updatedAt)
    setRecovery(null); clearRecoveryDraft(res.meeting.id)
    setView({ page: 'meeting', id: res.meeting.id, tab: mode === 'record' ? 'record' : 'info' })
    setCreateSeed(null)
    notify?.(mode === 'record' ? '会议已创建，可以直接开始记录。' : '会议已创建，可以在“会议信息”中继续完善或直接进入会议记录。')
  }
  function handleCreateSeedClose() { setCreateSeed(null) }

  async function duplicateMeeting(id) {
    try {
      await flushActive()
      const res = await mwApi('meeting.duplicate', { id })
      upsertSummary(res.summary)
      await openMeeting(res.meeting.id, 'info', { skipFlush: true })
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
      if (m.status === 'archived') { m.status = m.archivedFrom || 'finalized'; m.archivedAt = null; m.archivedFrom = null; m.updatedAt = now }
      else { m.archivedFrom = m.status; m.status = 'archived'; m.archivedAt = now; m.updatedAt = now }
      const res = await mwApi('meeting.save', { meeting: m, expectedRevision: m.revision })
      upsertSummary(res.summary); if (res.followUps) setFollowUps(res.followUps)
      notify(m.status === 'archived' ? '会议已归档。归档会议中的个人跟进事项仍可继续处理。' : '会议已取消归档。')
    } catch (error) { notify(`归档操作失败：${errorMessage(error)}`, 'error') }
  }

  function patchFollowupOptimistic(id, meetingId, patch, immediate = false) {
    setFollowUps(prev => prev.map(f => f.id === id ? {
      ...f, ...patch,
      ...('completed' in patch ? { completed: patch.completed === true, completedAt: patch.completed === true ? (f.completedAt || nowIso()) : null } : {}),
    } : f))
    const old = followupPendingRef.current.get(id) || {}
    followupPendingRef.current.set(id, { ...old, ...patch })
    const send = async () => {
      const payload = followupPendingRef.current.get(id)
      followupPendingRef.current.delete(id)
      if (!payload) return
      try {
        const res = await mwApi('followup.patch', { id, meetingId, patch: payload })
        if (!followupPendingRef.current.has(id)) setFollowUps(prev => prev.map(f => f.id===id ? (res.followUps?.find(x=>x.id===id) || f) : f))
      } catch (error) {
        notify(`保存跟进事项失败：${errorMessage(error)}`, 'error')
        try { await refreshDataStable() } catch {}
      }
    }
    clearTimeout(followupTimersRef.current.get(id))
    if (immediate || 'completed' in patch || 'dshScheduleId' in patch) {
      followupTimersRef.current.delete(id)
      void send()
    } else {
      followupTimersRef.current.set(id, setTimeout(() => { followupTimersRef.current.delete(id); void send() }, 500))
    }
  }
  const patchFollowupStable = useCallback((id, meetingId, patch, immediate = false) => patchFollowupOptimistic(id, meetingId, patch, immediate), [])
  const flushFollowupEdits = useCallback(async () => {
    for (const [id, timer] of followupTimersRef.current) { clearTimeout(timer); followupTimersRef.current.delete(id) }
    for (const [id, payload] of followupPendingRef.current) {
      followupPendingRef.current.delete(id)
      const found = followUps.find(f => f.id === id)
      if (found) { try { await mwApi('followup.patch', { id, meetingId: found.meetingId, patch: payload }) } catch (err) {
        followupPendingRef.current.set(id,{...payload,...followupPendingRef.current.get(id)})
        notify('跟进事项尚未保存，请重试。','error')
        throw err
      } }
    }
  }, [followUps])
  useEffect(() => () => { for (const timer of followupTimersRef.current.values()) clearTimeout(timer) }, [])

  async function completeFollowupFromHome(f) {
    patchFollowupOptimistic(f.id, f.meetingId, { completed: true }, true)
  }
  async function scheduleReminder(f) {
    await flushFollowupEdits()
    const res = await mwApi('followup.schedule', { id: f.id, meetingId: f.meetingId })
    if (res.followUps) setFollowUps(res.followUps)
    return res
  }
  async function createMeetingFromFollowup(f) {
    await flushFollowupEdits()
    const date = f.remindAt && /^\d{4}-\d{2}-\d{2}/.test(f.remindAt) ? f.remindAt.slice(0, 10) : localDateStr()
    const res = await mwApi('meeting.create', { meeting: {
      title: f.title || '会议草稿', date, startTime: '', endTime: '', theme: '',
      remarks: `由个人跟进事项创建：${f.title || ''}`, status: 'upcoming',
    } })
    upsertSummary(res.summary)
    if (res.followUps) setFollowUps(res.followUps)
    activeRef.current = res.meeting; setActive(res.meeting)
    dirtyRef.current = false; setSaveState('saved'); setSaveError(''); setLastSavedAt(res.meeting.updatedAt)
    setView({ page: 'meeting', id: res.meeting.id, tab: 'info' })
    notify('已从“会议安排”类跟进事项创建会议草稿，请在会议信息中补充日期、时间和参会人员。')
  }

  function restoreRecovery() {
    if (!recovery?.meeting) return
    const current = activeRef.current
    const restored = cloneMeetingForEdit(recovery.meeting)
    restored.record.versions = current.record.versions
    restored.minutes.versions = current.minutes.versions
    restored.exports = current.exports
    if (restored.minutes.finalizedAt !== current.minutes.finalizedAt) {
      restored.minutes.finalizedAt = null
      if (restored.status==='finalized') restored.status='draft'
    }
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
    if (activeRef.current) clearRecoveryDraft(activeRef.current.id)
    setRecovery(null)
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

  const activePageNav = view.page === 'meeting' ? 'meetings' : view.page
  const navItems = [
    { id: 'home', label: '首页', page: 'home', icon: 'home' },
    { id: 'meetings', label: '会议管理', page: 'meetings', icon: 'list' },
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
      onBack: () => { void navigate('meetings') }, onSaveNow: () => { saveBlockedRef.current = false; void saveNow() }, onFlush: flushActive,
      saveState, lastSavedAt, saveError, onReloadActive: reloadActiveFromServer,
      recovery, onRestoreRecovery: restoreRecovery, onDiscardRecovery: discardRecovery,
      onApplySaved: adoptServerMeeting, notify, onGo: (page, payload) => void navigate(page, payload),
      updateWorkspace,
    })
  } else if (view.page === 'meetings') {
    content = h(MeetingsView, { key: 'meetings', meetings, onOpenMeeting: openMeeting, onDuplicate: duplicateMeeting, onDelete: deleteMeeting, onRestore: restoreMeeting, onArchive: toggleArchive, onNewMeeting: () => handleNewMeeting({}), onGo: (page, payload) => void navigate(page, payload), notify })
  } else if (view.page === 'calendar') {
    content = h(CalendarView, { key: 'calendar', meetings, onOpenMeeting: openMeeting })
  } else if (view.page === 'import') {
    content = h(ImportView, { key: `import-${view.nonce || 0}`, workspace, coremail, meetings, notify, onRefresh: refreshDataStable, onRefreshSummaries: refreshDataStable, onOpenMeeting: openMeeting, onGo: (page, payload) => void navigate(page, payload), initialIcs: view.initialIcs })
  } else if (view.page === 'followups') {
    content = h(FollowupsView, { key: 'followups', followUps, workspace, onOpenMeeting: openMeeting, onPatch: patchFollowupStable, onCreateMeetingFromFollowup: createMeetingFromFollowup, onScheduleReminder: scheduleReminder, updateWorkspace, notify })
  } else if (view.page === 'settings') {
    content = h(SettingsView, { key: `settings-${view.section || ''}`, workspace, templates, models, coremail, defaults, dataDir, loadWarnings, updateWorkspace, refreshData: refreshDataStable, notify, initialSection: view.section })
  } else {
    content = h(HomeView, { key: 'home', meetings, followUps, onOpenMeeting: openMeeting, onGo: (page, payload) => void navigate(page, payload), onNewMeeting: () => handleNewMeeting({}), onCompleteFollowUp: completeFollowupFromHome, today })
  }

  return D({ className: 'mw-root' }, [
    h('style', { key: 'style' }, MW_STYLE),
    D({ key: 'topbar', className: 'mw-topbar' }, [
      D({ key: 'brand', className: 'mw-brand' }, [h('span', { key: 'm', className: 'mw-brand-mark' }, h(SidebarPanelIcon, { size: 18 })), h('span', { key: 't' }, '会议工作台'), h('small', { key: 's' }, '记录优先 · 本地保存')]),
      D({ key: 'nav', className: 'mw-nav', role: 'navigation', 'aria-label': '会议工作台导航' }, navItems.map(item => Btn({ key: item.id, type: 'button', className: `mw-navbtn ${activePageNav === item.id ? 'mw-active' : ''}`, onClick: () => void navigate(item.page) }, [h('span', { key: 'i', style: { marginRight: 4, verticalAlign: 'middle' } }, h(Icon, { name: item.icon, size: 13 })), item.label]))),
      h('span', { key: 'sp', className: 'mw-topspacer' }),
      h(Button, { key: 'new', tone: 'primary', onClick: () => handleNewMeeting({}) }, [h(Icon, { key: 'i', name: 'plus', size: 13 }), '新建会议']),
    ]),
    D({ key: 'content', style: { flex: '1 1 auto', minHeight: 0, display: 'flex', flexDirection: 'column' } }, content),
    h(Toast, { key: 'toast', value: toast, onClose: clearToast }),
    createSeed ? h(CreateMeetingModal, { key: 'create-modal', onClose: handleCreateSeedClose, onCreate: createMeeting, initial: createSeed.initial || {}, notify }) : null,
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
          h('p', { key: 'm', className: 'mw-muted' }, '你的数据仍然安全地保存在 DSH 本地目录和自动保存中。请重新加载界面；若问题持续，查看 DSH 日志。'),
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
