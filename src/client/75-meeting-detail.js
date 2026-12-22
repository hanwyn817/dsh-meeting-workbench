function SaveIndicator({ state, lastSavedAt, error }) {
  const label = state === 'saving' ? '正在保存…' : state === 'error' ? '保存失败' : (lastSavedAt ? `已保存 ${fmtDateTime(lastSavedAt).slice(11)}` : '已保存')
  return Span({ role: 'status', className: `mw-save-state ${state === 'error' ? 'error' : state === 'saving' ? 'saving' : ''}`, title: error || '' }, [
    h('span', { key: 'd', className: 'mw-save-dot' }),
    label,
  ])
}

function adjacentMeetings(meetings, current) {
  // Include unsaved changes to the current meeting's date, time or archive status.
  const rows = meetings.map(row => row.id === current.id ? current : row)
  const status = current.status === 'archived' ? 'archived' : 'active'
  const ordered = filterMeetingList(rows, '', status)
  const index = ordered.findIndex(row => row.id === current.id)
  if (index < 0) return {}
  return { previous: ordered[index - 1], next: ordered[index + 1] }
}

function MeetingSwitch({ previous, next, onOpen }) {
  const [pending, setPending] = useState(false)
  function arrow(target, label, icon) {
    const title = target ? [label, target.date, fmtTimeLabel(target), target.title || '未命名会议'].filter(Boolean).join(' · ') : '没有' + label
    return h(IconButton, { icon, label, title, disabled: pending || !target, onClick: async () => {
      setPending(true)
      try { await onOpen(target.id) }
      finally { setPending(false) }
    } })
  }
  return D({ className: 'mw-meeting-switch', role: 'group', 'aria-label': '切换会议' },
    arrow(previous, '上一场会议', 'chevronLeft'), arrow(next, '下一场会议', 'chevronRight'))
}

function MeetingDetail({ meeting, workspace, meetings, tab, onSetTab, updateMeeting, onOpenMeeting, fromCalendar, onBack, onSaveNow, onFlush, onCheckpoint, saveState, lastSavedAt, saveError, onReloadActive, recovery, onRestoreRecovery, onDiscardRecovery, onApplySaved, notify, onGo, updateWorkspace }) {
  const neighbors = useMemo(() => adjacentMeetings(meetings, meeting),
    [meetings, meeting.id, meeting.date, meeting.startTime, meeting.status, meeting.deletedAt])
  const meetingSwitch = h(MeetingSwitch, { key: 'switch', ...neighbors, onOpen: id => onOpenMeeting(id, tab) })
  const [showAnnotations, setShowAnnotations] = useState(false)
  const page = useRef(null)
  useReadingPosition(meeting.id + '.page.' + tab, page)
  useFieldPosition(meeting.id + '.field.' + tab, page)
  const tabs = [
    { id: 'info', label: '会议信息' }, { id: 'record', label: '会议记录' },
    { id: 'actions', label: '行动事项', badge: meeting.actionItems.length },
    { id: 'followups', label: '需跟进事项', badge: meeting.followUps.filter(f => !f.completed).length },
    { id: 'minutes', label: '会议纪要输出', badge: meeting.minutes.data ? '已有纪要' : undefined },
  ]
  function setTitle(value) { updateMeeting(m => ({ ...m, title: value })) }
  function setStatus(value) {
    updateMeeting(m => ({ ...m, status: value, ...(value === 'archived' ? { archivedAt: m.archivedAt || nowIso(), archivedFrom: m.status === 'archived' ? m.archivedFrom : m.status } : {}) }))
  }
  return D({ className: 'mw-root mw-detail' }, [
    D({ key: 'head', className: 'mw-record-head' },
      D({ className: 'mw-record-title-row' }, [
        h(IconButton, { key: 'back', icon: 'back', title: fromCalendar ? '返回会议日历' : '返回会议管理', onClick: onBack }),
        meetingSwitch,
        h('input', { key: 'title', className: 'mw-record-title', value: meeting.title || '', placeholder: '未命名会议', 'aria-label': '会议名称', onChange: e => setTitle(e.target.value) }),
        h('select', { key: 'status', className: 'mw-select', style: { width: 112, minHeight: 28 }, value: meeting.status, onChange: e => setStatus(e.target.value), title: '会议状态' }, STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label))),
        h(SaveIndicator, { key: 'sv', state: saveState, lastSavedAt, error: saveError }),
        h(Button, { key: 'save', size: 'sm', onClick: onSaveNow, disabled: saveState === 'saving' }, '立即保存'),
      ])),
    h(Tabs, { key: 'tabs', value: tab, onChange: next => { setShowAnnotations(false); onSetTab(next) }, items: tabs, className: 'mw-detail-tabs', style: { margin: 0 } }),
    saveState === 'error' ? h(Notice, { key: 'saveerr', tone: 'error', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
      h('div', { key: 'm' }, saveError || '保存失败，内容仍在当前页面和本机草稿中。'),
      D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
        h(Button, { key: 'retry', size: 'sm', tone: 'primary', onClick: onSaveNow }, '重试保存'),
        h(Button, { key: 'reload', size: 'sm', onClick: onReloadActive }, '载入最新版本'),
      ]),
    ]) : null,
    recovery ? h(Notice, { key: 'recovery', tone: 'warn', style: { margin: '8px 14px 0', flex: '0 0 auto' } }, [
      h('div', { key: 'm' }, `发现一份本机未同步草稿（保存于 ${fmtDateTime(recovery.savedAt)}），与当前已保存内容不同。`),
      D({ key: 'b', className: 'mw-row', style: { marginTop: 5 } }, [
        h(Button, { key: 'r', size: 'sm', tone: 'primary', onClick: onRestoreRecovery }, '恢复本机草稿'),
        h(Button, { key: 'd', size: 'sm', onClick: onDiscardRecovery }, '丢弃本机草稿'),
      ]),
    ]) : null,
    h('div', { key: 'body', style: { flex: '1 1 auto', minHeight: 0, display: 'flex', flexDirection: 'column' } }, [
      tab === 'record' ? h(RecordWorkspace, { onCheckpoint, key: 'record', meetingSwitch, meeting, workspace, showAnnotations, updateMeeting, saveState, lastSavedAt, saveError, onSaveNow, onSwitchTab: onSetTab, notify, onFlush }) : null,
      tab === 'info' ? h('div', { key: 'info', ref: page, className: 'mw-page mw-scroll' }, [
        h(MeetingInfoForm, { key: 'form', meeting, updateMeeting, workspace, updateWorkspace, summaries: meetings, notify }),
      ]) : null,
      tab === 'actions' ? h('div', { key: 'actions', ref: page, className: 'mw-page mw-scroll mw-actions-page' }, [
        D({ key: 'h', className: 'mw-page-head' }, [D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '行动事项'), h('p', { key: 's', className: 'mw-page-sub' }, '按清单顺序写入正式纪要。个人待办请在「我的跟进」中管理。')])]),
        h(ActionItemsEditor, { key: 'ed', standalone: true, meeting, updateMeeting, workspace, onLocate: undefined, notify, onFlush }),
      ]) : null,
      tab === 'followups' ? h('div', { key: 'followups', ref: page, className: 'mw-page mw-scroll' }, [
        h(MeetingFollowUpsTab, { key: 'fl', meeting, workspace, updateMeeting, notify, onGoFollowups: () => onGo('followups') }),
      ]) : null,
      tab === 'minutes' ? h(MinutesTab, {
        key: 'minutes', meetingSwitch, meeting, workspace, updateMeeting, onFlush, onCheckpoint, onSaveNow,
        onApplySaved, notify, onSwitchTab: onSetTab,
        onReviewAnnotations: () => { setShowAnnotations(true); onSetTab('record') },
        onOpenExport: value => { onApplySaved?.(value.fullMeeting, value.meeting); },
      }) : null,
    ]),
  ])
}
