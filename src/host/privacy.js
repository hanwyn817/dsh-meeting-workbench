// DOM ranges omit paragraph separators. Match the same characters across blocks,
// but never guess between identical quotes when their anchors are ambiguous.
const compact = value => String(value ?? '').replace(/\s/g, '')
export function privacyRanges(meeting, plain, types = ['private', 'followup']) {
  const offsets = []
  for (let i=0;i<plain.length;i++) if (!/\s/.test(plain[i])) offsets.push(i)
  const flat = compact(plain)
  const ranges = []
  const unresolved = []
  for (const a of meeting.annotations || []) {
    if (!types.includes(a.type)) continue
    const needle = compact(a.quote)
    const first = needle ? flat.indexOf(needle) : -1
    if (a.orphaned || first < 0 || flat.indexOf(needle, first + 1) >= 0) {
      unresolved.push(a.id)
      continue
    }
    ranges.push({ start: offsets[first], end: offsets[first + needle.length - 1] + 1 })
  }
  return { ranges, unresolved }
}

export function containsPersonal(meeting, value) {
  const quotes = (meeting.annotations || []).filter(a => ['followup','private'].includes(a.type)).map(a => a.quote)
  const notes = (meeting.followUps || []).map(f => f.title)
  const privateText = [...quotes.map(compact), ...notes.map(compact).filter(t => t.length >= 5)].filter(Boolean)
  return containsQuotes(value, privateText)
}

export function containsIrrelevant(meeting, value) {
  const quotes = (meeting.annotations || []).filter(a => a.type === 'irrelevant').map(a => compact(a.quote)).filter(Boolean)
  return containsQuotes(value, quotes)
}

function containsQuotes(value, quotes) {
  function match(v) {
    if (typeof v === 'string') {
      const text = compact(v)
      return quotes.some(t => text.includes(t))
    }
    return v && typeof v === 'object' && Object.values(v).some(match)
  }
  return !!match(value)
}
