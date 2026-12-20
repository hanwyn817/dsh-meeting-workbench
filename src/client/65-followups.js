function MeetingFollowUpsTab({ meeting, workspace, updateMeeting, notify, onGoFollowups }) {
  function update(id, patch) { updateMeeting(m => ({ ...m, followUps: m.followUps.map(f => f.id === id ? { ...f, ...patch } : f) })) }
  function add() {
    const now = nowIso()
    updateMeeting(m => ({ ...m, followUps: [...m.followUps, {
      id: uid('followup'), title: '', detail: '', categoryId: 'cat-other', meetingId: m.id, sourceAnnotationId: null,
      sourceQuote: '', remindAt: '', completed: false, createdAt: now, completedAt: null, result: '', dshScheduleId: null,
    }] }))
  }
  return D({ className: 'mw-section' }, [
    D({ key: 'h', className: 'mw-row', style: { marginBottom: 9 } }, [
      h('span', { key: 't', style: { fontWeight: 650 } }, `当前会议的个人跟进事项（${meeting.followUps.length}）`),
      h('span', { key: 'sp', className: 'mw-grow' }),
      h(Button, { key: 'all', size: 'sm', onClick: onGoFollowups }, '在“我的跟进”集中查看'),
      h(Button, { key: 'add', size: 'sm', tone: 'primary', onClick: add }, '+ 新增跟进事项'),
    ]),
    h(Notice, { key: 'n', style: { marginBottom: 9 } }, '这些是用户本人在会后需要处理的事项，独立于正式纪要。它们不会进入 AI 输入和 Word 导出；归档会议后仍可继续处理。'),
    meeting.followUps.length ? meeting.followUps.map(f => D({ key: f.id, className: 'mw-panel mw-panel-pad', style: { marginBottom: 8 } }, [
      D({ key: 'hash', className: 'mw-row' }, [
        h('input', { key: 'c', type: 'checkbox', checked: f.completed, onChange: e => update(f.id, { completed: e.target.checked, completedAt: e.target.checked ? nowIso() : null }) }),
        h('span', { key: 'l', className: 'mw-bold' }, f.completed ? '已完成' : '待处理'),
        h('span', { key: 'sp', className: 'mw-grow' }),
        h(Button, { key: 's', size: 'sm', tone: 'ghost', onClick: () => { if (window.confirm('删除这条个人跟进事项？')) updateMeeting(m => ({ ...m, followUps: m.followUps.filter(x => x.id !== f.id) })) } }, '删除'),
      ]),
      h(FollowUpFields, { key: 'fields', follow: f, categories: workspace.categories, onChange: patch => update(f.id, patch), meeting, compact: false }),
      f.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, `来源记录：${f.sourceQuote}`) : null,
      f.dshScheduleId ? D({ key: 'sch', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `已同步 DSH 定时提醒：${f.dshScheduleId}`) : null,
    ])) : h(EmptyState, { key: 'e', title: '本场会议还没有个人跟进事项' }, '在会议记录中选中文字后点击“需跟进事项”，或手动新增。'),
  ])
}

function CategoryManager({ workspace, updateWorkspace, followUps, notify, onClose }) {
  const categories = [...(workspace.categories || [])].sort((a, b) => a.order - b.order)
  const [newName, setNewName] = useState('')
  async function save(next) {
    const clean = next.map((c, i) => ({ ...c, order: i }))
    await updateWorkspace(ws => ({ ...ws, categories: clean }))
  }
  async function add() {
    const name = newName.trim()
    if (!name) return
    if (categories.some(c => c.name === name)) { notify?.('已有同名分类'); return }
    await save([...categories, { id: uid('category'), name, order: categories.length, builtin: false }])
    setNewName(''); notify?.('已添加分类')
  }
  async function rename(category) {
    const name = window.prompt('修改分类名称', category.name)
    if (!name || !name.trim()) return
    await save(categories.map(c => c.id === category.id ? { ...c, name: name.trim() } : c))
  }
  async function remove(category) {
    const used = followUps.filter(f => f.categoryId === category.id).length
    if (used) { notify?.(`“${category.name}”下仍有 ${used} 条跟进事项，请先修改这些事项的分类再删除。`); return }
    if (!window.confirm(`删除分类“${category.name}”？`)) return
    if (categories.length <= 1) { notify?.('至少保留一个分类。'); return }
    await save(categories.filter(c => c.id !== category.id))
  }
  async function move(index, delta) {
    const next = [...categories]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    await save(next)
  }
  return h(Modal, { title: '分类管理', width: 580, onClose, footer: h(Button, { key: 'close', onClick: onClose }, '完成') }, [
    D({ key: 'add', className: 'mw-row', style: { marginBottom: 10 } }, [
      h('input', { key: 'i', className: 'mw-input', value: newName, placeholder: '新分类名称', onChange: e => setNewName(e.target.value), onKeyDown: e => { if (e.key === 'Enter') add() } }),
      h(Button, { key: 'b', tone: 'primary', onClick: add }, '新增分类'),
    ]),
    D({ key: 'list', className: 'mw-panel mw-list' }, categories.map((c, i) => D({ key: c.id, className: 'mw-list-row' }, [
      h('span', { key: 'h', className: 'mw-drag-handle', draggable: true, title: '拖到其他行上可调整顺序', onDragStart: e => e.dataTransfer.setData('text/plain', String(i)) }, '⠿'),
      D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-title' }, c.name), D({ key: 's', className: 'mw-list-sub' }, `${followUps.filter(f => f.categoryId === c.id).length} 条跟进事项`)]),
      h(IconButton, { key: 'up', icon: 'chevronLeft', size: 12, title: '上移', disabled: i === 0, onClick: () => move(i, -1) }),
      h(IconButton, { key: 'dn', icon: 'chevronRight', size: 12, title: '下移', disabled: i === categories.length - 1, onClick: () => move(i, 1) }),
      h(Button, { key: 'e', size: 'sm', onClick: () => rename(c) }, '改名'),
      h(IconButton, { key: 'x', icon: 'trash', title: '删除分类', onClick: () => remove(c) }),
    ]))),
    h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 8 } }, '分类的顺序同时用于会议详情和“我的跟进”的展示。'),
  ])
}

function FollowupsView({ followUps, workspace, onOpenMeeting, onPatch, onCreateMeetingFromFollowup, onScheduleReminder, updateWorkspace, notify }) {
  const [tab, setTab] = useState('pending')
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [meetingId, setMeetingId] = useState('')
  const [sort, setSort] = useState('remind')
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [busyId, setBusyId] = useState('')
  const meetings = [...new Map(followUps.map(f => [f.meetingId, { id: f.meetingId, title: f.meetingTitle || '未命名会议' }])).values()].filter(x => x.id)
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const today = localDateStr(), limit = new Date()
    limit.setDate(limit.getDate()+6)
    let list = followUps.filter(f => {
      if (tab !== 'completed' && f.completed) return false
      const day = f.remindAt?.slice(0,10)
      if (tab==='today' && day!==today) return false
      if (tab==='week' && (!day || day<today || day>localDateStr(limit))) return false
      if (tab==='none' && day) return false
      if (tab === 'completed' && !f.completed) return false
      if (categoryId && f.categoryId !== categoryId) return false
      if (meetingId && f.meetingId !== meetingId) return false
      if (q && !`${f.title}\n${f.detail}\n${f.result}\n${f.sourceQuote}\n${f.meetingTitle}`.toLowerCase().includes(q)) return false
      return true
    })
    list.sort((a, b) => {
      if (sort === 'created') return b.createdAt.localeCompare(a.createdAt)
      if (sort === 'title') return a.title.localeCompare(b.title)
      const ax = a.remindAt || '9999-12-31T23:59'
      const bx = b.remindAt || '9999-12-31T23:59'
      return ax.localeCompare(bx) || a.createdAt.localeCompare(b.createdAt)
    })
    return list
  }, [followUps, tab, query, categoryId, meetingId, sort])
  const pendingCount = followUps.filter(f => !f.completed).length
  const completedCount = followUps.length - pendingCount

  async function complete(f, checked) {
    await onPatch(f.id, f.meetingId, { completed: checked, ...(checked ? {} : { completedAt: null }) })
  }
  async function aiFill(f) {
    setBusyId(f.id)
    try {
      if (!window.confirm('将把这条个人跟进的原文和会议名称发送给 DSH 当前配置的模型，用于建议分类和提醒时间。是否继续？')) return
      const suggestion = await mwApi('ai.suggest-followup', {
        quote: f.sourceQuote || f.detail || f.title, meetingTitle: f.meetingTitle, meetingDate: f.meetingDate,
      })
      const text = `AI 建议：\n\n事项名称：${suggestion.title}\n分类：${workspace.categories.find(c => c.id === suggestion.categoryId)?.name || '其他事项'}\n提醒时间：${suggestion.remindAt || '未确定'}${suggestion.reason ? '\n说明：' + suggestion.reason : ''}\n\n是否采用这些建议？原分类、提醒时间、标题和详细说明将被更新；不会自动发送任何通知或邮件。`
      if (window.confirm(text)) await onPatch(f.id, f.meetingId, {
        title: suggestion.title, detail: suggestion.detail, categoryId: suggestion.categoryId,
        ...(suggestion.remindAt ? { remindAt: suggestion.remindAt } : {}),
      })
    } catch (e) { notify?.(`AI 完善失败：${errorMessage(e)}`) } finally { setBusyId('') }
  }
  async function createMeeting(f) {
    setBusyId(f.id)
    try { await onCreateMeetingFromFollowup(f) } catch (e) { notify?.(`创建会议失败：${errorMessage(e)}`) } finally { setBusyId('') }
  }
  async function schedule(f) {
    setBusyId(f.id)
    try {
      const result = await onScheduleReminder(f)
      notify?.('已创建 DSH 定时提醒。到期时 DSH 会发送一条本地提醒，不会自动通知其他人员。')
    } catch (e) { notify?.(errorMessage(e)) } finally { setBusyId('') }
  }
  const categoryName = id => workspace.categories.find(c => c.id === id)?.name || '未分类'

  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '我的跟进'), h('p', { key: 's', className: 'mw-page-sub' }, '只管理本人会后需要安排、核实、沟通或处理的事项。不进入正式纪要，不导出 Word，不自动发给任何人。')]),
      D({ key: 'r', className: 'mw-grow mw-row', style: { justifyContent: 'flex-end' } }, [
        h(Button, { key: 'cat', onClick: () => setCategoryOpen(true) }, [h(Icon, { key: 'i', name: 'list', size: 13 }), '分类管理']),
      ]),
    ]),
    h(Tabs, { key: 'tabs', value: tab, onChange: setTab, items: [
      { id: 'pending', label: '待处理', badge: pendingCount }, { id: 'completed', label: '已完成', badge: completedCount },
      {id:'today',label:'今天'},{id:'week',label:'未来 7 天'},{id:'none',label:'未设提醒'},
    ] }),
    [
      D({ key: 'filters', className: 'mw-panel mw-panel-pad' }, [
        D({ key: 'r1', className: 'mw-row mw-row-wrap' }, [
          D({ key: 'q', style: { position: 'relative', flex: '1 1 240px' } }, [h(Icon, { name: 'search', style: { position: 'absolute', margin: '8px 0 0 8px', color: 'var(--dsw-alias-label-secondary)' } }), h('input', { className: 'mw-input', style: { paddingLeft: 28 }, value: query, placeholder: '搜索跟进事项、说明、处理结果…', onChange: e => setQuery(e.target.value) })]),
          h('select', { key: 'c', className: 'mw-select', style: { width: 140 }, value: categoryId, onChange: e => setCategoryId(e.target.value) }, [h('option', { key: 'a', value: '' }, '全部分类'), ...workspace.categories.map(c => h('option', { key: c.id, value: c.id }, c.name))]),
          h('select', { key: 'm', className: 'mw-select', style: { width: 180 }, value: meetingId, onChange: e => setMeetingId(e.target.value) }, [h('option', { key: 'a', value: '' }, '全部来源会议'), ...meetings.map(m => h('option', { key: m.id, value: m.id }, clipText(m.title, 24)))]),
          h('select', { key: 's', className: 'mw-select', style: { width: 126 }, value: sort, onChange: e => setSort(e.target.value) }, [h('option', { key: 'remind', value: 'remind' }, '按提醒时间'), h('option', { key: 'created', value: 'created' }, '按创建时间'), h('option', { key: 'title', value: 'title' }, '按事项名称')]),
        ]),
        D({ key: 'c', className: 'mw-xs mw-muted', style: { marginTop: 6 } }, `共 ${visible.length} 条${tab === 'completed' ? '已完成' : '待处理'}事项`),
      ]),
      visible.length ? D({ key: 'list', className: 'mw-section' }, visible.map(f => {
        const state = formatReminderState(f.remindAt, f.completed)
        const canCreateMeeting = categoryName(f.categoryId) === '会议安排' && !f.completed
        return D({ key: f.id, className: 'mw-panel mw-panel-pad', style: { marginBottom: 8 } }, [
          D({ key: 'h', className: 'mw-row mw-row-wrap' }, [
            h('input', { key: 'c', type: 'checkbox', checked: f.completed, title: f.completed ? '恢复为待处理' : '标记为已完成', onChange: e => complete(f, e.target.checked) }),
            h('span', { key: 't', className: 'mw-bold mw-grow', style: { whiteSpace: 'normal' } }, f.title || '未命名跟进事项'),
            h(Badge, { key: 'cat', tone: 'gray' }, categoryName(f.categoryId)),
            state.label ? h(Badge, { key: 'st', tone: state.tone }, state.label) : null,
            f.completed ? h(Badge, { key: 'done', tone: 'green' }, '已完成') : h(Badge, { key: 'p', tone: 'yellow' }, '待处理'),
          ]),
          f.meetingTitle ? D({ key: 'src', className: 'mw-row mw-row-wrap mw-xs mw-muted', style: { marginTop: 3 } }, [h('span', { key: 's' }, `来源：${f.meetingTitle}${f.meetingDate ? ' · ' + fmtDateCN(f.meetingDate) : ''}`), h(Button, { key: 'o', size: 'sm', tone: 'ghost', onClick: () => onOpenMeeting(f.meetingId, f.sourceAnnotationId ? 'record' : 'followups') }, '回到来源会议')]) : null,
          !f.completed && !f.dshScheduleId ? D({key:'quick',className:'mw-row',style:{marginTop:6}},
            (new Date().getDay()===0 ? ['明天'] : ['明天','下周一']).map((label,i)=>h(Button,{key:label,size:'sm',onClick:()=>{
              const date=new Date()
              date.setDate(date.getDate()+(i?8-(date.getDay()||7):1))
              date.setHours(9,0,0,0)
              onPatch(f.id,f.meetingId,{remindAt:localDateTimeStr(date)},true)
            }},label+' 09:00'))) : null,
          f.dshScheduleId ? D({ key: 'sch', className: 'mw-xs mw-muted', style: { marginTop: 3 } }, `已同步 DSH 定时提醒 ${f.dshScheduleId}`) : null,
          D({ key: 'fields', style: { marginTop: 8 } }, h(FollowUpFields, { key: 'f', follow: f, categories: workspace.categories, onChange: patch => onPatch(f.id, f.meetingId, patch), compact: false })),
          f.sourceQuote ? h('div', { key: 'q', className: 'mw-quote' }, `来源原文：${f.sourceQuote}`) : null,
          D({ key: 'ops', className: 'mw-row mw-row-wrap', style: { marginTop: 8 } }, [
            h(Button, { key: 'ai', size: 'sm', onClick: () => aiFill(f), busy: busyId === f.id }, [h(Icon, { key: 'i', name: 'sparkles', size: 12 }), 'AI 完善建议']),
            canCreateMeeting ? h(Button, { key: 'm', size: 'sm', onClick: () => createMeeting(f), busy: busyId === f.id }, [h(Icon, { key: 'i', name: 'calendar', size: 12 }), '创建会议草稿']) : null,
            f.remindAt && !f.completed && !f.dshScheduleId ? h(Button, { key: 'rem', size: 'sm', onClick: () => schedule(f), busy: busyId === f.id }, [h(Icon, { key: 'i', name: 'clock', size: 12 }), '同步为 DSH 定时提醒']) : null,
            h('span', { key: 'sp', className: 'mw-grow' }),
            f.completed ? h(Button, { key: 'undo', size: 'sm', onClick: () => complete(f, false) }, '恢复为待处理') : null,
          ]),
        ])
      })) : h(EmptyState, { key: 'empty', title: tab === 'completed' ? '还没有已完成的跟进事项' : '没有待处理的个人跟进事项' }, '会议记录中选中文字后点“需跟进事项”，即可用最短路径记下来，稍后再补充分类和提醒时间。'),
    ],
    categoryOpen ? h(CategoryManager, { key: 'catm', workspace, updateWorkspace, followUps, notify, onClose: () => setCategoryOpen(false) }) : null,
  ])
}
