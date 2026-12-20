function addDaysToDateString(value, days) {
  const d = new Date(`${value}T00:00:00`)
  d.setDate(d.getDate() + days)
  return localDateStr(d)
}

function occurrenceKey(o) { return `${o.uid}|${o.occurrenceId}` }

const IMPORT_STATES = {
  new: ['可导入', 'green'], changed: ['有变更', 'orange'],
  imported: ['已导入', 'gray'], cancelled: ['已取消', 'gray'],
}

function importTime(item) {
  const end = item.endDate && item.endDate !== item.startDate ? fmtShortDate(item.endDate) : ''
  if (item.allDay) return end ? '全天至 ' + end : '全天'
  return [item.startTime || '时间待定', [end, item.endTime].filter(Boolean).join(' ')].filter(Boolean).join('–')
}

function CalendarChanges({ item }) {
  if (!item.changes?.length) return D({ className: 'mw-small mw-muted' }, '该日程已恢复。')
  return D({ className: 'mw-change-list' }, item.changes.map(c =>
    D({ key: c.field }, Span({ className: 'mw-muted' }, c.label),
      h('del', null, c.from || '空'), Span(null, '→'), Span(null, c.to || '空'))))
}

function ImportTitle({ item }) {
  const title = item.title || '未命名会议'
  return Span({ className: 'mw-import-text' },
    h('strong', { title }, title),
    item.location && Span({ className: 'mw-import-meta', title: item.location }, item.location),
    item.recurring && Span({ className: 'mw-small mw-muted' }, '周期会议'))
}

function ImportRow({ item, checked, onCheck, onUpdate, onOpen, disabled }) {
  const [label, tone] = IMPORT_STATES[item.importStatus]
  const title = item.title || '未命名会议'
  const selectable = item.importStatus === 'new'
  return D({ className: 'mw-import-row', 'data-checked': checked },
    h(selectable ? 'label' : 'div', { className: 'mw-import-main' },
      selectable ? Inp({ type: 'checkbox', checked, disabled, 'aria-label': '选择 ' + title,
        onChange: e => onCheck(e.target.checked) }) : Span({ className: 'mw-import-marker' },
        h(Icon, { name: item.importStatus === 'changed' ? 'refresh' : item.cancelled ? 'close' : 'check', size: 14 })),
      Span({ className: 'mw-import-time' }, importTime(item)),
      h(ImportTitle, { item })),
    D({ className: 'mw-import-actions' },
      h(Badge, { tone }, label),
      item.importStatus === 'changed' && h(Button, { size: 'sm', onClick: onUpdate, disabled }, '核对变更'),
      item.existingMeetingId && h(Button, { size: 'sm', tone: 'ghost', disabled, onClick: () => onOpen(item.existingMeetingId, 'info') },
        '打开', h(Icon, { name: 'chevronRight', size: 13 }))),
    item.description && h('details', { className: 'mw-import-description' },
      h('summary', null, '日程说明'), D({ className: 'mw-wrap' }, item.description)))
}

function ImportView({ coremail, onRefreshSummaries, onOpenMeeting, onGo, initialIcs }) {
  const today = localDateStr()
  const [source, setSource] = useState(initialIcs || !coremail?.hasSecret ? 'ics-file' : 'coremail')
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(() => addDaysToDateString(today, (Number(coremail?.defaultRangeDays) || 30) - 1))
  const [file, setFile] = useState(initialIcs || null)
  const [pasted, setPasted] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState(null)
  const [selected, setSelected] = useState(new Set())
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [review, setReview] = useState(null)
  const fileInput = useRef(null)
  const page = useRef(null)
  const isFile = source === 'ics-file'
  const invalid = !from || !to || from > to
  const items = preview?.occurrences || []
  const validation = preview?.validation
  const search = query.trim().toLowerCase()
  const matches = items.filter(o => !search || [o.title, o.location].some(v => v?.toLowerCase().includes(search)))
  const visible = matches.filter(o => status === 'all' || o.importStatus === status)
  const available = visible.filter(o => o.importStatus === 'new')
  const chosen = items.filter(o => selected.has(occurrenceKey(o)) && o.importStatus === 'new')
  const hidden = chosen.length - available.filter(o => selected.has(occurrenceKey(o))).length
  const days = new Map()
  for (const item of visible) {
    if (!days.has(item.startDate)) days.set(item.startDate, [])
    days.get(item.startDate).push(item)
  }
  function reset() {
    setFeedback(''); setPreview(null); setSelected(new Set()); setError(''); setQuery(''); setStatus('all')
  }
  function range(start, end) {
    if (start === from && end === to) return
    setFrom(start); setTo(end); reset()
  }
  function check(list, value) {
    setSelected(prev => {
      const next = new Set(prev)
      for (const o of list) {
        if (value) next.add(occurrenceKey(o))
        else next.delete(occurrenceKey(o))
      }
      return next
    })
  }
  async function read(input = file) {
    if (busy || invalid) return
    reset()
    setBusy('read')
    try {
      let value
      if (isFile) {
        if (!input) throw new Error('请选择 ICS 文件或粘贴日历文本。')
        const text = input instanceof File ? await readFileAsText(input) : input.text
        if (!text?.trim()) throw new Error('日历内容为空，请重新选择文件或粘贴文本。')
        value = await mwApi('ics.preview', { icsText: text, fileName: input.name, from, to })
      } else value = await mwApi('coremail.fetch', { from, to, query: '' })
      setPreview(value)
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy('') }
  }
  function chooseFile(input) {
    if (!input || busy) return
    reset()
    setFile(input)
    if (!invalid) void read(input)
  }
  useEffect(() => { if (initialIcs?.text) void read(initialIcs) }, [])
  async function commit() {
    if (busy || !review) return
    const change = review.change
    const list = change ? [change] : chosen
    if (!list.length) return
    setFeedback('')
    setBusy('commit')
    setError('')
    try {
      const result = await mwApi('import.commit', {
        occurrences: list, selectedKeys: list.map(occurrenceKey), sourceKind: source, applyChanges: !!change,
      })
      const imported = new Map([...result.created, ...result.updated].map(m => [m.key, m.id]))
      for (const skipped of result.skipped) {
        if (skipped.reason === 'already_imported') imported.set(skipped.key, skipped.meetingId)
      }
      setPreview(prev => ({ ...prev, occurrences: prev.occurrences.map(o => {
        const id = imported.get(occurrenceKey(o))
        return id ? { ...o, importStatus: 'imported', existingMeetingId: id, changes: [] } : o
      }) }))
      if (!change) setSelected(new Set())
      const kept = result.updated[0]?.manualProtected || []
      if (change && result.updated.length) {
        setFeedback(kept.length ? '已更新日历，保留手动修改的字段：' + kept.map(c => c.label).join('、') : '已更新会议，原始记录和纪要已保留。')
      } else if (!change && result.created.length) setFeedback('已导入 ' + result.created.length + ' 场会议。')
      if (result.skipped.length) setError(result.skipped.length + ' 条日程状态已变化，已跳过。请重新读取后核对。')
      try { await onRefreshSummaries() }
      catch { setError('导入操作已完成，会议列表刷新失败。请重新打开工作台查看。') }
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy(''); setReview(null); page.current?.scrollTo({ top: 0 }) }
  }
  const openSettings = () => onGo('settings', { section: 'coremail' })
  const connection = !coremail?.hasSecret ? '尚未配置连接' : coremail.lastTest?.ok ? '最近连接测试成功' :
    coremail.lastTest?.at ? '最近连接测试失败' : '已保存凭据，尚未测试'
  const action = (name, icon, onClick, primary = false) => h(Button, {
    size: 'sm', disabled: !!busy, tone: primary ? 'primary' : '', onClick,
  }, h(Icon, { name: icon }), name)
  const readButton = h(Button, { tone: 'primary', busy: busy === 'read', disabled: !!busy || invalid,
    onClick: () => read() }, !busy && h(Icon, { name: 'refresh' }),
    isFile ? '重新解析' : preview ? '重新读取' : '读取日历')
  return D({ className: 'mw-import' },
    D({ className: 'mw-import-scroll mw-scroll', ref: page },
      D({ className: 'mw-import-inner' },
        D({ className: 'mw-page-head' },
          D({ className: 'mw-grow' }, h('h1', { className: 'mw-page-title' }, '日历导入'),
            P({ className: 'mw-page-sub' }, '先预览日程，确认后只导入勾选的会议。')),
          h(Button, { size: 'sm', tone: 'ghost', disabled: !!busy, onClick: openSettings }, h(Icon, { name: 'settings' }), '连接设置')),
        D({ className: 'mw-import-setup' },
          D({ className: 'mw-row mw-row-wrap' },
            D({ className: 'mw-import-switch', role: 'group', 'aria-label': '日历来源' },
              ...[['coremail', 'Coremail', 'calendar'], ['ics-file', 'ICS 文件', 'upload']].map(([id, label, icon]) =>
                Btn({ key: id, type: 'button', disabled: !!busy, 'aria-pressed': id === source,
                  onClick: () => { if (id !== source) { reset(); setSource(id) } } }, h(Icon, { name: icon }), label))),
            !isFile && Span({ className: 'mw-connection', title: coremail?.lastTest?.message },
              h(Icon, { name: coremail?.lastTest?.ok ? 'check' : 'info' }), connection)),
          D({ className: 'mw-import-range' },
            D({ className: 'mw-import-dates' },
              Inp({ type: 'date', className: 'mw-input', 'aria-label': '开始日期', disabled: !!busy, value: from, onChange: e => range(e.target.value, to) }),
              Span({ className: 'mw-muted' }, '至'),
              Inp({ type: 'date', className: 'mw-input', 'aria-label': '结束日期', disabled: !!busy, value: to, onChange: e => range(from, e.target.value) })),
            D({ className: 'mw-row mw-gap4' }, ...[1, 7, 30].map(n =>
              Btn({ key: n, type: 'button', disabled: !!busy, className: 'mw-btn mw-btn-sm mw-btn-ghost',
                'aria-pressed': from === today && to === addDaysToDateString(today, n - 1),
                onClick: () => range(today, addDaysToDateString(today, n - 1)) }, n === 1 ? '今天' : '未来 ' + n + ' 天'))),
            !isFile && coremail?.hasSecret && readButton),
          invalid && D({ role: 'alert', className: 'mw-range-error' }, !from || !to ? '请补全起止日期。' : '开始日期不能晚于结束日期。'),
          !isFile && !coremail?.hasSecret && D({ className: 'mw-import-connect' },
            Span({ className: 'mw-grow' }, '请先连接 Coremail 或 CalDAV 日历，也可直接使用 ICS 文件。'),
            action('配置连接', 'settings', openSettings, true)),
          isFile && D({ className: 'mw-import-file', 'data-drag': dragging, 'data-loaded': !!file,
            onDragOver: e => { e.preventDefault(); if (!busy) setDragging(true) },
            onDragLeave: e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false) },
            onDrop: e => {
              e.preventDefault(); setDragging(false)
              if (busy) return
              if (e.dataTransfer.files.length !== 1) { setError('请每次拖入一个 ICS 文件。'); return }
              chooseFile(e.dataTransfer.files[0])
            } },
            Inp({ type: 'file', ref: fileInput, accept: '.ics,text/calendar', hidden: true,
              onChange: e => { const input = e.target.files?.[0]; e.target.value = ''; chooseFile(input) } }),
            D({ className: 'mw-import-filename' }, h(Icon, { name: 'calendar', size: file ? 17 : 26 }),
              Span({ className: 'mw-ellipsis', title: file?.name }, file?.name || '拖入 .ics 文件，或选择本地文件')),
            D({ className: 'mw-row mw-row-wrap' },
              action(file ? '更换文件' : '选择文件', 'upload', () => fileInput.current.click(), !file),
              action('粘贴文本', 'edit', () => setPasted(typeof file?.text === 'string' ? file.text : '')),
              file && readButton))),
        feedback && D({ className: 'mw-notice mw-row', role: 'status' }, h(Icon, { name: 'check' }),
          Span({ className: 'mw-grow' }, feedback), h(IconButton, { icon: 'close', title: '关闭提示', onClick: () => setFeedback('') })),
        error && D({ className: 'mw-notice error', role: 'alert' }, error),
        busy === 'read' && D({ className: 'mw-import-empty', role: 'status' }, h(Spinner), '正在读取并核对日程…'),
        !preview && !busy && !error && !isFile && coremail?.hasSecret &&
          D({ className: 'mw-import-empty' }, h(Icon, { name: 'calendar', size: 28 }), '选择日期范围，点击「读取日历」预览日程。'),
        preview && D({ className: 'mw-import-results' },
          D({ className: 'mw-row mw-row-wrap' }, h('h2', null, '日程预览'),
            Span({ className: 'mw-small mw-muted', role: 'status' },
              (validation ? '原始事件 ' + validation.returned + ' 条 · 解析 ' + validation.parsed + ' 条 · ' : '') + '范围内 ' + items.length + ' 场')),
          validation && !validation.ok && h(Notice, { tone: 'warn' }, validation.message),
          items.length ? h(Fragment, null,
            D({ className: 'mw-import-filters' },
              D({ className: 'mw-row mw-row-wrap mw-gap4' }, ...[['all', '全部'], ...Object.entries(IMPORT_STATES).map(([k, v]) => [k, v[0]])].map(([key, label]) =>
                Btn({ type: 'button', key, className: 'mw-btn mw-btn-sm mw-btn-ghost', 'aria-pressed': key === status,
                  onClick: () => setStatus(key) }, label, ' ', key === 'all' ? matches.length : matches.filter(o => o.importStatus === key).length))),
              D({ className: 'mw-import-search' }, h(Icon, { name: 'search' }),
                Inp({ type: 'search', className: 'mw-input', 'aria-label': '搜索日程', placeholder: '搜索会议或地点', value: query, onChange: e => setQuery(e.target.value) }))),
            ...[...days].map(([day, events]) => D({ key: day, className: 'mw-import-day' },
              D({ className: 'mw-import-day-title' }, fmtDateCN(day, true), Span(null, events.length + ' 场')),
              ...events.map(item => h(ImportRow, { key: occurrenceKey(item), item, checked: selected.has(occurrenceKey(item)),
                disabled: !!busy, onCheck: value => check([item], value), onUpdate: () => setReview({ change: item }), onOpen: onOpenMeeting })))),
            !visible.length && D({ className: 'mw-import-empty' }, '没有符合筛选条件的日程',
              h(Button, { size: 'sm', onClick: () => { setQuery(''); setStatus('all') } }, '重置筛选'))) :
            D({ className: 'mw-import-empty' }, '所选日期范围内没有日程，请调整日期后重新读取。')))),
    preview && items.length > 0 && D({ className: 'mw-import-footer' },
      D({ className: 'mw-import-inner mw-row mw-row-wrap' },
        h(Button, { size: 'sm', disabled: !!busy || !available.length, onClick: () => check(available, true) }, '全选当前可导入'),
        h(Button, { size: 'sm', tone: 'ghost', disabled: !!busy || !chosen.length, onClick: () => setSelected(new Set()) }, '清空选择'),
        Span({ className: 'mw-grow' }),
        Span({ className: 'mw-small mw-muted', role: 'status' }, '已选 ' + chosen.length + ' 场' + (hidden ? '，其中 ' + hidden + ' 场不在当前结果中' : '')),
        h(Button, { tone: 'primary', disabled: !chosen.length || !!busy, onClick: () => setReview({}) }, '核对并导入', h(Icon, { name: 'chevronRight' })))),
    pasted !== null && h(Modal, { title: '粘贴 ICS 文本', width: 560, onClose: () => setPasted(null),
      footer: h(Button, { tone: 'primary', disabled: !pasted.trim(), onClick: () => {
        chooseFile({ text: pasted, name: '粘贴的 ICS 文本' }); setPasted(null)
      } }, invalid ? '使用文本' : '预览日程') },
      TA({ autoFocus: true, className: 'mw-textarea mw-mono', rows: 10, 'aria-label': 'ICS 文本', placeholder: 'BEGIN:VCALENDAR',
        value: pasted, onChange: e => setPasted(e.target.value) })),
    review && h(Modal, { title: review.change ? '核对日历变更' : '确认导入 ' + chosen.length + ' 场会议', width: 540,
      onClose: busy ? undefined : () => setReview(null),
      footer: D({ className: 'mw-row' },
        h(Button, { disabled: !!busy, onClick: () => setReview(null) }, '取消'),
        h(Button, { tone: 'primary', busy: busy === 'commit', onClick: commit }, review.change ? '应用变更' : '确认导入')) },
      validation && !validation.ok && h(Notice, { tone: 'warn' }, validation.message),
      review.change ? D({ className: 'mw-import-review' },
        h('strong', null, review.change.existingTitle || review.change.title),
        h(CalendarChanges, { item: review.change }),
        Span({ className: 'mw-small mw-muted' }, '仅更新未手动修改的字段，会议记录、纪要和个人跟进保持不变。')) :
        chosen.map(o => D({ key: occurrenceKey(o), className: 'mw-import-review' },
          h(ImportTitle, { item: o }),
          Span({ className: 'mw-small mw-muted' }, [fmtDateCN(o.startDate, true), importTime(o)].filter(Boolean).join(' · '))))))
}
