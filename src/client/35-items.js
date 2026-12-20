function actionMissing(a) {
  return ACTION_FIELD_KEYS.filter(k => !String(a[k] || '').trim()).map(k => ACTION_FIELD_LABELS[k])
}

function ActionItemsEditor({ meeting, updateMeeting, workspace, compact = false, onLocate, notify, onFlush, readOnly = false }) {
  const [extract, setExtract] = useState({ loading: false, result: null, candidates: [], error: '' })
  const [dragId, setDragId] = useState(null)
  const [dragOverId, setDragOverId] = useState(null)
  const items = [...(meeting.actionItems || [])].sort((a, b) => (a.order || 0) - (b.order || 0))
  const missingCount = items.filter(a => actionMissing(a).length).length

  function updateOne(id, patch) {
    updateMeeting(m => ({ ...m, actionItems: m.actionItems.map(a => a.id === id ? { ...a, ...patch, updatedAt: nowIso() } : a) }))
  }
  function addBlank() {
    updateMeeting(m => ({ ...m, actionItems: [...m.actionItems, {
      id: uid('action'), desc: '', plan: '', standard: '', deadline: '', owner: '', department: '',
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
  async function runExtract(target = null) {
    if (!items.includes(target)) target = null
    if (extract.loading) return
    setExtract({ loading: true, result: null, candidates: [], error: '' })
    try {
      await onFlush?.()
      const result = await mwApi(target ? 'ai.structure-action' : 'ai.extract-actions', { id: meeting.id, actionId:target?.id })
      if (target) result.target = target
      setExtract({ loading: false, result, candidates: result.items.map(item => ({ ...item, checked: true })), error: '' })
    } catch (error) {
      setExtract({ loading: false, result: null, candidates: [], error: errorMessage(error) })
    }
  }
  function updateCandidate(index, key, value) {
    setExtract(prev => ({ ...prev, candidates: prev.candidates.map((c, i) => i === index ? { ...c, [key]: value } : c) }))
  }
  function toggleCandidate(index, checked) {
    setExtract(prev => ({ ...prev, candidates: prev.candidates.map((c, i) => i === index ? { ...c, checked } : c) }))
  }
  function confirmCandidates() {
    const picked = extract.candidates.filter(c => c.checked && (c.desc || '').trim())
    if (!picked.length) { notify?.('请至少勾选一条行动事项。'); return }
    const target = extract.result?.target
    if (target) {
      if (picked.length !== 1) return notify?.('请选择一条建议。')
      if (items.find(a=>a.id===target.id)?.updatedAt !== target.updatedAt) return notify?.('原事项已更新，请重新整理。')
      const patch = {}
      for (const key of ACTION_FIELD_KEYS) {
        if (!target[key] || (key==='desc' && target.desc === target.sourceQuote.replace(/\s+/g,' ').trim()))
          patch[key] = picked[0][key] || target[key]
      }
      updateOne(target.id,patch)
      setExtract({loading:false,result:null,candidates:[],error:''})
      return notify?.('已采用建议，手动填写的字段已保留。')
    }
    let added = 0
    updateMeeting(m => {
      const list = [...m.actionItems]
      const existing = new Set(list.map(a => String(a.desc || '').replace(/\s+/g, '').toLowerCase()).filter(Boolean))
      let order = list.reduce((max, a) => Math.max(max, a.order || 0), -1) + 1
      for (const c of picked) {
        const norm = String(c.desc || '').replace(/\s+/g, '').toLowerCase()
        if (existing.has(norm)) continue
        existing.add(norm)
        list.push({
          id: uid('action'), desc: c.desc || '', plan: c.plan || '', standard: c.standard || '',
          deadline: c.deadline || '', owner: c.owner || '', department: c.department || '',
          sourceAnnotationId: null, sourceQuote: c.sourceQuote || '', order: order++, createdAt: nowIso(), updatedAt: nowIso(),
        })
        added++
      }
      return { ...m, actionItems: list }
    })
    setExtract({ loading: false, result: null, candidates: [], error: '' })
    notify?.(`已加入 ${added} 条 AI 提取的行动事项。所有字段仍可继续修改。`)
  }
  const ExtractingModal = extract.result ? h(Modal, {
    title: extract.result.target ? '整理此项 · 仅补空字段和原始描述' : 'AI 提取的行动事项 — 请确认', width: 920, onClose: () => setExtract(prev => ({ ...prev, result: null, candidates: [] })),
    footer: [
      h(Button, { key: 'cancel', onClick: () => setExtract(prev => ({ ...prev, result: null, candidates: [] })) }, '取消，不添加'),
      h(Button, { key: 'add', tone: 'primary', onClick: confirmCandidates }, extract.result.target ? '采用所选建议' : `添加已勾选的 ${extract.candidates.filter(c => c.checked).length} 条`),
    ],
  }, [
    D({ key: 'warn', className: 'mw-notice warn', style: { marginBottom: 8 } }, [
      ...(extract.result.warnings || []).map((w, i) => h('div', { key: i }, w)),
      extract.result.duplicates?.length ? h('div', { key: 'd' }, `已自动排除 ${extract.result.duplicates.length} 条与现有行动事项重复的结果。`) : null,
    ]),
    extract.candidates.length ? D({ key: 'list' }, extract.candidates.map((c, i) => D({ key: i, className: 'mw-item-card' }, [
      D({ key: 'h', className: 'mw-item-head' }, [
        h('input', { key: 'c', type: 'checkbox', checked: c.checked, onChange: e => toggleCandidate(i, e.target.checked) }),
        h('span', { key: 'i', className: 'mw-item-index' }, `候选 ${i + 1}`),
        c.missingFields?.length ? h(Badge, { key: 'm', tone: 'yellow' }, `待补：${c.missingFields.join('、')}`) : h(Badge, { key: 'm', tone: 'green' }, '字段完整'),
        h('span', { key: 's', className: 'mw-grow' }),
        h(Button, { key: 'del', size: 'sm', onClick: () => setExtract(prev => ({ ...prev, candidates: prev.candidates.filter((_, j) => j !== i) })) }, '不采用'),
      ]),
      D({ key: 'g', className: 'mw-grid3' }, ACTION_FIELD_KEYS.map(key => h('label', { key, className: 'mw-field' }, [
        h('span', { key: 'l', className: 'mw-field-title' }, ACTION_FIELD_LABELS[key]),
        key === 'plan' || key === 'standard'
          ? h('textarea', { className: 'mw-textarea', rows: 2, value: c[key] || '', onChange: e => updateCandidate(i, key, e.target.value) })
          : h('input', { className: 'mw-input', value: c[key] || '', onChange: e => updateCandidate(i, key, e.target.value) }),
      ]))),
      c.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, `来源：${c.sourceQuote}`) : null,
      c.confirmations?.length ? h('div', { key: 'cf', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `请确认：${c.confirmations.join('；')}`) : null,
    ]))) : h('div', { key: 'empty', className: 'mw-empty-inline' }, '没有发现需要新增的、与现有事项不重复的行动事项。'),
  ]) : null

  return D({ className: 'mw-action-editor' }, [
    D({ key: 'top', className: 'mw-row mw-row-wrap', style: { marginBottom: 6 } }, [
      h('span', { key: 'c', className: 'mw-xs mw-muted' }, `${items.length} 条行动事项${missingCount ? ` · ${missingCount} 条有缺失字段` : ''}`),
      h('span', { key: 'g', className: 'mw-grow' }),
      !readOnly ? h(Button, { key: 'extract', size: 'sm', onClick: runExtract, busy: extract.loading, title: 'AI 只从正式记录中提取候选，不直接写入，须由你确认' }, [h(Icon, { key: 'i', name: 'sparkles', size: 12 }), extract.loading ? '识别中…' : 'AI 提取']) : null,
      !readOnly ? h(Button, { key: 'add', size: 'sm', onClick: addBlank }, '+ 手动新增') : null,
    ]),
    extract.error ? h(Notice, { key: 'err', tone: 'error', style: { marginBottom: 6 } }, [
      D({ key: 'm' }, `AI 提取失败：${extract.error}`),
      h(Button, { key: 'retry', size: 'sm', onClick: runExtract, style: { marginTop: 4 } }, '重试'),
    ]) : null,
    items.length ? items.map((a, i) => {
      const missing = actionMissing(a)
      return D({
        key: a.id, className: `mw-item-card ${dragOverId === a.id ? 'mw-drop-target' : ''}`,
        onDragOver: !readOnly ? e => { e.preventDefault(); setDragOverId(a.id) } : undefined,
        onDragLeave: !readOnly ? () => setDragOverId(prev => prev === a.id ? null : prev) : undefined,
        onDrop: !readOnly ? e => { e.preventDefault(); reorderByDrag(dragId, a.id); setDragId(null); setDragOverId(null) } : undefined,
      }, [
        D({ key: 'h', className: 'mw-item-head' }, [
          !readOnly ? h('span', { key: 'dh', className: 'mw-drag-handle', draggable: true, title: '拖动调整顺序', onDragStart: e => { setDragId(a.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', a.id) }, onDragEnd: () => { setDragId(null); setDragOverId(null) } }, '⠿') : null,
          h('span', { key: 'i', className: 'mw-item-index' }, String(i + 1)),
          missing.length ? h(Badge, { key: 'm', tone: 'yellow' }, `缺：${missing.join('、')}`) : h(Badge, { key: 'm', tone: 'green' }, '六字段完整'),
          h('span', { key: 'sp', className: 'mw-grow' }),
          !readOnly && a.sourceQuote ? h(Button,{key:'structure',size:'sm',disabled:extract.loading,onClick:()=>runExtract(a)},'AI 整理此项') : null,
          !readOnly ? h(IconButton, { key: 'up', icon: 'chevronLeft', size: 12, title: '上移', disabled: i === 0, onClick: () => move(i, -1) }) : null,
          !readOnly ? h(IconButton, { key: 'dn', icon: 'chevronRight', size: 12, title: '下移', disabled: i === items.length - 1, onClick: () => move(i, 1) }) : null,
          !readOnly ? h(IconButton, { key: 'del', icon: 'trash', size: 13, title: '删除行动事项', onClick: () => { if (window.confirm('删除这条行动事项？原始会议记录不会被删除。')) remove(a.id) } }) : null,
        ]),
        D({ key: 'fields', className: 'mw-action-fields' }, [
          D({ key: 'top', className: 'mw-action-top-grid', style: { gridTemplateColumns: compact ? 'minmax(0, 1fr)' : 'minmax(0, .8fr) minmax(0, 1.4fr)' } }, [
            h('label', { key: 'desc', className: 'mw-field' }, [
              h('span', { key: 'l', className: 'mw-compact-label' }, `事项描述${missing.includes(ACTION_FIELD_LABELS.desc) ? ' · 待补' : ''}`),
              h('input', { key: 'i', className: 'mw-input', value: a.desc || '', readOnly, onChange: e => updateOne(a.id, { desc: e.target.value }) }),
            ]),
            h('label', { key: 'plan', className: 'mw-field' }, [
              h('span', { key: 'l', className: 'mw-compact-label' }, `行动计划${missing.includes(ACTION_FIELD_LABELS.plan) ? ' · 待补' : ''}`),
              h('textarea', {
                key: 'i', className: 'mw-textarea mw-action-plan', value: a.plan || '', readOnly,
                rows: Math.max(1, Math.min(4, Math.ceil((a.plan || '').length / (compact ? 26 : 65)))),
                placeholder: '可填写几十个字的行动计划…', onChange: e => updateOne(a.id, { plan: e.target.value }),
              }),
            ]),
          ]),
          D({ key: 'short', className: 'mw-action-short-grid', style: { gridTemplateColumns: compact ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1.45fr) minmax(86px, .85fr) minmax(72px, .7fr) minmax(102px, 1fr)' } },
            ['standard', 'deadline', 'owner', 'department'].map(key =>
              h('label', { key, className: 'mw-field' }, [
                h('span', { key: 'l', className: 'mw-compact-label' }, `${ACTION_FIELD_LABELS[key]}${missing.includes(ACTION_FIELD_LABELS[key]) ? ' · 待补' : ''}`),
                h('input', { key: 'i', className: 'mw-input', value: a[key] || '', readOnly, onChange: e => updateOne(a.id, { [key]: e.target.value }) }),
              ]))),
        ]),
        a.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, [
          `来源原文：${clipText(a.sourceQuote, compact ? 120 : 260)}`,
          onLocate ? h('button', { key: 'l', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', style: { marginLeft: 4 }, onClick: () => onLocate(a.sourceQuote, 0) }, '定位原文') : null,
        ]) : null,
      ])
    }) : h(EmptyState, { title: '尚无行动事项' }, '可在会议记录中选中文字后点击「行动事项」，也可以手动新增，或让 AI 提取候选后再确认。'),
    ExtractingModal,
  ])
}

function FollowUpFields({ follow, categories, onChange, showDetail = true, onGenerated, meeting, compact = false }) {
  const cat = categories.find(c => c.id === follow.categoryId)
  const isMeetingCategory = cat && cat.name === '会议安排'
  return D({ className: compact ? '' : 'mw-item-card' }, [
    D({ key: 't', className: 'mw-field' }, [
      h('span', { key: 'l', className: 'mw-compact-label' }, '跟进事项标题'),
      h('input', { key: 'i', className: 'mw-input', value: follow.title || '', placeholder: '例如：安排产品专题讨论会', onChange: e => onChange({ title: e.target.value }) }),
    ]),
    D({ key: 'meta', className: 'mw-grid2', style: { marginTop: 5 } }, [
      h('label', { key: 'cat', className: 'mw-field' }, [
        h('span', { key: 'l', className: 'mw-compact-label' }, '分类'),
        h('select', { key: 's', className: 'mw-select', value: follow.categoryId || 'cat-other', onChange: e => onChange({ categoryId: e.target.value }) }, categories.map(c => h('option', { key: c.id, value: c.id }, c.name))),
      ]),
      h('label', { key: 'rem', className: 'mw-field' }, [
        h('span', { key: 'l', className: 'mw-compact-label' }, '提醒时间'),
        h('input', { key: 'i', className: 'mw-input', type: 'datetime-local', value: follow.remindAt || '', onChange: e => onChange({ remindAt: e.target.value }) }),
      ]),
    ]),
    showDetail ? h('label', { key: 'd', className: 'mw-field', style: { marginTop: 5 } }, [
      h('span', { key: 'l', className: 'mw-compact-label' }, '详细说明'),
      h('textarea', { key: 'i', className: 'mw-textarea', rows: compact ? 2 : 3, value: follow.detail || '', onChange: e => onChange({ detail: e.target.value }) }),
    ]) : null,
    follow.completed ? h('label', { key: 'r', className: 'mw-field', style: { marginTop: 5 } }, [
      h('span', { key: 'l', className: 'mw-compact-label' }, '处理结果 / 备注'),
      h('textarea', { key: 'i', className: 'mw-textarea', rows: 2, value: follow.result || '', onChange: e => onChange({ result: e.target.value }) }),
    ]) : null,
    onGenerated ? h('div', { key: 'ai', className: 'mw-row', style: { marginTop: 5 } }, [
      h(Button, { key: 'a', size: 'sm', onClick: onGenerated, busy: false }, [h(Icon, { key: 'i', name: 'sparkles', size: 12 }), 'AI 完善建议']),
      isMeetingCategory ? h('span', { key: 'h', className: 'mw-xs mw-muted' }, '「会议安排」类事项可一键创建会议草稿') : null,
    ]) : null,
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
    D({ key: 'hint', className: 'mw-xs mw-muted', style: { marginBottom: 8, lineHeight: 1.65 } }, '标注只保留行动、跟进和重点。蓝色“行动”、黄色“重点”会进入整理参考；橙色“需跟进”在程序侧不进入 AI 输入，也不导出 Word。'),
    annotations.length ? annotations.map(ann => {
      const meta = ANN_META[ann.type] || ANN_META.highlight
      const source = plain.replace(/\s/g,'')
      const quote = ann.quote.replace(/\s/g,'')
      const found = !ann.orphaned && quote && source.includes(quote)
      const ambiguous = ann.type==='followup' && found && source.indexOf(quote)!==source.lastIndexOf(quote)
      return D({ key: ann.id, className: 'mw-item-card' }, [
        D({ key: 'h', className: 'mw-item-head' }, [
          h('span', { key: 'd', className: `mw-dot ${meta.tone}` }),
          h('select', { key: 't', className: 'mw-select', style: { width: 132, minHeight: 25, padding: '2px 6px', fontSize: 11 }, value: ann.type, onChange: e => {
            if (ann.type === 'followup' && !window.confirm('更改后这段原文可能进入正式纪要，确认继续？')) return
            update(ann.id, { type: e.target.value })
          } }, Object.entries(ANN_META).map(([k, v]) => h('option', { key: k, value: k }, v.label))),
          (!found || ambiguous) ? h(Badge, { key: 'o', tone: 'yellow' }, ambiguous ? '原文重复，请重新标注完整句子' : '原文未定位') : null,
          h('span', { key: 'sp', className: 'mw-grow' }),
          h(IconButton, { key: 'loc', icon: 'eye', title: '定位原文', onClick: () => onLocate && onLocate(ann.quote, ann.start || 0) }),
          h(IconButton, { key: 'x', icon: 'trash', title: '移除标注', onClick: () => remove(ann) }),
        ]),
        h('div', { key: 'q', className: 'mw-quote' }, ann.quote),
      ])
    }) : h(EmptyState, { title: '尚无会议标注' }, '在会议记录中选中文字，使用浮动条或 Alt/Option + 1–3 快速标注。')
  ])
}
