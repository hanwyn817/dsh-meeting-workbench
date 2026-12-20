/** Shared, dependency-free text helpers for the Host half. */

export function sanitizeRecordHtml(html) {
  return String(html ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<(object|embed|link|meta)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(?:href|src|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '')
    .replace(/javascript:/gi, '')
}

export function decodeEntities(value) {
  return String(value ?? '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&amp;/g, '&')
}

/** A deterministic plain-text projection shared by search and AI input isolation. */
export function htmlToPlainText(html) {
  let value = String(html ?? '')
  value = value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr|blockquote)>/gi, '\n')
    .replace(/<(p|div|li|h[1-6]|tr|blockquote)\b[^>]*>/gi, '')
    .replace(/<[^>]+>/g, '')
  value = decodeEntities(value)
    .replace(/\u00a0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
  return value.trim()
}

export function normalizeComparable(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[\s\u3000]/g, '')
    .replace(/[，。；：、,.!?！？;:'"“”‘’（）()【】\[\]<>《》]/g, '')
}

export function firstNonEmpty(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

export function splitLines(value) {
  return String(value ?? '')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
}

export function uniqueStrings(values) {
  return [...new Set((Array.isArray(values) ? values : []).map(v => String(v ?? '').trim()).filter(Boolean))]
}

/** Remove prefixes such as “一、” or “1.” that the program will otherwise add twice. */
export function stripTopicNumbering(value) {
  return String(value ?? '').trim().replace(/^[（(]?[一二三四五六七八九十百零〇]+[)）]?\s*[、.．:：]\s*/, '').trim()
}

export function stripItemNumbering(value) {
  return String(value ?? '').trim().replace(/^[（(]?\d+[)）]?\s*[、.．:：]\s*/, '').trim()
}

export function dateInTimeZone(date = new Date(), timeZone = 'Asia/Shanghai') {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(date)
  } catch {
    return new Date().toLocaleDateString('en-CA')
  }
}

export function nowTimeInTimeZone(date = new Date(), timeZone = 'Asia/Shanghai') {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone, hour: '2-digit', minute: '2-digit', hour12: false,
    }).format(date)
  } catch {
    return new Date().toTimeString().slice(0, 5)
  }
}

export function formatDotDate(value) {
  return String(value ?? '').replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, '$1.$2.$3')
}

const CN_WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export function formatChineseDateTime(meeting) {
  const date = meeting?.date || ''
  let weekday = ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [y, m, d] = date.split('-').map(Number)
    const utc = new Date(Date.UTC(y, m - 1, d))
    weekday = ` ${CN_WEEKDAYS[utc.getUTCDay()]}`
  }
  let time = ''
  if (meeting?.startTime && meeting?.endTime) time = ` ${meeting.startTime}-${meeting.endTime}`
  else if (meeting?.startTime) time = ` ${meeting.startTime}`
  if (!date) return time.trim()
  const [y, m, d] = date.split('-')
  return `${y}年${Number(m)}月${Number(d)}日${weekday}${time}`
}

/** Flatten the structured minutes for full-text search and leakage assertions. */
export function flattenMinutesText(data) {
  if (!data || typeof data !== 'object') return ''
  const parts = [
    data.会议名称, data.会议时间, data.会议地点, data.会议主题, data.决议概述,
    ...(Array.isArray(data.参会人员) ? data.参会人员 : []),
  ]
  for (const group of Array.isArray(data.会议决议) ? data.会议决议 : []) {
    parts.push(group?.议题 ?? '', ...(Array.isArray(group?.条目) ? group.条目 : []))
  }
  return parts.filter(Boolean).join('\n')
}
