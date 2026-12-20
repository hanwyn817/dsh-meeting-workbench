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
