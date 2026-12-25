// Old recovery drafts may still contain the former follow-up form.
function simpleFollowUp(item, meetingId) {
  return {
    id: item.id, title: item.title || '', completed: !!item.completed, meetingId,
    ...(item.sourceAnnotationId ? { sourceAnnotationId: item.sourceAnnotationId } : {}),
  }
}

function FollowUpRow({ item, source, onOpen, onChange, onDelete, autoFocus }) {
  const title = item.title || ''
  return D({ className: 'mw-follow-row', 'data-done': !!item.completed },
    Inp({ type: 'checkbox', checked: !!item.completed,
      'aria-label': (item.completed ? '取消完成 ' : '完成 ') + (title || '未命名事项'),
      onChange: e => onChange({ completed: e.target.checked }) }),
    TA({ className: 'mw-follow-text', 'data-position': 'follow.' + item.id, 'aria-label': '事项内容', value: title, rows: 1,
      autoFocus, placeholder: '填写事项内容', onChange: e => onChange({ title: e.target.value }) }),
    onOpen ? Btn({ type: 'button', className: 'mw-follow-link', onClick: onOpen, title: [item.meetingDate, source].filter(Boolean).join(' · ') },
      h(Icon, { name: 'calendar', size: 14 }),
      Span({ className: 'mw-follow-source' },
        Span({ className: 'mw-ellipsis' }, source),
        item.meetingDate && h('time', { dateTime: item.meetingDate }, item.meetingDate)),
      h(Icon, { name: 'chevronRight', size: 13 })) : null,
    onDelete && h(IconButton, { icon: 'trash', title: '删除跟进事项', onClick: onDelete }))
}

function MeetingFollowUpsTab({ meeting, updateMeeting, onGoFollowups, compact = false }) {
  const added = useRef(null)
  function add() {
    const item = simpleFollowUp({ id: uid('followup') }, meeting.id)
    added.current = item.id
    updateMeeting(m => ({ ...m, followUps: [...m.followUps, item] }))
  }
  function remove(id) {
    if (window.confirm('删除这条跟进事项？')) {
      updateMeeting(m => ({ ...m, followUps: m.followUps.filter(f => f.id !== id) }))
    }
  }
  return D({ className: 'mw-follow-local' },
    D({ className: 'mw-row mw-row-wrap' },
      !compact && h('h1', { className: 'mw-page-title' }, '需跟进事项'),
      Span({ className: 'mw-grow' }),
      onGoFollowups && h(Button, { tone: 'ghost', size: 'sm', onClick: onGoFollowups }, '我的跟进', h(Icon, { name: 'chevronRight' })),
      h(Button, { size: 'sm', tone: compact ? 'ghost' : 'primary', onClick: add }, h(Icon, { name: 'plus' }), '新增事项')),
    meeting.followUps.length ? meeting.followUps.map(item => h(FollowUpRow, {
      key: item.id, item, autoFocus: added.current === item.id,
      onChange: patch => updateMeeting(m => ({
        ...m, followUps: m.followUps.map(f => f.id === item.id ? { ...f, ...patch } : f),
      })),
      onDelete: () => remove(item.id),
    })) : h(EmptyState, { title: '暂无跟进事项' }, '选中记录中的文字并标记为「跟进」，或直接新增。'))
}

function FollowupsView({ followUps, onOpenMeeting, onPatch }) {
  const pending = followUps.filter(item => !item.completed)
  return D({ className: 'mw-page mw-scroll mw-follow-page' },
    D({ className: 'mw-follow-sheet' },
      h('h1', { className: 'mw-page-title' }, '我的跟进'),
      pending.length ? h(Fragment, null,
        D({ className: 'mw-follow-columns' }, Span(null, '完成'), Span(null, '事项内容'), Span(null, '来源会议')),
        pending.map(item => h(FollowUpRow, {
          key: item.id, item, source: item.meetingTitle || '未命名会议',
          onOpen: () => onOpenMeeting(item.meetingId, 'followups'),
          onChange: patch => onPatch(item.id, item.meetingId, patch),
        }))) : followUps.length ? h(EmptyState, { title: '跟进事项已全部完成' }, '可在来源会议中查看已完成事项或取消勾选。')
        : h(EmptyState, { title: '暂无跟进事项' }, '在会议记录中选中文字并标记为「跟进」即可添加。')))
}
