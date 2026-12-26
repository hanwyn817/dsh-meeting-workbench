function resolutionPreview(body) {
  return D({ className: 'mw-body-prose' }, resolutionBlocks(body).map(({level, runs}, i) =>
    h(level ? 'h' + level : 'p', { key:i }, runs.map(({value,bold}, j) =>
      bold ? h('strong', {key:j}, value) : value))))
}

function renderResolutionEditor(root, body) {
  const nodes = resolutionBlocks(body).map(({level, runs}) => {
    const block = document.createElement(level ? 'h' + level : 'p')
    for (const {value,bold} of runs) {
      const run = document.createTextNode(value)
      if (bold) block.appendChild(document.createElement('b')).append(run)
      else block.append(run)
    }
    if (!runs.length) block.append(document.createElement('br'))
    return block
  })
  root.replaceChildren(...nodes)
}

// Only read text, headings, paragraph breaks and bold from the editing surface.
function readResolutionEditor(root) {
  const lines = []
  let line = null
  function flush() {
    if (line !== null) lines.push(line)
    line = null
  }
  function visit(node, bold = false) {
    if (node.nodeType === 3) {
      if (node.data) line = (line ?? '') + (bold ? '**' + node.data + '**' : node.data)
      return
    }
    const tag = node.nodeName
    if (tag === 'BR') {
      if (node.nextSibling) { line ??= ''; flush() }
      return
    }
    const block = /^(P|DIV|H[1-3]|LI)$/.test(tag)
    if (block) {
      flush()
      line = tag.startsWith('H') ? '#'.repeat(Number(tag[1])) + ' ' : ''
    }
    const weight = node.style?.fontWeight
    const strong = weight ? weight === 'bold' || Number(weight) >= 600 : bold || tag === 'B' || tag === 'STRONG'
    for (const child of node.childNodes) visit(child, strong)
    if (block) flush()
  }
  for (const child of root.childNodes) visit(child)
  flush()
  return lines.join('\n')
}

// Mark boundaries on a detached copy so opening the dialog leaves undo and IME untouched.
function selectedResolution(root, range) {
  const copy = root.cloneNode(true)
  function locate(node) {
    if (node === root) return copy
    const parent = node.parentNode
    return locate(parent).childNodes[Array.prototype.indexOf.call(parent.childNodes, node)]
  }
  const selected = document.createRange()
  selected.setStart(locate(range.startContainer), range.startOffset)
  selected.setEnd(locate(range.endContainer), range.endOffset)
  const start = '\uE000', end = '\uE001'
  if (root.textContent.includes(start) || root.textContent.includes(end)) return null
  for (const marker of [end, start]) {
    const edge = selected.cloneRange()
    edge.collapse(marker === start)
    if (edge.startContainer === copy) {
      const offset = edge.startOffset
      const node = copy.childNodes[marker === start ? offset : offset - 1]
      if (node?.nodeType === 1) {
        edge.selectNodeContents(node)
        edge.collapse(marker === start)
      }
    }
    edge.insertNode(document.createTextNode(marker))
  }
  // Keep formatting when editing a few words within a bold run.
  copy.normalize()
  const marked = readResolutionEditor(copy)
    .replace(/^(#{1,3} )\uE000/gm, start + '$1')
    .replace(/\*\*\uE000/g, start + '**').replace(/\uE001\*\*/g, '**' + end)
  const [before, part] = marked.split(start)
  const [text, after] = part.split(end)
  return {before,text,after}
}

function ResolutionEditor({onLookup, meetingSwitch, meetingTitle, meetingId, body, onChange, onRewrite, notify, focused, setFocused, sourceOpen, toggleSource}) {
  const editor = useRef(null)
  const paperRef = useRef(null)
  const [zoom, setZoom] = useViewSetting('zoom.resolution', 100)
  const previous = useRef(null)
  const [active, setActive] = useState({})
  const savedScroll = useRef(null)

  function toggleFocus() {
    if (!focused) savedScroll.current = editor.current.closest('.mw-draft-scroll').scrollTop
    setFocused(!focused)
  }

  useLayoutEffect(() => {
    if (savedScroll.current === null) return
    const paper = editor.current.parentElement
    const scroller = focused ? paper : paper.closest('.mw-draft-scroll')
    if (!focused) {
      scroller.scrollTop = savedScroll.current
      savedScroll.current = null
    }
    editor.current.focus({ preventScroll: true })
    const range = selection()
    if (!range) return
    const caret = range.getBoundingClientRect()
    const viewport = scroller.getBoundingClientRect()
    const top = viewport.top + (focused ? 0 : paper.previousElementSibling.offsetHeight)
    if (caret.height && (caret.bottom < top || caret.top > viewport.bottom)) {
      scroller.scrollTop += caret.top - (top + viewport.bottom) / 2
    }
  }, [focused])
  const count = useMemo(() => resolutionBlocks(body).reduce(
    (sum, block) => sum + block.plain.replace(/\s/g, '').length, 0), [body])

  function selectedBlocks(range) {
    if (range.collapsed) {
      const start = range.startContainer
      const element = start.nodeType === 3 ? start.parentElement : start
      const block = element.closest('h1,h2,h3,p,div')
      return block && block !== editor.current ? [block] : []
    }
    return Array.from(editor.current.children).filter(node => range.intersectsNode(node))
  }

  function updateTools() {
    const range = selection()
    if (!range) {
      setActive(current => current.block ? {} : current)
      return
    }
    const blocks = selectedBlocks(range)
    const tags = new Set(blocks.map(node => node.tagName === 'DIV' ? 'P' : node.tagName))
    const next = {
      block: tags.size > 1 ? 'mixed' : tags.values().next().value || 'P',
      bold: tags.size <= 1 && document.queryCommandState('bold') && !document.queryCommandIndeterm('bold'),
      numbered: blocks.length > 0 && blocks.every(node => /^\d+\.\s/.test(node.textContent)),
      selected: range.toString().replace(/\s/g, '').length,
    }
    setActive(current => Object.keys(next).every(key => next[key] === current[key]) ? current : next)
  }

  useEffect(() => {
    document.addEventListener('selectionchange', updateTools)
    return () => document.removeEventListener('selectionchange', updateTools)
  }, [])

  useLayoutEffect(() => {
    if (previous.current !== body) renderResolutionEditor(editor.current, body)
    previous.current = body
  }, [body])
  useEditorCaret(meetingId + '.resolution.caret', editor)
  useReadingPosition(meetingId + '.resolution', paperRef, focused)
  function sync() {
    const value = readResolutionEditor(editor.current)
    if (previous.current === value) return
    previous.current = value
    onChange(value)
  }
  function selection() {
    const sel = window.getSelection()
    const range = sel?.rangeCount && sel.getRangeAt(0)
    return range && editor.current.contains(range.commonAncestorContainer) ? range : null
  }
  function format(command, value) {
    editor.current.focus()
    document.execCommand(command, false, value)
    sync()
    updateTools()
  }
  function number() {
    editor.current.focus()
    const range = selection()
    if (!range) return
    const picked = selectedBlocks(range)
    if (!picked.length) return format('insertText', '1. ')
    const prev = picked[0].previousElementSibling?.textContent.match(/^(\d+)\.\s/)
    let index = Number(prev?.[1] || 0)
    const remove = picked.every(node => /^\d+\.\s/.test(node.textContent))
    for (const node of picked) {
      const edge = document.createRange()
      edge.selectNodeContents(node)
      edge.collapse(true)
      const first = document.createTreeWalker(node, NodeFilter.SHOW_TEXT).nextNode()
      const prefix = first?.data.match(/^\d+\.\s/)
      if (prefix) edge.setEnd(first,prefix[0].length)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(edge)
      if (remove) format('delete')
      else format('insertText', ++index + '. ')
    }
  }
  function rewrite(selected) {
    const range = selection()
    const part = selected ? range && !range.collapsed && selectedResolution(editor.current, range)
      : {before:'', text:body, after:''}
    if (!part?.text.trim()) return notify?.(selected ? '请先选中需要修改的正文。' : '请先填写会议决议。','error')
    onRewrite({...part, body, label:selected ? '选中内容' : '会议决议全文'})
  }
  function tool(label, content, onClick, pressed) {
    return Btn({
      key: label, type: 'button', className: 'mw-toolbtn', title: label,
      'aria-label': label, 'aria-pressed': pressed,
      onMouseDown: event => event.preventDefault(), onClick,
    }, content)
  }
  function polish(selected) {
    const label = selected ? 'AI 润色选中内容' : 'AI 润色全文'
    const disabled = selected ? !active.selected : !count
    return Btn({
      type: 'button', className: 'mw-toolbtn', disabled, 'aria-label': label,
      title: selected && disabled ? '先选中要润色的文字' : label,
      onMouseDown: event => event.preventDefault(), onClick: () => rewrite(selected),
    }, selected ? (active.selected ? '润色选中 ' + active.selected + ' 字' : '润色选中内容') : '润色全文')
  }
  const levels = ['正文', '一级标题', '二级标题', '三级标题']
  return D({ className: focused ? 'mw-body-edit mw-body-focus' : 'mw-body-edit' },
    focused && D({ className: 'mw-body-heading mw-row' },
      meetingSwitch,
      h('strong', { className: 'mw-ellipsis', title: meetingTitle },
        meetingTitle ? meetingTitle + ' · 会议决议' : '会议决议'),
      Span({ className: 'mw-grow' }),
      Btn({
        type: 'button', className: 'mw-toolbtn', 'aria-pressed': sourceOpen,
        onMouseDown: event => event.preventDefault(), onClick: toggleSource,
      }, h(Icon, {name: 'panel'}), '原始记录')),
    D({ className: 'mw-body-tools', role: 'group', 'aria-label': '会议决议编辑工具' },
      D({ className: 'mw-body-group mw-body-levels', role: 'group', 'aria-label': '段落样式' },
        ...levels.map((label, index) => {
          const tag = index ? 'H' + index : 'P'
          return tool(label, label, () => format('formatBlock', tag.toLowerCase()), (active.block || 'P') === tag)
        })),
      D({ className: 'mw-body-group' },
        tool('加粗', h('b', {style:{fontSize:15}}, 'B'), () => format('bold'), !!active.bold),
        tool('编号', h(Icon, {name:'ordered', size:17}), number, !!active.numbered),
        Span({className:'mw-toolsep'}),
        tool('撤销', h(Icon, {name:'undo'}), () => format('undo')),
        tool('重做', h(Icon, {name:'redo'}), () => format('redo'))),
      D({ className: 'mw-body-group mw-body-actions' },
        Btn({
          type: 'button', className: 'mw-toolbtn', 'aria-expanded': focused,
          'aria-label': focused ? '退出专注编辑' : '专注编辑', title: focused ? '退出专注编辑（Esc）' : '专注编辑',
          onMouseDown: event => event.preventDefault(), onClick: toggleFocus,
        }, h(Icon, {name: focused ? 'shrink' : 'expand' })),
        active.selected > 0 && tool('查历史', h(Fragment, null, h(Icon, { name: 'search', size: 14 }), '查历史'),
          () => { if (selection()) onLookup(window.getSelection().toString()) }),
        active.selected > 0 && polish(true),
        h(ToolMenu, { label:'AI 润色', trigger:h(Fragment,null,h(Icon,{name:'sparkles',size:16}),'AI 润色',h(Icon,{name:'chevronDown',size:12})) },
          polish(true), polish(false)))),
    D({ref:paperRef, className:'mw-body-paper'},
      !count && !body && Span({className:'mw-body-placeholder', style:{zoom:zoom / 100}, 'aria-hidden':true}, '在这里输入或粘贴会议决议…'),
      D({
        ref: editor, className: 'mw-body-prose', style: { zoom: zoom / 100 }, role: 'textbox',
        'aria-label': '会议决议正文', 'aria-multiline': true,
        contentEditable: true, suppressContentEditableWarning: true, onInput: sync,
        onDrop: event => event.preventDefault(),
        onPaste: event => {
          event.preventDefault()
          format('insertText', event.clipboardData.getData('text/plain'))
        },
      })),
    D({ className:'mw-editor-footer' },
      Span({className:'mw-grow'}, '会议决议 · ' + count + ' 字'),
      h(ViewZoom, { label:'会议决议', value:zoom, onChange:setZoom })))
}
