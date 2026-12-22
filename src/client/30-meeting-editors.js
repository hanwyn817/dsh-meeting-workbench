function meetingParticipantLines(meeting) {
  const text = String(meeting?.participantText || '').trim()
  return text ? text.split(/\r?\n/).map(line => line.trim()).filter(Boolean) : []
}

function MaterialsEditor({ meeting, updateMeeting }) {
  const list = meeting.materials || []
  function add() { updateMeeting(m => ({ ...m, materials: [...(m.materials || []), { id: uid('material'), name: '会议资料', path: '', size: null, addedAt: nowIso() }] })) }
  function update(id, patch) { updateMeeting(m => ({ ...m, materials: m.materials.map(x => x.id === id ? { ...x, ...patch } : x) })) }
  return D({ className: 'mw-section' }, [
    D({ key: 'h', className: 'mw-section-title' }, ['会议资料', h('button', { key: 'a', type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm', onClick: add }, '+ 关联资料路径')]),
    list.length ? D({ key: 'l', className: 'mw-panel mw-list' }, list.map(item => D({ key: item.id, className: 'mw-list-row' }, [
      h('input', { key: 'n', className: 'mw-input', style: { width: '32%' }, value: item.name, placeholder: '资料名称', onChange: e => update(item.id, { name: e.target.value }) }),
      h('input', { key: 'p', className: 'mw-input mw-grow', value: item.path || '', placeholder: '本机或共享盘路径（可留空）', onChange: e => update(item.id, { path: e.target.value }) }),
      h(IconButton, { key: 'x', icon: 'trash', title: '移除资料关联', onClick: () => updateMeeting(m => ({ ...m, materials: m.materials.filter(x => x.id !== item.id) })) }),
    ]))) : h('div', { key: 'e', className: 'mw-empty-inline' }, '暂无会议资料关联。这里保存资料名称和本机路径引用，不会自动上传文件到云端。'),
  ])
}

function MeetingInfoForm({ meeting, updateMeeting, summaries, notify }) {
  const locations = [...new Set(summaries.map(s => s.location).filter(Boolean))]
  const field = (key, value) => updateMeeting(m => ({ ...m, [key]: value }))
  return D({ className: 'mw-info-form' }, [
    D({ key: 'title', className: 'mw-field' }, [
      h('span', { key: 'l', className: 'mw-field-title' }, '会议名称'),
      h('input', { key: 'i', className: 'mw-input', style: { fontSize: 17, fontWeight: 600, minHeight: 36 }, value: meeting.title || '', placeholder: '请输入会议名称', 'data-position': 'title', onChange: e => field('title', e.target.value) }),
    ]),
    D({ key: 'time', className: 'mw-grid4', style: { marginTop: 10 } }, [
      h(Field, { key: 'd', label: '会议日期' }, h('input', { className: 'mw-input', type: 'date', value: meeting.date || '', onChange: e => field('date', e.target.value) })),
      h(Field, { key: 's', label: '开始时间' }, h('input', { className: 'mw-input', type: 'time', value: meeting.startTime || '', onChange: e => field('startTime', e.target.value) })),
      h(Field, { key: 'e', label: '结束时间' }, h('input', { className: 'mw-input', type: 'time', value: meeting.endTime || '', onChange: e => field('endTime', e.target.value) })),
      h(Field, { key: 'l', label: '会议地点' }, [h('input', { key: 'i', className: 'mw-input', list: 'mw-location-list', value: meeting.location || '', placeholder: '例如：一号会议室', 'data-position': 'location', onChange: e => field('location', e.target.value) }), h('datalist', { key: 'd', id: 'mw-location-list' }, locations.map(x => h('option', { key: x, value: x })))]),
    ]),
    D({ key: 'status', style: { maxWidth: 260, marginTop: 10 } }, [
      h(Field, { key: 'st', label: '会议状态', hint: '状态仅用于辨识整理进度，可手动调整。' }, h('select', { className: 'mw-select', value: meeting.status || 'upcoming', onChange: e => field('status', e.target.value) }, STATUS_ORDER.map(s => h('option', { key: s, value: s }, STATUS_META[s].label)))),
    ]),
    h(Field, { key: 'theme', label: '会议主题', style: { marginTop: 10 } }, h('textarea', { className: 'mw-textarea', rows: 2, value: meeting.theme || '', placeholder: '可多行输入会议主题 / 议题背景', 'data-position': 'theme', onChange: e => field('theme', e.target.value) })),
    h(Field, { key: 'participants', label: '参会人员（直接输入文本）', hint: '每行一组，按需填写，例如：组长、XXX、XXX / 项目组：XXX、XXX。正式纪要和 AI 整理直接使用这段文本。', style: { marginTop: 14 } }, h('textarea', {
      className: 'mw-textarea', rows: 5, value: meeting.participantText || '',
      placeholder: '组长、XXX、XXX\n项目组：XXX、XXX\n运营组：XXX',
      'data-position': 'participantText', onChange: e => field('participantText', e.target.value),
    })),
    h('div', { key: 'mat' }, h(MaterialsEditor, { meeting, updateMeeting })),
    h(Field, { key: 'remarks', label: '备注（仅内部使用）', hint: '备注只用于你自己，不会发送给 AI，也不会进入正式纪要或 Word。', style: { marginTop: 14 } }, h('textarea', { className: 'mw-textarea', rows: 2, value: meeting.remarks || '', 'data-position': 'remarks', onChange: e => field('remarks', e.target.value) })),
  ])
}

function CreateMeetingModal({ onClose, onCreate, initial = {}, quick = false }) {
  const [title, setTitle] = useState(initial.title || '')
  const [date, setDate] = useState(initial.date || localDateStr())
  const [startTime, setStartTime] = useState(initial.startTime || '')
  const [endTime, setEndTime] = useState(initial.endTime || '')
  const [location, setLocation] = useState(initial.location || '')
  const [theme, setTheme] = useState(initial.theme || '')
  const [savingMode, setSavingMode] = useState('')
  const [more, setMore] = useState(!!initial.theme)
  const [error, setError] = useState('')
  const [titleError, setTitleError] = useState(false)
  const titleInput = useRef(null)
  const submitting = useRef(false)
  const formId = 'mw-create-meeting-form'
  const busy = !!savingMode
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ + Enter' : 'Ctrl + Enter'

  async function submit(mode) {
    if (submitting.current) return
    if (!title.trim()) {
      setTitleError(true)
      titleInput.current?.focus()
      return
    }
    setError('')
    submitting.current = true
    setSavingMode(mode)
    try {
      await onCreate({
        title: title.trim(), date, startTime, endTime, location: location.trim(), theme,
        remarks: initial.remarks || '', status: 'upcoming', source: initial.source || null,
        participantText: initial.participantText || '', materials: initial.materials || [],
      }, mode)
      onClose?.()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      submitting.current = false
      setSavingMode('')
    }
  }

  return h(Modal, {
    title: quick ? '快速记录' : '新建会议',
    onClose: busy ? undefined : onClose,
    width: quick ? 430 : 560,
    className: 'mw-create-modal',
    initialFocus: titleInput,
    footer: D({ className: 'mw-create-footer' },
      h(Button, { disabled: busy, tone: 'ghost', onClick: onClose }, '取消'),
      D({ className: 'mw-create-submit' },
        !quick && h(Button, { disabled: busy, busy: savingMode === 'record', onClick: () => submit('record'), title: shortcut },
          savingMode === 'record' ? '正在创建…' : '创建并记录'),
        h(Button, { tone: 'primary', type: 'submit', form: formId, disabled: busy, busy: savingMode === (quick ? 'record' : 'info') },
          savingMode === (quick ? 'record' : 'info') ? '正在创建…' : quick ? '开始记录' : '创建会议'))),
  }, h('form', { id: formId, onSubmit: event => { event.preventDefault(); void submit(quick ? 'record' : 'info') },
    onKeyDown: event => {
      if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.repeat || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      void submit('record')
    } },
    h('fieldset', { disabled: busy, className: 'mw-create-form' },
      h(Field, { label: '会议名称' },
        Inp({ ref: titleInput, className: 'mw-input', value: title, placeholder: '例如：项目评审会',
          'aria-required': true, 'aria-invalid': titleError || undefined, 'aria-describedby': titleError ? 'mw-create-title-error' : undefined,
          onChange: event => { setTitle(event.target.value); setTitleError(false); setError('') },
          onKeyDown: event => { if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.repeat)) event.preventDefault() },
        })),
      titleError && D({ id: 'mw-create-title-error', role: 'alert', className: 'mw-create-error' }, '请输入会议名称'),
      quick ? Span({ className: 'mw-small mw-muted' }, '按 Enter 开始记录，其他信息可稍后补充。') :
        h(React.Fragment, null,
          D({ className: 'mw-create-grid' },
            h(Field, { label: '会议日期' }, Inp({ className: 'mw-input', type: 'date', value: date, onChange: e => setDate(e.target.value) })),
            h(Field, { label: '会议地点' }, Inp({ className: 'mw-input', value: location, placeholder: '会议室或线上链接', onChange: e => setLocation(e.target.value) })),
            h(Field, { label: '开始时间' }, Inp({ className: 'mw-input', type: 'time', value: startTime, onChange: e => setStartTime(e.target.value) })),
            h(Field, { label: '结束时间' }, Inp({ className: 'mw-input', type: 'time', value: endTime, onChange: e => setEndTime(e.target.value) }))),
          Btn({ type: 'button', className: 'mw-btn mw-btn-ghost mw-btn-sm mw-create-more', 'aria-expanded': more,
            'aria-controls': 'mw-create-topic', onClick: () => setMore(value => !value) },
            h(Icon, { name: more ? 'chevronUp' : 'chevronDown', size: 14 }), '会议主题'),
          D({ id: 'mw-create-topic', hidden: !more },
            h(Field, { label: '会议主题' }, h('textarea', { className: 'mw-textarea', rows: 3, value: theme,
              placeholder: '填写会议议题或背景（选填）', onChange: e => setTheme(e.target.value) }))))),
    error && D({ role: 'alert', className: 'mw-notice error mw-create-submit-error' }, error)))
}
