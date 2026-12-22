function actionMissing(a) {
  return ACTION_FIELD_KEYS.filter(k => !String(a[k] || '').trim()).map(k => ACTION_FIELD_LABELS[k])
}

// Only offer to unlink quotes absent from the current text. Repeated or
// still-present quotes must keep their privacy protection.
function missingPersonalMarks(meeting) {
  const compact = text => String(text || '').replace(/\s/g, '')
  const plain = compact(meeting.record.plainText)
  if (!plain) return []
  const fields = meeting.actionItems.flatMap(a => [a.desc, a.plan, a.sourceQuote]).map(compact)
  return meeting.annotations.filter(a => {
    const quote = compact(a.quote)
    return ['followup','private'].includes(a.type) && quote && !plain.includes(quote)
      && !fields.some(field => field.includes(quote))
  })
}

function unlinkMissingMarks(meeting, marks) {
  const missing = missingPersonalMarks(meeting)
  const ids = new Set(marks.filter(a => missing.some(b => b.id === a.id && b.quote === a.quote)).map(a => a.id))
  if (!ids.size) return meeting
  return { ...meeting, annotations: meeting.annotations.filter(a => !ids.has(a.id)),
    followUps: meeting.followUps.map(f => {
      if (!ids.has(f.sourceAnnotationId)) return f
      const { sourceAnnotationId, ...item } = f
      return item
    }) }
}

function ActionItemsEditor({ meeting, updateMeeting, workspace, standalone = false, onLocate, notify, onFlush, readOnly = false }) {
  const [suggestion, setSuggestion] = useState({ loading: false, result: null, candidates: [], error: '' })
  const [dragId, setDragId] = useState(null)
  const [dragOverId, setDragOverId] = useState(null)
  const items = [...(meeting.actionItems || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const missingCount = items.filter(a => actionMissing(a).length).length

  const expansionKey = meeting.id + '.actions.expanded'
  const [expanded, setExpanded] = useState(() => {
    const saved = standalone && readViewSetting(expansionKey, null)
    return new Set(Array.isArray(saved) ? saved : items.slice(0, 1).map(a => a.id))
  })
  useLayoutEffect(() => {
    if (standalone) writeViewSetting(expansionKey, [...expanded])
  }, [standalone, expansionKey, expanded])
  const root = useRef(null)
  const focusField = useRef(null)
  useLayoutEffect(() => {
    if (!focusField.current) return
    const { id, field } = focusField.current
    const row = [...root.current.querySelectorAll('[data-action]')].find(el => el.dataset.action === id)
    const input = row?.querySelector('[data-field="' + field + '"]')
    input?.focus({ preventScroll: true })
    input?.scrollIntoView({ block: 'center' })
    focusField.current = null
  })
  function reveal(id, field) {
    focusField.current = { id, field }
    setExpanded(prev => new Set([...prev, id]))
  }
  function toggle(id) {
    setExpanded(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  const allOpen = items.every(a => expanded.has(a.id))
  const firstGap = items.find(a => actionMissing(a).length)
  function updateOne(id, patch) {
    updateMeeting(m => ({ ...m, actionItems: m.actionItems.map(a => a.id === id ? { ...a, ...patch, updatedAt: nowIso() } : a) }))
  }
  function addBlank() {
    const id = uid('action')
    reveal(id, 'desc')
    updateMeeting(m => ({ ...m, actionItems: [...m.actionItems, {
      id, desc: '', plan: '', standard: '', deadline: '', owner: '', department: '',
      sourceAnnotationId: null, sourceQuote: '', order: m.actionItems.length, createdAt: nowIso(), updatedAt: nowIso(),
    }] }))
  }
  function remove(id) {
    updateMeeting(m => ({ ...m, actionItems: m.actionItems.filter(a => a.id !== id).map((a, i) => ({ ...a, order: i })) }))
  }
  function move(index, delta) {
    updateMeeting(m => {
      const list = [...m.actionItems].sort((a, b) => (a.order || 0) - (b.order || 0))
      const next = index + delta
      if (next < 0 || next >= list.length) return m
      ;[list[index], list[next]] = [list[next], list[index]]
      return { ...m, actionItems: list.map((a, i) => ({ ...a, order: i })) }
    })
  }
  function reorderByDrag(sourceId, targetId) {
    if (!sourceId || !targetId || sourceId === targetId) return
    updateMeeting(m => {
      const list = [...m.actionItems].sort((a, b) => (a.order || 0) - (b.order || 0))
      const from = list.findIndex(a => a.id === sourceId)
      const to = list.findIndex(a => a.id === targetId)
      if (from < 0 || to < 0) return m
      const [moved] = list.splice(from, 1)
      list.splice(to, 0, moved)
      return { ...m, actionItems: list.map((a, i) => ({ ...a, order: i })) }
    })
  }
  async function structureItem(target) {
    if (suggestion.loading || !items.some(a => a.id === target?.id)) return
    setSuggestion({ loading: true, result: null, candidates: [], error: '' })
    try {
      await onFlush?.()
      const result = await mwApi('ai.structure-action', { id: meeting.id, actionId: target.id })
      result.target = target
      setSuggestion({ loading: false, result, candidates: result.items.map(item => ({ ...item, checked: true })), error: '' })
    } catch (error) {
      const missing = error.code === 'private_anchor' ? missingPersonalMarks(meeting) : []
      setSuggestion({ loading: false, result: null, candidates: [], error: errorMessage(error),
        target, missing, reviewing: missing.length > 0, anchorError: error.code === 'private_anchor' })
    }
  }
  function updateCandidate(index, key, value) {
    setSuggestion(prev => ({ ...prev, candidates: prev.candidates.map((c, i) => i === index ? { ...c, [key]: value } : c) }))
  }
  function toggleCandidate(index, checked) {
    setSuggestion(prev => ({ ...prev, candidates: prev.candidates.map((c, i) => i === index ? { ...c, checked } : c) }))
  }
  function confirmCandidates() {
    const picked = suggestion.candidates.filter(c => c.checked && (c.desc || '').trim())
    if (!picked.length) { notify?.('请至少勾选一条行动事项。'); return }
    const target = suggestion.result?.target
    if (picked.length !== 1) return notify?.('请选择一条建议。')
    if (items.find(a=>a.id===target.id)?.updatedAt !== target.updatedAt) return notify?.('原事项已更新，请重新整理。')
    const patch = {}
    for (const key of ACTION_FIELD_KEYS) {
      if (!target[key] || (key==='desc' && target.desc === target.sourceQuote.replace(/\s+/g,' ').trim()))
        patch[key] = picked[0][key] || target[key]
    }
    updateOne(target.id,patch)
    setSuggestion({loading:false,result:null,candidates:[],error:''})
    return notify?.('已采用建议，手动填写的字段已保留。')
  }
  const suggestionModal = suggestion.result ? h(Modal, {
    title: '整理此项 · 仅补空字段和原始描述', width: 920, onClose: () => setSuggestion(prev => ({ ...prev, result: null, candidates: [] })),
    footer: [
      h(Button, { key: 'cancel', onClick: () => setSuggestion(prev => ({ ...prev, result: null, candidates: [] })) }, '取消'),
      h(Button, { key: 'add', tone: 'primary', onClick: confirmCandidates }, '采用所选建议'),
    ],
  }, [
    D({ key: 'warn', className: 'mw-notice warn', style: { marginBottom: 8 } }, [
      ...(suggestion.result.warnings || []).map((w, i) => h('div', { key: i }, w)),
    ]),
    suggestion.candidates.length ? D({ key: 'list' }, suggestion.candidates.map((c, i) => D({ key: i, className: 'mw-item-card' }, [
      D({ key: 'h', className: 'mw-item-head' }, [
        h('input', { key: 'c', type: 'checkbox', checked: c.checked, onChange: e => toggleCandidate(i, e.target.checked) }),
        h('span', { key: 'i', className: 'mw-item-index' }, `候选 ${i + 1}`),
        c.missingFields?.length ? h(Badge, { key: 'm', tone: 'yellow' }, `待补：${c.missingFields.join('、')}`) : h(Badge, { key: 'm', tone: 'green' }, '字段完整'),
        h('span', { key: 's', className: 'mw-grow' }),
        h(Button, { key: 'del', size: 'sm', onClick: () => setSuggestion(prev => ({ ...prev, candidates: prev.candidates.filter((_, j) => j !== i) })) }, '不采用'),
      ]),
      D({ key: 'g', className: 'mw-grid3' }, ACTION_FIELD_KEYS.map(key => h('label', { key, className: 'mw-field' }, [
        h('span', { key: 'l', className: 'mw-field-title' }, ACTION_FIELD_LABELS[key]),
        key === 'plan' || key === 'standard'
          ? h('textarea', { className: 'mw-textarea', rows: 2, value: c[key] || '', onChange: e => updateCandidate(i, key, e.target.value) })
          : h('input', { className: 'mw-input', value: c[key] || '', onChange: e => updateCandidate(i, key, e.target.value) }),
      ]))),
      c.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, `来源：${c.sourceQuote}`) : null,
      c.confirmations?.length ? h('div', { key: 'cf', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `请确认：${c.confirmations.join('；')}`) : null,
    ]))) : h('div', { key: 'empty', className: 'mw-empty-inline' }, '没有可采用的整理建议。'),
  ]) : null

  function closeReview() { setSuggestion(prev => ({ ...prev, reviewing: false })) }
  function confirmReview() {
    updateMeeting(m => unlinkMissingMarks(m, suggestion.missing))
    // structureItem flushes the change before requesting any model input.
    void structureItem(suggestion.target)
  }
  return D({ ref: root, className: 'mw-action-editor' }, [
    suggestion.reviewing && h(Modal, { key: 'review', title: '核对失效的个人标注', onClose: closeReview,
      footer: [
        h(Button, { key: 'cancel', onClick: closeReview }, '取消'),
        h(Button, { key: 'confirm', tone: 'primary', onClick: confirmReview }, '解除关联并继续整理'),
      ] }, [
      D({ key: 'hint', className: 'mw-notice warn' }, '以下原句已找不到。请核对当前记录，确认其中没有改写后仍需保密的内容。如有，请取消并在会议记录中重新标记「需跟进」。'),
      ...suggestion.missing.map(a => D({ key: a.id, className: 'mw-quote' }, a.quote)),
      h('h3', { key: 'label' }, '当前会议记录'),
      h('pre', { key: 'record', className: 'mw-pre', style: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } }, meeting.record.plainText),
      D({ key: 'note', className: 'mw-small' }, '确认后将移除以上失效标注，保留会议原文、跟进事项和完成状态。保存并通过隐私检查后，仅发送当前事项的来源原文和会议日期给 AI。'),
    ]),
    D({ key: 'top', className: 'mw-row mw-row-wrap mw-action-tools' }, [
      Span({ key: 'c', className: 'mw-small mw-muted', role: 'status' },
        standalone ? `共 ${items.length} 条 · ${items.length - missingCount} 条信息完整` : `${items.length} 条行动事项`),
      standalone && firstGap && h(Button, { key: 'gap', size: 'sm', tone: 'ghost',
        onClick: () => reveal(firstGap.id, ACTION_FIELD_KEYS.find(k => !String(firstGap[k] || '').trim())) },
        h(Icon, { name: 'warning' }), `${missingCount} 条待补充`, h(Icon, { name: 'chevronRight', size: 13 })),
      Span({ key: 'g', className: 'mw-grow' }),
      standalone && items.length > 0 && h(Button, { key: 'toggle', size: 'sm', tone: 'ghost',
        onClick: () => setExpanded(new Set(allOpen ? [] : items.map(a => a.id))) }, allOpen ? '全部收起' : '全部展开'),
      !readOnly && h(Button, { key: 'add', size: 'sm', tone: standalone ? 'primary' : '', onClick: addBlank },
        h(Icon, { name: 'plus' }), standalone ? '新增事项' : '手动新增'),
    ]),
    suggestion.error ? h(Notice, { key: 'err', tone: 'error', style: { marginBottom: 6 } }, [
      D({ key: 'm' }, suggestion.missing?.length ? `有 ${suggestion.missing.length} 条个人标注找不到原句，尚未发送给 AI。` : `AI 整理失败：${suggestion.error}`),
      suggestion.missing?.length ? h(Button, { key: 'review', size: 'sm', onClick: () => setSuggestion(prev => ({ ...prev, reviewing: true })) }, '核对失效标注')
        : !suggestion.anchorError && h(Button, { key: 'retry', size: 'sm', onClick: () => structureItem(suggestion.target), style: { marginTop: 4 } }, '重试'),
    ]) : null,
    items.length ? items.map((a, i) => {
      const missing = actionMissing(a)
      const open = !standalone || expanded.has(a.id)
      const summary = [a.owner, a.department, a.deadline].filter(Boolean).join(' · ')
      return D({
        key: a.id, 'data-action': a.id, className: `mw-item-card mw-action-entry ${dragOverId === a.id ? 'mw-drop-target' : ''}`,
        onDragOver: dragId ? e => { e.preventDefault(); setDragOverId(a.id) } : undefined,
        onDragLeave: () => setDragOverId(prev => prev === a.id ? null : prev),
        onDrop: dragId ? e => { e.preventDefault(); reorderByDrag(dragId, a.id); setDragId(null); setDragOverId(null) } : undefined,
      }, [
        D({ key: 'h', className: 'mw-action-heading' },
          !readOnly && Span({ className: 'mw-drag-handle', draggable: true, title: '拖动排序',
            onDragStart: e => { setDragId(a.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', a.id) },
            onDragEnd: () => { setDragId(null); setDragOverId(null) } }, '⠿'),
          Span({ className: 'mw-action-number' }, i + 1),
          standalone && Btn({ type: 'button', className: 'mw-action-toggle', 'aria-expanded': open, onClick: () => toggle(a.id) },
            h(Icon, { name: open ? 'chevronDown' : 'chevronRight' }),
            Span({ className: 'mw-list-main' }, Span({ className: 'mw-list-title' }, a.desc || '未命名行动事项'),
              !open && summary && Span({ className: 'mw-list-sub' }, summary))),
          Span({ className: 'mw-field-status', title: missing.join('、') },
            h(Icon, { name: missing.length ? 'edit' : 'check', size: 13 }), missing.length ? `待补 ${missing.length} 项` : '信息完整'),
          !standalone && Span({ className: 'mw-grow' }),
          !readOnly && D({ className: 'mw-row mw-gap4' },
            h(IconButton, { icon: 'chevronUp', title: '上移', disabled: i === 0, onClick: () => move(i, -1) }),
            h(IconButton, { icon: 'chevronDown', title: '下移', disabled: i === items.length - 1, onClick: () => move(i, 1) }),
            h(IconButton, { icon: 'trash', title: '删除行动事项', onClick: () => {
              if (window.confirm('删除这条行动事项？原始会议记录不会被删除。')) remove(a.id)
            } }))),
        open && D({ key: 'fields', className: 'mw-action-fields' },
          ...ACTION_FIELD_KEYS.map(key => {
            const label = ACTION_FIELD_LABELS[key]
            const props = { className: key === 'plan' ? 'mw-textarea' : 'mw-input', 'data-field': key, 'data-position': 'action.' + a.id + '.' + key, 'aria-label': label,
              value: a[key] || '', readOnly, onChange: e => updateOne(a.id, { [key]: e.target.value }) }
            return Lbl({ key, className: 'mw-field' },
              Span({ className: 'mw-field-title' }, label, missing.includes(label) && Span({ className: 'mw-missing' }, '待补')),
              key === 'plan' ? TA({ ...props, rows: 2, placeholder: '写明具体步骤和交付内容' }) : Inp(props))
          })),
        open && a.sourceQuote && D({ key: 'source', className: 'mw-action-source' },
          h('details', { className: 'mw-grow' }, h('summary', null, '来源原文'), D({ className: 'mw-quote' }, a.sourceQuote)),
          onLocate && h(Button, { size: 'sm', tone: 'ghost', onClick: () => onLocate(a.sourceQuote, 0) }, '定位原文'),
          !readOnly && h(Button, { size: 'sm', tone: 'ghost', disabled: suggestion.loading, onClick: () => structureItem(a) },
            h(Icon, { name: 'sparkles' }), 'AI 整理此项')),
      ])
    }) : h(EmptyState, { key: 'empty', title: '暂无行动事项' }, '选中会议记录中的文字并标记为「行动」，或手动新增。'),
    suggestionModal,
  ])
}

function AnnotationsPanel({ meeting, updateMeeting, onLocate, notify }) {
  const annotations = meeting.annotations || []
  function update(id, patch) { updateMeeting(m => ({ ...m, annotations: m.annotations.map(a => a.id === id ? { ...a, ...patch, updatedAt: nowIso() } : a) })) }
  function remove(ann) {
    if (!window.confirm('移除这条标注？这不会删除原文，也不会自动删除已生成的行动事项或跟进事项。')) return
    updateMeeting(m => ({ ...m, annotations: m.annotations.filter(a => a.id !== ann.id) }))
  }
  const plain = meeting.record.plainText || ''
  return D({ className: 'mw-annotations' }, [
    D({ key: 'hint', className: 'mw-xs mw-muted', style: { marginBottom: 8, lineHeight: 1.65 } }, '生成正式纪要时，系统会在发送给 AI 前排除「不相关」的原文。需跟进事项可在跟进清单中管理。'),
    annotations.length ? annotations.map(ann => {
      const meta = ANN_META[ann.type] || ANN_META.highlight
      const source = plain.replace(/\s/g,'')
      const quote = ann.quote.replace(/\s/g,'')
      const found = !ann.orphaned && quote && source.includes(quote)
      const ambiguous = ['followup', 'irrelevant'].includes(ann.type) && found && source.indexOf(quote, source.indexOf(quote) + 1) >= 0
      return D({ key: ann.id, className: 'mw-item-card' }, [
        D({ key: 'h', className: 'mw-item-head' }, [
          h('span', { key: 'd', className: `mw-dot ${meta.tone}` }),
          h('select', { key: 't', className: 'mw-select', style: { width: 132, minHeight: 25, padding: '2px 6px', fontSize: 11 }, value: ann.type, onChange: e => {
            if (ann.type === 'irrelevant' && !window.confirm('更改后这段原文可能进入正式纪要，确认继续？')) return
            update(ann.id, { type: e.target.value })
          } }, Object.entries(ANN_META).map(([k, v]) => h('option', { key: k, value: k }, v.label))),
          (!found || ambiguous) ? h(Badge, { key: 'o', tone: 'yellow' }, ambiguous ? '原文重复，请重新标注完整句子' : '原文未定位') : null,
          h('span', { key: 'sp', className: 'mw-grow' }),
          h(IconButton, { key: 'loc', icon: 'eye', title: '定位原文', onClick: () => onLocate && onLocate(ann.quote, ann.start || 0) }),
          h(IconButton, { key: 'x', icon: 'trash', title: '移除标注', onClick: () => remove(ann) }),
        ]),
        h('div', { key: 'q', className: 'mw-quote' }, ann.quote),
      ])
    }) : h(EmptyState, { title: '尚无会议标注' }, '在会议记录中选中文字，使用浮动条或 Alt/Option + 1–4 快速标注。')
  ])
}
