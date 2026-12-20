function addDaysToDateString(value, days) {
  const d = new Date(`${value}T00:00:00`)
  d.setDate(d.getDate() + days)
  return localDateStr(d)
}

function occurrenceKey(o) { return `${o.uid}|${o.occurrenceId}` }

function ImportOccurrenceTable({ items, selected, setSelected, sourceKind, onCommitSelected, onApplyChange, onOpenMeeting, busy, query, notify }) {
  const visible = items.filter(o => !query.trim() || `${o.title}\n${o.location}\n${o.organizer}`.toLowerCase().includes(query.trim().toLowerCase()))
  function toggle(key, checked) {
    setSelected(prev => { const next = new Set(prev); if (checked) next.add(key); else next.delete(key); return next })
  }
  const newVisible = visible.filter(o => o.importStatus === 'new')
  const selectedCount = [...selected].filter(key => items.some(o => occurrenceKey(o) === key && o.importStatus === 'new')).length
  return D({ className: 'mw-section' }, [
    D({ key: 'head', className: 'mw-row mw-row-wrap', style: { marginBottom: 8 } }, [
      h('strong', { key: 't' }, `可导入行程（${visible.length}）`),
      h('span', { key: 'c', className: 'mw-xs mw-muted' }, `已选择 ${selectedCount} 项 · 未选中的行程不会创建为会议`),
      h('span', { key: 'sp', className: 'mw-grow' }),
      h(Button, { key: 'all', size: 'sm', onClick: () => setSelected(new Set(newVisible.map(occurrenceKey))) }, '全选新增'),
      h(Button, { key: 'none', size: 'sm', onClick: () => setSelected(new Set()) }, '清空选择'),
      h(Button, { key: 'imp', size: 'sm', tone: 'primary', disabled: !selectedCount, busy: busy === 'commit', onClick: () => onCommitSelected(visible) }, `导入所选 ${selectedCount} 条`),
    ]),
    visible.length ? D({ key: 'list', className: 'mw-panel mw-list' }, visible.map(o => {
      const key = occurrenceKey(o)
      const status = o.importStatus
      const statusMeta = status === 'new' ? ['green', '可导入'] : status === 'changed' ? ['orange', '日历有变更'] : status === 'cancelled' ? ['red', '日历中已取消'] : ['gray', '已导入']
      return D({ key, className: 'mw-list-row', style: { alignItems: 'flex-start', flexWrap: 'wrap' } }, [
        status === 'new' ? h('input', { key: 'c', type: 'checkbox', checked: selected.has(key), onChange: e => toggle(key, e.target.checked), style: { marginTop: 3 } }) : h('span', { key: 'c', style: { width: 13 } }),
        D({ key: 'm', className: 'mw-grow', style: { flexBasis: 280 } }, [
          D({ key: 't', className: 'mw-row mw-row-wrap' }, [h('strong', { key: 't', style: { fontSize: 13 } }, o.title || '未命名会议'), h(Badge, { key: 'b', tone: statusMeta[0] }, statusMeta[1]), o.recurring ? h(Badge, { key: 'r', tone: 'gray' }, '周期会议 · 单次') : null, o.cancelled ? h(Badge, { key: 'x', tone: 'red' }, 'CANCELLED') : null]),
          D({ key: 's', className: 'mw-list-sub' }, `${fmtDateCN(o.startDate, true)} · ${o.allDay ? '全天' : (o.startTime || '时间待定') + (o.endTime ? '–' + o.endTime : '')}${o.location ? ' · ' + o.location : ''}${o.organizer ? ' · 组织人：' + o.organizer : ''}`),
          o.changes?.length ? h('div', { key: 'chg', className: 'mw-notice warn', style: { marginTop: 5, padding: '4px 7px' } }, o.changes.map((c, i) => h('div', { key: i }, `${c.label}：${c.from || '（空）'} → ${c.to || '（空）'}`))) : null,
          o.description ? h('div', { key: 'd', className: 'mw-xs mw-muted', style: { marginTop: 3, whiteSpace: 'pre-wrap' } }, clipText(o.description, 180)) : null,
        ]),
        D({ key: 'a', className: 'mw-row', style: { flexWrap: 'wrap' } }, [
          status === 'changed' ? h(Button, { key: 'ap', size: 'sm', tone: 'primary', onClick: () => onApplyChange(o) }, '应用日历更新…') : null,
          o.existingMeetingId ? h(Button, { key: 'o', size: 'sm', onClick: () => onOpenMeeting(o.existingMeetingId, 'info') }, '打开已导入会议') : null,
          status === 'cancelled' ? h('span', { key: 'c', className: 'mw-xs mw-muted' }, '日历源已取消，不会自动删除或覆盖你的人工记录。') : null,
        ]),
      ])
    })) : h(EmptyState, { key: 'e', title: '没有匹配的日历行程' }, '可调整日期范围、清除名称搜索，或使用下方 ICS 文件手动导入。'),
    sourceKind ? h('div', { key: 'source', className: 'mw-xs mw-muted', style: { marginTop: 6 } }, `当前列表来源：${sourceKind === 'coremail' ? 'Coremail / CalDAV 日历' : 'ICS 文件'} · 只导入你勾选的“可导入”会议`) : null,
  ])
}

function ImportView({ workspace, coremail, meetings, notify, onRefresh, onRefreshSummaries, onOpenMeeting, onGo, initialIcs }) {
  const today = localDateStr()
  const initialDays = Number(coremail?.defaultRangeDays) || 30
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(addDaysToDateString(today, initialDays - 1))
  const [query, setQuery] = useState('')
  const [items, setItems] = useState([])
  const [sourceKind, setSourceKind] = useState('')
  const [selected, setSelected] = useState(new Set())
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [fileName, setFileName] = useState('')

  function showCalendarResult(value) {
    const check = value.validation
    const summary = check?.ok ? check.message : ''
    setError(check && !check.ok ? check.message : '')
    setInfo(summary + value.range.from + ' 至 ' + value.range.to + ' 范围内有 ' +
      value.occurrences.length + ' 条日程。' + (value.occurrences.length ? '请勾选需要导入的会议。' : ''))
  }

  async function doFetch() {
    if (!from || !to || from > to) { notify?.('请填写有效的日期范围（开始日期不能晚于结束日期）。'); return }
    if (!coremail?.hasSecret) { setError('尚未配置并保存 Coremail 日历凭据。请先在设置中完成连接；也可以用下方 ICS 文件手动导入。'); return }
    setSelected(new Set()); setItems([])
    setBusy('fetch'); setError(''); setInfo('')
    try {
      const value = await mwApi('coremail.fetch', { from, to, query: '' })
      setItems(value.occurrences || [])
      setSourceKind('coremail')
      setSelected(new Set())
      showCalendarResult(value)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function previewIcs(text, name) {
    setSelected(new Set()); setItems([])
    setBusy('ics'); setError(''); setInfo('')
    try {
      const value = await mwApi('ics.preview', { icsText: text, fileName: name, from: from || today, to: to || addDaysToDateString(today, 89) })
      setItems(value.occurrences || []); setSourceKind('ics-file'); setFileName(name || 'ICS 文件')
      setSelected(new Set())
      setInfo(`已解析 ${value.occurrences.length} 条日历行程（${name || 'ICS 文件'}）。请选择要导入的会议。`)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function onFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try { await previewIcs(await readFileAsText(file), file.name) } catch (e) { setError(errorMessage(e)) }
    e.target.value = ''
  }
  useEffect(() => {
    if (initialIcs?.text) previewIcs(initialIcs.text, initialIcs.name || '粘贴的 ICS 内容')
  }, [])
  async function commitSelected(visible) {
    const keys = [...selected].filter(key => items.some(o => occurrenceKey(o) === key && o.importStatus === 'new'))
    if (!keys.length) { notify?.('请先勾选至少一场可导入的会议。'); return }
    setBusy('commit'); setError('')
    try {
      const result = await mwApi('import.commit', { occurrences: items, selectedKeys: keys, sourceKind: sourceKind || 'ics-file', applyChanges: false })
      const createdByKey = new Map((result.created || []).map(x => [x.key, x.id]))
      setItems(prev => prev.map(o => createdByKey.has(occurrenceKey(o)) ? { ...o, importStatus: 'imported', existingMeetingId: createdByKey.get(occurrenceKey(o)), changes: [] } : o))
      setSelected(new Set())
      await onRefreshSummaries?.()
      notify?.(`已导入 ${result.created.length} 场会议。未选择的行程没有导入；已导入的会议会出现在会议管理中。`)
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function applyChange(occ) {
    if (!window.confirm(`应用日历变更到“${occ.existingTitle || occ.title}”？\n只更新仍与上次导入一致的字段；你手动改过的字段会被保留，并显示跳过提示。`)) return
    setBusy('commit'); setError('')
    try {
      const result = await mwApi('import.commit', { occurrences: [occ], selectedKeys: [occurrenceKey(occ)], sourceKind: sourceKind || 'ics-file', applyChanges: true })
      const skipped = result.updated?.[0]?.manualProtected || []
      await onRefreshSummaries?.()
      await doFetchSilently()
      notify?.(skipped.length ? `已应用未被人工修改的日历字段；以下人工修改字段已保留：${skipped.map(x => x.label).join('、')}。` : '已应用日历更新，会议记录、行动事项和个人跟进事项均未改变。')
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function doFetchSilently() {
    setSelected(new Set())
    if (sourceKind !== 'coremail') return
    try {
      const value = await mwApi('coremail.fetch', { from, to, query: '' })
      setItems(value.occurrences || []); setSelected(new Set())
      showCalendarResult(value)
    } catch (e) { setInfo(''); setError(errorMessage(e)) }
  }
  const statusText = coremail?.lastTest?.ok ? `上次测试成功：${coremail.lastTest.message}` : coremail?.lastTest && coremail.lastTest.at ? `上次测试失败：${coremail.lastTest.message}` : '尚未测试连接'
  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [
      D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '日历导入'), h('p', { key: 's', className: 'mw-page-sub' }, '从 Coremail 日历选择性导入会议，或使用 ICS 文件作为备用方案。读取不等于导入，未选择的行程不会创建到工作台。')]),
      D({ key: 'r', className: 'mw-grow mw-row', style: { justifyContent: 'flex-end' } }, [h(Button, { key: 's', onClick: () => onGo('settings', { section: 'coremail' }) }, [h(Icon, { key: 'i', name: 'settings', size: 13 }), 'Coremail 连接设置'])]),
    ]),
    D({ key: 'conn', className: 'mw-panel mw-panel-pad', style: { marginBottom: 12 } }, [
      D({ key: 'h', className: 'mw-row mw-row-wrap' }, [
        h('strong', { key: 't' }, 'Coremail / CalDAV 连接'), h('span', { key: 'sp', className: 'mw-grow' }), h(Badge, { key: 'b', tone: coremail?.hasSecret ? 'green' : 'gray' }, coremail?.hasSecret ? '凭据已保存' : '尚未配置凭据'),
        coremail?.lastTest?.ok ? h(Badge, { key: 't', tone: 'green' }, '最近测试成功') : coremail?.lastTest?.at ? h(Badge, { key: 't', tone: 'red' }, '最近测试失败') : null,
      ]),
      D({ key: 's', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, statusText),
      !coremail?.hasSecret ? h(Notice, { key: 'n', tone: 'warn', style: { marginTop: 8 } }, '当前还没有可用于读取日历的凭据。请在设置中输入公司邮箱和客户端专用密码，点击「自动发现并连接」；本页下方仍可直接使用 ICS 文件。') : null,
      D({ key: 'range', className: 'mw-row mw-row-wrap', style: { marginTop: 10 } }, [
        h('label', { key: 'f', className: 'mw-row mw-xs mw-muted' }, ['从', h('input', { type: 'date', className: 'mw-input', style: { width: 138 }, value: from, onChange: e => setFrom(e.target.value) })]),
        h('label', { key: 't', className: 'mw-row mw-xs mw-muted' }, ['到', h('input', { type: 'date', className: 'mw-input', style: { width: 138 }, value: to, onChange: e => setTo(e.target.value) })]),
        D({ key: 'q', style: { position: 'relative', flex: '1 1 200px' } }, [h(Icon, { name: 'search', style: { position: 'absolute', margin: '8px 0 0 8px', color: 'var(--dsw-alias-label-secondary)' } }), h('input', { className: 'mw-input', style: { paddingLeft: 28 }, value: query, placeholder: '按会议名称 / 地点 / 组织人筛选', onChange: e => setQuery(e.target.value) })]),
        h(Button, { key: 'fetch', tone: 'primary', busy: busy === 'fetch', onClick: doFetch, disabled: !coremail?.hasSecret }, [h(Icon, { key: 'i', name: 'refresh', size: 13 }), '读取日历']),
      ]),
      error ? h(Notice, { key: 'err', tone: 'error', style: { marginTop: 8 } }, [h('div', { key: 'm' }, error), !coremail?.hasSecret ? h(Button, { key: 's', size: 'sm', onClick: () => onGo('settings', { section: 'coremail' }), style: { marginTop: 5 } }, '前往设置') : null]) : null,
      info ? h(Notice, { key: 'info', style: { marginTop: 8 } }, info) : null,
    ]),
    sourceKind === 'coremail' && items.length ? h(ImportOccurrenceTable, { key: 'coremail-list', items, selected, setSelected, sourceKind, onCommitSelected: commitSelected, onApplyChange: applyChange, onOpenMeeting, busy, query, notify }) : null,
    D({ key: 'ics', className: 'mw-panel mw-panel-pad', style: { marginTop: 14 } }, [
      D({ key: 'h', className: 'mw-section-title' }, 'ICS 文件导入（备用方案）'),
      D({ key: 'desc', className: 'mw-small mw-muted', style: { lineHeight: 1.7 } }, '无需配置邮箱连接。可从 Coremail 日历导出 .ics 文件，或粘贴 ICS 文本。导入前同样会按你选择的日期范围解析、筛选和去重。'),
      D({ key: 'row', className: 'mw-row mw-row-wrap', style: { marginTop: 8 } }, [
        h('label', { key: 'file', className: 'mw-btn' }, [h(Icon, { key: 'i', name: 'upload', size: 13 }), '选择 .ics 文件', h('input', { type: 'file', accept: '.ics,text/calendar', style: { display: 'none' }, onChange: onFileChange })]),
        h('input', { key: 'y', type: 'date', className: 'mw-input', style: { width: 138 }, value: from, onChange: e => setFrom(e.target.value), title: '解析起始日期' }),
        h('span', { key: 'to', className: 'mw-xs mw-muted' }, '至'),
        h('input', { key: 'z', type: 'date', className: 'mw-input', style: { width: 138 }, value: to, onChange: e => setTo(e.target.value), title: '解析结束日期' }),
        h(Button, { key: 'fetch', busy: busy === 'fetch', onClick: doFetch, disabled: !coremail?.hasSecret }, '重新读取 Coremail'),
      ]),
    ]),
    sourceKind === 'ics-file' && items.length ? h(ImportOccurrenceTable, { key: 'ics-list', items, selected, setSelected, sourceKind, fileName, onCommitSelected: commitSelected, onApplyChange: applyChange, onOpenMeeting, busy, query, notify }) : null,
  ])
}

function CoremailSettings({ coremail, onRefresh, notify }) {
  const [manual, setManual] = useState(coremail.provider === 'ics-url' && coremail.hasSecret)
  const [provider, setProvider] = useState(coremail.provider || 'caldav')
  const [serverUrl, setServerUrl] = useState(coremail.serverUrl || '')
  const [calendarUrl, setCalendarUrl] = useState(coremail.calendarUrl || '')
  const [account, setAccount] = useState(coremail.account || '')
  const [authType, setAuthType] = useState(coremail.authType || 'basic')
  const [defaultRangeDays, setDefaultRangeDays] = useState(String(coremail.defaultRangeDays || 30))
  const [secret, setSecret] = useState('')
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => {
    setProvider(coremail.provider || 'caldav'); setServerUrl(coremail.serverUrl || ''); setCalendarUrl(coremail.calendarUrl || '')
    setAccount(coremail.account || ''); setAuthType(coremail.authType || 'basic'); setDefaultRangeDays(String(coremail.defaultRangeDays || 30)); setSecret('')
  }, [coremail])
  async function discover() {
    if (busy || !account.trim() || !secret) return
    setBusy('discover'); setMessage('')
    try {
      const result = await mwApi('coremail.discover', { account:account.trim(), secret })
      setSecret('')
      setMessage('已找到并保存默认日历。'+result.coremail.lastTest.message)
      await onRefresh?.()
    } catch (e) {
      setMessage(errorMessage(e))
    } finally { setBusy('') }
  }
  async function testSaved() {
    setBusy('test'); setMessage('')
    try {
      const result = await mwApi('coremail.test')
      notify?.(result.test.message)
    } catch (e) { setMessage(errorMessage(e)) }
    finally { await onRefresh?.().catch(()=>{}); setBusy('') }
  }
  async function save(silent = false) {
    if (!secret && coremail.hasSecret && (serverUrl.trim()!==coremail.serverUrl || calendarUrl.trim()!==coremail.calendarUrl ||
        account.trim()!==coremail.account || authType!==coremail.authType || provider!==coremail.provider)) {
      setMessage('连接地址或账号已变更，请重新输入专用密码或令牌。');return false
    }
    if (!serverUrl.trim()) { setMessage('请填写服务地址或日历地址。'); return false }
    setBusy('save'); setMessage('')
    try {
      const value = await mwApi('coremail.save', { provider, serverUrl, calendarUrl, account, authType, defaultRangeDays, ...(secret ? { secret } : {}) })
      setSecret('')
      await onRefresh?.()
      if (!silent) { notify?.('已保存 Coremail 配置；保存配置不等于连接成功，请点击“测试连接”。'); setMessage('已保存。请点击“测试连接”验证真实连接。') }
      return true
    } catch (e) { setMessage(errorMessage(e)); return false } finally { setBusy('') }
  }
  async function test() {
    setBusy('test'); setMessage('')
    const saved = await save(true)
    if (!saved) { setBusy(''); return }
    try {
      const value = await mwApi('coremail.test', {})
      await onRefresh?.()
      setBusy('')
      if (value.test?.ok) notify?.(value.test.message)
      else setMessage(value.test?.message || '连接测试未通过')
    } catch (e) {
      await onRefresh?.().catch(() => {})
      setBusy(''); setMessage(errorMessage(e))
    }
  }
  async function disconnect() {
    if (!window.confirm('断开 Coremail 连接并删除安全凭据存储中的密码/令牌？\n服务器地址和账号会保留；已导入的会议和会议记录不会受影响。')) return
    setBusy('disconnect')
    try { await mwApi('coremail.save', { disconnect: true }); await onRefresh?.(); setMessage('已断开连接并清除保存的密码/令牌。'); notify?.('已断开 Coremail 连接。') }
    catch (e) { setMessage(errorMessage(e)) } finally { setBusy('') }
  }
  const last = coremail.lastTest
  return D({ className: 'mw-panel mw-panel-pad' }, [
    D({ key: 'h', className: 'mw-section-title' }, ['Coremail 连接', h(Badge, { key: 'b', tone: coremail.hasSecret ? 'green' : 'gray' }, coremail.hasSecret ? '凭据已保存' : '未保存凭据')]),
    D({key:'mode', className:'mw-row mw-row-wrap',style:{marginBottom:14}},[
      ...[false,true].map(value=>h(Button,{key:String(value),tone:manual===value?'primary':'ghost',disabled:!!busy,
        onClick:()=>{setManual(value);setMessage('');setSecret('');setAccount(coremail.account || '')}},
        value?'手动配置':'自动发现'))
    ]),
    !manual ? D({key:'auto',style:{maxWidth:820}},[
      D({key:'hint',className:'mw-small mw-muted',style:{marginBottom:12}},'输入公司邮箱和客户端专用密码。找到默认日历并验证读取成功后，才会保存连接。'),
      D({key:'fields',className:'mw-grid2'},[
        h(Field,{key:'account',label:'邮箱账号'},h('input',{className:'mw-input',type:'email',autoComplete:'username',
          value:account,disabled:!!busy,placeholder:'name@example.invalid',onChange:e=>setAccount(e.target.value)})),
        h(Field,{key:'secret',label:'客户端专用密码'},h('input',{className:'mw-input',type:'password',autoComplete:'off',
          disabled:!!busy,value:secret,placeholder:'由公司邮箱生成的专用密码',onChange:e=>setSecret(e.target.value),
          onKeyDown:e=>{if(e.key==='Enter' && !e.nativeEvent.isComposing) void discover()}}))
      ]),
      D({key:'ops',className:'mw-row mw-row-wrap',style:{marginTop:14}},[
        h(Button,{key:'go',tone:'primary',busy:busy==='discover',disabled:!!busy || !account.trim() || !secret,onClick:discover},
          busy==='discover'?'正在查找并测试…':'自动发现并连接'),
        coremail.hasSecret ? h(Button,{key:'verify',disabled:!!busy,busy:busy==='test',onClick:testSaved},'测试已保存连接') : null,
        coremail.hasSecret ? h(Button,{key:'disconnect',disabled:!!busy,tone:'ghost',onClick:disconnect},'断开连接') : null,
      ]),
      coremail.hasSecret ? D({key:'saved',className:'mw-small mw-muted mw-wrap',style:{marginTop:14}},
        '当前连接 · '+coremail.account+'  /  '+(coremail.provider==='ics-url'?'ICS 订阅':'CalDAV')+'  /  '+(coremail.serverUrl || '').split('/')[2]) : null,
      D({key:'tip',className:'mw-xs mw-muted',style:{marginTop:8}},'密码仅保存在 DSH 凭据存储中。特殊服务器地址、ICS 订阅和查询天数可在手动配置中设置。')
    ]) : [
    D({ key: 'g', className: 'mw-grid2' }, [
      h(Field, { key: 'p', label: '接入方式' }, h('select', { className: 'mw-select', value: provider, onChange: e => setProvider(e.target.value) }, [h('option', { key: 'caldav', value: 'caldav' }, 'CalDAV 日历接口（推荐先验证）'), h('option', { key: 'ics', value: 'ics-url' }, 'ICS 订阅地址（只读 ICS）')])),
      h(Field, { key: 's', label: '服务器或服务地址', hint: 'CalDAV：填写管理员提供的日历集合 URL；ICS 订阅：填写完整的 .ics 地址。' }, h('input', { className: 'mw-input', value: serverUrl, placeholder: 'https://…', onChange: e => setServerUrl(e.target.value) })),
      h(Field, { key: 'c', label: 'CalDAV 日历集合 URL（可选）', hint: '若日历集合与基础服务地址不同，可在此单独填写；它优先于上方服务地址。' }, h('input', { className: 'mw-input', value: calendarUrl, placeholder: 'https://…/calendar/', onChange: e => setCalendarUrl(e.target.value) })),
      h(Field, { key: 'a', label: '邮箱账号' }, h('input', { className: 'mw-input', value: account, placeholder: 'name@example.invalid', onChange: e => setAccount(e.target.value) })),
      h(Field, { key: 't', label: '授权方式' }, h('select', { className: 'mw-select', value: authType, onChange: e => setAuthType(e.target.value) }, [h('option', { key: 'b', value: 'basic' }, 'Basic：账号 + 密码 / 应用专用密码'), h('option', { key: 'b2', value: 'bearer' }, 'Bearer：授权令牌')])),
      h(Field, { key: 'r', label: '默认日历查询范围（天）' }, h('input', { className: 'mw-input', type: 'number', min: 1, max: 365, value: defaultRangeDays, onChange: e => setDefaultRangeDays(e.target.value) })),
    ]),
    D({ key: 'secret', className: 'mw-row mw-row-wrap', style: { marginTop: 10, alignItems: 'flex-end' } }, [
      D({ key: 'i', className: 'mw-grow', style: { flexBasis: 280 } }, h(Field, { label: authType === 'bearer' ? '授权令牌' : '密码 / 应用专用密码' }, h('input', { className: 'mw-input', type: 'password', autoComplete: 'off', value: secret, placeholder: coremail.hasSecret ? '已安全保存；留空表示不修改' : '仅保存在 DSH 系统凭据存储中', onChange: e => setSecret(e.target.value) }))),
      h(Button, { key: 'save', onClick: () => save(false), busy: busy === 'save' }, '保存配置'),
      h(Button, { key: 'test', tone: 'primary', onClick: test, busy: busy === 'test' }, '测试连接'),
      h(Button, { key: 'disconnect', tone: 'danger', onClick: disconnect, busy: busy === 'disconnect', disabled: !coremail.hasSecret }, '断开连接'),
    ]),
    ],
    message ? h(Notice, { key: 'msg', tone: /失败|错误|请|必须/.test(message) ? 'warn' : 'info', style: { marginTop: 8 } }, message) : null,
    !message && last ? h(Notice, { key: 'last', tone: last.ok ? 'info' : 'error', style: { marginTop: 8 } }, `${last.ok ? '连接测试成功' : '连接测试失败'}：${last.message}（${fmtDateTime(last.at)}）`) : message ? null : h('div', { key: 'notest', className: 'mw-xs mw-muted', style: { marginTop: 8 } }, '尚未测试连接。未进行真实连接测试前，本插件不会把配置状态当作已连接。'),
    manual ? h('div', { key: 'simple', className: 'mw-xs mw-muted', style: { marginTop: 8, lineHeight: 1.7 } }, '公司 Coremail 部署差异较大：如管理员确认 CalDAV 地址与授权方式，请按实际信息填写并点“测试连接”。测试失败会保留原因，不会退回模拟成功。无法连接时，仍可在“日历导入”使用 ICS 文件功能。') : null,
  ])
}

function moveArray(list, index, delta) {
  const next = [...list]
  const target = index + delta
  if (target < 0 || target >= next.length) return list
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

function PublicationSettings({ workspace, updateWorkspace, notify }) {
  const [draft, setDraft] = useState(() => ({ ...(workspace.settings.defaultPublication || {}) }))
  const [busy, setBusy] = useState(false)
  const field = (key, value) => setDraft(prev => ({ ...prev, [key]: value }))
  async function save() {
    setBusy(true)
    try { await updateWorkspace(ws => ({ ...ws, settings: { ...ws.settings, defaultPublication: draft } })); notify?.('已保存默认发布信息。只影响今后生成的纪要。') }
    catch (e) { notify?.(errorMessage(e)) } finally { setBusy(false) }
  }
  return D({ className: 'mw-panel mw-panel-pad' }, [
    D({ key: 'h', className: 'mw-row' }, [h('strong', { key: 't' }, '默认发布信息'), h('span', { key: 'sp', className: 'mw-grow' }), h(Button, { key: 's', tone: 'primary', onClick: save, busy }, '保存默认发布信息')]),
    h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { margin: '6px 0 10px' } }, '修改默认值不会改动已经生成的会议纪要。纪要中的发布信息始终可以在单场纪要里单独修改。'),
    D({ key: 'g', className: 'mw-grid3' }, [
      h(Field, { key: 'to', label: '默认主送' }, h('input', { className: 'mw-input', value: draft.to || '', onChange: e => field('to', e.target.value) })),
      h(Field, { key: 'cc', label: '默认抄送' }, h('input', { className: 'mw-input', value: draft.cc || '', onChange: e => field('cc', e.target.value) })),
      h(Field, { key: 'cl', label: '默认密级' }, h('input', { className: 'mw-input', value: draft.classification || '', onChange: e => field('classification', e.target.value) })),
      h(Field, { key: 'd', label: '默认发布部门' }, h('input', { className: 'mw-input', value: draft.department || '', onChange: e => field('department', e.target.value) })),
      h(Field, { key: 'r', label: '默认记录人' }, h('input', { className: 'mw-input', value: draft.recorder || '', placeholder: '可留空', onChange: e => field('recorder', e.target.value) })),
      h(Field, { key: 's', label: '默认审核 / 签发人' }, h('input', { className: 'mw-input', value: draft.signer || '', placeholder: '可留空', onChange: e => field('signer', e.target.value) })),
    ]),
  ])
}

function AiSettings({ workspace, models, defaults, updateWorkspace, notify }) {
  const ai = workspace.settings.ai
  const [provider, setProvider] = useState(ai.provider || '')
  const [model, setModel] = useState(ai.model || '')
  const [effort, setEffort] = useState(ai.reasoningEffort || '')
  const [prompt, setPrompt] = useState(ai.prompt || '')
  const [style, setStyle] = useState(ai.style || '')
  const [terminology, setTerminology] = useState(() => (ai.terminology || []).join('\n'))
  const [departmentNames, setDepartmentNames] = useState(() => (ai.departmentNames || []).join('\n'))
  const [styleReference, setStyleReference] = useState(ai.styleReference || '')
  const [useHistoricalStyle, setUseHistoricalStyle] = useState(!!ai.useHistoricalStyle)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    setProvider(ai.provider || ''); setModel(ai.model || ''); setEffort(ai.reasoningEffort || ''); setPrompt(ai.prompt || ''); setStyle(ai.style || '')
    setTerminology((ai.terminology || []).join('\n')); setDepartmentNames((ai.departmentNames || []).join('\n')); setStyleReference(ai.styleReference || ''); setUseHistoricalStyle(!!ai.useHistoricalStyle)
  }, [workspace.settings.ai])
  const modelList = models?.models || []
  const currentKey = provider && model ? `${provider}||${model}` : ''
  const selectedModelInfo = modelList.find(m => m.provider === provider && m.model === model)
  function selectModel(value) {
    if (!value) { setProvider(''); setModel(''); setEffort(''); return }
    const info = modelList.find(m => `${m.provider}||${m.model}` === value)
    if (!info) return
    setProvider(info.provider); setModel(info.model); setEffort(info.defaultReasoningEffort || '')
  }
  async function save() {
    setBusy(true)
    try {
      const next = {
        ...ai, provider, model, reasoningEffort: effort, prompt, style,
        terminology: terminology.split(/\n/).map(x => x.trim()).filter(Boolean),
        departmentNames: departmentNames.split(/\n/).map(x => x.trim()).filter(Boolean),
        styleReference, useHistoricalStyle,
      }
      await updateWorkspace(ws => ({ ...ws, settings: { ...ws.settings, ai: next } }))
      notify?.('已保存 AI 写作偏好。新生成的纪要会立即使用这些设置。')
    } catch (e) { notify?.(errorMessage(e)) } finally { setBusy(false) }
  }
  return D({ className: 'mw-panel mw-panel-pad' }, [
    D({ key: 'h', className: 'mw-row' }, [h('strong', { key: 't' }, 'AI 写作偏好'), h('span', { key: 'sp', className: 'mw-grow' }), h(Button, { key: 's', tone: 'primary', onClick: save, busy }, '保存写作偏好')]),
    h(Notice, { key: 'n', style: { margin: '8px 0 10px' } }, '会议工作台只调用 DSH 已配置并允许使用的模型服务，不新增外部 AI 账号，也不会把真实会议数据发往 DSH 之外的临时服务。未配置或模型不可用时，仍可手动记录、编辑和导出 Word。'),
    D({ key: 'model', className: 'mw-grid2' }, [
      h(Field, { key: 'm', label: '会议纪要整理使用的模型', hint: '留空表示使用 DSH 当前默认模型；此处仅显示 DSH 模型目录中允许选择的模型。' }, h('select', { className: 'mw-select', value: currentKey, onChange: e => selectModel(e.target.value) }, [
        h('option', { key: 'default', value: '' }, '沿用 DSH 默认模型'),
        ...(currentKey && !selectedModelInfo ? [h('option', { key: currentKey, value: currentKey }, `${provider} / ${model}（当前设置）`)] : []),
        ...modelList.map(m => h('option', { key: `${m.provider}||${m.model}`, value: `${m.provider}||${m.model}` }, `${m.providerName || m.provider} / ${m.name || m.model}`)),
      ])),
      h(Field, { key: 'e', label: '推理强度', hint: '部分模型可能不支持手动选择；留空使用模型默认值。' }, h('select', { className: 'mw-select', value: effort, onChange: e => setEffort(e.target.value) }, [
        h('option', { key: 'default', value: '' }, '模型默认'),
        ...(selectedModelInfo?.reasoningEfforts || []).map(e => h('option', { key: e, value: e }, e)),
        ...(effort && !(selectedModelInfo?.reasoningEfforts || []).includes(effort) ? [h('option', { key: 'cur', value: effort }, effort)] : []),
      ])),
    ]),
    models?.failures?.length ? h(Notice, { key: 'f', tone: 'warn', style: { marginTop: 8 } }, ['部分模型提供方不可用：', ...models.failures.map(f => `${f.name || f.id}：${f.message}`)].join('\n')) : null,
    D({ key: 'prompt', style: { marginTop: 10 } }, [
      D({ key: 'h', className: 'mw-row' }, [h('span', { key: 't', className: 'mw-section-title', style: { margin: 0 } }, '会议纪要 AI 系统提示词'), h('span', { key: 'sp', className: 'mw-grow' }), h(Button, { key: 'reset', size: 'sm', onClick: () => { if (window.confirm('恢复默认 AI 系统提示词？当前编辑的提示词会被替换。')) setPrompt(defaults?.aiPrompt || '') } }, '恢复默认提示词')]),
      h('textarea', { key: 'i', className: 'mw-textarea', rows: 15, value: prompt, onChange: e => setPrompt(e.target.value), style: { fontFamily: 'inherit', lineHeight: 1.75 } }),
      h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 4, lineHeight: 1.7 } }, '这里可独立维护写作角色、语言风格和准确性规则。程序会固定附加 JSON 输出契约、编号生成、字段校验和模板填充，不依赖提示词保证格式。'),
    ]),
    D({ key: 'style', className: 'mw-grid2', style: { marginTop: 10 } }, [
      h(Field, { key: 's', label: '正式公文写作风格' }, h('textarea', { className: 'mw-textarea', rows: 3, value: style, onChange: e => setStyle(e.target.value) })),
      h(Field, { key: 't', label: '常用专业术语 / 药品及产品名称（每行一个）', hint: '会要求模型原样保留这些名称。' }, h('textarea', { className: 'mw-textarea', rows: 3, value: terminology, placeholder: '示例产品\n用户体验\n试运行\n…', onChange: e => setTerminology(e.target.value) })),
      h(Field, { key: 'd', label: '常用部门名称（每行一个）', hint: '用于统一部门名称的规范写法。' }, h('textarea', { className: 'mw-textarea', rows: 3, value: departmentNames, placeholder: '设计组\n项目组\n…', onChange: e => setDepartmentNames(e.target.value) })),
      h('div', { key: 'hist' }, [
        h('label', { key: 'c', className: 'mw-check-row' }, [h('input', { type: 'checkbox', checked: useHistoricalStyle, onChange: e => setUseHistoricalStyle(e.target.checked) }), '授权使用以下历史写作风格参考']),
        h('textarea', { key: 'i', className: 'mw-textarea', rows: 3, value: styleReference, disabled: !useHistoricalStyle, placeholder: '粘贴用户授权的优秀历史纪要表达片段。仅借鉴格式和表达风格，不得引入具体会议事实。', onChange: e => setStyleReference(e.target.value) }),
      ]),
    ]),
    D({ key: 'warn', className: 'mw-xs mw-muted', style: { marginTop: 10, lineHeight: 1.7 } }, '历史风格参考只会在你主动勾选后加入提示词；提示词会明确要求不得把历史会议中的具体决议、人员、数据或行动事项带入本次纪要。'),
  ])
}

function TemplateSettings({ workspace, templates, refreshData, notify }) {
  const [busy, setBusy] = useState('')
  const [testResult, setTestResult] = useState(null)
  const [error, setError] = useState('')
  async function upload(file) {
    if (!file) return
    setBusy('upload'); setError(''); setTestResult(null)
    try {
      const base64 = await readFileAsBase64(file)
      await mwApi('template.upload', { name: file.name.replace(/\.[^.]+$/, ''), base64 })
      await refreshData?.()
      notify?.('已上传并激活 Word 模板；已检查必需字段。建议点击“用示例数据测试”。')
    } catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function activate(t) {
    if (t.active) return
    setBusy('activate'); setError('')
    try { await mwApi('template.activate', { id: t.id }); await refreshData?.(); notify?.(`已切换到模板：${t.name}`); setTestResult(null) }
    catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function remove(t) {
    if (t.source === 'builtin') return
    if (!window.confirm(`删除模板“${t.name}”？已导出的 Word 文件不受影响。`)) return
    setBusy('delete'); setError('')
    try { await mwApi('template.delete', { id: t.id }); await refreshData?.(); notify?.('已删除模板') }
    catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function test() {
    setBusy('test'); setError(''); setTestResult(null)
    try { const value = await mwApi('template.test', {}); setTestResult(value) }
    catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  async function reset() {
    if (!window.confirm('恢复为默认会议纪要模板？')) return
    setBusy('reset')
    try { await mwApi('template.activate', { id: 'builtin' }); await refreshData?.(); notify?.('已恢复默认模板'); setTestResult(null) }
    catch (e) { setError(errorMessage(e)) } finally { setBusy('') }
  }
  const active = templates.find(t => t.active) || templates.find(t => t.id === workspace.settings.templateId)
  return D({ className: 'mw-panel mw-panel-pad' }, [
    D({ key: 'h', className: 'mw-row mw-row-wrap' }, [
      h('strong', { key: 't' }, '会议纪要 Word 模板'),
      h(Badge, { key: 'b', tone: 'green' }, active ? `当前：${active.name}` : '未找到模板'),
      h('span', { key: 'sp', className: 'mw-grow' }),
      h('label', { key: 'u', className: 'mw-btn' }, [h(Icon, { key: 'i', name: 'upload', size: 13 }), '上传并更换模板', h('input', { type: 'file', accept: '.dotx,.docx', style: { display: 'none' }, onChange: e => { upload(e.target.files?.[0]); e.target.value = '' } })]),
      h(Button, { key: 'test', onClick: test, busy: busy === 'test' }, '检查兼容性 / 示例测试'),
      h(Button, { key: 'reset', onClick: reset, busy: busy === 'reset' }, '恢复默认模板'),
    ]),
    h(Notice, { key: 'n', style: { marginTop: 8 } }, '必须保留模板中的原有版式：Logo、页眉页脚、页面设置、字体字号、表格合并、边框、底色与签发信息布局。程序只按模板中的示例段落/行动事项样板行复制并填充，不使用 HTML、截图或重新排版。'),
    error ? h(Notice, { key: 'error', tone: 'error', style: { marginTop: 8 } }, error) : null,
    testResult ? h(Notice, { key: 'test', style: { marginTop: 8 } }, [
      h('div', { key: 't' }, `模板测试通过：${(testResult.fields || []).length} 个模板字段全部存在，用示例数据生成 ${testResult.bytes} 字节 .docx。`),
      h('div', { key: 'f', className: 'mw-xs mw-muted', style: { marginTop: 4 } }, `字段：${(testResult.fields || []).join('、')}`),
    ]) : null,
    h('div', { key: 'list', className: 'mw-panel mw-list', style: { marginTop: 10 } }, templates.map(t => D({ key: t.id, className: 'mw-list-row' }, [
      D({ key: 'm', className: 'mw-list-main' }, [D({ key: 't', className: 'mw-list-title' }, `${t.name}${t.active ? ' · 当前使用' : ''}`), D({ key: 's', className: 'mw-list-sub' }, `${t.source === 'builtin' ? '内置默认模板' : `上传于 ${fmtDateTime(t.uploadedAt)} · ${(t.size / 1024).toFixed(1)} KB`}${t.fileName ? ' · ' + t.fileName : ''}`)]),
      !t.active ? h(Button, { key: 'a', size: 'sm', onClick: () => activate(t), busy: busy === 'activate' }, '使用') : null,
      t.source !== 'builtin' ? h(Button, { key: 'x', size: 'sm', tone: 'danger', onClick: () => remove(t), busy: busy === 'delete' }, '删除') : null,
    ]))),
    h('div', { key: 'h2', className: 'mw-xs mw-muted', style: { marginTop: 8, lineHeight: 1.7 } }, `上传模板时会检查 ${21} 个必需占位符（会议名称、决议概述、议题、决议内容、行动事项六列、发布信息等），并保存为一个新的模板版本。不兼容模板会被拒绝，不会静默生成缺字段文件。`),
  ])
}

function DataSettings({ workspace, dataDir, loadWarnings, updateWorkspace, notify }) {
  const [exportDir, setExportDir] = useState(workspace.settings.exportDir || '')
  const [busy, setBusy] = useState(false)
  async function choose() {
    try { const picked = await runtimeCtx.uiWorkspace?.pickDirectory?.(); if (picked) setExportDir(picked) }
    catch (e) { notify?.(errorMessage(e)) }
  }
  async function save() {
    setBusy(true)
    try { await updateWorkspace(ws => ({ ...ws, settings: { ...ws.settings, exportDir } })); notify?.('已保存默认导出文件夹。') }
    catch (e) { notify?.(errorMessage(e)) } finally { setBusy(false) }
  }
  async function openData() {
    try { await mwApi('data.openDir', {}); notify?.('已在系统文件管理器中显示数据目录。') }
    catch (e) { notify?.(`打开数据目录失败：${errorMessage(e)}；目录路径为：${dataDir}`) }
  }
  return D({ className: 'mw-panel mw-panel-pad' }, [
    D({ key: 'h', className: 'mw-row' }, [h('strong', { key: 't' }, '本地数据与导出文件夹'), h('span', { key: 'sp', className: 'mw-grow' }), h(Button, { key: 'open', onClick: openData }, [h(Icon, { key: 'i', name: 'folder', size: 13 }), '打开数据目录'])]),
    D({ key: 'p', className: 'mw-xs mw-muted mw-mono', style: { marginTop: 6, wordBreak: 'break-all' } }, `数据目录：${dataDir}`),
    D({ key: 'p2', className: 'mw-xs mw-muted', style: { marginTop: 6, lineHeight: 1.7 } }, '会议数据仅写入本机 DSH 数据目录：每场会议独立 JSON 文件，写入采用临时文件、fsync 和原子重命名，并保留 .bak。数据和日志分离；普通日志不会记录会议正文或邮箱凭据。Coremail 密码/令牌只保存在系统凭据存储中。'),
    loadWarnings?.length ? h(Notice, { key: 'w', tone: 'warn', style: { marginTop: 8 } }, ['数据加载提示：', ...loadWarnings].join('\n')) : null,
    D({ key: 'exp', className: 'mw-section' }, [
      D({ key: 'h', className: 'mw-section-title' }, '默认 Word 导出文件夹'),
      D({ key: 'row', className: 'mw-row' }, [h('input', { key: 'i', className: 'mw-input mw-grow', value: exportDir, onChange: e => setExportDir(e.target.value) }), h(Button, { key: 'c', onClick: choose }, '选择文件夹…'), h(Button, { key: 's', tone: 'primary', onClick: save, busy }, '保存导出文件夹')]),
      h('div', { key: 'hint', className: 'mw-xs mw-muted', style: { marginTop: 5 } }, '每场会议导出前仍可修改文件名和保存文件夹。同名文件不会覆盖，会自动保存为带序号的副本。'),
    ]),
  ])
}

function SettingsView({ workspace, templates, models, coremail, defaults, dataDir, loadWarnings, updateWorkspace, refreshData, notify, initialSection }) {
  const sections = ['coremail', 'publication', 'ai', 'template', 'data']
  const sectionOrDefault = value => sections.includes(value) ? value : 'coremail'
  const [section, setSection] = useState(() => sectionOrDefault(initialSection))
  useEffect(() => { if (initialSection) setSection(sectionOrDefault(initialSection)) }, [initialSection])
  return D({ className: 'mw-page mw-scroll' }, [
    D({ key: 'head', className: 'mw-page-head' }, [D({ key: 'l' }, [h('h1', { key: 't', className: 'mw-page-title' }, '会议工作台设置'), h('p', { key: 's', className: 'mw-page-sub' }, '连接、发布默认值、AI 写作偏好与 Word 模板。修改默认值不会改动已经生成的会议纪要。')])]),
    h(Tabs, { key: 'tabs', value: section, onChange: setSection, items: [
      { id: 'coremail', label: 'Coremail 连接' },
      { id: 'publication', label: '默认发布信息' }, { id: 'ai', label: 'AI 写作偏好' },
      { id: 'template', label: 'Word 模板' }, { id: 'data', label: '数据与导出' },
    ] }),
    section === 'coremail' ? h(CoremailSettings, { key: 'c', coremail, onRefresh: refreshData, notify }) : null,
    section === 'publication' ? h(PublicationSettings, { key: 'pub', workspace, updateWorkspace, notify }) : null,
    section === 'ai' ? h(AiSettings, { key: 'ai', workspace, models, defaults, updateWorkspace, notify }) : null,
    section === 'template' ? h(TemplateSettings, { key: 'tpl', workspace, templates, refreshData, notify }) : null,
    section === 'data' ? h(DataSettings, { key: 'd', workspace, dataDir, loadWarnings, updateWorkspace, notify }) : null,
  ])
}
