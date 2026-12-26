// Selection searches stay in memory. Only the pane width is a local preference.
function historyResults(records, query, origin, order = 'desc') {
  if (!query.trim()) return []
  const { recordId, meetingId, title, date } = origin
  const others = records.filter(row => {
    if (recordId) return row.id !== recordId
    if (row.sourceMeetingId) return row.sourceMeetingId !== meetingId
    // Older imports may predate sourceMeetingId. Use the library's date/title key.
    return row.date !== date || !title || row.title.trim() !== title.trim()
  })
  return knowledgeResults(others, query, { scope: 'both', mode: 'all', order, foldWidth: true })
}

function historyParagraphs({ record, heading, content }) {
  const rows = []
  let section = '', index = 0
  for (const line of record.body.matchAll(/[^\r\n]+/g)) {
    if (index >= content.length) break
    const text = line[0]
    const isHeading = /^\s*(?:#{1,3}\s+|[一二三四五六七八九十百]+、|第[一二三四五六七八九十百\d]+[章节])/.test(text)
    if (isHeading) section = text.trim()
    const first = index
    const hits = []
    while (index < content.length && content[index][0] < line.index + text.length) {
      const [pos, length] = content[index++]
      hits.push([pos - line.index, length])
    }
    if (hits.length) rows.push({ text, section: isHeading ? '' : section, hits, first: heading.length + first })
  }
  return rows
}

function useHistoryLookup() {
  const [request, setRequest] = useState(null)
  function show(value) {
    const text = value?.trim().replace(/\s+/g, ' ')
    if (text) setRequest({ text })
  }
  const close = useCallback(() => setRequest(null), [])
  return { show, close, open: !!request, panel: (origin, notify) =>
    request && h(HistoryPane, { key: 'lookup', request, origin, notify, close }) }
}

function HistoryPane({ request, origin, notify, close }) {
  const pane = useRef(null)
  const [width, setWidth] = useViewSetting('history.width', 420)
  const [available, setAvailable] = useState(0)
  const [text, setText] = useState(request.text)
  const [queries, setQueries] = useState({ list: [], at: -1 })
  const [order, setOrder] = useState('desc')
  const [serial, setSerial] = useState(0)
  const max = Math.max(320, available - 440)
  const clamp = value => Math.round(Math.max(320, Math.min(max, value)))
  const drawer = available > 0 && available < 800
  useLayoutEffect(() => {
    const parent = pane.current.parentElement
    const measure = () => setAvailable(parent.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(parent)
    measure()
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    function escape(event) {
      if (event.key !== 'Escape' || event.isComposing || event.target.closest?.('[role=dialog]')) return
      event.preventDefault()
      event.stopPropagation()
      close()
    }
    document.addEventListener('keydown', escape, true)
    return () => document.removeEventListener('keydown', escape, true)
  }, [close])

  function search(value) {
    const q = value.trim().replace(/\s+/g, ' ')
    if (!q) return
    setText(q)
    setQueries(prev => {
      if (q === prev.list[prev.at]) return prev
      const list = [...prev.list.slice(0, prev.at + 1), q].slice(-30)
      return { list, at: list.length - 1 }
    })
    setSerial(n => n + 1)
  }
  useLayoutEffect(() => search(request.text), [request])
  function move(step) {
    const at = queries.at + step
    setText(queries.list[at])
    setQueries({ ...queries, at })
    setSerial(n => n + 1)
  }
  const query = queries.list[queries.at]
  return h('aside', { className: 'mw-lookup' + (drawer ? ' mw-lookup-drawer' : ''), ref: pane,
    'aria-label': '查历史', style: { width: drawer ? 'min(100%, 420px)' : clamp(width) } },
    !drawer && D({ className: 'mw-lookup-edge', role: 'separator', tabIndex: 0, 'aria-orientation': 'vertical',
      'aria-label': '调整历史查询面板宽度', 'aria-valuemin': 320, 'aria-valuemax': max, 'aria-valuenow': clamp(width),
      onPointerDown: e => { if (e.button === 0) { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId) } },
      onPointerMove: e => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) setWidth(clamp(pane.current.getBoundingClientRect().right - e.clientX))
      },
      onDoubleClick: () => setWidth(420),
      onKeyDown: e => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
        e.preventDefault()
        setWidth(clamp(clamp(width) + (e.key === 'ArrowLeft' ? 20 : -20)))
      } }),
    D({ className: 'mw-lookup-head' },
      D({ className: 'mw-row' }, h(Icon, { name: 'book', size: 17 }), h('strong', null, '查历史'),
        Span({ className: 'mw-muted mw-xs mw-grow' }, '会议知识库'),
        h(IconButton, { icon: 'chevronLeft', title: '上次查询', disabled: queries.at <= 0, onClick: () => move(-1) }),
        h(IconButton, { icon: 'chevronRight', title: '下次查询', disabled: queries.at >= queries.list.length - 1, onClick: () => move(1) }),
        h(IconButton, { icon: 'close', title: '关闭查历史', onClick: close })),
      h('form', { className: 'mw-row', onSubmit: e => { e.preventDefault(); search(text) } },
        Inp({ type: 'search', className: 'mw-input mw-grow', 'aria-label': '历史纪要关键词', placeholder: '多个关键词用空格隔开',
          value: text, onChange: e => setText(e.target.value) }),
        h(Button, { type: 'submit', tone: 'primary', disabled: !text.trim() }, '查询'))),
    query && h(HistoryMatches, { key: serial, query, origin, order, setOrder, notify }))
}

function HistoryMatches({ query, origin, order, setOrder, notify }) {
  const [records, setRecords] = useState(null)
  const [error, setError] = useState('')
  const [limit, setLimit] = useState(20)
  const [reading, setReading] = useState(null)
  const list = useRef(null)
  useEffect(() => {
    const controller = new AbortController()
    mwApi('knowledge.list', {}, controller.signal)
      .then(data => { if (!controller.signal.aborted) setRecords(data.records) })
      .catch(e => { if (!controller.signal.aborted) setError(errorMessage(e)) })
    return () => controller.abort()
  }, [])
  const results = useMemo(() => historyResults(records || [], query, origin, order),
    [records, query, origin.meetingId, origin.title, origin.date, origin.recordId, order])
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); notify('已复制原文。') }
    catch { notify('复制失败，请选中原文后复制。', 'error') }
  }
  if (error) return h(Notice, { tone: 'error' }, error)
  if (!records) return h(Spinner)
  if (!results.length) return h(EmptyState, { title: '未找到其他匹配纪要' },
    '请缩短关键词。多个词须全部出现在同一篇的会议名称或正文中。')
  const index = reading ? results.findIndex(r => r.record.id === reading.id) : -1
  function read(i, hit = 0) { setReading({ id: results[i].record.id, hit }) }
  return h(Fragment, null,
    D({ className: 'mw-lookup-results', hidden: index >= 0 },
      D({ className: 'mw-lookup-strip mw-row' },
        Span({ className: 'mw-grow mw-small mw-muted', role: 'status' },
          results.length + ' 份纪要 · ' + results.reduce((n, r) => n + r.count, 0) + ' 处匹配'),
        Sel({ className: 'mw-select', 'aria-label': '历史结果排序', value: order,
          onChange: e => { setOrder(e.target.value); list.current.scrollTop = 0 } },
          Opt({ value: 'desc' }, '最近优先'), Opt({ value: 'asc' }, '最早优先'), Opt({ value: 'score' }, '匹配次数优先'))),
      D({ className: 'mw-scroll', ref: list },
        ...results.slice(0, limit).map((row, i) => h(HistoryGroup, { key: row.record.id, row, open: hit => read(i, hit) })),
        results.length > limit && h(Button, { tone: 'ghost', onClick: () => setLimit(n => n + 20) }, '加载更多纪要'))),
    index >= 0 && h(HistoryArticle, { key: reading.id, row: results[index], first: reading.hit, copy,
      back: () => setReading(null), previous: index > 0 ? () => read(index - 1) : null,
      next: index + 1 < results.length ? () => read(index + 1) : null }))
}

function HistoryGroup({ row, open }) {
  const [expanded, setExpanded] = useState(false)
  const paragraphs = useMemo(() => historyParagraphs(row), [row])
  return h('section', { className: 'mw-lookup-group' },
    D({ className: 'mw-row mw-xs mw-muted' }, Span({ className: 'mw-grow' }, row.record.date), row.count + ' 处匹配'),
    Btn({ type: 'button', className: 'mw-lookup-title', onClick: () => open(0) }, knowledgeText(row.record.title, row.heading)),
    !paragraphs.length && D({ className: 'mw-small mw-muted' }, '匹配会议名称'),
    ...paragraphs.slice(0, expanded ? undefined : 2).map(p =>
      h(HistoryExcerpt, { key: p.first, paragraph: p, open })),
    D({ className: 'mw-row' }, paragraphs.length > 2 && h(Button, { tone: 'ghost', size: 'sm', onClick: () => setExpanded(!expanded) },
      expanded ? '收起段落' : '展开其余 ' + (paragraphs.length - 2) + ' 段'),
      Span({ className: 'mw-grow' }),
      h(Button, { tone: 'ghost', size: 'sm', onClick: () => open(0) }, '查看全文', h(Icon, { name: 'chevronRight' }))))
}

function HistoryExcerpt({ paragraph, open }) {
  const { text, hits, first, section } = paragraph
  const [more, setMore] = useState(false)
  const short = text.length > 300 && !more
  const start = short ? Math.max(0, hits[0][0] - 90) : 0
  const end = short ? Math.min(text.length, start + Math.max(260, hits[0][1] + 120)) : text.length
  const visible = hits.filter(([i]) => i < end).map(([i, n]) => [i - start, Math.min(n, end - i)])
  return D({ className: 'mw-lookup-excerpt' },
    section && D({ className: 'mw-xs mw-muted' }, section),
    D({ className: 'mw-lookup-body' }, start > 0 && '…', knowledgeText(text.slice(start, end), visible), end < text.length && '…'),
    D({ className: 'mw-row' },
      short && h(Button, { size: 'sm', tone: 'ghost', onClick: () => setMore(true) }, '展开完整段落'),
      Span({ className: 'mw-grow' }),
      h(Button, { size: 'sm', tone: 'ghost', onClick: () => open(first) }, '定位原文')))
}

function HistoryArticle({ row, first, back, previous, next, copy }) {
  const [hit, setHit] = useState(first)
  const paper = useRef(null)
  function center() {
    const el = paper.current
    const mark = el.querySelector('.mw-kb-hit')
    if (mark) el.scrollTop += mark.getBoundingClientRect().top - el.getBoundingClientRect().top - el.clientHeight / 3
  }
  useLayoutEffect(center, [hit])
  const step = n => row.count === 1 ? center() : setHit((hit + n + row.count) % row.count)
  return h(Fragment, null,
    D({ className: 'mw-row mw-lookup-strip' },
      h(Button, { tone: 'ghost', size: 'sm', onClick: back }, h(Icon, { name: 'back' }), '返回结果'),
      Span({ className: 'mw-grow' }), Span({ className: 'mw-small' }, (hit + 1) + ' / ' + row.count),
      h(IconButton, { icon: 'chevronUp', title: '上一处匹配', onClick: () => step(-1) }),
      h(IconButton, { icon: 'chevronDown', title: '下一处匹配', onClick: () => step(1) })),
    h('article', { className: 'mw-scroll', ref: paper },
      Span({ className: 'mw-muted mw-small' }, row.record.date),
      h('h3', null, knowledgeText(row.record.title, row.heading, hit)),
      D({ className: 'mw-lookup-body' }, knowledgeText(row.record.body, row.content, hit, row.heading.length))),
    D({ className: 'mw-row mw-lookup-strip' },
      h(Button, { size: 'sm', tone: 'ghost', disabled: !previous, onClick: previous }, '上一场'),
      h(Button, { size: 'sm', tone: 'ghost', disabled: !next, onClick: next }, '下一场'),
      Span({ className: 'mw-grow' }),
      h(Button, { size: 'sm', tone: 'ghost', onClick: () => copy(row.record.body) }, '复制全文')))
}
