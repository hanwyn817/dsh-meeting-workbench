function formatChineseMeetingTime(meeting) {
  const date = meeting.date || ''
  if (!date) return meeting.startTime || ''
  const [y, m, d] = date.split('-').map(Number)
  const wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][new Date(y, m - 1, d).getDay()]
  const time = meeting.startTime && meeting.endTime ? ` ${meeting.startTime}-${meeting.endTime}` : meeting.startTime ? ` ${meeting.startTime}` : ''
  return `${y}年${m}月${d}日 ${wd}${time}`
}

function minutesPublicationDefaults(workspace, existing = {}) {
  const d = workspace.settings.defaultPublication || {}
  const has = key => existing && Object.prototype.hasOwnProperty.call(existing, key)
  return {
    主送: existing?.主送 || d.to || '与会人员',
    抄送: has('抄送') ? existing.抄送 || '' : (d.cc || ''),
    密级: existing?.密级 || d.classification || '机密',
    发布部门: existing?.发布部门 || d.department || '总裁办',
    发布日期: existing?.发布日期 || localDateStr().replaceAll('-', '.'),
    记录人: existing?.记录人 || d.recorder || '',
    签发人: existing?.签发人 || d.signer || '',
  }
}

function defaultMinutesData(meeting, workspace) {
  return {
    会议名称: meeting.title || '',
    会议时间: formatChineseMeetingTime(meeting),
    会议地点: meeting.location || '',
    会议主题: meeting.theme || '',
    参会人员: meetingParticipantLines(meeting, workspace),
    决议概述: '',
    会议决议: [{ 议题: '会议议题', 条目: [''] }],
    ...minutesPublicationDefaults(workspace),
  }
}

function cloneMinutesData(data) {
  return data ? JSON.parse(JSON.stringify(data)) : data
}

function minutesCompareText(data,actions) {
  if (!data) return ''
  const lines = []
  lines.push('时间：'+data.会议时间,'地点：'+data.会议地点)
  lines.push(`会议名称：${data.会议名称 || ''}`)
  lines.push(`会议决议：${data.决议概述 || ''}`)
  for (const [i, group] of (data.会议决议 || []).entries()) {
    lines.push(`${cnNum(i + 1)}、${group.议题 || '（未填写议题）'}`)
    for (const [j, item] of (group.条目 || []).entries()) lines.push(`${j + 1}. ${item || ''}`)
  }
  lines.push('会议主题：'+data.会议主题,'参会人员：'+(data.参会人员||[]).join('、'))
  lines.push('主送：'+data.主送+'　抄送：'+data.抄送, '密级：'+data.密级+'　发布：'+data.发布部门+' '+data.发布日期,
    '记录：'+data.记录人+'　签发：'+data.签发人)
  if (actions) for (const a of actions) lines.push('行动事项 · '+ACTION_FIELD_KEYS.map(k=>a[k]).filter(Boolean).join(' / '))
  return lines.join('\n')
}

function MinutesPreview({ data, meeting }) {
  if (!data) return h('div', { className: 'mw-empty-inline' }, '尚无纪要内容。')
  return D({ className: 'mw-paper' }, [
    h('h2', { key: 'title', style: { textAlign: 'center', margin: '4px 0 18px', fontSize: 21 } }, data.会议名称 || meeting.title || '未命名会议'),
    D({ key: 'facts', className: 'mw-pre', style: { lineHeight: 2, marginBottom: 12 } }, [
      `会议时间：${data.会议时间 || '—'}`,
      `会议地点：${data.会议地点 || '—'}`,
      `会议主题：${data.会议主题 || '—'}`,
      `参会人员：${(data.参会人员 || []).join('\n          ') || '—'}`,
    ]),
    D({ key: 'content', className: 'mw-pre', style: { lineHeight: 1.9, marginBottom: 14 } }, [
      data.决议概述 || '',
      ...(data.会议决议 || []).flatMap((group, i) => [
        `${cnNum(i + 1)}、${group.议题 || ''}`,
        ...(group.条目 || []).map((item, j) => `    ${j + 1}. ${item || ''}`),
      ]),
    ]),
    D({ key: 'action-title', style: { fontWeight: 650, margin: '12px 0 5px' } }, '行动事项'),
    (meeting.actionItems || []).length ? D({ key: 'action-table', style: { overflowX: 'auto' } }, h('table', { className: 'mw-table' }, [
      h('thead', { key: 'h' }, h('tr', null, ['事项描述', '行动计划', '检查标准', '计划时间', '责任人', '责任部门'].map(t => h('th', { key: t }, t)))),
      h('tbody', { key: 'b' }, meeting.actionItems.map((a, i) => h('tr', { key: a.id || i }, [a.desc, a.plan, a.standard, a.deadline, a.owner, a.department].map((v, j) => h('td', { key: j }, v || '—'))))),
    ])) : D({ key: 'no-action', className: 'mw-empty-inline' }, '无行动事项（Word 模板将保留一行占位内容）。'),
    D({ key: 'pub', className: 'mw-pre', style: { marginTop: 14, lineHeight: 1.9, color: 'var(--dsw-alias-label-secondary)' } }, [
      `主送：${data.主送 || '—'}    抄送：${data.抄送 || '—'}    密级：${data.密级 || '—'}`,
      `发布部门：${data.发布部门 || '—'}    发布日期：${data.发布日期 || '—'}`,
      `记录人：${data.记录人 || '—'}    审核/签发人：${data.签发人 || '—'}`,
    ]),
  ])
}

function MinutesVersionModal({ meeting, workspace, updateMeeting, onClose, notify }) {
  const [selectedId, setSelectedId] = useState('')
  const versions = meeting.minutes.versions || []
  const selected = versions.find(v => v.id === selectedId)
  function restore() {
    if (!selected) return
    if (!window.confirm(`恢复这个纪要历史版本？${selected.actions ? '行动事项也会一起恢复。' : '旧版本未记录行动事项，将保留当前事项。'}\n当前纪要会先保存为一个新的历史版本，不会丢失。`)) return
    const now = nowIso()
    updateMeeting(m => ({
      ...m, actionItems:selected.actions ? cloneMinutesData(selected.actions) : m.actionItems,
      status: m.status === 'archived' ? m.status : 'draft',
      minutes: {
        ...m.minutes, templateId:selected.templateId || '', sourceStamp:'', data: cloneMinutesData(selected.data), updatedAt: now, finalizedAt: null,
        versions: [...m.minutes.versions, {
          id: uid('minutes-version'), at: now, kind: 'restore', label: '恢复版本前自动保存',
          ...archiveFields(m,workspace),
        }],
      },
    }))
    onClose && onClose()
    notify?.('已恢复选中的纪要版本。原纪要版本仍保留在历史中。')
  }
  return h(Modal, {
    title: '正式纪要历史版本', width: 960, onClose,
    footer: [
      h(Button, { key: 'save', onClick: () => {
        const now = nowIso()
        updateMeeting(m => ({ ...m, minutes: { ...m.minutes, versions: [...m.minutes.versions, { id: uid('minutes-version'), at: now, kind: 'manual', label: '手动保存版本', ...archiveFields(m,workspace) }] } }))
        notify?.('已保存当前纪要为历史版本。')
      } }, '保存当前为版本'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      selected ? h(Button, { key: 'restore', tone: 'primary', onClick: restore }, '恢复此版本') : null,
    ],
  }, [
    D({ key: 'body', className: 'mw-grid2', style: { gridTemplateColumns: 'minmax(220px,.66fr) minmax(0,1.34fr)' } }, [
      D({ key: 'list', className: 'mw-panel', style: { maxHeight: 460, overflow: 'auto' } }, versions.length ? [...versions].reverse().map(v => D({ key: v.id, className: 'mw-list-row', style: { cursor: 'pointer', background: selectedId === v.id ? 'var(--dsw-alias-bg-layer-2)' : undefined }, onClick: () => setSelectedId(v.id) }, [
        h(Icon, { key: 'i', name: 'clock', size: 13 }),
        D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-sub', style: { color: 'var(--dsw-alias-label-primary)' } }, fmtDateTime(v.at)), D({ key: 's', className: 'mw-list-sub' }, `${v.kind === 'final' ? '已定稿' : v.kind === 'ai' ? 'AI 生成' : v.kind === 'restore' ? '恢复前自动保存' : '草稿'}${v.label ? ' · ' + v.label : ''}`)]),
      ])) : h('div', { key: 'e', className: 'mw-empty-inline', style: { padding: 16 } }, '尚无纪要版本。')),
      D({ key: 'preview', style: { maxHeight: 460, overflow: 'auto' } }, selected ? D({ className: 'mw-grid2' }, [
        D({ key: 'old', className: 'mw-panel mw-panel-pad' }, [h('div', { key: 't', className: 'mw-xs mw-muted', style: { marginBottom: 5 } }, '选中版本'), h('pre', { key: 'p', className: 'mw-pre' }, minutesCompareText(selected.data,selected.actions))]),
        D({ key: 'new', className: 'mw-panel mw-panel-pad' }, [h('div', { key: 't', className: 'mw-xs mw-muted', style: { marginBottom: 5 } }, '当前版本'), h('pre', { key: 'p', className: 'mw-pre' }, minutesCompareText(meeting.minutes.data,meeting.actionItems))]),
      ]) : h('div', { key: 'e', className: 'mw-empty-inline' }, '选择一个版本，与当前内容对照。')),
    ]),
  ])
}

function ExportDialog({ meeting, workspace, onClose, onFlush, onExported, notify }) {
  const [precheck, setPrecheck] = useState(null)
  const [error, setError] = useState('')
  const [ack, setAck] = useState(false)
  const [fileName, setFileName] = useState(`${(meeting.date || '').replaceAll('-', '') || '会议'}_${(meeting.title || '未命名会议')}_会议纪要.docx`)
  const [dir, setDir] = useState(workspace.settings.exportDir || '')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        await onFlush?.()
        const value = await mwApi('export.precheck', { id: meeting.id })
        if (active) setPrecheck(value)
      } catch (e) { if (active) setError(errorMessage(e)) }
    })()
    return () => { active = false }
  }, [meeting.id])
  async function choose() {
    try {
      const picked = await runtimeCtx.uiWorkspace?.pickDirectory?.()
      if (picked) setDir(picked)
    } catch (e) { notify?.('无法打开文件夹选择器：' + errorMessage(e)) }
  }
  async function doExport() {
    setBusy(true); setError('')
    try {
      const expectedRev = await onFlush?.()
      const value = await mwApi('export.word', { id: meeting.id, fileName, dir, expectedRevision:expectedRev })
      setResult(value)
      onExported?.(value)
      notify?.(`Word 已导出：${value.record.fileName}`)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy(false) }
  }
  async function open(action) {
    try { await mwApi('export.open', { id: meeting.id, exportId: result.record.id, action }); notify?.(action === 'reveal' ? '已在文件夹中显示导出文件。' : '已调用系统默认程序打开导出文件。') }
    catch (e) { notify?.('打开失败：' + errorMessage(e)) }
  }
  const errors = precheck?.errors || []
  const warnings = precheck?.warnings || []
  const canExport = precheck && precheck.ok && (warnings.length === 0 || ack) && !busy
  return h(Modal, {
    title: result ? 'Word 导出完成' : '导出 Word 文档', width: 760, onClose,
    footer: result ? [
      h(Button, { key: 'again', onClick: () => { setResult(null); setAck(false) } }, '再次导出'),
      h(Button, { key: 'open', onClick: () => open('open') }, [h(Icon, { key: 'i', name: 'eye', size: 13 }), '打开文件']),
      h(Button, { key: 'folder', onClick: () => open('reveal') }, [h(Icon, { key: 'i', name: 'folder', size: 13 }), '打开所在目录']),
      h(Button, { key: 'close', tone: 'primary', onClick: onClose }, '关闭'),
    ] : [
      h(Button, { key: 'close', onClick: onClose }, '取消'),
      h(Button, { key: 'export', tone: 'primary', onClick: doExport, disabled: !canExport, busy }, [h(Icon, { key: 'i', name: 'download', size: 13 }), '导出 Word']),
    ],
  }, result ? [
    D({ key: 'ok', className: 'mw-notice', style: { marginBottom: 10 } }, [
      h('div', { key: 't', className: 'mw-bold' }, '原生 .docx 已生成'),
      h('div', { key: 'p', className: 'mw-mono', style: { marginTop: 4 } }, result.path),
      result.renamed ? h('div', { key: 'r', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, '同名文件已存在，为免覆盖已自动另存为新文件名。') : null,
    ]),
    D({ key: 'meta', className: 'mw-small' }, `模板：${result.record.templateName || workspace.settings.templateId} · ${(result.record.bytes / 1024).toFixed(1)} KB`),
    D({ key: 'check', style: { marginTop: 8 } }, result.precheck?.warnings?.length ? h(Notice, { tone: 'warn' }, `导出时仍有 ${result.precheck.warnings.length} 条提醒：${result.precheck.warnings.map(w => w.message).join('；')}`) : null),
    D({ key: 'hist', className: 'mw-section' }, [
      D({ key: 'h', className: 'mw-section-title' }, '历史导出版本'),
      (meeting.exports || []).length ? D({ key: 'l', className: 'mw-panel mw-list', style: { maxHeight: 180, overflow: 'auto' } }, meeting.exports.slice(0, 10).map(x => D({ key: x.id, className: 'mw-list-row' }, [
        D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-title', style: { fontSize: 12 } }, x.fileName), D({ key: 's', className: 'mw-list-sub' }, `${fmtDateTime(x.at)} · ${x.templateName || ''}`)]),
        h(Button, { key: 'o', size: 'sm', onClick: async () => { try { await mwApi('export.open', { id: meeting.id, exportId: x.id, action: 'open' }) } catch (e) { notify?.(errorMessage(e)) } } }, '打开'),
        h(Button, { key: 'r', size: 'sm', onClick: async () => { try { await mwApi('export.open', { id: meeting.id, exportId: x.id, action: 'reveal' }) } catch (e) { notify?.(errorMessage(e)) } } }, '目录'),
      ]))) : null,
    ]),
  ] : [
    error ? h(Notice, { key: 'err', tone: 'error', style: { marginBottom: 10 } }, error) : null,
    !precheck && !error ? D({ key: 'loading', className: 'mw-row' }, [h(Spinner, { key: 's' }), '正在检查会议基本信息、待核实内容、行动事项和 Word 模板…']) : null,
    precheck ? D({ key: 'check' }, [
      precheck.errors.length ? D({ key: 'e', className: 'mw-notice error', style: { marginBottom: 8 } }, [
        h('div', { key: 't', className: 'mw-bold' }, '必须先处理以下错误'),
        ...precheck.errors.map((x, i) => h('div', { key: i }, '• ' + x.message)),
      ]) : h(Notice, { key: 'eok', style: { marginBottom: 8 } }, '未发现阻塞导出的错误。模板标记、结构字段和隐私隔离检查将在实际生成时再次验证。'),
      precheck.warnings.length ? D({ key: 'w', className: 'mw-notice warn', style: { marginBottom: 8 } }, [
        h('div', { key: 't', className: 'mw-bold' }, `导出前提醒（${precheck.warnings.length}）`),
        ...precheck.warnings.map((x, i) => h('div', { key: i }, '• ' + x.message)),
        h('label', { key: 'a', className: 'mw-check-row', style: { marginTop: 8 } }, [h('input', { type: 'checkbox', checked: ack, onChange: e => setAck(e.target.checked) }), '我已核对以上内容，确认对本次会议确实不适用或愿意暂留空。']),
      ]) : null,
    ]) : null,
    D({ key: 'dest', className: 'mw-grid2', style: { marginTop: 12 } }, [
      h(Field, { key: 'name', label: '文件名称', hint: '无需填写 .docx 时会自动补上；默认文件名：日期_会议名称_会议纪要.docx' }, h('input', { className: 'mw-input', value: fileName, onChange: e => setFileName(e.target.value) })),
      h(Field, { key: 'dir', label: '保存文件夹', hint: '同名文件不会覆盖；会自动另存为带序号的副本。' }, D({ className: 'mw-row' }, [h('input', { key: 'i', className: 'mw-input', value: dir, onChange: e => setDir(e.target.value) }), h(Button, { key: 'b', onClick: choose }, '选择…')])),
    ]),
    D({ key: 'note', className: 'mw-xs mw-muted', style: { marginTop: 10, lineHeight: 1.7 } }, '会严格使用当前模板；个人跟进事项不会进入导出数据。导出不会覆盖已有文件。'),
  ])
}

function MinutesRewriteDialog({ rewrite, onClose, onApply, onFlush, notify }) {
  const [mode, setMode] = useState(rewrite.mode || 'polish')
  const [instruction, setInstruction] = useState(rewrite.instruction || '')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  async function run() {
    setLoading(true); setError('')
    try {
      await onFlush?.()
      const value = await mwApi('ai.rewrite', { id:rewrite.meetingId, text: rewrite.text, mode, instruction })
      if (rewrite.target==='group' && value.text.trim().split(/\n+/).length !== rewrite.text.trim().split(/\n+/).length)
        throw new Error('返回条目数有变化，请重试或逐条修改。')
      setResult(value.text)
    } catch (e) { setError(errorMessage(e)) } finally { setLoading(false) }
  }
  return h(Modal, {
    title: `AI 局部修改 · ${rewrite.label || '选中段落'}`, width: 860, onClose,
    footer: [
      h(Button, { key: 'cancel', onClick: onClose }, '取消'),
      result ? h(Button, { key: 'apply', tone: 'primary', onClick: () => { onApply(result); onClose() } }, '应用修改') : h(Button, { key: 'run', tone: 'primary', onClick: run, busy: loading }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), '生成修改建议']),
    ],
  }, [
    error ? h(Notice, { key: 'e', tone: 'error', style: { marginBottom: 8 } }, error) : null,
    D({ key: 'modes', className: 'mw-row mw-row-wrap', style: { marginBottom: 8 } }, [
      ...[['polish', '润色'], ['concise', '精简'], ['formal', '正式公文表述']].map(([m, label]) => h(Button, { key: m, size: 'sm', tone: mode === m ? 'primary' : '', onClick: () => { setMode(m); setResult('') } }, label)),
      mode === 'custom' ? null : h(Button, { key: 'custom', size: 'sm', tone: mode === 'custom' ? 'primary' : '', onClick: () => { setMode('custom'); setResult('') } }, '自定义要求'),
    ]),
    mode === 'custom' ? h('input', { key: 'ins', className: 'mw-input', value: instruction, placeholder: '例如：合并重复意思，语气更克制，不改变事实与决策力度', onChange: e => setInstruction(e.target.value), style: { marginBottom: 8 } }) : null,
    D({ key: 'cols', className: 'mw-grid2' }, [
      h(Field, { key: 'old', label: '修改前' }, h('div', { className: 'mw-panel mw-panel-pad' }, h('pre', { className: 'mw-pre' }, rewrite.text))),
      h(Field, { key: 'new', label: '修改后（可继续回到表单手动修改）' }, h('div', { className: 'mw-panel mw-panel-pad' }, result ? h('pre', { className: 'mw-pre' }, result) : h('div', { className: 'mw-empty-inline' }, loading ? '正在生成建议…' : '选择方式后点击“生成修改建议”。'))),
    ]),
    D({ key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 8 } }, 'AI 仅返回文字建议；不应用就不会修改当前纪要，也不会修改原始会议记录。'),
  ])
}

function MinutesTab({ meeting, workspace, updateMeeting, onFlush, onSaveNow, onApplySaved, notify, onSwitchTab, onOpenExport }) {
  const shell = useRef(null)
  const draft = useRef(null)
  const width = usePanelWidth(shell)
  const narrow = width < 900
  const [sourceChoice, setSourceChoice] = useState(null)
  const sourceOpen = sourceChoice ?? !narrow
  const [section, setSection] = useState('base')
  const focusNext = useRef(null)
  useEffect(() => { setSourceChoice(null) }, [narrow])
  useLayoutEffect(() => {
    if (!focusNext.current) return
    draft.current.querySelector(focusNext.current)?.focus()
    focusNext.current = null
  }, [meeting.minutes.data])
  function jumpTo(id) {
    const el = draft.current.querySelector('[data-section="' + id + '"]')
    if (!el) return
    el.focus({ preventScroll: true })
    draft.current.scrollTop = el.offsetTop
    setSection(id)
  }
  function trackSection(event) {
    const el = event.currentTarget
    const sections = [...el.querySelectorAll('[data-section]')]
    const current = el.scrollTop > 0 && el.scrollHeight - el.scrollTop <= el.clientHeight + 2 ?
      sections.at(-1) : sections.filter(node => node.offsetTop <= el.scrollTop + 32).at(-1)
    setSection(current?.dataset.section || 'base')
  }
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [proposal,setProposal] = useState(null)
  const [notice, setNotice] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [rewrite, setRewrite] = useState(null)
  const data = meeting.minutes.data
  const revisedAfterFinal = !!data && !meeting.minutes.finalizedAt && (meeting.minutes.versions || []).some(v => v.kind === 'final')
  const final = !!meeting.minutes.finalizedAt

  function editData(recipe) {
    updateMeeting(m => {
      if (!m.minutes.data) return m
      const next = cloneMinutesData(m.minutes.data)
      const result = recipe(next) || next
      return {
        ...m,
        status: m.status === 'finalized' ? 'draft' : m.status,
        minutes: { ...m.minutes, data: result, updatedAt: nowIso(), finalizedAt: null, templateId:'' },
      }
    })
  }
  function setField(key, value) { editData(d => { d[key] = value; return d }) }
  function setResolution(g, i, value) { editData(d => { d.会议决议[g].条目[i] = value; return d }) }
  function addTopic() {
    focusNext.current = '.mw-topic:last-child .mw-item-head input'
    editData(d => { d.会议决议.push({ 议题: '', 条目: [''] }); return d }) }
  function addItem(g) {
    focusNext.current = `.mw-topic:nth-child(${g + 1}) .mw-resolution:last-of-type textarea`
    editData(d => { d.会议决议[g].条目.push(''); return d }) }
  function removeItem(g, i) {
    if (data.会议决议[g].条目[i].trim() && !window.confirm('删除这条决议？')) return
    editData(d => { d.会议决议[g].条目.splice(i, 1); if (!d.会议决议[g].条目.length) d.会议决议[g].条目.push(''); return d }) }
  function removeTopic(g) {
    if (window.confirm('删除这个议题及其中全部条目？'))
      editData(d => { d.会议决议.splice(g, 1); if (!d.会议决议.length) d.会议决议.push({ 议题: '', 条目: [''] }); return d })
  }
  function moveTopic(g, delta) {
    editData(d => { const n = g + delta; if (n < 0 || n >= d.会议决议.length) return d; ;[d.会议决议[g], d.会议决议[n]] = [d.会议决议[n], d.会议决议[g]]; return d })
  }
  function moveItem(g, i, delta) {
    editData(d => { const n = i + delta; if (n < 0 || n >= d.会议决议[g].条目.length) return d; ;[d.会议决议[g].条目[i], d.会议决议[g].条目[n]] = [d.会议决议[g].条目[n], d.会议决议[g].条目[i]]; return d })
  }
  function initManual() {
    focusNext.current = '[data-section=base] input'
    updateMeeting(m => ({
      ...m, status: m.status === 'archived' ? m.status : 'draft',
      minutes: { ...m.minutes, data: defaultMinutesData(m, workspace), sourceStamp:sourceStamp(m), updatedAt: nowIso(), warnings: [] },
    }))
  }
  function syncBasics() {
    if (!data) return
    if (!window.confirm('同步会替换草稿里的会议名称、时间、地点、主题和参会人员，保留决议和行动事项。继续吗？')) return
    editData(d => {
      d.会议名称 = meeting.title || d.会议名称
      d.会议时间 = formatChineseMeetingTime(meeting) || d.会议时间
      d.会议地点 = meeting.location || d.会议地点
      d.会议主题 = meeting.theme || d.会议主题
      d.参会人员 = meetingParticipantLines(meeting, workspace)
      return d
    })
    notify?.('已将会议名称、时间、地点、主题和实际参会人员同步到当前纪要草稿。')
  }
  async function generate() {
    if (busy) return
    if (data && !window.confirm('将基于已保存的会议记录生成建议，核对后可选择采用。\n\n采用建议时会把原稿保存为历史版本；原始会议记录、行动事项和个人跟进事项不会被修改。确认继续？')) return
    setBusy('ai'); setError(''); setNotice('')
    try {
      const expected = await onFlush?.()
      const value = await mwApi('ai.minutes', { id: meeting.id, expectedRevision: expected })
      setProposal({...value,stamp:sourceStamp(meeting),before:JSON.stringify(data)})
      setNotice(`已生成待核对建议${value.excludedPersonalCount ? `，并在送入 AI 前由程序排除了 ${value.excludedPersonalCount} 段个人内容` : ''}。请人工审核修改后再定稿。`)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  const stale = proposal && (proposal.meetingId !== meeting.id || proposal.revision !== meeting.revision ||
    proposal.stamp !== sourceStamp(meeting) || proposal.before !== JSON.stringify(data))
  function applyProposal() {
    if (!proposal || stale) return
    const at = nowIso()
    updateMeeting(m => {
      if (m.id !== proposal.meetingId || m.revision !== proposal.revision || proposal.stamp!==sourceStamp(m) || proposal.before!==JSON.stringify(m.minutes.data)) return m
      const versions = [...m.minutes.versions]
      if (m.minutes.data) versions.push({id:uid('minutes-version'),at,kind:'manual',label:'采用 AI 建议前',...archiveFields(m,workspace)})
      return {...m,status:m.status==='archived'?'archived':'draft',minutes:{...m.minutes,versions,
        data:proposal.data,finalizedAt:null,templateId:'',updatedAt:at,sourceStamp:sourceStamp(m),
        generatedAt:at,generatedBy:proposal.model,warnings:proposal.warnings || []}}
    })
    setProposal(null)
  }
  function saveVersion() {
    const now = nowIso()
    updateMeeting(m => ({ ...m, minutes: { ...m.minutes, versions: [...m.minutes.versions, { id: uid('minutes-version'), at: now, kind: 'manual', label: '手动保存版本', ...archiveFields(m,workspace) }] } }))
    notify?.('已保存纪要版本。')
  }
  async function finalize() {
    if (!data) return
    if (meeting.minutes.sourceStamp && meeting.minutes.sourceStamp!==sourceStamp(meeting) && !window.confirm('原始资料有变更。已核对会议时间、参会人员、决议和行动事项？')) return
    if (!window.confirm('确认定稿？\n定稿后会保存一个正式纪要版本；之后仍可继续编辑并创建新的修订版本。')) return
    try {
      await onFlush?.()
      const check = await mwApi('export.precheck',{id:meeting.id})
      if (!check.ok) return notify?.(check.errors.map(e=>e.message).join(' '),'error')
    } catch (e) {return notify?.(errorMessage(e),'error')}
    const now = nowIso()
    updateMeeting(m => m.id!==meeting.id ? m : ({
      ...m, status: m.status === 'archived' ? m.status : 'finalized',
      minutes: { ...m.minutes, sourceStamp:sourceStamp(m), finalizedAt: now, updatedAt: now, versions: [...m.minutes.versions, { id: uid('minutes-version'), at: now, kind: 'final', label: '确认定稿', ...archiveFields(m,workspace) }] },
    }))
    try {await onFlush?.()} catch(e) {return notify?.(errorMessage(e),'error')}
    notify?.('已确认定稿。你仍可在历史版本中查看或恢复，也可修订后重新定稿。')
  }
  async function applyRewrite(text) {
    if (!rewrite) return
    editData(d => {
      if (rewrite.target === 'group') {
        d.会议决议[rewrite.gi].条目 = text.split(/\n+/).map(t=>t.trim().replace(/^\d+[.、]\s*/, '')).filter(Boolean)
      }
      if (rewrite.target === 'summary') d.决议概述 = text
      else if (rewrite.target === 'item') d.会议决议[rewrite.gi].条目[rewrite.ii] = text
      return d
    })
    notify?.('已应用 AI 修改建议到当前纪要草稿。')
  }
  function openRewrite(target, label, text) {
    setRewrite({ meetingId:meeting.id, target, ...target === 'item' ? { gi: null, ii: null } : {}, label, text })
  }
  function startItemRewrite(gi, ii, text) { setRewrite({ meetingId:meeting.id, target: 'item', gi, ii, label: `议题 ${cnNum(gi + 1)} · 条目 ${ii + 1}`, text }) }
  const actionSummary = `${(meeting.actionItems || []).length} 条行动事项`
  return D({ ref: shell, className: 'mw-minutes', onKeyDown: e => {
    if (e.key === 'Escape' && narrow && sourceOpen) setSourceChoice(false)
  } }, [
    D({ key: 'head', className: 'mw-minutes-bar' },
      Btn({ type: 'button', className: 'mw-toolbtn', 'aria-pressed': sourceOpen,
        onClick: () => setSourceChoice(!sourceOpen) }, h(Icon, { name: 'panel' }), '原始记录'),
      Span({ className: 'mw-grow' }),
      data && h(Fragment, null,
        h(Button, { size: 'sm', tone: 'ghost', onClick: generate, busy: busy === 'ai' }, h(Icon, { name: 'sparkles' }), 'AI 重新生成'),
        h(IconButton, { icon: 'save', title: '保存版本', onClick: saveVersion }),
        h(IconButton, { icon: 'clock', title: '历史版本与对比', onClick: () => setHistoryOpen(true) }),
        Span({ className: 'mw-toolsep' }),
        h(Button, { size: 'sm', tone: 'ghost', onClick: () => setPreviewOpen(true) }, h(Icon, { name: 'eye' }), '预览'),
        h(Button, { size: 'sm', tone: final ? 'ghost' : 'primary', onClick: finalize, disabled: !!busy }, final ? '重新定稿' : '确认定稿'),
        h(Button, { size: 'sm', tone: final ? 'primary' : '', onClick: () => setExportOpen(true), disabled: !!busy },
          h(Icon, { name: 'download' }), '导出 Word'))),
    busy === 'ai' ? h(Notice, { key: 'busy', style: { marginBottom: 8 } }, [h('span', { key: 's', className: 'mw-spinner', style: { marginRight: 6 } }), 'AI 正在整理纪要与核查结构；原始会议记录、已有草稿备份和所有个人事项不受影响。']) : null,
    error ? h(Notice, { key: 'error', tone: 'error', style: { marginBottom: 8 } }, [h('div', { key: 'm' }, error), h(Button, { key: 'r', size: 'sm', onClick: generate, style: { marginTop: 5 }, disabled: busy === 'ai' }, '重试 AI 生成')]) : null,
    notice ? h(Notice, { key: 'notice', style: { marginBottom: 8 } }, notice) : null,
    proposal ? h(Modal,{key:'proposal',title:'核对 AI 纪要草稿',width:940,onClose:()=>setProposal(null),
      footer:[h(Button,{key:'close',onClick:()=>setProposal(null)},'保留原稿'),
        h(Button,{key:'accept',tone:'primary',disabled:!!stale,onClick:applyProposal},'采用草稿')]},[
      stale ? h(Notice,{key:'warn',tone:'warn'},'会议已有新编辑，请保留原稿后重新生成。') : null,
      D({key:'compare',className:'mw-grid2'},[D({key:'before'},['当前纪要',h('pre',{key:'old',className:'mw-pre'},minutesCompareText(data)||'暂无')]),
        D({key:'after'},['AI 建议',h('pre',{key:'new',className:'mw-pre'},minutesCompareText(proposal.data))])]),
      ...(proposal.warnings||[]).map((w,i)=>h(Notice,{key:i,tone:'warn'},w))
    ]) : null,
    data && meeting.minutes.sourceStamp && meeting.minutes.sourceStamp!==sourceStamp(meeting) ?
      h(Notice,{key:'changed',tone:'warn'},'会议资料有变化。请核对原文、参会名单和行动事项，按需同步基本信息或重新生成。') : null,
    revisedAfterFinal ? h(Notice, { key: 'revised', tone: 'warn', style: { marginBottom: 8 } }, [
      h('div', { key: 'm' }, '已定稿的纪要已被修改为修订草稿；原定稿仍保存在历史版本中。修改完成后请重新“确认定稿”，否则导出前会提醒尚未定稿。'),
    ]) : null,
    (meeting.minutes.warnings || []).length ? h(Notice, { key: 'warn', tone: 'warn', style: { marginBottom: 8 } }, [
      h('div', { key: 't', className: 'mw-bold' }, '上次生成留下的待核对提示（不会写入 Word 正文）'),
      ...meeting.minutes.warnings.map((w, i) => h('div', { key: i }, '• ' + w)),
    ]) : null,
    D({ key: 'grid', className: 'mw-minutes-layout' }, [
      sourceOpen && narrow && Btn({ key: 'mask', className: 'mw-drawer-mask', 'aria-label': '关闭原始记录', onClick: () => setSourceChoice(false) }),
      sourceOpen && D({ key: 'left', className: 'mw-source mw-scroll' }, [
        D({ key: 'h', className: 'mw-row mw-source-title' }, h('strong', null, '原始会议记录'), Span({ className: 'mw-grow' }),
          h(Button, { size: 'sm', tone: 'ghost', onClick: () => onSwitchTab('record') }, h(Icon, { name: 'edit' }), '编辑'),
          h(IconButton, { icon: 'close', title: '收起原始记录', onClick: () => setSourceChoice(false) })),
        D({ key: 'meta', className: 'mw-xs mw-muted', style: { marginBottom: 8 } }, `${meeting.record.plainText ? meeting.record.plainText.length : 0} 字 · ${(meeting.annotations || []).length} 条标注 · ${actionSummary}`),
        meeting.record.plainText ? h('pre', { key: 't', className: 'mw-pre', style: { whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.85 } }, meeting.record.plainText) : h('div', { key: 'e', className: 'mw-empty-inline' }, '原始会议记录为空。可以返回“会议记录”开始记录。'),
        D({ key: 'ann', className: 'mw-section' }, [
          D({ key: 'at', className: 'mw-section-title' }, '人工标注依据'),
          ...(meeting.annotations || []).map(a => D({ key: a.id, className: 'mw-row', style: { alignItems: 'flex-start', marginTop: 3 } }, [
            h(Badge, { key: 'b', tone: ANN_META[a.type]?.tone || 'gray' }, ANN_META[a.type]?.short || a.type),
            h('span', { key: 'q', className: 'mw-small', style: { whiteSpace: 'normal' } }, clipText(a.quote, 100)),
          ])),
          !(meeting.annotations || []).length ? h('div', { key: 'e', className: 'mw-empty-inline' }, '没有人工标注。AI 会仅根据原始记录整理。') : null,
        ]),
        D({ key: 'priv', className: 'mw-xs mw-muted', style: { marginTop: 12, lineHeight: 1.7, paddingTop: 8, borderTop: '1px solid var(--dsw-alias-border-l1)' } }, '隐私隔离：生成纪要时排除个人跟进原文。若标注无法定位或出现重复，请先在记录中核对。'),
      ]),
      D({ key: 'right', className: 'mw-draft' },
        data && D({ className: 'mw-sections', role: 'navigation', 'aria-label': '纪要章节' },
          ...[['base', '基本信息'], ['res', '会议决议'], ['pub', '发布信息'], ['act', '行动事项']].map(([id, label]) =>
            Btn({ key: id, type: 'button', className: 'mw-toolbtn', 'aria-current': section === id ? 'location' : undefined,
              onClick: () => jumpTo(id) }, label))),
        D({ ref: draft, className: 'mw-draft-scroll mw-scroll', onScroll: trackSection }, data ? [
        D({ key: 'base', 'data-section': 'base', tabIndex: -1 }, [
          D({ key: 'top', className: 'mw-row mw-row-wrap mw-doc-heading' },
            h('strong', null, '基本信息'),
            h(Badge, { tone: final ? 'green' : 'gray' }, final ? '已定稿' : revisedAfterFinal ? '修订稿' : '草稿'),
            Span({ className: 'mw-grow mw-small mw-muted mw-ellipsis', title: meeting.minutes.generatedBy?.model },
              [fmtDateTime(meeting.minutes.updatedAt), meeting.minutes.generatedBy?.model].filter(Boolean).join(' · ')),
          h(Button, { key: 'sync', size: 'sm', onClick: syncBasics, title: '把会议信息中的名称、时间、地点、主题和实际参会人员同步过来' }, '同步会议信息')),
          D({ key: 'g2', className: 'mw-grid2' }, [
            h(Field, { key: 'name', label: '会议名称（完整标题）' }, h('input', { className: 'mw-input', value: data.会议名称 || '', onChange: e => setField('会议名称', e.target.value), placeholder: '使用最终确认的完整标题，不要重复加“会议纪要”' })),
            h(Field, { key: 'time', label: '会议时间' }, h('input', { className: 'mw-input', value: data.会议时间 || '', onChange: e => setField('会议时间', e.target.value) })),
          ]),
          D({ key: 'g2b', className: 'mw-grid2', style: { marginTop: 8 } }, [
            h(Field, { key: 'loc', label: '会议地点' }, h('input', { className: 'mw-input', value: data.会议地点 || '', onChange: e => setField('会议地点', e.target.value) })),
            h(Field, { key: 'theme', label: '会议主题' }, h('input', { className: 'mw-input', value: data.会议主题 || '', onChange: e => setField('会议主题', e.target.value) })),
          ]),
          h(Field, { key: 'people', label: '参会人员', hint: '每行一个分组，按填写顺序输出。', style: { marginTop: 12 } }, h('textarea', { className: 'mw-textarea', rows: 4, value: (data.参会人员 || []).join('\n'), onChange: e => setField('参会人员', e.target.value.split(/\n/)) })),
        ]),
        D({ key: 'res', 'data-section': 'res', tabIndex: -1 }, [
          D({ key: 'h', className: 'mw-row mw-row-wrap', style: { marginBottom: 6 } }, [h('strong', { key: 't' }, '会议决议'), h('span', { key: 's', className: 'mw-xs mw-muted' }, '自动编号'), h('span', { key: 'sp', className: 'mw-grow' }), h(Button, { key: 'add', size: 'sm', onClick: addTopic }, '+ 添加议题')]),
          h(Field, { key: 'summary', label: '决议概述' }, [
            h('textarea', { key: 'i', className: 'mw-textarea', rows: 2, value: data.决议概述 || '', onChange: e => setField('决议概述', e.target.value) }),
            h('button', { key: 'ai', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', style: { alignSelf: 'flex-start' }, onClick: () => setRewrite({ meetingId:meeting.id, target: 'summary', label: '决议概述', text: data.决议概述 || '（空，请基于会议记录撰写）' }) }, [h(Icon, { key: 'x', name: 'sparkles', size: 12 }), 'AI 润色此段']),
          ]),
          D({ key: 'groups', className: 'mw-topics', style: { marginTop: 8 } }, (data.会议决议 || []).map((group, gi) => D({ key: gi, className: 'mw-topic' }, [
            D({ key: 'gh', className: 'mw-item-head' }, [
              h('strong', { key: 'n', style: { minWidth: 30 } }, `${cnNum(gi + 1)}、`),
              h('input', { key: 't', className: 'mw-input mw-grow', value: group.议题 || '', 'aria-label': `议题 ${gi + 1} 名称`, placeholder: '一级议题名称', onChange: e => editData(d => { d.会议决议[gi].议题 = e.target.value; return d }) }),
              h(Button,{key:'polish',size:'sm',disabled:!group.条目.some(t=>t.trim()),onClick:()=>setRewrite({
                meetingId:meeting.id,target:'group',gi,label:group.议题,mode:'custom',
                instruction:'只润色当前议题。每条一行，保持条数、原意、专业名称、数据和决策力度，不加标题或序号。',
                text:group.条目.filter(t=>t.trim()).join('\n')
              })},'润色本议题'),
              h(IconButton, { key: 'up', icon: 'chevronUp', size: 15, title: '上移议题', disabled: gi === 0, onClick: () => moveTopic(gi, -1) }),
              h(IconButton, { key: 'dn', icon: 'chevronDown', size: 15, title: '下移议题', disabled: gi === data.会议决议.length - 1, onClick: () => moveTopic(gi, 1) }),
              h(IconButton, { key: 'del', icon: 'trash', size: 13, title: '删除议题', onClick: () => removeTopic(gi) }),
            ]),
            (group.条目 || []).map((item, ii) => D({ key: ii, className: 'mw-resolution' }, [
              h('span', { key: 'n', className: 'mw-small mw-muted', style: { minWidth: 20, paddingTop: 6 } }, `${ii + 1}.`),
              h('textarea', { key: 'i', className: 'mw-textarea', rows: 2, 'aria-label': `议题 ${gi + 1} 条目 ${ii + 1}`, value: item || '', placeholder: '具体条目；不要手写编号', onChange: e => setResolution(gi, ii, e.target.value) }),
              D({ key: 'ops', className: 'mw-row mw-gap4' }, [
                h(IconButton, { key: 'up', icon: 'chevronUp', size: 15, title: '上移条目', disabled: ii === 0, onClick: () => moveItem(gi, ii, -1) }),
                h(IconButton, { key: 'dn', icon: 'chevronDown', size: 15, title: '下移条目', disabled: ii === group.条目.length - 1, onClick: () => moveItem(gi, ii, 1) }),
                h(IconButton, { key: 'ai', icon: 'sparkles', size: 12, title: 'AI 局部修改此条', onClick: () => startItemRewrite(gi, ii, item || '（空，请基于会议记录撰写）') }),
                h(IconButton, { key: 'del', icon: 'trash', size: 12, title: '删除条目', onClick: () => removeItem(gi, ii) }),
              ]),
            ])),
            h(Button, { key: 'add', size: 'sm', onClick: () => addItem(gi), style: { marginTop: 5 } }, '+ 添加条目'),
          ]))),
        ]),
        D({ key: 'pub', 'data-section': 'pub', tabIndex: -1 }, [
          D({ key: 'h', className: 'mw-section-title' }, '发布信息'),
          D({ key: 'g1', className: 'mw-grid3' }, [
            h(Field, { key: 'to', label: '主送' }, h('input', { className: 'mw-input', value: data.主送 || '', onChange: e => setField('主送', e.target.value) })),
            h(Field, { key: 'cc', label: '抄送' }, h('input', { className: 'mw-input', value: data.抄送 || '', onChange: e => setField('抄送', e.target.value) })),
            h(Field, { key: 'level', label: '密级' }, h('input', { className: 'mw-input', value: data.密级 || '', onChange: e => setField('密级', e.target.value) })),
            h(Field, { key: 'dept', label: '发布部门' }, h('input', { className: 'mw-input', value: data.发布部门 || '', onChange: e => setField('发布部门', e.target.value) })),
            h(Field, { key: 'date', label: '发布日期' }, h('input', { className: 'mw-input', value: data.发布日期 || '', onChange: e => setField('发布日期', e.target.value) })),
            h(Field, { key: 'rec', label: '记录人' }, h('input', { className: 'mw-input', value: data.记录人 || '', onChange: e => setField('记录人', e.target.value) })),
            h(Field, { key: 'sign', label: '审核 / 签发人' }, h('input', { className: 'mw-input', value: data.签发人 || '', onChange: e => setField('签发人', e.target.value) })),
          ]),
          h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 8, lineHeight: 1.6 } }, '默认值来自设置；修改这里只影响当前纪要，不会改动设置，也不会修改已经生成的历史纪要。'),
        ]),
        D({ key: 'act', 'data-section': 'act', tabIndex: -1 }, [
          D({ key: 'h', className: 'mw-section-title' }, ['行动事项表', h('span', { key: 'c', className: 'mw-xs mw-muted' }, `${meeting.actionItems.length} 条 · 将自动写入 Word 表格`)]),
          h(ActionItemsEditor, { key: 'ed', meeting, updateMeeting, workspace, onLocate: undefined, notify, onFlush }),
        ]),
      ] : h(EmptyState, { key: 'empty', title: '创建会议纪要', children: '可从原始记录生成草稿，核对后再采用。也可以手动编写。', action: h('div', { key: 'btns', className: 'mw-row mw-row-wrap', style: { justifyContent: 'center' } }, [
        h(Button, { key: 'gen', tone: 'primary', onClick: generate, busy: busy === 'ai' }, [h(Icon, { key: 'i', name: 'sparkles', size: 13 }), 'AI 生成草稿']),
        h(Button, { key: 'manual', onClick: initManual }, '手动编写'),
      ]) })),
    ),
      ]),
    historyOpen ? h(MinutesVersionModal, { key: 'hist', meeting, workspace, updateMeeting, onClose: () => setHistoryOpen(false), notify }) : null,
    exportOpen ? h(ExportDialog, { key: 'exp', meeting, workspace, onClose: () => setExportOpen(false), onFlush, notify, onExported: value => onOpenExport?.(value) }) : null,
    previewOpen ? h(Modal, { key: 'prev', title: '正式会议纪要预览', width: 900, onClose: () => setPreviewOpen(false), footer: h(Button, { key: 'x', onClick: () => setPreviewOpen(false) }, '关闭') }, h(MinutesPreview, { data, meeting })) : null,
    rewrite ? h(MinutesRewriteDialog, { key: 'rw', rewrite, onClose: () => setRewrite(null), onApply: applyRewrite, onFlush, notify }) : null,
  ])
}
