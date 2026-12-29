function MeetingInlineRow({ meeting, onOpen, showDate = true }) {
  const { date, title, location, status } = meeting
  const subtitle = showDate ? fmtTimeLabel(meeting) : meeting.endTime ? '至 ' + meeting.endTime : ''
  return Btn({ type: 'button', className: 'mw-home-row', onClick: () => onOpen(meeting.id), title },
    Span({ className: 'mw-dateblock' }, showDate ? fmtShortDate(date) : meeting.startTime || (meeting.allDay ? '全天' : '待定')),
    Span({ className: 'mw-list-main' },
      Span({ className: 'mw-list-title' }, title || '未命名会议'),
      Span({ className: 'mw-list-sub' }, [subtitle, location].filter(Boolean).join(' · '))),
    h(StatusBadge, { status }), h(Icon, { name: 'chevronRight', size: 14 }))
}

function HomeView({ meetings, followUps, onOpenMeeting, onGo, onNewMeeting, onCompleteFollowUp, today }) {
  const [selection, setSelection] = useState(null)
  const day = selection || today
  const date = new Date(day + 'T12:00:00')
  const offset = (date.getDay() + 6) % 7
  const relativeDay = n => localDateStr(new Date(date.getFullYear(), date.getMonth(), date.getDate() + n))
  const live = meetings.filter(m => !m.deletedAt && m.status !== 'archived').sort(compareMeetingStart)
  const days = new Map()
  for (const m of live) {
    if (!days.has(m.date)) days.set(m.date, [])
    days.get(m.date).push(m)
  }
  const agenda = days.get(day) || []
  const upcoming = live.filter(m => m.date > today)
  const currentTime = localDateTimeStr().slice(11)
  const pending = live.filter(m => {
    if (!m.date || m.date > today || m.hasMinutes || m.status === 'completed') return false
    if (m.date < today) return true
    if (m.endTime) return m.endTime <= currentTime
    return m.status === 'to-organize' || m.status === 'draft'
  }).reverse()
  const tasks = followUps.filter(f => !f.completed)
  function rows(list, showDate = true) {
    return list.map(m => h(MeetingInlineRow, {
      key: m.id, meeting: m, showDate,
      onOpen: id => onOpenMeeting(id, undefined, { fallbackTab: m.status === 'upcoming' && m.date > today ? 'info' : m.hasMinutes ? 'minutes' : 'record' }),
    }))
  }
  function heading(icon, title, count, action) {
    return D({ className: 'mw-home-head' }, h(Icon, { name: icon, size: 18 }), h('h3', null, title),
      Span({ className: 'mw-count' }, count), Span({ className: 'mw-grow' }), action)
  }
  function link(label, page) {
    return h(Button, { tone: 'ghost', size: 'sm', onClick: () => onGo(page) }, label, h(Icon, { name: 'chevronRight', size: 13 }))
  }
  return D({ className: 'mw-page mw-scroll' }, D({ className: 'mw-dashboard' },
    D({ className: 'mw-page-head' },
      D({ className: 'mw-grow' }, h('h1', { className: 'mw-page-title' }, '会议概览'),
        P({ className: 'mw-page-sub' }, fmtDateCN(today, true))),
      D({ className: 'mw-row' },
        h(Button, { onClick: () => onGo('import') }, h(Icon, { name: 'import' }), '导入日程'),
        h(Button, { tone: 'primary', onClick: () => onGo('record-quick') }, h(Icon, { name: 'edit' }), '快速记录'))),
    D({ className: 'mw-home-grid' },
      D({ className: 'mw-home-stack' },
        D({ className: 'mw-panel mw-home-panel' },
          heading('calendar', day === today ? '今日会议' : fmtShortDate(day) + ' 会议', agenda.length,
            D({ className: 'mw-row mw-gap4' },
              h(IconButton, { icon: 'chevronLeft', label: '上一周', onClick: () => setSelection(relativeDay(-7)) }),
              h(Button, { size: 'sm', onClick: () => setSelection(null), disabled: day === today }, '今天'),
              h(IconButton, { icon: 'chevronRight', label: '下一周', onClick: () => setSelection(relativeDay(7)) }))),
          D({ className: 'mw-week' }, Array.from('一二三四五六日', (label, i) => {
            const key = relativeDay(i - offset)
            const count = days.get(key)?.length || 0
            return Btn({ key, type: 'button', 'aria-pressed': key === day, 'aria-current': key === today ? 'date' : undefined,
              title: fmtDateCN(key, true) + ' · ' + count + ' 场会议', onClick: () => setSelection(key) },
              Span(null, '周' + label), h('b', null, Number(key.slice(-2))), h('i', { hidden: !count }))
          })),
          agenda.length ? rows(agenda, false) : D({ className: 'mw-agenda-empty' },
            Span({ className: 'mw-empty-icon' }, h(Icon, { name: 'calendar', size: 26 })),
            h('strong', null, day === today ? '今天暂无会议' : '当天暂无会议'),
            h(Button, { tone: 'ghost', onClick: () => onNewMeeting(day) }, h(Icon, { name: 'plus' }), '安排会议'))),
        D({ className: 'mw-panel mw-home-panel' },
          heading('clock', '即将召开', upcoming.length, link('全部会议', 'meetings')),
          upcoming.length ? rows(upcoming.slice(0, 6)) : D({ className: 'mw-empty-inline' }, '暂无后续会议安排'))),
      D({ className: 'mw-home-stack' },
        D({ className: 'mw-panel mw-home-panel' },
          heading('followup', '我的待跟进', tasks.length, link('查看全部', 'followups')),
          tasks.length ? tasks.slice(0, 8).map(f => {
            return D({ key: f.id, className: 'mw-home-row' },
              Inp({ type: 'checkbox', checked: false, 'aria-label': '完成跟进 ' + f.title, onChange: () => onCompleteFollowUp(f) }),
              Btn({ type: 'button', className: 'mw-list-main', title: f.title, onClick: () => f.meetingId ?
                onOpenMeeting(f.meetingId, f.sourceAnnotationId ? 'record' : 'followups') : onGo('followups') },
                Span({ className: 'mw-list-title' }, f.title || '未命名跟进事项'),
                Span({ className: 'mw-list-sub' }, f.meetingTitle || '未命名会议')))
          }) : D({ className: 'mw-empty-inline' }, '暂无待跟进事项。在记录中选中文字，标记为「需跟进事项」即可添加。')),
        h(PendingMinutes, { pending, heading, rows })))))
}

function PendingMinutes({ pending, heading, rows }) {
  const [expanded, setExpanded] = useState(false)
  return D({ className: 'mw-panel mw-home-panel' },
    heading('edit', '待整理纪要', pending.length, pending.length > 8 &&
      h(Button, { tone: 'ghost', size: 'sm', onClick: () => setExpanded(!expanded) }, expanded ? '收起' : '展开全部')),
    pending.length ? rows(expanded ? pending : pending.slice(0, 8)) : D({ className: 'mw-empty-inline' }, '暂无待整理的纪要'))
}

function calendarMonth(date, delta) {
  const year = date.getFullYear(), month = date.getMonth() + delta
  const last = new Date(year, month + 1, 0).getDate()
  return new Date(year, month, Math.min(date.getDate(), last))
}

function MonthPicker({ date, onPick }) {
  const [year, setYear] = useState(null)
  const wrap = useRef(null)
  const trigger = useRef(null)
  const open = year !== null
  useEffect(() => {
    if (!open) return
    const outside = e => { if (!wrap.current?.contains(e.target)) setYear(null) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  function close() {
    setYear(null)
    trigger.current.focus()
  }
  return D({ ref: wrap, className: 'mw-month-picker', onKeyDown: e => {
    if (open && e.key === 'Escape') { e.stopPropagation(); close() }
  } },
    Btn({ type: 'button', ref: trigger, className: 'mw-month-title', 'aria-expanded': open,
      title: '跳转到月份', onClick: () => setYear(open ? null : date.getFullYear()) },
      date.getFullYear() + '年' + (date.getMonth() + 1) + '月', h(Icon, { name: 'chevronDown' })),
    open && D({ className: 'mw-month-popup', role: 'group', 'aria-label': '选择月份' },
      D({ className: 'mw-row' },
        h(IconButton, { icon: 'chevronLeft', title: '上一年', disabled: year <= 1000, onClick: () => setYear(year - 1) }),
        h('strong', { className: 'mw-grow', 'aria-live': 'polite' }, year + '年'),
        h(IconButton, { icon: 'chevronRight', title: '下一年', disabled: year >= 9999, onClick: () => setYear(year + 1) })),
      D({ className: 'mw-month-options' }, Array.from({ length: 12 }, (_, i) =>
        Btn({ key: i, type: 'button', 'aria-pressed': year === date.getFullYear() && i === date.getMonth(),
          onClick: () => {
            onPick(calendarMonth(date, (year - date.getFullYear()) * 12 + i - date.getMonth()))
            close()
          } }, i + 1 + '月')))))
}

function CalendarView({ onImport, meetings, selectedDay, onSelectDay, onOpenMeeting, onNewMeeting }) {
  const today = localDateStr()
  const date = new Date(selectedDay + 'T12:00:00')
  const year = date.getFullYear(), month = date.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const eventLimit = 4
  const weeks = Math.ceil((offset + new Date(year, month + 1, 0).getDate()) / 7)
  const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const grid = useRef(null)
  const focusDay = useRef(false)
  const byDate = useMemo(() => {
    const map = new Map()
    for (const m of meetings) {
      if (m.deletedAt || !m.date) continue
      if (!map.has(m.date)) map.set(m.date, [])
      map.get(m.date).push(m)
    }
    for (const list of map.values()) list.sort(compareMeetingStart)
    return map
  }, [meetings])
  const agenda = byDate.get(selectedDay) || []
  const monthCount = [...byDate].reduce((n, [key, list]) => n + (key.slice(0, 7) === selectedDay.slice(0, 7) ? list.length : 0), 0)
  function select(target, focus = false) {
    if (target.getFullYear() < 1000 || target.getFullYear() > 9999) return
    const next = localDateStr(target)
    focusDay.current = focus && next !== selectedDay
    onSelectDay(next)
  }
  useLayoutEffect(() => {
    const active = grid.current.querySelector('.mw-cal-day[aria-pressed=true]')
    if (focusDay.current) active?.focus({ preventScroll: true })
    active?.parentElement.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    focusDay.current = false
  }, [selectedDay])
  function move(e, day) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    const col = (day.getDay() + 6) % 7
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -col, End: 6 - col }[e.key]
    if (delta !== undefined) {
      e.preventDefault()
      select(new Date(day.getFullYear(), day.getMonth(), day.getDate() + delta), true)
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault()
      select(calendarMonth(day, e.key === 'PageUp' ? -1 : 1), true)
    }
  }
  function open(m) {
    onSelectDay(m.date)
    onOpenMeeting(m.id)
  }
  function cell(i) {
    const day = new Date(year, month, 1 + i - offset)
    if (day.getFullYear() < 1000 || day.getFullYear() > 9999) {
      return D({ key: i, className: 'mw-cal-cell', 'aria-hidden': true })
    }
    const key = localDateStr(day)
    const list = byDate.get(key) || []
    const selected = key === selectedDay
    const label = fmtDateCN(key, true) + '，' + list.length + ' 场会议'
    return D({ key, className: 'mw-cal-cell', 'data-other': day.getMonth() !== month, 'data-selected': selected },
      Btn({ type: 'button', className: 'mw-cal-day', 'aria-label': label, title: label,
        'aria-current': key === today ? 'date' : undefined, 'aria-pressed': selected, tabIndex: selected ? 0 : -1,
        onClick: () => select(day), onKeyDown: e => move(e, day) },
        Span({ className: 'mw-cal-number' }, day.getDate()),
        list.length > 0 && Span({ className: 'mw-cal-count' }, list.length)),
      ...list.slice(0, eventLimit).map(m => Btn({ key: m.id, type: 'button', className: 'mw-cal-event', 'data-status': m.status,
        onClick: () => open(m), title: [fmtTimeLabel(m), m.title, m.location].filter(Boolean).join(' · ') },
        m.startTime && Span(null, m.startTime), Span({ className: 'mw-ellipsis' }, m.title || '未命名会议'))),
      list.length > eventLimit && Btn({ type: 'button', className: 'mw-cal-more', onClick: () => select(day) }, '另有 ' + (list.length - eventLimit) + ' 场'))
  }
  return D({ className: 'mw-calendar mw-scroll' },
    D({ className: 'mw-calendar-main' },
      D({ className: 'mw-calendar-head' },
        h(MonthPicker, { date, onPick: select }),
        Span({ className: 'mw-cal-total' }, monthCount + ' 场会议'),
        Span({ className: 'mw-grow' }),
        h(Button, { size: 'sm', onClick: onImport }, h(Icon, {name:'import'}), '日历导入'),
        h(IconButton, { icon: 'chevronLeft', title: '上个月', onClick: () => select(calendarMonth(date, -1)) }),
        h(Button, { size: 'sm', onClick: () => onSelectDay(today), title: '回到今天' }, '今天'),
        h(IconButton, { icon: 'chevronRight', title: '下个月', onClick: () => select(calendarMonth(date, 1)) })),
      D({ className: 'mw-calendar-grid', ref: grid, role: 'group', 'aria-label': '会议日历，方向键切换日期，Page Up 和 Page Down 切换月份',
        style: { gridTemplateRows: '30px repeat(' + weeks + ', auto)', '--weeks': weeks } },
        ...weekdays.map(w => D({ key: w, className: 'mw-cal-weekday' }, w)),
        ...Array.from({ length: weeks * 7 }, (_, i) => cell(i)))),
    h('section', { className: 'mw-agenda', 'aria-label': '当日安排' },
      D({ className: 'mw-agenda-head' },
        D({ className: 'mw-grow', 'aria-live': 'polite' },
          h('h2', null, (month + 1) + '月' + date.getDate() + '日', Span(null, weekdays[(date.getDay() + 6) % 7])),
          Span({ className: 'mw-small mw-muted' }, (selectedDay === today ? '今天 · ' : '') + agenda.length + ' 场会议')),
        h(Button, { size: 'sm', onClick: () => onNewMeeting(selectedDay) }, h(Icon, { name: 'plus' }), '安排会议')),
      D({ key: selectedDay, className: 'mw-agenda-list mw-scroll' },
        agenda.length ? agenda.map(m => Btn({ key: m.id, type: 'button', className: 'mw-agenda-row', onClick: () => open(m) },
          Span({ className: 'mw-row' }, h(Icon, { name: 'clock', size: 14 }), fmtTimeLabel(m),
            Span({ className: 'mw-grow' }), h(StatusBadge, { status: m.status })),
          h('strong', null, m.title || '未命名会议'),
          m.location && Span({ className: 'mw-row mw-muted mw-small' }, h(Icon, { name: 'pin', size: 14 }), m.location))) :
          D({ className: 'mw-cal-empty' }, h(Icon, { name: 'calendar', size: 24 }), '当天暂无会议'))))
}

function filterMeetingList(meetings, status, from, to) {
  return meetings.filter(m => {
    if (status === 'trash') { if (!m.deletedAt) return false }
    else {
      if (m.deletedAt) return false
      if (status === 'active') { if (m.status === 'archived') return false }
      else if (status !== 'all' && m.status !== status) return false
    }
    if (from && (!m.date || m.date < from)) return false
    if (to && (!m.date || m.date > to)) return false
    return true
  })
}

function nearestMeetings(rows, now) {
  return rows.map(meeting => ({ meeting, distance: Math.abs(meetingDateMs(meeting) - now) }))
    .sort((a, b) => a.distance - b.distance || compareMeetingStart(a.meeting, b.meeting))
    .map(row => row.meeting)
}

function useNearestMeetings(meetings, status, from, to) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(timer)
  }, [])
  return useMemo(() => nearestMeetings(filterMeetingList(meetings, status, from, to), now),
    [meetings, status, from, to, now])
}

function MeetingsView({ meetings, onOpenMeeting, onDuplicate, onDelete, onRestore, onArchive, onNewMeeting, onGo, cache }) {
  const initial = {query:'', status:'all', from:'', to:''}
  const [filters, setFilters] = useState(cache.filters || initial)
  const [expanded, setExpanded] = useState(cache.expanded || {})
  const {query, status, from, to} = filters
  const page = useRef(null)
  useLayoutEffect(() => { page.current.scrollTop = cache.top || 0 }, [])
  useLayoutEffect(() => { cache.filters = filters; cache.expanded = expanded }, [filters, expanded])
  function change(patch) {
    setFilters({...filters, ...patch})
    setExpanded({})
    page.current.scrollTop = 0
  }
  const hasFilters = Object.keys(initial).some(key => filters[key] !== initial[key])
  const terms = useMemo(() => meetingTerms(query), [query])
  const ordered = useNearestMeetings(meetings, status, from, to)
  const filtered = useMemo(() => searchMeetingRows(ordered, terms), [ordered, terms])
  const placeholder = '搜索会议名称和原始记录'
  function openRecord(row, index) {
    if (!row.hits.length) return onOpenMeeting(row.id, row.recordText ? 'record' : 'info')
    onOpenMeeting(row.id, 'record', {recordJump:{terms, id:row.id, index}})
  }
  return D({ ref:page, onScroll:e => { cache.top = e.currentTarget.scrollTop }, className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'left' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议管理'), h('p', { key: 's', className: 'mw-page-sub' }, '多个关键词用空格分隔，同一场会议的名称和原始记录合起来须包含全部关键词。')]),
      D({ key: 'right', className: 'mw-grow mw-row mw-row-wrap', style: { justifyContent: 'flex-end' } }, [
        h(Button, { key: 'cal', onClick: () => onGo('calendar') }, [h(Icon, { key: 'i', name: 'calendar' }), '日历视图']),
      ]),
    ]),
    D({ key: 'filters', className: 'mw-panel mw-panel-pad' }, [
      D({ key: 'row1', className: 'mw-row mw-row-wrap mw-filters' }, [
        D({ key: 'search', className: 'mw-grow', style: { position: 'relative', minWidth: 220, flexBasis: 320 } }, [h(Icon, { name: 'search', style: { position: 'absolute', margin: '8px 0 0 8px', color: 'var(--dsw-alias-label-secondary)' } }), h('input', { className: 'mw-input', style: { paddingLeft: 28 }, type: 'search', 'aria-label': '搜索会议', value: query, placeholder, onChange: e => change({query:e.target.value}) })]),
        h('select', { key: 'st', className: 'mw-select', 'aria-label': '会议状态', value: status, onChange: e => change({status:e.target.value}) }, [
          h('option', { key: 'all', value: 'all' }, '全部会议（含已归档）'),
          h('option', { key: 'a', value: 'active' }, '未归档会议'),
          ...STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label)), h('option', { key: 't', value: 'trash' }, '回收站'),
        ]),
        h('label', { key: 'from', className: 'mw-row mw-xs mw-muted' }, ['从', h('input', { type: 'date', className: 'mw-input', value: from, onChange: e => change({from:e.target.value}) })]),
        h('label', { key: 'to', className: 'mw-row mw-xs mw-muted' }, ['到', h('input', { type: 'date', className: 'mw-input', value: to, onChange: e => change({to:e.target.value}) })]),
      ]),
      D({ key: 'row2', className: 'mw-row mw-row-wrap', style: { marginTop: 8 } }, [
        h('span', { key: 'c', className: 'mw-small mw-muted', role: 'status' }, from && to && from > to ? '开始日期不能晚于结束日期' : `找到 ${filtered.length} 场会议`),
        hasFilters && h(Button, {key:'reset', size:'sm', tone:'ghost', onClick:() => change(initial)}, '重置筛选'),
      ]),
    ]),
    D({ key: 'list', className: 'mw-section' }, [
      filtered.length && terms.length ? filtered.map(row => h(RecordResult, {
        key:row.id, row, trash:status === 'trash', onRestore, openRecord, limit:expanded[row.id] || 1,
        setLimit:n => setExpanded({...expanded, [row.id]:n}),
      })) : filtered.length ? D({ className: 'mw-panel mw-meeting-list' }, h('table', { className: 'mw-table' }, [
        h('thead', { key: 'h' }, h('tr', null, [h('th', { key: 't' }, '会议'), h('th', { key: 'd' }, '时间'), h('th', { key: 's' }, '状态'), h('th', { key: 'c' }, '事项'), h('th', { key: 'a' }, '操作')])),
        h('tbody', { key: 'b' }, filtered.map(m => h('tr', { key: m.id }, [
          h('td', { key: 't', style: { minWidth: 220 } }, [h('button', { type: 'button', className: 'mw-btn mw-btn-ghost', style: { padding: 0, minHeight: 0, fontWeight: 600, textAlign: 'left', whiteSpace: 'normal' }, onClick: () => onOpenMeeting(m.id) }, m.title || '未命名会议'), h('div', { key: 'x', className: 'mw-xs mw-muted' }, m.location || '地点待定')]),
          h('td', { key: 'd' }, [h('div', { key: 'd' }, fmtDateCN(m.date)), h('div', { key: 't', className: 'mw-xs mw-muted' }, fmtTimeLabel(m))]),
          h('td', { key: 's' }, h(StatusBadge, { status: m.status })),
          h('td', { key: 'c', className: 'mw-xs mw-muted' }, [m.actionCount ? `${m.actionCount} 条行动事项` : null, m.followPending ? `${m.followPending} 条待跟进` : null].filter(Boolean).join(' · ') || '—'),
          h('td', { key: 'a' }, D({ className: 'mw-row mw-row-wrap', style: { gap: 4 } }, status === 'trash' ? [
            h(Button, { key: 'r', size: 'sm', tone: 'primary', onClick: () => onRestore(m.id) }, '恢复'),
          ] : [
            h(Button, { key: 'o', size: 'sm', onClick: () => onOpenMeeting(m.id) }, m.status === 'archived' ? '查看' : '打开'),
            h(Button, { key: 'dup', size: 'sm', title: '只复制基本信息和参会人员文本，不复制记录、纪要、行动事项及个人跟进', onClick: () => onDuplicate(m.id) }, '复制'),
            h(Button, { key: 'ar', size: 'sm', onClick: () => onArchive(m) }, m.status === 'archived' ? '取消归档' : '归档'),
            h(Button, { key: 'del', size: 'sm', tone: 'danger', onClick: () => onDelete(m) }, '删除'),
          ])),
        ]))),
      ])) : h(EmptyState, { title: status === 'trash' ? '回收站为空' : '没有符合条件的会议' }, status === 'trash' ? '删除的会议会先进入回收站，可在此恢复。' : '调整筛选条件，或直接新建一场会议。', h('div', { key: 'a' }, h(Button, { key: 'n', tone: 'primary', onClick: onNewMeeting }, '新建会议'))),
    ]),
  ])
}
