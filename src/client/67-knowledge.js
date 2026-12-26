function knowledgeResults(records, query, { from, to, mode, scope, order, foldWidth }) {
  // Width folding keeps every UTF-16 offset valid in the original text.
  const fold = text => foldWidth ? text.replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0)) : text
  query = fold(query)
  const terms = [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))]
  const pattern = terms.length && new RegExp(terms.slice().sort((a,b) => b.length - a.length)
    .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi')
  const results = []
  for (const record of records) {
    if ((from && record.date < from) || (to && record.date > to)) continue
    const title = scope === 'body' ? '' : fold(record.title)
    const body = scope === 'title' ? '' : fold(record.body)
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

function KnowledgeReader({ result, edit, remove, notify, onLookup, back, compact, full, toggleFull }) {
  const { record, heading, content, count } = result
  const lookup = useHistoryLookup()
  const [chosen, setChosen] = useState('')
  useEffect(() => {
    function update() {
      const sel = window.getSelection()
      const range = sel?.rangeCount && sel.getRangeAt(0)
      setChosen(range && scroll.current?.contains(range.commonAncestorContainer) ? sel.toString().trim() : '')
    }
    document.addEventListener('selectionchange', update)
    return () => document.removeEventListener('selectionchange', update)
  }, [])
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
  return h(Fragment, null, D({ className: 'mw-kb-reader' },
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
      Btn({ type: 'button', className: 'mw-toolbtn', disabled: !chosen, title: '选中文字后查历史',
        onMouseDown: e => e.preventDefault(), onClick: () => { onLookup(); lookup.show(chosen) } },
        h(Icon, { name: 'search', size: 14 }), '查历史'),
      h(ViewZoom, { label: '知识库正文', value: zoom, onChange: setZoom }),
      h(IconButton, { title: '复制正文', icon: 'copy', onClick: copy }),
      h(IconButton, { title: '编辑纪要', icon: 'edit', onClick: edit }),
      h(IconButton, { title: '删除纪要', icon: 'trash', onClick: remove })),
    D({ className: 'mw-scroll mw-kb-paper', ref: scroll },
      h('article', { style: { zoom: zoom / 100 } },
        h('h2', null, knowledgeText(record.title, heading, current)),
        D({ className: 'mw-muted mw-small' }, record.date + '　·　' + record.body.replace(/\s/g, '').length + ' 字'),
        D({ className: 'mw-kb-text' }, knowledgeText(record.body, content, current, heading.length))))),
    lookup.panel({ recordId: record.id }, notify))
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
          result, notify, compact, full, toggleFull, onLookup: () => setReading(true), back: () => setReading(false), edit: () => setDialog(active), remove })),
    dialog === 'import' ? h(KnowledgeImport, { records: lib.records, onClose: () => setDialog(null), onDone: done }) :
      dialog && h(KnowledgeEdit, { record: dialog === 'new' ? null : dialog, revision: lib.revision, onClose: () => setDialog(null), onDone: done }))
}
