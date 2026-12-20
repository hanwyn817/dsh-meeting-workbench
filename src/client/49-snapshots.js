const SNAPSHOT_LABELS = {
  auto:'定时快照', edit:'开始编辑前', ai:'采用 AI 草稿前', rewrite:'AI 改写前',
  restore:'恢复版本前', recovery:'恢复本机草稿前',
}

function restoreSnapshotSection(current, saved, section) {
  const updatedAt = nowIso()
  if (section === 'record') {
    // Keep newer privacy/exclusion marks for review if the old text has no matching mark.
    const annotations = [...saved.annotations]
    for (const mark of current.annotations) {
      if (!['followup','irrelevant'].includes(mark.type)) continue
      if (annotations.some(a => a.quote === mark.quote && a.type === mark.type)) continue
      const id = annotations.some(a => a.id === mark.id) ? uid('annotation') : mark.id
      annotations.push({...mark, id, orphaned:true})
    }
    return {...current, annotations, record:{...current.record, ...saved.record, updatedAt}}
  }
  return {...current, status:current.status === 'archived' ? 'archived' : 'draft',
    minutes:{...current.minutes, ...saved.minutes, updatedAt, finalizedAt:null, templateId:''}}
}

function SnapshotHistory({meeting, section, onBack, onClose, onCheckpoint, updateMeeting, notify}) {
  const record = section === 'record'
  const [list, setList] = useState(null)
  const [name, setName] = useState('')
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    mwApi('snapshot.list', {id:meeting.id}, signal).then(rows => {
      if (!signal.aborted) setList(rows.filter(row => row.sections.includes(record ? 'r' : 'm')))
    }).catch(e => { if (!signal.aborted) setError(errorMessage(e)) })
    return () => controller.abort()
  }, [meeting.id, record])
  useEffect(() => {
    if (!name) return
    const controller = new AbortController()
    const signal = controller.signal
    mwApi('snapshot.get', {id:meeting.id, name}, signal).then(value => {
      if (!signal.aborted) setPreview(value)
    }).catch(e => { if (!signal.aborted) setError(errorMessage(e)) })
    return () => controller.abort()
  }, [meeting.id, name])
  const text = !preview ? '' : record ? preview.record.plainText : minutesCompareText(preview.minutes.data)
  async function restore() {
    const scope = record ? '只恢复原始记录和关联标注，保留当前纪要、行动事项和个人跟进。请核对标注。'
      : '只将所选纪要恢复为草稿，保留原始记录、行动事项和个人跟进。'
    const blank = !text ? '该快照内容为空，恢复将清空当前正文。\n' : ''
    if (!window.confirm(blank + scope + '\n恢复前会先保存当前快照。继续吗？')) return
    setBusy(true)
    if (!await onCheckpoint(meeting, 'restore')) { setBusy(false); return }
    updateMeeting(m => restoreSnapshotSection(m, preview, section))
    onClose()
    notify(record ? '已恢复记录，正在保存。请核对关联标注。' : '已恢复纪要草稿，正在保存。')
  }
  async function copy() {
    try { await navigator.clipboard.writeText(text); notify('已复制快照内容。') }
    catch { notify('无法访问剪贴板，请在预览中选中文字复制。','error') }
  }
  return h(Modal, {
    title:(record ? '会议记录' : '正式纪要') + ' · 自动快照', width:900, onClose:busy ? undefined : onClose,
    footer:[
      h(Button,{key:'back',onClick:onBack,disabled:busy},'返回历史版本'),
      Span({key:'space',className:'mw-grow'}),
      h(Button,{key:'copy',onClick:copy,disabled:!text},'复制内容'),
      h(Button,{key:'restore',onClick:restore,disabled:!preview,busy,tone:'primary'},'恢复此版本'),
    ],
  }, [
    error && h(Notice,{key:'err',tone:'error'},error),
    D({key:'grid',className:'mw-grid2',style:{gridTemplateColumns:'minmax(180px, 1fr) minmax(0, 2fr)'}},[
      D({key:'list',className:'mw-panel mw-scroll',style:{maxHeight:420,overflow:'auto'}},
        !list ? (error ? null : h(Spinner)) : list.length ? list.map(row =>
          Btn({key:row.name,type:'button',className:'mw-list-row',disabled:busy,
            style:{width:'100%',textAlign:'left',cursor:'pointer',background:row.name===name?'var(--dsw-alias-bg-layer-2)':'transparent'},
            onClick:()=>{ if (name!==row.name) { setError(''); setPreview(null); setName(row.name) } }},
          D({className:'mw-list-main'},[D({key:'time'},fmtDateTime(new Date(row.time).toISOString())),
            D({key:'kind',className:'mw-list-sub'},SNAPSHOT_LABELS[row.kind])])))
        : D({className:'mw-empty-inline'},'暂无快照。内容变更后每 5 分钟自动保存。')),
      D({key:'preview',className:'mw-panel mw-panel-pad mw-scroll',style:{maxHeight:420,overflow:'auto'}},
        preview ? h('pre',{className:'mw-pre',style:{userSelect:'text'}},text || '（空白）')
        : name && !error ? h(Spinner) : '选择快照预览，可选中部分文字复制。'),
    ]),
  ])
}
