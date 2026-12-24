const RECORD_PREVIEW_TAGS = new Set([
  'div', 'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote',
  'ol', 'ul', 'li', 'span', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'mark',
])

function recordPreviewContent(html) {
  if (!html) return null
  const template = document.createElement('template')
  template.innerHTML = sanitizeRecordHtml(html)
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
  const [searching, setSearching] = useState(false)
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
    const top = box.getBoundingClientRect().top
    box.scrollTop += mark.getBoundingClientRect().top - (top + box.getBoundingClientRect().bottom) / 2
  }
  function jump(step) {
    if (total === 1) centerMatch(hits.current[0][0])
    else if (total) setCurrent(i => (i + total + step) % total)
  }
  return D({ className: 'mw-source' + (paneWidth ? ' mw-source-split' : ''),
    style: { width: paneWidth, display: open ? undefined : 'none' } },
    D({ className: 'mw-source-title' },
      D({ className: 'mw-row' }, h('strong', { className: 'mw-grow' }, '原始记录'),
        Btn({ type:'button', className:'mw-iconbtn', title:'搜索原文', 'aria-label':'搜索原文', 'aria-expanded': searching,
          onClick: () => { setSearching(!searching); setQuery('') } }, h(Icon, {name:'search'})),
        Btn({ type:'button', className:'mw-iconbtn', 'aria-pressed': filtered,
          title: filtered ? '显示全部内容' : '隐藏不相关内容', 'aria-label': filtered ? '显示全部内容' : '隐藏不相关内容',
          onClick: () => setFiltered(v => !v) }, h(Icon, {name:filtered ? 'eye' : 'eyeOff'})),
        h(IconButton, { icon: 'edit', title: '编辑原始记录', onClick: edit }),
        h(IconButton, { icon: 'close', title: '收起原始记录', onClick: close })),
      searching && D({ className: 'mw-row mw-source-search' },
        Inp({ autoFocus:true, type: 'search', className: 'mw-input', placeholder: '搜索原文', 'aria-label': '搜索原文',
          value: query, onChange: e => setQuery(e.target.value), onKeyDown: e => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Enter') { e.preventDefault(); jump(e.shiftKey ? -1 : 1) }
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (query) setQuery(''); else setSearching(false) }
          } }),
        keyword && Span({ className: 'mw-xs', role: 'status' }, total ? (current + 1) + '/' + total : '0/0'),
        h(IconButton, { icon: 'chevronUp', title: '上一处', disabled: !total, onClick: () => jump(-1) }),
        h(IconButton, { icon: 'chevronDown', title: '下一处', disabled: !total, onClick: () => jump(1) })),
      missing > 0 && Span({ className: 'mw-xs' }, missing + ' 处不相关标注无法定位')),
    D({ ref: panel, className:'mw-source-scroll mw-scroll' },
      D({ ref: original, hidden: true }, preview || record.plainText),
      D({ ref: content, className: 'mw-source-content', style: { zoom: zoom / 100 } }),
      !filtered && irrelevant.length > 0 && D({ className: 'mw-section' },
        D({ className: 'mw-section-title' }, '不相关标注'),
        ...irrelevant.map(a => D({ key: a.id, className: 'mw-small' }, clipText(a.quote, 100))),
        D({ className: 'mw-xs mw-muted' }, '生成纪要时会排除「不相关」的原文。若这类标注无法唯一定位，请在会议记录中核对。'))),
    D({ className:'mw-editor-footer' },
      Span({className:'mw-grow'}, (record.plainText || '').length + ' 字 · ' + annotations.length + ' 条标注 · ' + meeting.actionItems.length + ' 条行动事项'),
      h(ViewZoom, { label:'原始记录', value:zoom, onChange:setZoom })))
}
