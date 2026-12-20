function MeetingInlineRow({ meeting, onOpen, showDate = true }) {
  return D({ className: 'mw-home-row', role: 'button', tabIndex: 0, onClick: () => onOpen && onOpen(meeting.id, meeting._openTab), onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen && onOpen(meeting.id, meeting._openTab) } } }, [
    showDate ? D({ key: 'd', className: 'mw-dateblock' }, [
      h('b', { key: 'd' }, meeting.date ? meeting.date.slice(8, 10) : '—'),
      h('span', { key: 'm' }, meeting.date ? `${Number(meeting.date.slice(5, 7))}月 ${meeting.date <= localDateStr() ? '已到' : '待到'}` : '待定'),
    ]) : h(Icon, { key: 'i', name: 'calendar', size: 16 }),
    D({ key: 'm', className: 'mw-list-main' }, [
      D({ key: 't', className: 'mw-list-title' }, meeting.title || '未命名会议'),
      D({ key: 's', className: 'mw-list-sub' }, `${fmtDateCN(meeting.date, true)} · ${fmtTimeLabel(meeting)}${meeting.location ? ' · ' + meeting.location : ''}`),
    ]),
    h(StatusBadge, { key: 's', status: meeting.status }),
  ])
}

function HomeView({ meetings, followUps, onOpenMeeting, onGo, onNewMeeting, onCompleteFollowUp, today }) {
  const live = meetings.filter(m => !m.deletedAt)
  const todayList = live.filter(m => m.date === today && m.status !== 'archived').sort(compareMeetingStart)
  const upcoming = live.filter(m => m.date > today && m.status !== 'archived').sort(compareMeetingStart).slice(0, 6)
  const pending = live.filter(m => m.date && m.date <= today && m.status !== 'archived' && m.status !== 'finalized').sort((a, b) => compareMeetingStart(b, a)).slice(0, 8)
  const pendingFollow = followUps.filter(f => !f.completed).sort((a, b) => {
    const ax = a.remindAt || '9999'
    const bx = b.remindAt || '9999'
    return ax.localeCompare(bx) || a.createdAt.localeCompare(b.createdAt)
  }).slice(0, 8)

  function openWhere(id, tab) {
    const meeting = meetings.find(m => m.id === id)
    if (!meeting) return
    onOpenMeeting(id, tab || (meeting.status === 'upcoming' && meeting.date > today ? 'info' : (meeting.hasMinutes ? 'minutes' : 'record')))
  }
  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'left' }, [
        h('h1', { key: 't', className: 'mw-page-title' }, '会议工作台'),
        h('p', { key: 's', className: 'mw-page-sub' }, `${fmtDateCN(today, true)} · 记录、整理、跟进，在同一处完成`),
      ]),
      D({ key: 'right', className: 'mw-grow mw-row mw-row-wrap', style: { justifyContent: 'flex-end' } }, [
        h(Button, { key: 'new', tone: 'primary', onClick: onNewMeeting }, [h(Icon, { key: 'i', name: 'plus', size: 14 }), '新建会议']),
        h(Button, { key: 'rec', onClick: () => onGo('record-quick') }, [h(Icon, { key: 'i', name: 'edit', size: 14 }), '快速开始记录']),
        h(Button, { key: 'import', onClick: () => onGo('import') }, [h(Icon, { key: 'i', name: 'import', size: 14 }), '从 Coremail 导入']),
      ]),
    ]),
    D({ key: 'grid', className: 'mw-home-grid' }, [
      D({ key: 'left', className: 'mw-home-stack' }, [
        D({ key: 'today', className: 'mw-panel mw-home-panel' }, [
          D({ key: 'h', className: 'mw-home-head' }, [h('h3', { key: 't' }, '今日会议'), h('span', { key: 'c', className: 'mw-xs mw-muted' }, `${todayList.length} 场`)]),
          todayList.length ? todayList.map(m => h(MeetingInlineRow, { key: m.id, meeting: m, onOpen: openWhere })) : h(EmptyState, { title: '今天暂时没有会议' }, '可以手动新建会议，或从 Coremail 导入已安排的行程。', h('div', { key: 'a', style: { marginTop: 8 } }, h(Button, { tone: 'primary', onClick: onNewMeeting }, '新建今日会议'))),
        ]),
        D({ key: 'upcoming', className: 'mw-panel mw-home-panel' }, [
          D({ key: 'h', className: 'mw-home-head' }, [h('h3', { key: 't' }, '即将召开'), h('button', { key: 'all', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', onClick: () => onGo('meetings') }, '查看会议管理')]),
          upcoming.length ? upcoming.map(m => h(MeetingInlineRow, { key: m.id, meeting: m, onOpen: openWhere })) : h('div', { className: 'mw-empty-inline' }, '近期没有已纳入工作台的会议。'),
        ]),
        D({ key: 'pending', className: 'mw-panel mw-home-panel' }, [
          D({ key: 'h', className: 'mw-home-head' }, [h('h3', { key: 't' }, '待整理纪要'), h('span', { key: 'c', className: 'mw-xs mw-muted' }, `${pending.length} 场`)]),
          pending.length ? pending.map(m => h(MeetingInlineRow, { key: m.id, meeting: { ...m, _openTab: m.hasMinutes ? 'minutes' : 'record' }, onOpen: openWhere })) : h('div', { className: 'mw-empty-inline' }, '已召开的会议都已定稿或归档。'),
        ]),
      ]),
      D({ key: 'right', className: 'mw-home-stack' }, [
        D({ key: 'follow', className: 'mw-panel mw-home-panel' }, [
          D({ key: 'h', className: 'mw-home-head' }, [h('h3', { key: 't' }, '我的待跟进'), h('button', { key: 'all', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', onClick: () => onGo('followups') }, '查看全部')]),
          pendingFollow.length ? pendingFollow.map(f => {
            const state = formatReminderState(f.remindAt, f.completed)
            return D({ key: f.id, className: 'mw-home-row' }, [
              h('input', { key: 'c', type: 'checkbox', checked: false, title: '标记为已完成', onChange: () => onCompleteFollowUp(f) }),
              D({ key: 'm', className: 'mw-list-main' }, [
                D({ key: 't', className: 'mw-list-title', title: f.title }, f.title || '未命名跟进事项'),
                D({ key: 's', className: 'mw-list-sub' }, `${f.meetingTitle || '未关联会议'}${state.text ? ' · ' + state.text : ' · 未设提醒'}`),
              ]),
              state.label ? h(Badge, { key: 'b', tone: state.tone }, state.label) : null,
            ])
          }) : h(EmptyState, { title: '没有待处理的个人跟进事项' }, '会议记录中选中一段话，点击「需跟进事项」即可加入这里。'),
        ]),
        D({ key: 'quick', className: 'mw-panel mw-home-panel' }, [
          D({ key: 'h', className: 'mw-home-head' }, h('h3', null, '快捷操作')),
          D({ key: 'b', className: 'mw-quickbar' }, [
            h(Button, { key: 'n', onClick: onNewMeeting }, [h(Icon, { key: 'i', name: 'plus' }), '新建会议']),
            h(Button, { key: 'i', onClick: () => onGo('import') }, [h(Icon, { key: 'i', name: 'import' }), '从 Coremail 导入']),
            h(Button, { key: 'r', onClick: () => onGo('record-quick') }, [h(Icon, { key: 'i', name: 'edit' }), '快速开始记录']),
            h(Button, { key: 'h', onClick: () => onGo('meetings') }, [h(Icon, { key: 'i', name: 'list' }), '历史会议']),
            h(Button, { key: 'f', onClick: () => onGo('followups') }, [h(Icon, { key: 'i', name: 'followup' }), '我的跟进']),
          ]),
          h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 10, lineHeight: 1.7 } }, '模型辅助不会自动写入任何结论。所有 AI 结果都要经你确认；原始会议记录始终单独保留。'),
        ]),
      ]),
    ]),
  ])
}

function CalendarView({ meetings, onOpenMeeting }) {
  const now = new Date()
  const [cursor, setCursor] = useState(new Date(now.getFullYear(), now.getMonth(), 1))
  const [selectedDay, setSelectedDay] = useState(localDateStr())
  const live = meetings.filter(m => !m.deletedAt)
  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const first = new Date(year, month, 1)
  const startOffset = (first.getDay() + 6) % 7
  const start = new Date(year, month, 1 - startOffset)
  const cells = Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    return { date, key: localDateStr(date), inMonth: date.getMonth() === month }
  })
  const byDate = new Map()
  for (const m of live) {
    if (!m.date) continue
    if (!byDate.has(m.date)) byDate.set(m.date, [])
    byDate.get(m.date).push(m)
  }
  for (const list of byDate.values()) list.sort(compareMeetingStart)
  function shift(n) { setCursor(new Date(year, month + n, 1)) }
  const dayList = (byDate.get(selectedDay) || []).sort(compareMeetingStart)
  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议日历'), h('p', { key: 's', className: 'mw-page-sub' }, '查看已纳入工作台的会议，点击会议进入详情。')]),
      D({ key: 'r', className: 'mw-grow mw-row', style: { justifyContent: 'flex-end', flexWrap: 'wrap' } }, [
        h(Button, { key: 'p', onClick: () => shift(-1) }, [h(Icon, { key: 'i', name: 'chevronLeft', size: 13 }), '上个月']),
        h('strong', { key: 'm', style: { fontSize: 15, minWidth: 100, textAlign: 'center' } }, `${year}年${month + 1}月`),
        h(Button, { key: 'n', onClick: () => shift(1) }, ['下个月', h(Icon, { key: 'i', name: 'chevronRight', size: 13 })]),
        h(Button, { key: 't', onClick: () => { setCursor(new Date(now.getFullYear(), now.getMonth(), 1)); setSelectedDay(localDateStr()) } }, '回到今天'),
      ]),
    ]),
    D({ key: 'cal', className: 'mw-calendar-grid' }, [
      ...['周一', '周二', '周三', '周四', '周五', '周六', '周日'].map(w => h('div', { key: w, className: 'mw-cal-weekday' }, w)),
      ...cells.map(cell => {
        const dayMeetings = byDate.get(cell.key) || []
        return D({ key: cell.key, className: `mw-cal-cell ${cell.inMonth ? '' : 'other'} ${cell.key === localDateStr() ? 'today' : ''}`, onClick: () => setSelectedDay(cell.key), role: 'button', tabIndex: 0, onKeyDown: e => { if (e.key === 'Enter') setSelectedDay(cell.key) } }, [
          D({ key: 'd', className: 'mw-cal-day' }, [h('span', { key: 'n' }, String(cell.date.getDate())), dayMeetings.length ? h('span', { key: 'c' }, `${dayMeetings.length} 场`) : null]),
          ...dayMeetings.slice(0, 3).map(m => h('button', { key: m.id, type: 'button', className: 'mw-cal-event', title: `${m.title} ${fmtTimeLabel(m)}`, onClick: e => { e.stopPropagation(); onOpenMeeting(m.id) } }, `${m.startTime ? m.startTime + ' ' : ''}${m.title || '未命名会议'}`)),
          dayMeetings.length > 3 ? h('div', { key: 'more', className: 'mw-xs mw-muted', style: { marginTop: 2 } }, `+${dayMeetings.length - 3} 场`) : null,
        ])
      }),
    ]),
    D({ key: 'day', className: 'mw-section' }, [
      D({ key: 'h', className: 'mw-section-title' }, `${fmtDateCN(selectedDay, true)} 的会议`),
      dayList.length ? D({ key: 'p', className: 'mw-panel mw-list' }, dayList.map(m => D({ key: m.id, className: 'mw-list-row' }, [
        D({ key: 't', className: 'mw-list-main' }, [D({ key: 'a', className: 'mw-list-title' }, m.title || '未命名会议'), D({ key: 'b', className: 'mw-list-sub' }, `${fmtTimeLabel(m)}${m.location ? ' · ' + m.location : ''}`)]),
        h(StatusBadge, { key: 's', status: m.status }),
        h(Button, { key: 'o', size: 'sm', onClick: () => onOpenMeeting(m.id) }, '打开'),
      ]))) : h('div', { key: 'e', className: 'mw-empty-inline' }, '这一天没有已纳入工作台的会议。'),
    ]),
  ])
}

function MeetingsView({ meetings, onOpenMeeting, onDuplicate, onDelete, onRestore, onArchive, onNewMeeting, onGo, notify }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('active')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [mode, setMode] = useState('list')
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return meetings.filter(m => {
      if (status === 'trash') { if (!m.deletedAt) return false }
      else {
        if (m.deletedAt) return false
        if (status === 'active') { if (m.status === 'archived') return false }
        else if (status === 'archived') { if (m.status !== 'archived') return false }
        else if (m.status !== status) return false
      }
      if (from && (!m.date || m.date < from)) return false
      if (to && (!m.date || m.date > to)) return false
      if (q && !`${m.title || ''}\n${m.searchText || ''}\n${m.location || ''}`.toLowerCase().includes(q)) return false
      return true
    }).sort((a, b) => compareMeetingStart(b, a))
  }, [meetings, query, status, from, to])

  if (mode === 'calendar') return D({ className: 'mw-root' }, [
    D({ key: 'bar', className: 'mw-page-head', style: { padding: '14px 24px 0', marginBottom: 0, flex: '0 0 auto' } }, [
      h('div', { key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议日历'), h('p', { key: 's', className: 'mw-page-sub' }, '按月查看全部已纳入的会议。')]),
      D({ key: 'r', className: 'mw-grow mw-row', style: { justifyContent: 'flex-end' } }, [h(Button, { key: 'v', onClick: () => setMode('list') }, [h(Icon, { key: 'i', name: 'list' }), '切换到列表'])]),
    ]),
    D({ key: 'cal', className: 'mw-grow mw-scroll' }, h(CalendarView, { meetings, onOpenMeeting })),
  ])

  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'left' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议管理'), h('p', { key: 's', className: 'mw-page-sub' }, '查找、复用、归档或删除会议。搜索覆盖会议名称、原始记录与正式纪要正文。')]),
      D({ key: 'right', className: 'mw-grow mw-row mw-row-wrap', style: { justifyContent: 'flex-end' } }, [
        h(Button, { key: 'new', tone: 'primary', onClick: onNewMeeting }, [h(Icon, { key: 'i', name: 'plus' }), '新建会议']),
        h(Button, { key: 'cal', onClick: () => setMode('calendar') }, [h(Icon, { key: 'i', name: 'calendar' }), '日历视图']),
      ]),
    ]),
    D({ key: 'filters', className: 'mw-panel mw-panel-pad' }, [
      D({ key: 'row1', className: 'mw-row mw-row-wrap' }, [
        D({ key: 'search', className: 'mw-grow', style: { position: 'relative', minWidth: 220, flexBasis: 320 } }, [h(Icon, { name: 'search', style: { position: 'absolute', margin: '8px 0 0 8px', color: 'var(--dsw-alias-label-secondary)' } }), h('input', { className: 'mw-input', style: { paddingLeft: 28 }, value: query, placeholder: '搜索会议名称、会议记录或纪要正文…', onChange: e => setQuery(e.target.value) })]),
        h('select', { key: 'st', className: 'mw-select', style: { width: 150 }, value: status, onChange: e => setStatus(e.target.value) }, [
          h('option', { key: 'a', value: 'active' }, '全部有效会议'), ...STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label)), h('option', { key: 't', value: 'trash' }, '回收站'),
        ]),
        h('label', { key: 'from', className: 'mw-row mw-xs mw-muted' }, ['从', h('input', { type: 'date', className: 'mw-input', style: { width: 128 }, value: from, onChange: e => setFrom(e.target.value) })]),
        h('label', { key: 'to', className: 'mw-row mw-xs mw-muted' }, ['到', h('input', { type: 'date', className: 'mw-input', style: { width: 128 }, value: to, onChange: e => setTo(e.target.value) })]),
      ]),
      D({ key: 'row2', className: 'mw-row mw-row-wrap', style: { marginTop: 8 } }, [
        h('span', { key: 'c', className: 'mw-xs mw-muted' }, `找到 ${filtered.length} 场会议`),
        h('span', { key: 'sp', className: 'mw-grow' }),
        h('input', { key: 'file', type: 'file', accept: '.ics,text/calendar', style: { display: 'none' }, id: 'mw-list-ics-file', onChange: async e => { const file = e.target.files?.[0]; if (!file) return; const text = await readFileAsText(file); onGo && onGo('import', { icsText: text, icsFileName: file.name }); e.target.value = '' } }),
        h('label', { key: 'ics', htmlFor: 'mw-list-ics-file', className: 'mw-btn' }, [h(Icon, { key: 'i', name: 'upload' }), '导入 ICS 文件']),
      ]),
    ]),
    D({ key: 'list', className: 'mw-section' }, [
      filtered.length ? D({ className: 'mw-panel' }, h('table', { className: 'mw-table' }, [
        h('thead', { key: 'h' }, h('tr', null, [h('th', { key: 't' }, '会议'), h('th', { key: 'd' }, '时间'), h('th', { key: 's' }, '状态'), h('th', { key: 'c' }, '事项'), h('th', { key: 'a' }, '操作')])),
        h('tbody', { key: 'b' }, filtered.map(m => h('tr', { key: m.id }, [
          h('td', { key: 't', style: { minWidth: 220 } }, [h('button', { type: 'button', className: 'mw-btn mw-btn-ghost', style: { padding: 0, minHeight: 0, fontWeight: 600, textAlign: 'left', whiteSpace: 'normal' }, onClick: () => onOpenMeeting(m.id) }, m.title || '未命名会议'), h('div', { key: 'x', className: 'mw-xs mw-muted' }, m.location || '地点待定')]),
          h('td', { key: 'd' }, [h('div', { key: 'd' }, fmtDateCN(m.date)), h('div', { key: 't', className: 'mw-xs mw-muted' }, fmtTimeLabel(m))]),
          h('td', { key: 's' }, h(StatusBadge, { status: m.status })),
          h('td', { key: 'c', className: 'mw-xs mw-muted' }, [m.actionCount ? `${m.actionCount} 条行动事项` : null, m.followPending ? `${m.followPending} 条待跟进` : null].filter(Boolean).join(' · ') || '—'),
          h('td', { key: 'a' }, D({ className: 'mw-row mw-row-wrap', style: { gap: 4 } }, status === 'trash' ? [
            h(Button, { key: 'r', size: 'sm', tone: 'primary', onClick: () => onRestore(m.id) }, '恢复'),
          ] : [
            h(Button, { key: 'o', size: 'sm', onClick: () => onOpenMeeting(m.id) }, m.status === 'finalized' || m.status === 'archived' ? '查看' : '打开'),
            h(Button, { key: 'dup', size: 'sm', title: '只复制基本信息和参会人员文本，不复制记录、纪要、行动事项及个人跟进', onClick: () => onDuplicate(m.id) }, '复制'),
            h(Button, { key: 'ar', size: 'sm', onClick: () => onArchive(m) }, m.status === 'archived' ? '取消归档' : '归档'),
            h(Button, { key: 'del', size: 'sm', tone: 'danger', onClick: () => onDelete(m) }, '删除'),
          ])),
        ]))),
      ])) : h(EmptyState, { title: status === 'trash' ? '回收站为空' : '没有符合条件的会议' }, status === 'trash' ? '删除的会议会先进入回收站，可在此恢复。' : '调整筛选条件，或直接新建一场会议。', h('div', { key: 'a' }, h(Button, { key: 'n', tone: 'primary', onClick: onNewMeeting }, '新建会议'))),
    ]),
  ])
}
