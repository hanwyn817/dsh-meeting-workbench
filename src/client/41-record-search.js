function meetingTerms(query) {
  return [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))]
}

function recordHits(text, terms) {
  const hits = []
  for (const term of terms) {
    const pattern = new RegExp(term.replace(/[.*+?^$()|[\]\\]/g, '\\$&'), 'giu')
    for (const {index: start, 0: word} of text.matchAll(pattern)) {
      const end = start + word.length
      hits.push({start, end})
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end)
  return hits.filter((hit, i) => !i || hit.start !== hits[i - 1].start)
}

function searchMeetingRows(rows, terms) {
  if (!terms.length) return rows
  const results = []
  for (const row of rows) {
    const title = (row.title || '').toLowerCase()
    const record = (row.recordText || '').toLowerCase()
    if (!terms.every(term => title.includes(term) || record.includes(term))) continue
    results.push({...row, titleHits:recordHits(row.title || '', terms), hits:recordHits(row.recordText || '', terms)})
  }
  return results.sort((a, b) => (b.date || '').localeCompare(a.date || '') ||
    (b.startTime || '').localeCompare(a.startTime || ''))
}

// Merge overlapping context windows, but keep dense transcripts readable.
function recordSnippets(text, hits) {
  const snippets = []
  for (let i = 0; i < hits.length; i++) {
    const {start, end} = hits[i]
    const left = Math.max(0, start - 80)
    const right = Math.min(text.length, end + 80)
    const prev = snippets.at(-1)
    if (prev && left <= prev.right) {
      const lastEnd = hits[i - 1].end
      if (right - prev.left <= 400 || start <= lastEnd) {
        prev.right = Math.max(prev.right, right)
        prev.until = i + 1
        continue
      }
      // Split the shared context once, never through a hit.
      prev.right = Math.floor((lastEnd + start) / 2)
    }
    snippets.push({left:Math.max(left, prev?.right || 0), right, first:i, until:i + 1})
  }
  return snippets
}

function highlightedText(text, hits, {left=0, right=text.length, first=0, until=hits.length} = {}) {
  const parts = []
  let cursor = left
  for (let i = first; i < until; i++) {
    const {start, end} = hits[i]
    if (end <= cursor) continue
    if (start > cursor) parts.push(text.slice(cursor, start))
    parts.push(h('mark', {key:start, 'data-hit':i}, text.slice(Math.max(cursor, start), end)))
    cursor = end
  }
  return [...parts, text.slice(cursor, right)]
}

function RecordResult({row, trash, onRestore, openRecord, limit, setLimit}) {
  const {hits, recordText:text} = row
  const snippets = recordSnippets(text, hits)
  const remaining = snippets.length - limit
  return D({className:'mw-panel mw-panel-pad', style:{marginBottom:12}},
    D({className:'mw-row mw-row-wrap'},
      h('strong', {className:'mw-grow', style:{overflowWrap:'anywhere'}}, highlightedText(row.title || '未命名会议', row.titleHits)),
      Span({className:'mw-small mw-muted'}, fmtDateCN(row.date), hits.length ? ' · 原文匹配 ' + hits.length + ' 处' : ' · 会议名称匹配'),
      h(StatusBadge, {status:row.status}),
      trash ? h(Button, {size:'sm', onClick:() => onRestore(row.id)}, '恢复') :
        h(Button, {size:'sm', onClick:() => openRecord(row, 0)}, row.recordText ? '查看原始记录' : '查看会议信息')),
    snippets.slice(0, limit).map(snippet => {
      const {left, right, first} = snippet
      return h(trash ? 'div' : 'button', {key:first, type:trash ? undefined : 'button',
        className:'mw-result-line', onClick:trash ? undefined : e =>
          openRecord(row, Number(e.target.dataset.hit ?? first))},
        left ? '…' : '', highlightedText(text, hits, snippet), right < text.length ? '…' : '')
    }),
    remaining > 0 && h(Button, {size:'sm', tone:'ghost', onClick:() => setLimit(limit + 20)},
      remaining > 20 ? '再显示 20 段' : '展开其余 ' + remaining + ' 段'),
    snippets.length > 1 && limit > 1 && h(Button, {size:'sm', tone:'ghost', onClick:() => setLimit(1)}, '收起'))
}

function RecordMatches({jump, meeting, editorRef, zoom, onClose}) {
  const text = meeting.record.plainText || ''
  const hits = useMemo(() => recordHits(text, jump.terms), [text, jump.terms])
  const [position, setPosition] = useState(jump.index)
  const index = Math.max(0, Math.min(position, hits.length - 1))
  const [missing, setMissing] = useState(false)
  useLayoutEffect(() => {
    const hit = hits[index]
    if (!hit) return
    // Wait for the editor to restore its HTML, caret and saved scroll position.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const el = editorRef.current
        if (!el) return
        const raw = el.textContent || ''
        const prefix = text.slice(0, hit.start).replace(/\s/g, '')
        const word = text.slice(hit.start, hit.end).replace(/\s/g, '')
        let start = 0, end = 0, count = 0
        for (let i = 0; i < raw.length; i++) {
          if (/\s/.test(raw[i])) continue
          if (count === prefix.length) start = i
          if (++count === prefix.length + word.length) { end = i + 1; break }
        }
        const range = end && raw.slice(start, end).replace(/\s/g, '') === word &&
          textOffsetRange(el, start, end)
        setMissing(!range)
        if (!range) return
        if (globalThis.CSS?.highlights && globalThis.Highlight) {
          const highlight = new Highlight(range)
          highlight.priority = 3
          CSS.highlights.set('mw-search', highlight)
        } else {
          const selection = window.getSelection()
          selection.removeAllRanges()
          selection.addRange(range)
        }
        el.scrollTop += (range.getBoundingClientRect().top - el.getBoundingClientRect().top) /
          (zoom / 100) - el.clientHeight / 2
      })
    })
    return () => {
      cancelAnimationFrame(frame)
      globalThis.CSS?.highlights?.delete('mw-search')
    }
  }, [hits, index, text, editorRef, zoom])
  return D({ className: 'mw-find' },
    Span({className:'mw-small', role:'status'}, !hits.length ? '原始记录已变化，未找到匹配内容' :
      (missing ? '无法定位 · ' : '原始记录 · ') + (index + 1) + ' / ' + hits.length),
    h(Button, {size:'sm', disabled:hits.length < 2, onClick:() => setPosition((index + hits.length - 1) % hits.length)}, '上一处'),
    h(Button, {size:'sm', disabled:hits.length < 2, onClick:() => setPosition((index + 1) % hits.length)}, '下一处'),
    h(IconButton, {icon:'close', title:'关闭搜索定位', onClick:onClose}))
}
