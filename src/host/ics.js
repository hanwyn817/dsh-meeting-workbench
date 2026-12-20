import { createHash } from 'node:crypto'

const DAY = 24 * 60 * 60 * 1000
const WEEKDAY_TO_INDEX = { MO: 0, TU: 1, WE: 2, TH: 3, FR: 4, SA: 5, SU: 6 }

function asString(value) { return value === undefined || value === null ? '' : String(value) }

function unfold(text) {
  const lines = String(text ?? '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')
  const out = []
  for (const line of lines) {
    if ((line.startsWith(' ') || line.startsWith('\t')) && out.length) out[out.length - 1] += line.slice(1)
    else out.push(line)
  }
  return out
}

function unescapeText(value) {
  return asString(value)
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
}

function parseLine(line) {
  const colon = line.indexOf(':')
  if (colon < 0) return null
  const left = line.slice(0, colon)
  const value = line.slice(colon + 1)
  const parts = left.split(';')
  const name = parts.shift().toUpperCase()
  const params = {}
  for (const part of parts) {
    const eq = part.indexOf('=')
    if (eq < 0) continue
    params[part.slice(0, eq).toUpperCase()] = part.slice(eq + 1).replace(/^"|"$/g, '')
  }
  return { name, params, value }
}

function parseParts(value) {
  const match = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(asString(value).trim())
  if (!match) return null
  return {
    year: Number(match[1]), month: Number(match[2]), day: Number(match[3]),
    hour: match[4] === undefined ? null : Number(match[4]),
    minute: match[5] === undefined ? null : Number(match[5]),
    second: match[6] === undefined ? 0 : Number(match[6]),
    utc: match[7] === 'Z',
  }
}

const tzFormatterCache = new Map()
function tzFormatter(timeZone) {
  if (!tzFormatterCache.has(timeZone)) {
    tzFormatterCache.set(timeZone, new Intl.DateTimeFormat('en-CA', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false,
    }))
  }
  return tzFormatterCache.get(timeZone)
}

/** Convert a UTC instant to wall-clock parts in the company's timezone. */
function utcToLocalParts(date, timeZone) {
  const raw = Object.fromEntries(tzFormatter(timeZone).formatToParts(date).filter(p => p.type !== 'literal').map(p => [p.type, p.value]))
  let hour = Number(raw.hour)
  if (hour === 24) hour = 0
  return { year: Number(raw.year), month: Number(raw.month), day: Number(raw.day), hour, minute: Number(raw.minute) }
}

/** Parse an iCalendar DATE or DATE-TIME into wall-clock fields for Asia/Shanghai. */
function toLocalParts(value, timeZone = 'Asia/Shanghai') {
  const p = parseParts(value)
  if (!p) return null
  if (p.hour === null) return { ...p, allDay: true, wallMs: Date.UTC(p.year, p.month - 1, p.day, 0, 0, 0) }
  if (p.utc) {
    const d = new Date(Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second))
    const local = utcToLocalParts(d, timeZone)
    return { ...local, second: 0, allDay: false, wallMs: Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, 0) }
  }
  // Floating and TZID local times are treated as the configured wall clock. This
  // deliberately avoids converting a naive 09:30 meeting to a different hour.
  return { ...p, allDay: false, wallMs: Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, 0) }
}

function pad(value) { return String(value).padStart(2, '0') }
function dateFromMs(ms) {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}
function timeFromMs(ms) {
  const d = new Date(ms)
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}
function instanceString(ms) { return `${dateFromMs(ms)}T${timeFromMs(ms)}` }
function dateLocalMs(text) {
  const p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(asString(text))
  return p ? Date.UTC(Number(p[1]), Number(p[2]) - 1, Number(p[3]), 0, 0, 0) : NaN
}

function parseDuration(value) {
  const m = /^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(asString(value).trim().toUpperCase())
  if (!m) return 0
  const sign = m[1] === '-' ? -1 : 1
  return sign * ((Number(m[2]) || 0) * 7 * DAY + (Number(m[3]) || 0) * DAY + (Number(m[4]) || 0) * 3600000 + (Number(m[5]) || 0) * 60000 + (Number(m[6]) || 0) * 1000)
}

function parseRRule(value) {
  const out = {}
  for (const piece of asString(value).split(';')) {
    const eq = piece.indexOf('=')
    if (eq > 0) out[piece.slice(0, eq).toUpperCase()] = piece.slice(eq + 1).trim()
  }
  return {
    freq: asString(out.FREQ).toUpperCase(),
    interval: Math.max(1, Number(out.INTERVAL) || 1),
    count: out.COUNT ? Math.max(1, Number(out.COUNT)) : null,
    until: out.UNTIL || '',
    byday: out.BYDAY ? out.BYDAY.split(',').map(x => x.trim().toUpperCase()).filter(Boolean) : [],
    bymonthday: out.BYMONTHDAY ? out.BYMONTHDAY.split(',').map(Number).filter(Number.isFinite) : [],
    bymonth: out.BYMONTH ? out.BYMONTH.split(',').map(Number).filter(Number.isFinite) : [],
  }
}

function mondayOfWeek(ms) {
  const date = new Date(ms)
  const weekday = date.getUTCDay()
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - ((weekday + 6) % 7))
}

function timeOfDay(ms) { return ms - Date.UTC(new Date(ms).getUTCFullYear(), new Date(ms).getUTCMonth(), new Date(ms).getUTCDate()) }

function nthWeekdayOfMonth(year, month, ordinal, weekdayIndex) {
  // weekdayIndex is Monday=0..Sunday=6; JS getUTCDay has Sunday=0.
  const jsWeekday = (weekdayIndex + 1) % 7
  if (ordinal > 0) {
    const first = new Date(Date.UTC(year, month - 1, 1))
    const diff = (jsWeekday - first.getUTCDay() + 7) % 7
    const day = 1 + diff + (ordinal - 1) * 7
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
    return day <= lastDay ? day : null
  }
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const last = new Date(Date.UTC(year, month - 1, lastDay))
  const diff = (last.getUTCDay() - jsWeekday + 7) % 7
  const day = lastDay - diff + (ordinal + 1) * 7
  return day >= 1 ? day : null
}

function generateRecurrenceStarts(startMs, rule, windowEndMs) {
  const out = []
  if (!rule.freq) return [startMs]
  const untilMs = rule.until ? (() => {
    const p = parseParts(rule.until)
    if (!p) return Number.POSITIVE_INFINITY
    return p.utc ? Date.UTC(p.year, p.month - 1, p.day, p.hour ?? 23, p.minute ?? 59) : Date.UTC(p.year, p.month - 1, p.day, p.hour ?? 23, p.minute ?? 59)
  })() : Number.POSITIVE_INFINITY
  const startDate = new Date(startMs)
  const timeMs = timeOfDay(startMs)
  let emitted = 0
  let iterations = 0
  const cap = 30000
  const push = ms => {
    if (ms < startMs || ms > untilMs || ms > windowEndMs) return false
    emitted++
    if (rule.count !== null && emitted > rule.count) return false
    out.push(ms)
    if (rule.count !== null && emitted >= rule.count) return false
    return true
  }
  if (rule.freq === 'DAILY') {
    for (let i = 0; i < cap; i++) {
      const ms = startMs + i * rule.interval * DAY
      if (ms > Math.min(untilMs, windowEndMs) || (rule.count !== null && emitted >= rule.count)) break
      if (!push(ms)) break
    }
  } else if (rule.freq === 'WEEKLY') {
    const days = rule.byday.length ? [...new Set(rule.byday.map(x => WEEKDAY_TO_INDEX[x.slice(-2)]).filter(x => x !== undefined))] : [Object.values(WEEKDAY_TO_INDEX)[(startDate.getUTCDay() + 6) % 7]]
    const anchorMonday = mondayOfWeek(startMs)
    for (let week = 0; week < cap; week++) {
      const weekStart = anchorMonday + week * rule.interval * 7 * DAY
      if (weekStart > Math.min(untilMs, windowEndMs)) break
      let stop = false
      for (const dayIndex of [...days].sort((a, b) => a - b)) {
        const ms = weekStart + dayIndex * DAY + timeMs
        if (ms < startMs) continue
        if (!push(ms)) { stop = true; break }
      }
      if (stop) break
    }
  } else if (rule.freq === 'MONTHLY') {
    for (let k = 0; k < cap; k++) {
      const year = startDate.getUTCFullYear()
      const month = startDate.getUTCMonth() + 1 + k * rule.interval
      const total = (year * 12 + (month - 1))
      const y = Math.floor(total / 12)
      const m = total % 12 + 1
      const monthStart = Date.UTC(y, m - 1, 1)
      if (monthStart > Math.min(untilMs, windowEndMs)) break
      const dates = []
      if (rule.byday.length) {
        for (const by of rule.byday) {
          const match = /^([+-]?\d+)?([A-Z]{2})$/.exec(by)
          if (!match) continue
          const weekday = WEEKDAY_TO_INDEX[match[2]]
          if (weekday === undefined) continue
          if (!match[1]) {
            for (let day = 1; day <= 31; day++) {
              const d = new Date(Date.UTC(y, m - 1, day))
              if (d.getUTCMonth() !== m - 1) break
              if ((d.getUTCDay() + 6) % 7 === weekday) dates.push(day)
            }
          } else {
            const day = nthWeekdayOfMonth(y, m, Number(match[1]), weekday)
            if (day) dates.push(day)
          }
        }
      } else if (rule.bymonthday.length) dates.push(...rule.bymonthday)
      else dates.push(startDate.getUTCDate())
      let stop = false
      for (const day of [...new Set(dates)].sort((a, b) => a - b)) {
        const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
        if (day < 1 || day > last) continue
        const ms = Date.UTC(y, m - 1, day) + timeMs
        if (ms < startMs) continue
        if (!push(ms)) { stop = true; break }
      }
      if (stop) break
    }
  } else if (rule.freq === 'YEARLY') {
    for (let k = 0; k < 500; k++) {
      const y = startDate.getUTCFullYear() + k * rule.interval
      const years = rule.bymonth.length ? rule.bymonth : [startDate.getUTCMonth() + 1]
      for (const m of years) {
        const days = rule.bymonthday.length ? rule.bymonthday : rule.byday.length ? [] : [startDate.getUTCDate()]
        if (rule.byday.length) {
          for (const by of rule.byday) {
            const match = /^([+-]?\d+)?([A-Z]{2})$/.exec(by)
            const day = match ? nthWeekdayOfMonth(y, m, Number(match[1] || 1), WEEKDAY_TO_INDEX[match[2]]) : null
            if (day) days.push(day)
          }
        }
        for (const day of days) {
          const ms = Date.UTC(y, m - 1, day) + timeMs
          if (ms < startMs) continue
          if (ms > Math.min(untilMs, windowEndMs) || (rule.count !== null && emitted >= rule.count)) return out
          emitted++
          out.push(ms)
        }
      }
      if (emitted >= (rule.count ?? Number.POSITIVE_INFINITY)) break
    }
  } else {
    return [startMs]
  }
  return out
}

function eventTitle(event) {
  return unescapeText(event.SUMMARY || '未命名会议').replace(/\s+/g, ' ').trim() || '未命名会议'
}

function organizerOf(event) {
  const raw = event.ORGANIZER || ''
  if (!raw) return ''
  const cn = event.__organizerParams?.CN
  if (cn) return cn
  return raw.replace(/^mailto:/i, '')
}

function attendeesOf(event) {
  return (event.__attendees || []).map(a => ({
    name: a.CN || a.email.split('@')[0] || '未命名',
    email: a.email,
    invited: true,
    attended: false,
  }))
}

function makeOccurrence(event, uid, startMs, endMs, recurrenceIdValue) {
  const allDay = !!event.__start?.allDay
  const startDate = dateFromMs(startMs)
  const startTime = allDay ? '' : timeFromMs(startMs)
  const endDate = dateFromMs(Math.max(startMs, endMs - 1))
  const endTime = allDay ? '' : timeFromMs(endMs)
  const instanceStart = `${startDate}T${startTime || '00:00'}`
  const occurrenceId = recurrenceIdValue || instanceStart
  return {
    uid,
    occurrenceId,
    recurrenceId: recurrenceIdValue || null,
    sourceKey: `${uid}|${occurrenceId}`,
    instanceStart,
    title: eventTitle(event),
    startDate, startTime, endDate, endTime, allDay,
    location: unescapeText(event.LOCATION || ''),
    description: unescapeText(event.DESCRIPTION || ''),
    organizer: organizerOf(event),
    attendees: attendeesOf(event),
    status: asString(event.STATUS).toUpperCase() || '',
    cancelled: asString(event.STATUS).toUpperCase() === 'CANCELLED',
    recurring: false,
    rrule: event.RRULE || '',
  }
}

function eventUid(event) {
  return asString(event.UID).trim() || `no-uid-${createHash('sha1').update(`${eventTitle(event)}|${event.DTSTART || ''}`).digest('hex').slice(0, 16)}`
}

function buildEvent(lines, timeZone) {
  const event = { __attendees: [], __start: null }
  const dateValues = {}
  let inAlarm = false
  for (const raw of lines) {
    const line = parseLine(raw)
    if (!line) continue
    if (line.name === 'BEGIN' && line.value.toUpperCase() === 'VALARM') { inAlarm = true; continue }
    if (line.name === 'END' && line.value.toUpperCase() === 'VALARM') { inAlarm = false; continue }
    if (inAlarm) continue
    if (line.name === 'ATTENDEE') {
      const email = asString(line.value).replace(/^mailto:/i, '')
      event.__attendees.push({ email, CN: line.params.CN || '' })
      continue
    }
    if (line.name === 'ORGANIZER') { event.ORGANIZER = line.value; event.__organizerParams = line.params; continue }
    if (['DTSTART', 'DTEND', 'RECURRENCE-ID', 'EXDATE', 'RDATE', 'UNTIL'].includes(line.name)) {
      if (!dateValues[line.name]) dateValues[line.name] = []
      dateValues[line.name].push({ value: line.value, params: line.params })
    }
    event[line.name] = line.value
  }
  event.__dateValues = dateValues
  const startValue = dateValues.DTSTART?.[0]
  if (!startValue) return null
  event.__start = toLocalParts(startValue.value, timeZone)
  if (!event.__start) return null
  let end = dateValues.DTEND?.[0] ? toLocalParts(dateValues.DTEND[0].value, timeZone) : null
  if (!end) {
    const duration = event.DURATION ? parseDuration(event.DURATION) : (event.__start.allDay ? DAY : 60 * 60 * 1000)
    end = { wallMs: event.__start.wallMs + (duration > 0 ? duration : DAY) }
  }
  event.__endMs = Math.max(end.wallMs, event.__start.wallMs)
  event.__recurrenceId = dateValues['RECURRENCE-ID']?.[0] ? toLocalParts(dateValues['RECURRENCE-ID'][0].value, timeZone) : null
  event.__exdates = (dateValues.EXDATE || []).flatMap(x => asString(x.value).split(',')).map(v => toLocalParts(v, timeZone)?.wallMs).filter(x => x !== undefined && x !== null)
  event.__rdates = (dateValues.RDATE || []).flatMap(x => asString(x.value).split(',')).map(v => toLocalParts(v, timeZone)?.wallMs).filter(x => x !== undefined && x !== null)
  return event
}

/**
 * Parse and expand an ICS document. Daily/weekly/monthly/yearly recurrence,
 * COUNT/UNTIL/INTERVAL/BYDAY/BYMONTHDAY and override/cancelled instances are
 * covered. Complex VTIMEZONE rules are represented by the configured company
 * timezone, which is sufficient for China-based Coremail calendars.
 */
export function parseIcs(text, options = {}) {
  const timeZone = options.timeZone || 'Asia/Shanghai'
  const from = options.from || dateFromMs(Date.now() - 30 * DAY)
  const to = options.to || dateFromMs(Date.now() + 90 * DAY)
  const fromMs = dateLocalMs(from)
  const toMs = dateLocalMs(to) + DAY - 1
  const lines = unfold(text)
  const events = []
  let current = null
  let depth = 0
  for (const line of lines) {
    const upper = line.toUpperCase()
    if (upper === 'BEGIN:VEVENT') { current = []; depth = 1; continue }
    if (upper === 'END:VEVENT') {
      if (current) {
        const ev = buildEvent(current, timeZone)
        if (ev) events.push(ev)
      }
      current = null
      continue
    }
    if (current) current.push(line)
  }
  // Count valid source components before date filtering, recurrence and deduplication.
  if (options.audit) options.audit.parsed = events.length
  const groups = new Map()
  for (const ev of events) {
    const uid = eventUid(ev)
    ev.__uid = uid
    if (!groups.has(uid)) groups.set(uid, [])
    groups.get(uid).push(ev)
  }
  const occurrences = []
  for (const [uid, group] of groups) {
    const overrides = group.filter(e => e.__recurrenceId)
    const master = group.find(e => !e.__recurrenceId) || group[0]
    if (!master) continue
    const overrideIds = new Set(overrides.map(e => instanceString(e.__recurrenceId.wallMs)))
    const hasRecurrence = !!master.RRULE || master.__rdates.length > 0
    if (!hasRecurrence) {
      const startMs = master.__start.wallMs
      if (master.__start.allDay ? (dateFromMs(startMs) >= dateFromMs(fromMs) && dateFromMs(startMs) <= dateFromMs(toMs)) : (startMs <= toMs && master.__endMs >= fromMs)) {
        const occ = makeOccurrence(master, uid, startMs, master.__endMs, null)
        occurrences.push(occ)
      }
      for (const ov of overrides) {
        const s = ov.__start.wallMs
        if (s <= toMs && ov.__endMs >= fromMs) occurrences.push(makeOccurrence(ov, uid, s, ov.__endMs, instanceString(ov.__recurrenceId.wallMs)))
      }
      continue
    }
    const rule = parseRRule(master.RRULE || '')
    const duration = Math.max(0, master.__endMs - master.__start.wallMs) || (master.__start.allDay ? DAY : 3600000)
    const starts = new Set(generateRecurrenceStarts(master.__start.wallMs, rule, toMs + DAY))
    for (const rd of master.__rdates) if (rd <= toMs) starts.add(rd)
    for (const ex of master.__exdates) starts.delete(ex)
    for (const ms of starts) {
      const recId = instanceString(ms)
      if (overrideIds.has(recId)) continue
      if (ms > toMs || ms + duration < fromMs) continue
      const occ = makeOccurrence(master, uid, ms, ms + duration, recId)
      occ.recurring = true
      occurrences.push(occ)
    }
    for (const ov of overrides) {
      const s = ov.__start.wallMs
      if (s > toMs || ov.__endMs < fromMs) continue
      const occ = makeOccurrence(ov, uid, s, ov.__endMs, instanceString(ov.__recurrenceId.wallMs))
      occ.recurring = true
      occurrences.push(occ)
    }
  }
  occurrences.sort((a, b) => a.instanceStart.localeCompare(b.instanceStart) || a.title.localeCompare(b.title))
  // De-duplicate identical UID+occurrence produced by malformed calendars.
  const seen = new Set()
  return occurrences.filter(occ => {
    const key = `${occ.uid}|${occ.occurrenceId}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function icsRangeToUtc(from, to, timeZone = 'Asia/Shanghai') {
  // CalDAV time-range values are UTC instants. Asia/Shanghai is UTC+8 with no DST.
  // Build them through Date so deployments in other zones still produce valid ISO.
  const start = new Date(`${from}T00:00:00+08:00`).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  const end = new Date(new Date(`${to}T00:00:00+08:00`).getTime() + DAY).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  return { start, end }
}
