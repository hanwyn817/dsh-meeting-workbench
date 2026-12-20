// DOM ranges omit paragraph separators. Match the same characters across blocks,
// but never guess between identical quotes when their anchors are ambiguous.
const compact = value => String(value ?? '').replace(/\s/g, '')
export function privacyRanges(meeting, plain) {
  const offsets = []
  for (let i=0;i<plain.length;i++) if (!/\s/.test(plain[i])) offsets.push(i)
  const flat = compact(plain)
  const ranges = []
  const unresolved = []
  for (const a of meeting.annotations || []) {
    if (!['private','followup'].includes(a.type)) continue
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
  const notes = (meeting.followUps || []).flatMap(f => [f.detail, f.sourceQuote, f.title, f.result])
  const privateText = [...quotes.map(compact), ...notes.map(compact).filter(t => t.length >= 5)].filter(Boolean)
  function match(v) {
    if (typeof v === 'string') {
      const text = compact(v)
      return privateText.some(t => text.includes(t))
    }
    return v && typeof v === 'object' && Object.values(v).some(match)
  }
  return !!match(value)
}
