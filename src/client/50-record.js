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
  for (const type of ['highlight','action','followup']) {
    const group = []
    for (const ann of annotations || []) {
      if (ann.type !== type || ann.orphaned || !ann.quote) continue
      const found = locateTextQuote(editor, ann.quote, Number(ann.start) || 0)
      if (found) group.push(found.range)
    }
    if (group.length) {
      const highlight = new Highlight()
      group.forEach(range => { try { highlight.add(range) } catch {} })
      CSS.highlights.set(`mw-${type}`, highlight)
    }
  }
}

function RichEditor({ meeting, updateMeeting, editorRef, annotations, onAnnotate, notify }) {
  const [findOpen, setFindOpen] = useState(false)
  const [findText, setFindText] = useState('')
  const [replaceText, setReplaceText] = useState('')
  const [selection, setSelection] = useState(null)
  const selectionRef = useRef(null)
  const annotationsRef = useRef(annotations)
  const findState = useRef({ query: '', index: 0 })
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
      const followUps = m.followUps.map(f=>{
        const quote = links.get(f.sourceAnnotationId)
        if (!quote || quote === f.sourceQuote) return f
        const title = text => text.replace(/\s+/g,' ').trim().slice(0,120)
        return {...f,sourceQuote:quote,detail:f.detail===f.sourceQuote?quote:f.detail,
          title:f.title===title(f.sourceQuote || '')?title(quote):f.title}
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
    if (el.innerHTML !== (meeting.record.html || '')) el.innerHTML = meeting.record.html || ''
    previousText.current = el.textContent || ''
    // Keep the browser selection when the editor is active.
  }, [meeting.id, meeting.record.html, editorRef])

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
      setSelection({
        quote, start, end: start + quote.length,
        left: Math.max(8, Math.min((window.innerWidth || 1200) - 450, rect.left)),
        top: Math.max(8, (rect.top || 0) - 46),
      })
    }
    document.addEventListener('selectionchange', onSelection)
    return () => document.removeEventListener('selectionchange', onSelection)
  }, [meeting.id, editorRef])

  function chooseAnnotation(type) {
    const current = selectionRef.current
    if (!current || !current.quote.trim()) { notify?.('请先在会议记录中选中一段文字'); return }
    onAnnotate(type, current)
    window.getSelection()?.removeAllRanges()
    setSelection(null)
  }

  function onKeyDown(event) {
    const digit = event.code?.match(/^Digit([123])$/)?.[1] || event.key
    if (event.altKey && !event.ctrlKey && !event.metaKey && /^[1-3]$/.test(digit)) {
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
  function doFind() {
    const el = editorRef.current
    const query = findText
    if (!el || !query) return
    const text = el.textContent || ''
    const state = findState.current
    let index = state.query === query ? state.index : 0
    const from = index >= 0 ? text.indexOf(query, index) : -1
    const at = from >= 0 ? from : text.indexOf(query)
    if (at < 0) { notify?.('未找到匹配文字'); return }
    const range = textOffsetRange(el, at, at + query.length)
    if (!range) { notify?.('未找到匹配文字'); return }
    const sel = window.getSelection()
    sel.removeAllRanges()
    sel.addRange(range)
    findState.current = { query, index: at + query.length }
    try { range.startContainer.parentElement?.scrollIntoView({ block: 'center' }) } catch {}
  }
  function doReplace() {
    const el = editorRef.current
    if (!el || !findText) return
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0 || sel.toString() !== findText) { doFind(); return }
    try { document.execCommand('insertText', false, replaceText) } catch {}
    emit()
    findState.current = { query: findText, index: 0 }
    doFind()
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

  const q = selection ? selection.quote : ''
  return D({ className: 'mw-editor-wrap' }, [
    D({ key: 'toolbar', className: 'mw-toolbar', onMouseDown: e => { if (e.target.closest('button')) e.preventDefault() } }, [
      h(Button, { key: 'undo', size: 'sm', tone: 'ghost', title: '撤销', onClick: () => cmd('undo') }, '↶'),
      h(Button, { key: 'redo', size: 'sm', tone: 'ghost', title: '重做', onClick: () => cmd('redo') }, '↷'),
      h('span', { key: 's1', className: 'mw-toolsep' }),
      h(Button, { key: 'b', size: 'sm', tone: 'ghost', title: '加粗', onClick: () => cmd('bold'), style: { fontWeight: 700 } }, 'B'),
      h(Button, { key: 'h1', size: 'sm', tone: 'ghost', title: '一级标题', onClick: () => block('h1') }, 'H1'),
      h(Button, { key: 'h2', size: 'sm', tone: 'ghost', title: '二级标题', onClick: () => block('h2') }, 'H2'),
      h(Button, { key: 'h3', size: 'sm', tone: 'ghost', title: '三级标题', onClick: () => block('h3') }, 'H3'),
      h(Button, { key: 'p', size: 'sm', tone: 'ghost', title: '正文段落', onClick: () => block('p') }, '正文'),
      h('span', { key: 's2', className: 'mw-toolsep' }),
      h(Button, { key: 'ol', size: 'sm', tone: 'ghost', title: '有序列表', onClick: () => cmd('insertOrderedList') }, '1.'),
      h(Button, { key: 'ul', size: 'sm', tone: 'ghost', title: '无序列表', onClick: () => cmd('insertUnorderedList') }, '•'),
      h(Button, { key: 'ind', size: 'sm', tone: 'ghost', title: '增加缩进', onClick: () => cmd('indent') }, '→'),
      h(Button, { key: 'out', size: 'sm', tone: 'ghost', title: '减少缩进', onClick: () => cmd('outdent') }, '←'),
      h('span', { key: 's3', className: 'mw-toolsep' }),
      h(Button, { key: 'hl', size: 'sm', tone: 'ghost', title: '高亮（使用文字标记）', onClick: highlightSelection }, '高亮'),
      h(Button, { key: 'cf', size: 'sm', tone: 'ghost', title: '清除文字格式', onClick: clearFormat }, '清除格式'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      h(Button, { key: 'find', size: 'sm', tone: 'ghost', onClick: () => setFindOpen(v => !v) }, '查找 / 替换'),
    ]),
    findOpen ? D({ key: 'find', className: 'mw-panel mw-panel-pad', style: { margin: '6px 10px 0', display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' } }, [
      h('input', { key: 'q', className: 'mw-input', style: { width: 180 }, value: findText, placeholder: '查找内容', onChange: e => setFindText(e.target.value), onKeyDown: e => { if (e.key === 'Enter') { e.preventDefault(); doFind() } } }),
      h('input', { key: 'r', className: 'mw-input', style: { width: 180 }, value: replaceText, placeholder: '替换为', onChange: e => setReplaceText(e.target.value), onKeyDown: e => { if (e.key === 'Enter') { e.preventDefault(); doReplace() } } }),
      h(Button, { key: 'f', size: 'sm', onClick: doFind }, '查找下一个'),
      h(Button, { key: 'rep', size: 'sm', onClick: doReplace }, '替换当前'),
      h(Button, { key: 'x', size: 'sm', tone: 'ghost', onClick: () => setFindOpen(false) }, '收起'),
    ]) : null,
    h('div', {
      key: 'editor', ref: editorRef, className: 'mw-editor', contentEditable: true, suppressContentEditableWarning: true,
      role: 'textbox', 'aria-multiline': 'true', 'aria-label': '原始会议记录',
      'data-placeholder': '在这里开始记录会议内容…\n可以粘贴文本；选中文字后使用浮动条或 Alt/Option + 1–6 快速标注。',
      onInput: emit, onPaste, onKeyDown,
      onBlur: () => {},
    }),
    selection ? D({ key: 'selbar', className: 'mw-selection-bar', style: { left: selection.left, top: selection.top }, role: 'toolbar', 'aria-label': '快速标注' }, [
      h('span', { key: 'label', className: 'mw-xs mw-muted', style: { padding: '0 4px' } }, '标注选中文字：'),
      ...Object.entries(ANN_META).map(([type, meta]) => h('button', {
        key: type, type: 'button', className: 'mw-annbtn', title: `${meta.label}（Alt/Option+${meta.key}）`,
        onMouseDown: e => e.preventDefault(), onClick: () => chooseAnnotation(type),
      }, [h('span', { key: 'd', className: `mw-dot ${meta.tone}` }), meta.short])),
    ]) : null,
  ])
}

function normalizeAnnCategory(text, categories) {
  const name = /会议|安排|组织|邀请|专题讨论|协调时间/.test(text) ? '会议安排'
    : /核实|确认|数据|销售额|药品.*名称|进度/.test(text) ? '信息核实'
    : /资料|材料|进度表|汇报|索取/.test(text) ? '资料收集'
    : /联系|沟通|协调/.test(text) ? '沟通协调'
    : /纪要|表述|原意|决议/.test(text) ? '纪要确认' : '其他事项'
  return categories.find(c => c.name === name)?.id || categories.find(c => c.name === '其他事项')?.id || categories[0]?.id || 'cat-other'
}

function RecordWorkspace({ meeting, workspace, updateMeeting, saveState, lastSavedAt, saveError, onSaveNow, onSwitchTab, notify, onFlush }) {
  const editorRef = useRef(null)
  const viewportWidth = useViewportWidth()
  const [sideTab, setSideTab] = useState('actions')
  const [sideOpen, setSideOpen] = useState(() => window.innerWidth >= 1080)
  const [rightWidth, setRightWidth] = useState(() => { try { return Number(localStorage.getItem('mw.rightWidth')) || 360 } catch { return 360 } })
  const [drag, setDrag] = useState(null)
  const [focusMode, setFocusMode] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [previewVersion, setPreviewVersion] = useState(null)
  useEffect(() => { try { localStorage.setItem('mw.rightWidth', String(rightWidth)) } catch {} }, [rightWidth])
  useEffect(() => {
    // Narrow windows collapse the side panel so the record editor keeps room.
    // The user can still reopen it manually from the toolbar.
    if (viewportWidth < 1080) setSideOpen(false)
  }, [viewportWidth])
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
    const onKey = e => { if (e.key === 'Escape') setFocusMode(false) }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [focusMode])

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
        message = '已加入行动事项，请在右侧补充六个字段。'
      } else if (type === 'followup') {
        followUps.push({ id: uid('followup'), title: quote.replace(/\s+/g, ' ').trim().slice(0, 120), detail: quote, categoryId: normalizeAnnCategory(quote, workspace.categories), meetingId: m.id, sourceAnnotationId: ann.id, sourceQuote: quote, remindAt: '', completed: false, createdAt: now, completedAt: null, result: '', dshScheduleId: null })
        message = '已加入个人跟进事项，不会进入正式纪要或 Word。'
      } else message = `已标记为${ANN_META[type].label}。`
      return { ...m, annotations, actionItems, followUps }
    })
    if (type === 'action') setSideTab('actions')
    if (type === 'followup') setSideTab('followups')
    if (type === 'highlight') setSideTab('annotations')
    setSideOpen(true)
    notify?.(message)
  }

  function locateQuote(quote, hint) {
    const el = editorRef.current
    const found = locateTextQuote(el, quote, hint || 0)
    if (!found) { notify?.('未在当前原文中定位到这段文字，可能已被修改或删除。关联事项仍然保留。'); return }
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

  function restoreVersion(version) {
    if (!window.confirm(`恢复到 ${fmtDateTime(version.at)} 的会议记录版本？\n当前记录会先保存为一个历史版本，不会丢失。`)) return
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

  function addBlankFollowUp() {
    const now = nowIso()
    updateMeeting(m => ({ ...m, followUps: [...m.followUps, {
      id: uid('followup'), title: '', detail: '', categoryId: 'cat-other', meetingId: m.id, sourceAnnotationId: null,
      sourceQuote: '', remindAt: '', completed: false, createdAt: now, completedAt: null, result: '', dshScheduleId: null,
    }] }))
    setSideTab('followups'); setSideOpen(true)
  }
  function updateFollowUp(id, patch) { updateMeeting(m => ({ ...m, followUps: m.followUps.map(f => f.id === id ? { ...f, ...patch } : f) })) }
  function deleteFollowUp(id) { if (!window.confirm('删除这条个人跟进事项？')) return; updateMeeting(m => ({ ...m, followUps: m.followUps.filter(f => f.id !== id) })) }

  const charCount = (meeting.record.plainText || '').length
  const saveMeta = saveState === 'saving' ? '正在保存…' : saveState === 'error' ? '保存失败，点击重试' : (lastSavedAt ? `已保存 ${fmtDateTime(lastSavedAt).slice(11)}` : '已保存')

  const center = D({ key: 'center', className: 'mw-center' }, [
    D({ key: 'bar', className: 'mw-row mw-row-wrap', style: { padding: '5px 10px', borderBottom: '1px solid var(--dsw-alias-border-l1)', background: 'var(--dsw-alias-bg-layer-1)' } }, [
      h(Button, { key: 'r', size: 'sm', tone: 'ghost', onClick: () => setSideOpen(v => !v), title: '显示/隐藏右侧事项面板' }, sideOpen ? '收起事项面板' : '事项面板'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      h('span', { key: 'cc', className: 'mw-xs mw-muted' }, `${charCount} 字`),
      h(Button, { key: 'hist', size: 'sm', tone: 'ghost', onClick: () => setHistoryOpen(true) }, [h(Icon, { key: 'i', name: 'clock', size: 13 }), '历史版本']),
      h(Button, { key: 'min', size: 'sm', tone: 'ghost', onClick: () => onSwitchTab && onSwitchTab('minutes') }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), '整理正式纪要']),
      h(Button, { key: 'foc', size: 'sm', onClick: () => setFocusMode(true), title: '隐藏周边内容，只保留记录编辑区' }, [h(Icon, { key: 'i', name: 'eye', size: 13 }), '专注记录']),
    ]),
    h('div', { key: 'rh', className: 'mw-row mw-xs mw-muted', style: { padding: '4px 14px', borderBottom: '1px solid var(--dsw-alias-border-l1)' } }, [
      h('span', { key: 'hint' }, '快捷键：Alt/Option + 1 行动 · 2 跟进 · 3 重点'),
    ]),
    h(RichEditor, { key: 'editor', meeting, updateMeeting, editorRef, annotations: meeting.annotations, onAnnotate: annotate, notify }),
  ])

  const side = sideOpen ? [
    D({ key: 'resz', className: `mw-resizer ${drag?.side === 'right' ? 'mw-dragging' : ''}`, style: { width: 4 }, onPointerDown: e => { e.preventDefault(); setDrag({ side: 'right', startX: e.clientX, startWidth: rightWidth }) } }),
    D({ key: 'side', className: 'mw-side', style: { width: rightWidth } }, [
      D({ key: 'head', className: 'mw-side-head' }, [
        D({ key: 'tabs', className: 'mw-side-tabs' }, [
          ['actions', `行动事项 ${meeting.actionItems.length}`], ['followups', `需跟进 ${meeting.followUps.filter(f => !f.completed).length}`], ['annotations', `标注 ${meeting.annotations.length}`],
        ].map(([id, label]) => h('button', { key: id, type: 'button', className: `mw-side-tab ${sideTab === id ? 'mw-on' : ''}`, onClick: () => setSideTab(id) }, label))),
        h(IconButton, { key: 'x', icon: 'close', title: '收起事项面板', onClick: () => setSideOpen(false) }),
      ]),
      D({ key: 'scroll', className: 'mw-side-scroll' }, [
        sideTab === 'actions' ? h(ActionItemsEditor, { meeting, updateMeeting, workspace, compact: true, onLocate: locateQuote, notify, onFlush }) : null,
        sideTab === 'followups' ? D({ key: 'fl' }, [
          (meeting.followUps || []).length ? meeting.followUps.map(f => D({ key: f.id, className: 'mw-item-card' }, [
            D({ key: 'h', className: 'mw-row', style: { marginBottom: 5 } }, [
              h('input', { key: 'c', type: 'checkbox', checked: f.completed, title: '标记完成', onChange: e => updateFollowUp(f.id, { completed: e.target.checked, completedAt: e.target.checked ? nowIso() : null }) }),
              h('span', { key: 'l', className: 'mw-xs mw-muted' }, f.completed ? '已完成' : '待处理'),
              h('span', { key: 'sp', className: 'mw-grow' }),
              h(IconButton, { key: 'x', icon: 'trash', title: '删除跟进事项', onClick: () => deleteFollowUp(f.id) }),
            ]),
            h(FollowUpFields, { key: 'fields', follow: f, categories: workspace.categories, onChange: patch => updateFollowUp(f.id, patch), compact: true }),
            f.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, [f.sourceQuote, h('button', { key: 'l', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', onClick: () => locateQuote(f.sourceQuote, 0) }, '定位原文')]) : null,
            f.completed ? h('div', { key: 'done', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `已完成 ${fmtDateTime(f.completedAt)}`) : null,
          ])) : h(EmptyState, { title: '尚无个人跟进事项' }, '选中记录中的一段话后点“需跟进事项”。它们独立管理，不会进入正式纪要。'),
        ]) : null,
        sideTab === 'annotations' ? h(AnnotationsPanel, { meeting, updateMeeting, onLocate: locateQuote, notify }) : null,
      ]),
      D({ key: 'foot', className: 'mw-side-foot' }, [
        sideTab === 'followups' ? h(Button, { key: 'add', size: 'sm', onClick: addBlankFollowUp }, '+ 手动新增跟进') : null,
        sideTab === 'actions' ? h('span', { key: 'h', className: 'mw-xs mw-muted' }, '行动事项只用于正式纪要，不设进度或完成状态。') : null,
        h('span', { key: 'sp', className: 'mw-grow' }),
        sideTab !== 'annotations' ? h(Button, { key: 'all', size: 'sm', tone: 'ghost', onClick: () => onSwitchTab && onSwitchTab(sideTab === 'followups' ? 'followups' : 'actions') }, '展开全部') : null,
      ]),
    ]),
  ] : []

  const gridCols = sideOpen ? `minmax(0, 1fr) 4px ${rightWidth}px` : 'minmax(0, 1fr)'

  const historyModal = historyOpen ? h(Modal, {
    title: '会议记录历史版本', width: 880, onClose: () => { setHistoryOpen(false); setPreviewVersion(null) },
    footer: [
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

  if (focusMode) {
    return D({ className: 'mw-focus-root' }, [
      D({ key: 'fh', className: 'mw-row', style: { padding: '8px 14px', borderBottom: '1px solid var(--dsw-alias-border-l1)', background: 'var(--dsw-alias-bg-layer-1)' } }, [
        h('strong', { key: 't' }, meeting.title || '会议记录'),
        h('span', { key: 's', className: 'mw-xs mw-muted' }, `${fmtDateCN(meeting.date, true)} · ${fmtTimeLabel(meeting)}`),
        h('span', { key: 'sp', className: 'mw-grow' }),
        h('span', { key: 'sv', className: `mw-save-state ${saveState === 'error' ? 'error' : saveState === 'saving' ? 'saving' : ''}` }, [h('span', { key: 'd', className: 'mw-save-dot' }), saveMeta]),
        h(Button, { key: 'exit', size: 'sm', onClick: () => setFocusMode(false), title: '退出专注记录模式（Esc）' }, '退出专注记录'),
      ]),
      saveState === 'error' ? h(Notice, { key: 'ferr', tone: 'error', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
        h('div', { key: 'm' }, saveError || '保存失败，内容仍在本机草稿中。'),
        D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
          h(Button, { key: 'retry', size: 'sm', tone: 'primary', onClick: onSaveNow }, '重试保存'),
        ]),
      ]) : null,
      h('div', { key: 'body', style: { flex: '1 1 auto', minHeight: 0, display: 'flex', flexDirection: 'column' } }, center),
      historyModal,
    ])
  }

  return D({ className: 'mw-record-shell' }, [
    D({ key: 'body', className: 'mw-record-body', style: { gridTemplateColumns: gridCols } }, [center, ...side]),
    historyModal,
  ])
}
