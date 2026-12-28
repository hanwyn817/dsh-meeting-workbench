function textOffsetRange(root, start, end) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let pos = 0
  let startNode = null, startOffset = 0, endNode = null, endOffset = 0
  let node
  while ((node = walker.nextNode())) {
    const len = node.nodeValue.length
    if (!startNode && start >= pos && start <= pos + len) { startNode = node; startOffset = start - pos }
    if (end >= pos && end <= pos + len) { endNode = node; endOffset = end - pos; if (!startNode) { startNode = node; startOffset = 0 } break }
    pos += len
  }
  if (!startNode || !endNode) return null
  try {
    const range = document.createRange()
    range.setStart(startNode, Math.max(0, Math.min(startOffset, startNode.nodeValue.length)))
    range.setEnd(endNode, Math.max(0, Math.min(endOffset, endNode.nodeValue.length)))
    return range
  } catch { return null }
}

function locateTextQuote(root, quote, hint = 0) {
  if (!root || !quote) return null
  const text = root.textContent || ''
  const positions = []
  let from = 0
  while (positions.length < 200) {
    const at = text.indexOf(quote, from)
    if (at < 0) break
    positions.push(at)
    from = at + Math.max(1, quote.length)
  }
  if (!positions.length) return null
  positions.sort((a, b) => Math.abs(a - hint) - Math.abs(b - hint))
  const start = positions[0]
  const range = textOffsetRange(root, start, start + quote.length)
  return range ? { start, end: start + quote.length, range } : null
}

function applyAnnotationHighlights(editor, annotations) {
  if (!editor || !globalThis.CSS || !globalThis.Highlight) return
  if (!CSS.highlights) return
  for (const type of Object.keys(ANN_META)) CSS.highlights.delete(`mw-${type}`)
  for (const type of Object.keys(ANN_META)) {
    const group = []
    for (const ann of annotations || []) {
      if (ann.type !== type || ann.orphaned || !ann.quote) continue
      const found = locateTextQuote(editor, ann.quote, Number(ann.start) || 0)
      if (found) group.push(found.range)
    }
    if (group.length) {
      const highlight = new Highlight()
      if (type === 'irrelevant') highlight.priority = 1
      group.forEach(range => { try { highlight.add(range) } catch {} })
      CSS.highlights.set(`mw-${type}`, highlight)
    }
  }
}

function selectRecordPreview(el) {
  const range = document.createRange()
  range.selectNodeContents(el)
  const sel = window.getSelection()
  sel.removeAllRanges()
  sel.addRange(range)
}

function buildRecordPreview(editor, preview, marks) {
  // Resolve every quote against the original offsets before removing overlapping ranges.
  const ranges = []
  let missing = 0
  for (const mark of marks) {
    const found = !mark.orphaned && locateTextQuote(editor, mark.quote, Number(mark.start) || 0)
    if (found) ranges.push([found.start, found.end])
    else missing++
  }
  const merged = []
  for (const [start, end] of ranges.sort((a, b) => a[0] - b[0])) {
    const last = merged.at(-1)
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else merged.push([start, end])
  }
  const copy = editor.cloneNode(true)
  const blocks = [...copy.querySelectorAll('p,div,li,h1,h2,h3,h4,h5,h6,ul,ol,blockquote,pre')]
    .filter(el => el.textContent.trim())
  for (const [start, end] of merged.reverse()) textOffsetRange(copy, start, end)?.deleteContents()
  for (const block of blocks) {
    if (!block.textContent.trim() && !block.querySelector('img,table,hr')) block.remove()
  }
  preview.replaceChildren(...copy.childNodes)
  return missing
}

function RichEditor({ recordJump, onLookup, meeting, updateMeeting, editorRef, annotations, onAnnotate, notify, tools, footer, zoom }) {
  const [previewId, setPreviewId] = useState(null)
  const previewing = previewId !== null && previewId === meeting.id
  const previewRef = useRef(null)
  const [missing, setMissing] = useState(0)
  const hiddenMarks = JSON.stringify((annotations || []).filter(a => a.type === 'irrelevant')
    .map(({ start, quote, orphaned }) => ({ start, quote, orphaned })))
  const [jump, setJump] = useState(recordJump)
  const [findOpen, setFindOpen] = useState(false)
  const [findText, setFindText] = useState('')
  const [replaceText, setReplaceText] = useState('')
  const [selection, setSelection] = useState(null)
  const selectionRef = useRef(null)
  const annotationsRef = useRef(annotations)
  const searchRef = useRef(null)
  const matchRef = useRef(null)
  const resumeAt = useRef(null)
  const [matchLabel, setMatchLabel] = useState('')
  const [format, setFormat] = useState({})
  function closeSearch() {
    setFindOpen(false)
    editorRef.current?.focus()
  }
  function searchKeys(e) {
    if (previewing) return
    if (e.nativeEvent.isComposing) return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault()
      setFindOpen(true)
      searchRef.current?.select()
    } else if (findOpen && e.key === 'Escape') {
      e.stopPropagation()
      closeSearch()
    }
  }
  annotationsRef.current = annotations
  selectionRef.current = selection

  const previousText = useRef('')
  const emit = useCallback(() => {
    const el = editorRef.current
    if (!el) return
    const before = previousText.current
    const after = el.textContent || ''
    previousText.current = after
    updateMeeting(m => {
      const annotations = reanchorMarks(m.annotations,before,after)
      const links = new Map(annotations.filter(a=>!a.orphaned).map(a=>[a.id,a.quote]))
      const beforeLinks = new Map(m.annotations.map(a => [a.id, a.quote]))
      const followUps = m.followUps.map(f => {
        const quote = links.get(f.sourceAnnotationId)
        const old = beforeLinks.get(f.sourceAnnotationId)
        return quote && old && quote !== old && f.title === old.trim() ? { ...f, title: quote.trim() } : f
      })
      let actionItems = m.actionItems
      for (const [i,a] of m.actionItems.entries()) {
        const quote = links.get(a.sourceAnnotationId)
        if (!quote || quote===a.sourceQuote) continue
        if (actionItems===m.actionItems) actionItems=[...m.actionItems]
        const compact = value => value.replace(/\s+/g,' ').trim()
        actionItems[i]={...a,sourceQuote:quote,desc:a.desc===compact(a.sourceQuote||'')?compact(quote):a.desc,updatedAt:nowIso()}
      }
      return {...m,annotations,followUps,actionItems,record:{...m.record,html:el.innerHTML,plainText:el.innerText || '',updatedAt:nowIso()}}
    })
  }, [editorRef, updateMeeting])

  useLayoutEffect(() => {
    const el = editorRef.current
    if (!el) return
    if (!meeting.record.html && meeting.record.plainText) el.textContent = meeting.record.plainText
    else if (el.innerHTML !== (meeting.record.html || '')) el.innerHTML = sanitizeRecordHtml(meeting.record.html)
    previousText.current = el.textContent || ''
    // Keep the browser selection when the editor is active.
  }, [meeting.id, meeting.record.html, meeting.record.plainText, editorRef])

  useEffect(() => () => {
    for (const type of Object.keys(ANN_META)) globalThis.CSS?.highlights?.delete('mw-' + type)
  }, [])
  useEditorCaret(meeting.id + '.record.caret', editorRef)
  useReadingPosition(meeting.id + '.record', editorRef, !previewing)
  useLayoutEffect(() => {
    if (!previewing) return
    const preview = previewRef.current
    setMissing(buildRecordPreview(editorRef.current, preview, JSON.parse(hiddenMarks)))
    preview.focus({ preventScroll: true })
    selectRecordPreview(preview)
  }, [previewing, hiddenMarks, meeting.record.html, meeting.record.plainText, editorRef])

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    let timer = 0
    const paint = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => applyAnnotationHighlights(el, annotationsRef.current), 80)
    }
    paint()
    return () => clearTimeout(timer)
  }, [meeting.record.html, annotations, editorRef])

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    const onSelection = () => {
      const sel = window.getSelection()
      if (el.contains(sel?.anchorNode)) {
        const next = { block: document.queryCommandValue('formatBlock').toLowerCase() }
        for (const command of ['bold', 'insertOrderedList', 'insertUnorderedList']) next[command] = document.queryCommandState(command)
        setFormat(prev => Object.keys(next).every(k => next[k] === prev[k]) ? prev : next)
      }
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) { setSelection(null); return }
      const range = sel.getRangeAt(0)
      if (!el.contains(range.commonAncestorContainer)) { setSelection(null); return }
      const quote = range.toString()
      if (!quote.trim()) { setSelection(null); return }
      const before = document.createRange()
      before.selectNodeContents(el)
      try { before.setEnd(range.startContainer, range.startOffset) } catch { setSelection(null); return }
      const start = before.toString().length
      const rect = range.getBoundingClientRect()
      const bounds = el.getBoundingClientRect()
      if (rect.bottom < bounds.top || rect.top > bounds.bottom) { setSelection(null); return }
      setSelection({
        quote, start, end: start + quote.length,
        left: Math.max(bounds.left + 4, Math.min(bounds.right - 368, rect.left)),
        top: Math.max(8, rect.top - 44),
      })
    }
    document.addEventListener('selectionchange', onSelection)
    el.addEventListener('scroll', onSelection)
    return () => {
      document.removeEventListener('selectionchange', onSelection)
      el.removeEventListener('scroll', onSelection)
    }
  }, [meeting.id, editorRef])

  function chooseAnnotation(type) {
    const current = selectionRef.current
    if (!current || !current.quote.trim()) { notify?.('请先在会议记录中选中一段文字'); return }
    onAnnotate(type, current)
    window.getSelection()?.removeAllRanges()
    setSelection(null)
  }

  function onKeyDown(event) {
    const digit = event.code?.match(/^Digit([0-9])$/)?.[1] || event.key
    if (event.altKey && !event.ctrlKey && !event.metaKey) {
      const type = Object.keys(ANN_META).find(k => ANN_META[k].key === digit)
      if (type && selectionRef.current) { event.preventDefault(); chooseAnnotation(type) }
    }
  }

  function cmd(command, value = null) {
    const el = editorRef.current
    if (!el) return
    el.focus()
    try { document.execCommand(command, false, value) } catch {}
    emit()
  }
  function block(tag) {
    const el = editorRef.current
    if (!el) return
    el.focus()
    try { document.execCommand('formatBlock', false, tag) } catch {}
    emit()
  }
  function onPaste(event) {
    const text = event.clipboardData?.getData('text/plain')
    if (text === undefined) return
    event.preventDefault()
    try { document.execCommand('insertText', false, text) } catch {}
    emit()
  }
  // Keep the match separate from the browser selection while typing a replacement.
  useLayoutEffect(() => {
    matchRef.current = null
    setMatchLabel('')
    if (findOpen && findText && resumeAt.current != null) doFind(1, resumeAt.current)
    resumeAt.current = null
    return () => globalThis.CSS?.highlights?.delete('mw-search')
  }, [findOpen, findText, meeting.record.html])
  function doFind(direction = 1, from = null) {
    const el = editorRef.current
    if (!el || !findText) return
    const text = el.textContent
    const offsets = []
    for (let i = text.indexOf(findText); i >= 0; i = text.indexOf(findText, i + findText.length)) offsets.push(i)
    if (!offsets.length) { setMatchLabel('无匹配'); return }
    const previous = matchRef.current?.index ?? (direction === 1 ? -1 : 0)
    const index = from == null ? (previous + direction + offsets.length) % offsets.length :
      Math.max(0, offsets.findIndex(offset => offset >= from))
    const start = offsets[index]
    const range = textOffsetRange(el, start, start + findText.length)
    if (!range) return
    matchRef.current = { index, range, start }
    setMatchLabel(`${index + 1} / ${offsets.length}`)
    if (globalThis.CSS?.highlights) {
      const highlight = new Highlight(range)
      highlight.priority = 2
      CSS.highlights.set('mw-search', highlight)
    }
    else { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range) }
    const rect = range.getBoundingClientRect()
    el.scrollTop += (rect.top - el.getBoundingClientRect().top) / (zoom / 100) - el.clientHeight / 2
  }
  function doReplace() {
    const el = editorRef.current
    const range = matchRef.current?.range
    if (!range || !el.contains(range.commonAncestorContainer) || range.toString() !== findText) { doFind(); return }
    el.focus()
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(range)
    if (replaceText === findText) { doFind(); return }
    resumeAt.current = matchRef.current.start + replaceText.length
    if (!document.execCommand('insertText', false, replaceText)) {
      resumeAt.current = null
      notify?.('替换失败，请重新选择文字。', 'error')
      return
    }
    emit()
  }
  function clearFormat() {
    cmd('removeFormat')
    block('p')
  }
  function highlightSelection() {
    const el = editorRef.current
    if (!el) return
    el.focus()
    try {
      document.execCommand('hiliteColor', false, '#fff0a8')
      // Keep highlighted text readable in DSH dark mode as well as light mode.
      document.execCommand('foreColor', false, '#0f1115')
    } catch {}
    emit()
  }

  function tool(icon, label, command, action) {
    return Btn({ type: 'button', className: 'mw-toolbtn', title: label, 'aria-label': label,
      'aria-pressed': format[command], onClick: action || (() => cmd(command)) },
      icon === 'bold' ? h('b', null, 'B') : h(Icon, { name: icon, size: 16 }))
  }
  const divider = () => Span({ className: 'mw-toolsep' })
  return D({ className: 'mw-editor-wrap', onKeyDown: searchKeys },
    D({ className: 'mw-toolbar', role: 'group', 'aria-label': '记录工具',
      onMouseDown: e => { if (e.target.closest('button')) e.preventDefault() } },
      previewing ? D({ className: 'mw-format-tools mw-small', role: 'status' },
        missing ? `有 ${missing} 处「不相关」标注无法定位，复制前请核对` : '已隐藏「不相关」内容 · 只读，可复制') :
      D({ className: 'mw-format-tools' },
        tool('undo', '撤销', 'undo'), tool('redo', '重做', 'redo'), divider(),
        ...['p', 'h1', 'h2', 'h3'].map((tag, i) => Btn({ type: 'button', key: tag, className: 'mw-toolbtn',
          'aria-pressed': format.block === tag, onClick: () => block(tag), title: i ? i + ' 级标题' : '正文' }, i ? 'H' + i : '正文')),
        divider(), tool('bold', '加粗', 'bold'), tool('marker', '高亮文字', null, highlightSelection),
        tool('clear', '清除格式', null, clearFormat), divider(),
        tool('ordered', '有序列表', 'insertOrderedList'), tool('list', '无序列表', 'insertUnorderedList'),
        tool('outdent', '减少缩进', 'outdent'), tool('indent', '增加缩进', 'indent')),
      D({ className: 'mw-record-tools' },
        h(IconButton, { icon: previewing ? 'eye' : 'eyeOff', title: previewing ? '显示全部内容' : '隐藏不相关内容',
          onClick: () => {
            window.getSelection()?.removeAllRanges()
            setSelection(null)
            setFindOpen(false)
            setPreviewId(previewing ? null : meeting.id)
          } }),
        h(IconButton, { icon: 'search', title: '查找与替换', disabled: previewing, onClick: () => findOpen ? closeSearch() : setFindOpen(true) }), tools)),
    jump && !findOpen && !previewing && h(RecordMatches, { jump, meeting, editorRef, zoom, onClose: () => setJump(null) }),
    findOpen && D({ className: 'mw-find' },
      Inp({ ref: searchRef, type: 'search', autoFocus: true, className: 'mw-input', value: findText, placeholder: '查找', 'aria-label': '查找内容',
        onChange: e => setFindText(e.target.value), onKeyDown: e => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); doFind(e.shiftKey ? -1 : 1) }
        } }),
      Span({ role: 'status', className: 'mw-small mw-muted' }, matchLabel),
      h(IconButton, { icon: 'chevronUp', title: '上一个', disabled: !findText, onClick: () => doFind(-1) }),
      h(IconButton, { icon: 'chevronDown', title: '下一个', disabled: !findText, onClick: () => doFind() }),
      Inp({ className: 'mw-input', value: replaceText, placeholder: '替换为', 'aria-label': '替换为', onChange: e => setReplaceText(e.target.value),
        onKeyDown: e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) doReplace() } }),
      h(Button, { size: 'sm', disabled: !findText, onClick: doReplace }, '替换当前'),
      h(IconButton, { icon: 'close', title: '关闭查找', onClick: closeSearch })),
    h('div', {
      key: 'editor', ref: editorRef, className: 'mw-editor', contentEditable: true, suppressContentEditableWarning: true,
      hidden: previewing, style: { zoom: zoom / 100 },
      role: 'textbox', 'aria-multiline': 'true', 'aria-label': '原始会议记录',
      'data-placeholder': '开始记录…选中文字可标记行动、跟进、重点或不相关。',
      onInput: emit, onPaste, onKeyDown, onDrop: event => event.preventDefault(),
    }),
    previewing && D({ key: 'preview', ref: previewRef, className: 'mw-editor', tabIndex: 0,
      role: 'textbox', 'aria-readonly': true, 'aria-label': '筛选后的会议记录',
      'data-placeholder': '没有可复制的内容', style: { userSelect: 'text', zoom: zoom / 100 },
      onKeyDown: e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
          e.preventDefault()
          selectRecordPreview(e.currentTarget)
        }
      } }),
    footer,
    selection && !previewing && !findOpen ? D({ key: 'selbar', className: 'mw-selection-bar', style: { left: selection.left, top: selection.top }, role: 'toolbar', 'aria-label': '快速标注' }, [
      ...Object.entries(ANN_META).map(([type, meta]) => h('button', {
        key: type, type: 'button', className: 'mw-annbtn', title: `${meta.label}（Alt/Option+${meta.key}）`,
        onMouseDown: e => e.preventDefault(), onClick: () => chooseAnnotation(type),
      }, [h('span', { key: 'd', className: `mw-dot ${meta.tone}` }), meta.short])),
      Btn({ key: 'lookup', type: 'button', className: 'mw-annbtn mw-lookup-trigger',
        onMouseDown: e => e.preventDefault(), onClick: () => {
          onLookup(window.getSelection()?.toString().trim() || selection.quote)
          setSelection(null)
        } }, h(Icon, { name: 'search', size: 13 }), '查历史'),
    ]) : null,
  )
}

function RecordWorkspace({ recordJump, meetingSwitch, onCheckpoint, meeting, workspace, showAnnotations, updateMeeting, saveState, lastSavedAt, saveError, onSaveNow, onSwitchTab, notify, onFlush }) {
  const editorRef = useRef(null)
  const shell = useRef(null)
  const width = usePanelWidth(shell)
  const narrow = width < 800
  const [sideTab, setSideTab] = useViewSetting('record.tab', 'actions')
  const [sideChoice, setSideChoice] = useViewSetting('record.side', null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const lookup = useHistoryLookup()
  const sideOpen = !lookup.open && (narrow ? drawerOpen : (sideChoice ?? width >= 980))
  const setSideOpen = narrow ? setDrawerOpen : setSideChoice
  const [rightWidth, setRightWidth] = useViewSetting('record.width', () => {
    try { return Number(localStorage.getItem('mw.rightWidth')) || 360 } catch { return 360 }
  })
  const sideScroll = useRef(null)
  const [drag, setDrag] = useState(null)
  const [focusMode, setFocusMode] = useViewSetting('record.focus', false)
  const [zoom, setZoom] = useViewSetting('zoom.record', 100)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [previewVersion, setPreviewVersion] = useState(null)
  useReadingPosition(meeting.id + '.record.scroll.' + sideTab, sideScroll, sideOpen && !focusMode)
  useFieldPosition(meeting.id + '.record.field', shell, width > 0)
  useLayoutEffect(() => {
    if (!showAnnotations) return
    setFocusMode(false)
    setSideTab('annotations')
    setSideChoice(true)
    setDrawerOpen(true)
  }, [showAnnotations])
  useEffect(() => {
    if (!drag) return
    const move = event => {
      const dx = event.clientX - drag.startX
      if (drag.side === 'right') setRightWidth(Math.max(260, Math.min(560, drag.startWidth - dx)))
    }
    const up = () => setDrag(null)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up, { once: true })
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  }, [drag])
  useEffect(() => {
    if (!focusMode) return
    const onKey = e => { if (e.key === 'Escape' && !e.isComposing && !historyOpen) setFocusMode(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [focusMode, historyOpen])

  function annotate(type, selection) {
    const quote = String(selection.quote || '')
    if (!quote.trim()) return
    const now = nowIso()
    const ann = { id: uid('annotation'), type, quote, start: selection.start || 0, end: selection.end || 0, status: 'pending', createdAt: now, updatedAt: now }
    let message = ''
    updateMeeting(m => {
      const annotations = [...m.annotations, ann]
      let actionItems = type === 'action' ? [...m.actionItems] : m.actionItems
      let followUps = [...m.followUps]
      if (type === 'action') {
        actionItems.push({ id: uid('action'), desc: quote.replace(/\s+/g, ' ').trim(), plan: '', standard: '', deadline: '', owner: '', department: '', sourceAnnotationId: ann.id, sourceQuote: quote, order: actionItems.length, createdAt: now, updatedAt: now })
        message = '已加入行动事项，可在事项面板补充详情。'
      } else if (type === 'followup') {
        followUps.push({ id: uid('followup'), title: quote.trim(), meetingId: m.id, sourceAnnotationId: ann.id, completed: false })
        message = '已加入个人跟进事项。'
      } else message = `已标记为${ANN_META[type].label}。`
      return { ...m, annotations, actionItems, followUps }
    })
    if (type === 'action') setSideTab('actions')
    if (type === 'followup') setSideTab('followups')
    if (type === 'highlight' || type === 'irrelevant') setSideTab('annotations')
    if (!focusMode && !narrow) setSideOpen(true)
    notify?.(message)
  }

  function locateQuote(quote, hint) {
    const el = editorRef.current
    if (el?.hidden) { notify?.('请先点击「显示全部内容」再定位原文。'); return }
    const found = locateTextQuote(el, quote, hint || 0)
    if (!found) { notify?.('未在当前原文中定位到这段文字，可能已被修改或删除。关联事项仍然保留。'); return }
    if (narrow) setSideOpen(false)
    el.focus()
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(found.range)
    try { found.range.startContainer.parentElement?.scrollIntoView({ block: 'center', behavior: 'smooth' }) } catch {}
  }

  function saveRecordVersion(label = '') {
    const now = nowIso()
    updateMeeting(m => ({
      ...m,
      record: { ...m.record, versions: [...m.record.versions, {
        id: uid('record-version'), at: now, kind: 'manual', label: label || `手动保存 ${fmtDateTime(now)}`,
        html: m.record.html, plainText: m.record.plainText, chars: (m.record.plainText || '').length,
      }] },
    }))
    notify?.('已保存会议记录版本，可在「历史版本」中查看和恢复。')
  }

  async function restoreVersion(version) {
    if (!window.confirm(`恢复到 ${fmtDateTime(version.at)} 的会议记录版本？\n当前记录会先保存为一个历史版本，不会丢失。`)) return
    if (!await onCheckpoint(meeting, 'restore')) return
    const now = nowIso()
    updateMeeting(m => ({
      ...m,
      record: {
        ...m.record, html: version.html || '', plainText: version.plainText || '', updatedAt: now, saveRevision: (m.record.saveRevision || 0) + 1,
        versions: [...m.record.versions, { id: uid('record-version'), at: now, kind: 'restore', label: '恢复版本前自动保存', html: m.record.html, plainText: m.record.plainText, chars: (m.record.plainText || '').length }],
      },
      status: m.status === 'upcoming' ? 'recording' : m.status,
    }))
    setHistoryOpen(false); setPreviewVersion(null)
    notify?.('已恢复历史版本，当前记录也已保留为历史版本。')
  }

  const charCount = (meeting.record.plainText || '').length
  const saveMeta = saveState === 'saving' ? '正在保存…' : saveState === 'error' ? '保存失败，点击重试' : (lastSavedAt ? `已保存 ${fmtDateTime(lastSavedAt).slice(11)}` : '已保存')

  const tools = h(Fragment, null,
    h(IconButton, { icon: 'clock', title: '历史版本', onClick: () => setHistoryOpen(true) }),
    !focusMode && h(IconButton, { icon: 'expand', title: '专注记录', onClick: () => setFocusMode(true) }),
    !focusMode && Btn({ type: 'button', className: 'mw-toolbtn', 'aria-pressed': sideOpen,
      onClick: () => { lookup.close(); setSideOpen(!sideOpen) }, title: '事项面板' }, h(Icon, { name: 'panel' }), '事项'))
  const footer = D({ className: 'mw-editor-footer' },
    Span(null, charCount + ' 字'), Span({ className: 'mw-shortcuts' }, 'Alt / ⌥ + 1 行动 · 2 跟进 · 3 重点 · 4 不相关'),
    Span({ className: 'mw-grow' }),
    h(ViewZoom, { label: '会议记录', value: zoom, onChange: setZoom }),
    h(Button, { size: 'sm', tone: 'ghost', onClick: () => onSwitchTab('minutes') }, '整理纪要', h(Icon, { name: 'chevronRight' })))
  const center = D({ key: 'center', className: 'mw-center' },
    h(RichEditor, { recordJump, onLookup: lookup.show, meeting, updateMeeting, editorRef, annotations: meeting.annotations, onAnnotate: annotate, notify, tools, footer, zoom }))
  const panelWidth = narrow ? Math.min(width, 380) : Math.max(260, Math.min(rightWidth, width - 500))
  const side = sideOpen && !focusMode ? [
    narrow ? Btn({ key: 'mask', className: 'mw-drawer-mask', 'aria-label': '关闭事项面板', onClick: () => setSideOpen(false) }) :
    D({ key: 'resz', className: `mw-resizer ${drag?.side === 'right' ? 'mw-dragging' : ''}`, style: { width: 4 }, onPointerDown: e => { e.preventDefault(); setDrag({ side: 'right', startX: e.clientX, startWidth: panelWidth }) } }),
    D({ key: 'side', className: 'mw-side', style: { width: panelWidth } }, [
      D({ key: 'head', className: 'mw-side-head' }, [
        D({ key: 'tabs', className: 'mw-side-tabs' }, [
          ['actions', `行动事项 ${meeting.actionItems.length}`], ['followups', `需跟进 ${meeting.followUps.filter(f => !f.completed).length}`], ['annotations', `标注 ${meeting.annotations.length}`],
        ].map(([id, label]) => h('button', { key: id, type: 'button', 'aria-pressed': sideTab === id, className: `mw-side-tab ${sideTab === id ? 'mw-on' : ''}`, onClick: () => setSideTab(id) }, label))),
        h(IconButton, { key: 'x', icon: 'close', title: '收起事项面板', onClick: () => setSideOpen(false) }),
      ]),
      D({ key: 'scroll', ref: sideScroll, className: 'mw-side-scroll' }, [
        sideTab === 'actions' ? h(ActionItemsEditor, { meeting, updateMeeting, workspace, onLocate: locateQuote, notify, onFlush }) : null,
        sideTab === 'followups' ? h(MeetingFollowUpsTab, { key: 'fl', meeting, updateMeeting, compact: true }) : null,
        sideTab === 'annotations' ? h(AnnotationsPanel, { meeting, updateMeeting, onLocate: locateQuote, notify }) : null,
      ]),
      D({ key: 'foot', className: 'mw-side-foot' }, [
        sideTab === 'actions' ? h('span', { key: 'h', className: 'mw-xs mw-muted' }, '行动事项只用于正式纪要，不设进度或完成状态。') : null,
        h('span', { key: 'sp', className: 'mw-grow' }),
        sideTab !== 'annotations' ? h(Button, { key: 'all', size: 'sm', tone: 'ghost', onClick: () => onSwitchTab && onSwitchTab(sideTab === 'followups' ? 'followups' : 'actions') }, '展开全部') : null,
      ]),
    ]),
  ] : []

  const gridCols = sideOpen && !focusMode && !narrow ? `minmax(0, 1fr) 4px ${panelWidth}px` : 'minmax(0, 1fr)'

  const historyModal = historyOpen === 'auto' ? h(SnapshotHistory, {
    meeting, section:'record', updateMeeting, onCheckpoint, notify,
    onBack:()=>setHistoryOpen(true), onClose:()=>{ setHistoryOpen(false); setPreviewVersion(null) },
  }) : historyOpen ? h(Modal, {
    title: '会议记录历史版本', width: 880, onClose: () => { setHistoryOpen(false); setPreviewVersion(null) },
    footer: [
      h(Button, { key:'auto', onClick:()=>setHistoryOpen('auto') }, '自动快照'),
      h(Button, { key: 'save', onClick: () => { saveRecordVersion(); } }, '保存当前为历史版本'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      previewVersion ? h(Button, { key: 'restore', tone: 'primary', onClick: () => restoreVersion(previewVersion) }, '恢复此版本') : null,
    ],
  }, [
    D({ key: 'g', className: 'mw-grid2', style: { gridTemplateColumns: 'minmax(230px,.8fr) minmax(0,1.2fr)' } }, [
      D({ key: 'list', className: 'mw-panel', style: { maxHeight: 420, overflow: 'auto' } }, (meeting.record.versions || []).length ? [...meeting.record.versions].reverse().map(v => D({ key: v.id, className: 'mw-list-row', style: { cursor: 'pointer', background: previewVersion?.id === v.id ? 'var(--dsw-alias-bg-layer-2)' : undefined }, onClick: () => setPreviewVersion(v) }, [
        h(Icon, { key: 'i', name: 'clock', size: 13 }),
        D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-sub', style: { color: 'var(--dsw-alias-label-primary)' } }, fmtDateTime(v.at)), D({ key: 's', className: 'mw-list-sub' }, `${v.kind === 'restore' ? '恢复前自动保存' : v.kind || '手动'} · ${v.chars || (v.plainText || '').length} 字${v.label ? ' · ' + v.label : ''}`)]),
      ])) : h('div', { key: 'e', className: 'mw-empty-inline', style: { padding: 16 } }, '尚无历史版本。点击“保存当前为历史版本”即可建立第一个版本。')),
      D({ key: 'prev', className: 'mw-panel mw-panel-pad', style: { maxHeight: 420, overflow: 'auto' } }, previewVersion ? h('pre', { className: 'mw-pre' }, previewVersion.plainText || plainFromHtml(previewVersion.html)) : h('div', { className: 'mw-empty-inline' }, '选择左侧版本查看内容。恢复前的当前内容会自动另存，不会丢失。')),
    ]),
  ]) : null

  return D({ ref: shell, className: focusMode ? 'mw-focus-root' : 'mw-record-shell' }, [
      focusMode && D({ key: 'fh', className: 'mw-row mw-focus-head', style: { padding: '8px 14px', borderBottom: '1px solid var(--dsw-alias-border-l1)', background: 'var(--dsw-alias-bg-layer-1)' } }, [
        meetingSwitch,
        h('strong', { key: 't' }, meeting.title || '会议记录'),
        h('span', { key: 's', className: 'mw-xs mw-muted' }, `${fmtDateCN(meeting.date, true)} · ${fmtTimeLabel(meeting)}`),
        h('span', { key: 'sp', className: 'mw-grow' }),
        h('span', { key: 'sv', className: `mw-save-state ${saveState === 'error' ? 'error' : saveState === 'saving' ? 'saving' : ''}` }, [h('span', { key: 'd', className: 'mw-save-dot' }), saveMeta]),
        h(Button, { key: 'exit', size: 'sm', onClick: () => setFocusMode(false), title: '退出专注记录模式（Esc）' }, '退出专注记录'),
      ]),
      focusMode && saveState === 'error' ? h(Notice, { key: 'ferr', tone: 'error', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
        h('div', { key: 'm' }, saveError || '保存失败，内容仍在本机草稿中。'),
        D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
          h(Button, { key: 'retry', size: 'sm', tone: 'primary', onClick: onSaveNow }, '重试保存'),
        ]),
      ]) : null,
    D({ key: 'body', className: 'mw-record-body', style: { gridTemplateColumns: gridCols } }, [center, ...side, lookup.panel({ meetingId: meeting.id, title: meeting.minutes.data?.会议名称 || meeting.title, date: meeting.date }, notify)]),
    historyModal,
  ])
}
