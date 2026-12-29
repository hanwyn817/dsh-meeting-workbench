function recoveryComparable(m) {
  if (!m) return ''
  return JSON.stringify({
    title: m.title, date: m.date, startTime: m.startTime, endTime: m.endTime,
    location: m.location, theme: m.theme, remarks: m.remarks, status: m.status === 'finalized' ? 'completed' : m.status,
    participantText: m.participantText || '', materials: m.materials,
    record: { html: m.record?.html || '', plainText: m.record?.plainText || '' },
    annotations: m.annotations || [], actionItems: m.actionItems || [], followUps: m.followUps || [],
    minutes: { data: m.minutes?.data || null },
  })
}

// Each open editor owns its key. A successful save must not erase another editor's draft.
function recoverySession(saved) {
  const key = `mw.draft.${saved.id}.${uid('editor')}`
  let restored = null
  function pending(section, meeting) {
    const known = new Set(saved[section].versions.map(v => v.id))
    return meeting[section].versions.filter(v => !known.has(v.id))
  }
  function write(meeting) {
    try {
      const copy = { ...meeting, exports: [] }
      for (const section of ['record', 'minutes']) {
        copy[section] = { ...meeting[section], versions: pending(section, meeting) }
      }
      localStorage.setItem(key, JSON.stringify({ savedAt: nowIso(), meeting: copy }))
      return true
    } catch { return false }
  }
  function find() {
    const prefix = `mw.draft.${saved.id}`
    let latest = null
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const name = localStorage.key(i)
        if (name === key || (name !== prefix && !name?.startsWith(prefix + '.'))) continue
        const raw = localStorage.getItem(name)
        try {
          const { meeting, savedAt } = JSON.parse(raw)
          if (meeting?.id !== saved.id || !meeting.record || !meeting.minutes) continue
          if (recoveryComparable(meeting) === recoveryComparable(saved) &&
              !pending('record', meeting).length && !pending('minutes', meeting).length) continue
          if (!latest || savedAt > latest.savedAt) latest = { name, raw, meeting, savedAt }
        } catch {}
      }
    } catch {}
    return latest
  }
  function discard(draft) {
    try {
      if (localStorage.getItem(draft.name) === draft.raw) localStorage.removeItem(draft.name)
    } catch {}
  }
  function commit(meeting, clean) {
    saved = meeting
    if (!clean) return
    try { localStorage.removeItem(key) } catch {}
    if (restored) discard(restored)
    restored = null
  }
  return { key, write, find, discard, commit, pending, restoring(draft) { restored = draft } }
}

function readSavedNavigation() {
  try { return JSON.parse(localStorage.getItem('mw.nav') || 'null') || null } catch { return null }
}

function saveNavigation(view) {
  try {
    if (view.page === 'meeting') writeViewSetting(view.id + '.tab', view.tab)
    const safe = { ...view }
    delete safe.initialIcs
    delete safe.nonce
    localStorage.setItem('mw.nav', JSON.stringify(safe))
  } catch {}
}

const MW_PAGE_IDS = ['home', 'meetings', 'workspace', 'knowledge', 'calendar', 'import', 'followups', 'settings']

function pageNavigation(current, page, meetings) {
  const resume = current.page === 'meeting'
    ? { id: current.id, tab: current.tab, fromCalendar: !!current.fromCalendar }
    : current.resumeMeeting
  if (!resume?.id || !meetings.some(m => m.id === resume.id && !m.deletedAt)) return { page }
  if (page === 'workspace') return { page: 'meeting', ...resume }
  return { page, resumeMeeting: resume }
}

function WorkspaceStart({ meetings, onOpen, onNew, onBrowse }) {
  const recent = meetings.filter(m => !m.deletedAt)
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')).slice(0, 5)
  return D({ className: 'mw-page mw-scroll' },
    D({ className: 'mw-page-head' },
      D({ className: 'mw-grow' }, h('h1', { className: 'mw-page-title' }, '工作区'),
        P({ className: 'mw-page-sub' }, '打开或新建一场会议，记录讨论、跟进行动事项并整理纪要。')),
      D({ className: 'mw-row mw-row-wrap' },
        h(Button, { onClick: onBrowse }, '浏览全部会议'),
        h(Button, { tone: 'primary', onClick: onNew }, h(Icon, { name: 'plus' }), '新建会议'))),
    recent.length > 0 && D({ className: 'mw-panel mw-home-panel' },
      D({ className: 'mw-home-head' }, h('h3', null, '最近更新')),
      recent.map(meeting => h(MeetingInlineRow, { key: meeting.id, meeting, onOpen }))))
}

function MeetingWorkbenchApp() {
  const [loadingBoot, setLoadingBoot] = useState(true)
  const [sync, setSync] = useState({})
  const manualSync = useRef(false)
  const lastAppliedSync = useRef(0)
  const [sending, setSending] = useState(false)
  const syncing = sending || sync.busy
  const [bootError, setBootError] = useState('')
  const [workspace, setWorkspace] = useState(null)
  const [meetings, setMeetings] = useState([])
  const [followUps, setFollowUps] = useState([])
  const [templates, setTemplates] = useState([])
  const [models, setModels] = useState({ models: [], default: null, failures: [] })
  const [coremail, setCoremail] = useState(null)
  const [defaults, setDefaults] = useState(null)
  const [dataDir, setDataDir] = useState('')
  const [loadWarnings, setLoadWarnings] = useState([])
  const [today, setToday] = useState(localDateStr())
  const [calendarDay, setCalendarDay] = useState(() => localDateStr())
  const [view, setView] = useState({ page: 'home' })
  const [active, setActive] = useState(null)
  const [meetingLoading, setMeetingLoading] = useState(false)
  const contentRef = useRef(null)
  // Keep search terms in memory only, outside persisted navigation.
  const listSearch = useRef({})
  const recordJump = useRef(null)
  useLayoutEffect(() => {
    if (contentRef.current) contentRef.current.inert = meetingLoading
  }, [meetingLoading])
  const [saveState, setSaveState] = useState('saved')
  const [lastSavedAt, setLastSavedAt] = useState(null)
  const [saveError, setSaveError] = useState('')
  const [recovery, setRecovery] = useState(null)
  const [toast, setToast] = useState(null)
  const [createSeed, setCreateSeed] = useState(null)

  const viewRef = useRef(view)
  const settingsLeave = useRef('')
  function canLeaveSettings() {
    if (settingsLeave.current === 'busy') { notify('请等待当前设置操作完成。'); return false }
    return !settingsLeave.current || window.confirm('设置中有未保存的修改。放弃修改并离开？')
  }
  const workspaceRef = useRef(workspace)
  const activeRef = useRef(active)
  const dirtyRef = useRef(false)
  const editSeqRef = useRef(0)
  const saveTimerRef = useRef(null)
  const saveInFlightRef = useRef(null)
  const saveNowRef = useRef(null)
  const saveBlockedRef = useRef(false)
  const drafts = useRef(null)
  const openSeq = useRef(0)
  const toastIdRef = useRef(0)
  const initializedViewRef = useRef(false)
  const followupQueueRef = useRef(null)
  viewRef.current = view
  workspaceRef.current = workspace

  const notify = useCallback((message, tone = 'info', duration = 4800) => {
    toastIdRef.current += 1
    setToast({ id: toastIdRef.current, message, tone, duration })
  }, [])
  const clearToast = useCallback(() => setToast(null), [])

  function applyBootstrapData(data) {
    workspaceRef.current = data.workspace
    setWorkspace(data.workspace)
    setMeetings(data.meetings || [])
    setFollowUps(data.followUps || [])
    setTemplates(data.templates || [])
    setModels(data.models || { models: [], default: null, failures: [] })
    setCoremail(data.coremail || null)
    setDefaults(data.defaults || null)
    setDataDir(data.dataDir || '')
    setLoadWarnings(data.loadWarnings || [])
    setToday(data.today || localDateStr())
  }

  function upsertSummary(summary) {
    if (!summary || !summary.id) return
    setMeetings(prev => {
      const idx = prev.findIndex(x => x.id === summary.id)
      if (idx < 0) return [...prev, summary]
      const next = [...prev]
      next[idx] = summary
      return next
    })
  }

  const saveNow = useCallback(async function saveActiveNow() {
    clearTimeout(saveTimerRef.current)
    if (!activeRef.current) return { ok: true, revision: 0 }
    while (saveInFlightRef.current) {
      try { await saveInFlightRef.current } catch {}
    }
    if (!activeRef.current) return { ok: true, revision: 0 }
    if (!dirtyRef.current) return { ok: true, revision: activeRef.current.revision }
    if (saveBlockedRef.current) return { ok: false, revision: activeRef.current.revision, error: new Error(saveError || '保存已暂停，请处理冲突后重试。') }
    const snapshot = activeRef.current
    const seq = editSeqRef.current
    setSaveState('saving'); setSaveError('')
    const session = drafts.current
    session.write(snapshot)
    const promise = (async () => {
      try {
        const res = await mwApi('meeting.save', { meeting: snapshot, expectedRevision: snapshot.revision, editor: session.key })
        upsertSummary(res.summary)
        if (Array.isArray(res.followUps)) setFollowUps(res.followUps)
        if (drafts.current === session && activeRef.current?.id === snapshot.id) {
          const savedIrrelevantIds = new Set(res.meeting.annotations.filter(a => a.type === 'irrelevant').map(a => a.id))
          if (snapshot.annotations.some(a => a.type === 'irrelevant' && !savedIrrelevantIds.has(a.id))) {
            // A running older host may save the record while dropping annotations it cannot read.
            activeRef.current = { ...activeRef.current, revision: res.meeting.revision }
            setActive(activeRef.current)
            const error = new Error('后台未能保存「不相关」标注。请检查 DSH 版本。')
            error.code = 'annotation_not_saved'
            throw error
          }
          if (editSeqRef.current === seq) {
            activeRef.current = res.meeting
            setActive(res.meeting)
            dirtyRef.current = false
            setSaveState('saved')
            setLastSavedAt(res.meeting.updatedAt)
            session.commit(res.meeting, true)
          } else {
            // New typing happened while the request was in flight. Keep the new
            // content and only lift the server-assigned revision.
            const current = { ...activeRef.current, revision: res.meeting.revision }
            activeRef.current = current
            setActive(current)
            session.commit(res.meeting, false)
            session.write(current)
            dirtyRef.current = true
            setSaveState('saving')
            setTimeout(() => { void saveNowRef.current?.() }, 80)
          }
        }
        return { ok: true, revision: activeRef.current?.revision ?? res.meeting.revision }
      } catch (error) {
        if (drafts.current === session && activeRef.current?.id === snapshot.id) {
          setSaveState('error')
          const message = error?.code === 'conflict'
            ? '会议已在其他窗口更新，当前编辑没有覆盖较新内容。请“载入最新版本”后合并你的修改。'
            : error?.code === 'annotation_not_saved' ? error.message
              : `保存失败：${errorMessage(error)}。请检查本地服务或 DSH 连接后重试。`
          setSaveError(message + (session.write(activeRef.current) ? ' 已保留本机草稿。' : ' 本机草稿也写入失败，请勿关闭页面，请先复制内容。'))
          if (['conflict', 'annotation_not_saved'].includes(error?.code)) saveBlockedRef.current = true
        }
        return { ok: false, revision: activeRef.current?.revision || 0, error }
      } finally {
        saveInFlightRef.current = null
      }
    })()
    saveInFlightRef.current = promise
    return await promise
  }, [saveError])

  useEffect(() => { saveNowRef.current = saveNow }, [saveNow])

  const scheduleAutoSave = useCallback(() => {
    clearTimeout(saveTimerRef.current)
    if (!drafts.current.write(activeRef.current)) {
      setSaveState('error')
      setSaveError('本机草稿写入失败，仍会尝试保存到 DSH。保存成功前请勿关闭页面。')
    }
    saveTimerRef.current = setTimeout(() => { void saveNowRef.current?.() }, 850)
  }, [])

  const mutateActive = useCallback((recipe, options = {}) => {
    const current = activeRef.current
    if (!current) return
    const next = typeof recipe === 'function' ? recipe(current) : recipe
    if (!next || next === current) return
    activeRef.current = next
    setActive(next)
    if (options.save === false) return
    editSeqRef.current += 1
    dirtyRef.current = true
    if (!saveBlockedRef.current) setSaveState('saving')
    scheduleAutoSave()
  }, [scheduleAutoSave])

  const flushActive = useCallback(async () => {
    clearTimeout(saveTimerRef.current)
    while (saveInFlightRef.current) {
      try { await saveInFlightRef.current } catch {}
    }
    if (!activeRef.current) return 0
    if (dirtyRef.current) {
      if (saveBlockedRef.current) throw new Error(saveError || '存在未解决的保存冲突，请先载入最新版本。')
      const result = await saveNowRef.current?.()
      if (!result?.ok) throw result?.error || new Error(saveError || '保存失败')
      if (dirtyRef.current) throw new Error('有新输入正在保存，请稍后重试。')
    }
    return activeRef.current?.revision || 0
  }, [saveError])

  async function checkpoint(meeting, kind) {
    const seq = editSeqRef.current
    const session = drafts.current
    try {
      if (activeRef.current !== meeting) throw new Error('当前内容已更新，请核对后重试。')
      const expectedRevision = await flushActive()
      await mwApi('snapshot.create', { id:meeting.id, expectedRevision, kind })
      if (drafts.current !== session || editSeqRef.current !== seq ||
          activeRef.current?.revision !== expectedRevision || activeRef.current?.id !== meeting.id)
        throw new Error('备份期间会议已变化，请核对后重试。')
      return true
    } catch (e) {
      notify('未替换当前内容。' + errorMessage(e), 'error')
      return false
    }
  }

  function adoptServerMeeting(meeting, summary) {
    if (!meeting || activeRef.current?.id !== meeting.id || meeting.revision < activeRef.current.revision) return
    if (dirtyRef.current) {
      const current = activeRef.current
      if (meeting.revision === current.revision + 1) {
        activeRef.current = {...current,revision:meeting.revision,exports:meeting.exports}
        setActive(activeRef.current)
      }
      return
    }
    activeRef.current = meeting
    setActive(meeting)
    dirtyRef.current = false
    saveBlockedRef.current = false
    editSeqRef.current += 1
    setSaveState('saved'); setSaveError('')
    setLastSavedAt(meeting.updatedAt)
    drafts.current.commit(meeting, true)
    if (summary) upsertSummary(summary)
  }

  async function refreshData() {
    const data = await mwApi('bootstrap')
    applyBootstrapData(data)
    return data
  }
  const refreshDataRef = useRef(null)
  refreshDataRef.current = refreshData
  const refreshDataStable = useCallback(async () => await refreshDataRef.current(), [])
  const updateWorkspace = useCallback(async (updater, customKey) => {
    const current = workspaceRef.current
    const next = typeof updater === 'function' ? updater(current) : updater
    const res = await mwApi('workspace.save', { workspace: next, customKey })
    workspaceRef.current = res.workspace
    setWorkspace(res.workspace)
    if (res.templates) setTemplates(res.templates)
    return res.workspace
  }, [])

  function calendarOrigin() {
    const current = viewRef.current
    return current.page === 'calendar' || (current.page === 'meeting' && current.fromCalendar)
  }
  function ensureDraft() {
    if (!dirtyRef.current || drafts.current.write(activeRef.current)) return true
    notify('本机草稿写入失败，已暂停离开。请先复制内容或重试保存。', 'error')
    return false
  }
  async function openMeeting(id, tab, options = {}) {
    if (followupQueueRef.current.dirty()) {
      try { await flushFollowupEdits() } catch {return false}
    }
    if (viewRef.current.page === 'meeting' && activeRef.current?.id === id && !options.force) {
      if (tab) setView(v => ({ ...v, tab }))
      return true
    }
    if (!options.skipFlush && viewRef.current.page === 'meeting' && activeRef.current) {
      try { await flushActive() }
      catch (error) {
        if (!ensureDraft()) return false
        if (!window.confirm(`切换会议前保存失败：${errorMessage(error)}\n\n仍要切换吗？未保存内容已留在本机草稿，可在下次打开该会议时恢复。`)) return false
      }
    }
    if (viewRef.current.page === 'meeting') {
      // Keep the focused editor mounted and inert until the next meeting replaces it.
      if (!contentRef.current?.querySelector('.mw-body-focus')) setActive(null)
      activeRef.current = null; dirtyRef.current = false
      clearTimeout(saveTimerRef.current)
    }
    const request = ++openSeq.current
    setMeetingLoading(true); setSaveError(''); setRecovery(null)
    try {
      const data = await mwApi('meeting.get', { id })
      if (request !== openSeq.current) return false
      const meeting = data.meeting
      activeRef.current = meeting
      setActive(meeting)
      dirtyRef.current = false
      saveBlockedRef.current = false
      setSaveState('saved'); setLastSavedAt(meeting.updatedAt)
      const last = readViewSetting(id + '.tab', null)
      const restored = ['info', 'record', 'minutes', 'actions', 'followups'].includes(last) && last
      const defaultTab = tab || restored || options.fallbackTab || (meeting.minutes?.data ? 'minutes' : (meeting.record?.plainText ? 'record' : (meeting.status === 'recording' || meeting.status === 'to-organize' ? 'record' : 'info')))
      recordJump.current = options.recordJump || null
      setView({ page: 'meeting', id, tab: defaultTab, fromCalendar: options.fromCalendar ?? calendarOrigin() })
      drafts.current = recoverySession(meeting)
      setRecovery(drafts.current.find())
      setMeetingLoading(false)
      return true
    } catch (error) {
      if (request !== openSeq.current) return false
      setActive(null)
      setMeetingLoading(false)
      notify(`打开会议失败：${errorMessage(error)}`)
      setView({ page: calendarOrigin() ? 'calendar' : 'meetings' })
      return false
    }
  }

  async function navigate(page, payload = {}) {
    if (viewRef.current.page === 'settings' && page === 'settings' && !payload.section) return
    if (page !== 'record-quick' && !canLeaveSettings()) return
    if (followupQueueRef.current.dirty()) {
      try {await flushFollowupEdits()} catch {return}
    }
    if (page === 'record-quick') {
      setCreateSeed({ initial: {}, quick: true })
      return
    }
    if (page === 'meeting') { await openMeeting(payload.id, payload.tab); return }
    const next = pageNavigation(viewRef.current, page, meetings)
    if (next.page === 'meeting') {
      if (viewRef.current.page === 'meeting') return
      await openMeeting(next.id, next.tab, { fromCalendar: !!next.fromCalendar })
      return
    }
    if (viewRef.current.page === 'meeting' && activeRef.current) {
      try { await flushActive() }
      catch (error) {
        if (!ensureDraft()) return
        if (!window.confirm(`离开会议前保存失败：${errorMessage(error)}\n\n仍要离开吗？未保存内容已留在本机草稿。`)) return
      }
      activeRef.current = null; setActive(null); dirtyRef.current = false
      clearTimeout(saveTimerRef.current)
      setSaveState('saved'); setSaveError(''); setRecovery(null)
    }
    openSeq.current++
    setMeetingLoading(false)
    if (!MW_PAGE_IDS.includes(page)) { setView({ page: 'home' }); return }
    if (page === 'settings' && payload.section) next.section = payload.section
    setView(next)
  }
  async function reloadActiveFromServer() {
    const current = activeRef.current
    if (!current) return
    if (!ensureDraft()) return
    if (!window.confirm('载入服务器上最新保存的版本？\n当前未保存的修改仍保留在本机草稿中；载入后可在提示条中选择恢复。')) return
    dirtyRef.current = false; saveBlockedRef.current = false
    setSaveError(''); setSaveState('saved')
    const id = current.id
    const tab = viewRef.current.tab || 'record'
    await openMeeting(id, tab, { force: true, skipFlush: true })
  }

  async function loadInitial() {
    setLoadingBoot(true); setBootError('')
    try {
      const data = await mwApi('bootstrap')
      applyBootstrapData(data)
      await followupQueueRef.current.recover(data.dataDir, data.followUps || []).catch(() => {})
      const nav = readSavedNavigation()
      let restored = false
      if (nav?.page === 'meeting' && nav.id && data.meetings?.some(m => m.id === nav.id && !m.deletedAt)) {
        restored = await openMeeting(nav.id, nav.tab || undefined, { skipFlush: true, fromCalendar: !!nav.fromCalendar })
      }
      if (!restored) {
        if (nav && MW_PAGE_IDS.includes(nav.page)) setView({ ...pageNavigation(nav, nav.page, data.meetings || []), ...(nav.page === 'settings' && nav.section ? { section: nav.section } : {}) })
        else setView({ page: nav?.page === 'meeting' ? 'workspace' : 'home' })
      }
      if (data.loadWarnings?.length) notify(`数据加载提示：${data.loadWarnings.join('；')}`, 'info', 7000)
    } catch (error) {
      setBootError(errorMessage(error))
    } finally { setLoadingBoot(false) }
  }
  useEffect(() => { void loadInitial() }, [])
  useEffect(() => {
    let stopped = false, timer
    async function poll() {
      try {
        if (manualSync.current) return
        const state = await mwApi('sync.status')
        if (stopped || manualSync.current) return
        setSync(state)
        if (state.last?.applied && lastAppliedSync.current !== state.last.at) {
          await refreshDataStable()
          if (['meeting', 'knowledge'].includes(viewRef.current.page))
            notify('收到远程更新。请先保留未保存的编辑，再重新打开当前内容查看。', 'info')
        }
        lastAppliedSync.current = state.last?.at
      } catch {} finally {
        if (!stopped) timer = setTimeout(poll, 5000)
      }
    }
    void poll()
    return () => { stopped = true; clearTimeout(timer) }
  }, [refreshDataStable])
  useEffect(() => { if (!loadingBoot && workspace) saveNavigation(view) }, [view, loadingBoot, workspace])
  useEffect(() => {
    const flushPending = () => { void followupQueueRef.current.flush().catch(() => {}) }
    const unload = event => {
      if (followupQueueRef.current.dirty()) {
        flushPending()
        event.preventDefault(); event.returnValue = ''
      }
      if (settingsLeave.current) { event.preventDefault(); event.returnValue = '' }
      if (dirtyRef.current) {
        drafts.current.write(activeRef.current)
        event.preventDefault(); event.returnValue = ''
      }
    }
    const pagehide = () => { flushPending(); if (dirtyRef.current) { drafts.current.write(activeRef.current); void saveNowRef.current?.() } }
    const visibility = () => {
      if (document.visibilityState !== 'hidden') return
      flushPending()
      if (dirtyRef.current) void saveNowRef.current?.()
    }
    window.addEventListener('beforeunload', unload)
    window.addEventListener('pagehide', pagehide)
    document.addEventListener('visibilitychange', visibility)
    return () => { flushPending(); window.removeEventListener('beforeunload', unload); window.removeEventListener('pagehide', pagehide); document.removeEventListener('visibilitychange', visibility) }
  }, [])

  function handleNewMeeting(seed = {}) { setCreateSeed(seed) }
  async function createMeeting(fields, mode) {
    if (!canLeaveSettings()) throw new Error('已取消新建会议。')
    await flushActive()
    const res = await mwApi('meeting.create', { meeting: fields })
    upsertSummary(res.summary)
    if (res.followUps) setFollowUps(res.followUps)
    if (dirtyRef.current) {
      setCreateSeed(null)
      notify('已创建会议。当前修改尚未保存，请稍后从会议管理打开新会议。')
      return
    }
    openSeq.current++
    setMeetingLoading(false)
    drafts.current = recoverySession(res.meeting)
    activeRef.current = res.meeting
    setActive(res.meeting)
    dirtyRef.current = false; saveBlockedRef.current = false
    setSaveState('saved'); setSaveError(''); setLastSavedAt(res.meeting.updatedAt)
    setRecovery(null)
    const fromCalendar = calendarOrigin()
    if (fromCalendar && res.meeting.date) setCalendarDay(res.meeting.date)
    setView({ page: 'meeting', id: res.meeting.id, fromCalendar, tab: mode === 'record' ? 'record' : 'info' })
    setCreateSeed(null)
    notify?.(mode === 'record' ? '会议已创建，可以直接开始记录。' : '会议已创建，可以在“会议信息”中继续完善或直接进入会议记录。')
  }
  function handleCreateSeedClose() { setCreateSeed(null) }

  async function duplicateMeeting(id) {
    try {
      await flushActive()
      const res = await mwApi('meeting.duplicate', { id })
      upsertSummary(res.summary)
      await openMeeting(res.meeting.id, 'info')
      notify('已创建会议副本：只复用了基本信息、人员（实际参会已重置）和资料名称，未复制会议记录、正式纪要、行动事项或个人跟进。')
    } catch (error) { notify(`复制会议失败：${errorMessage(error)}`, 'error') }
  }
  async function deleteMeeting(summary) {
    if (!window.confirm(`删除“${summary.title || '未命名会议'}”？\n会议会进入回收站，可稍后恢复；不会永久删除数据文件。`)) return
    try { const res = await mwApi('meeting.delete', { id: summary.id }); upsertSummary(res.summary); notify('会议已移入回收站，可在会议管理的“回收站”中恢复。') }
    catch (error) { notify(`删除失败：${errorMessage(error)}`, 'error') }
  }
  async function restoreMeeting(id) {
    try { const res = await mwApi('meeting.restore', { id }); upsertSummary(res.summary); notify('会议已从回收站恢复。') }
    catch (error) { notify(`恢复失败：${errorMessage(error)}`, 'error') }
  }
  async function toggleArchive(summary) {
    try {
      const got = await mwApi('meeting.get', { id: summary.id })
      const m = got.meeting; const now = nowIso()
      if (m.status === 'archived') { m.status = m.archivedFrom || (m.minutes.data ? 'draft' : 'to-organize'); m.archivedAt = null; m.archivedFrom = null; m.updatedAt = now }
      else { m.archivedFrom = m.status; m.status = 'archived'; m.archivedAt = now; m.updatedAt = now }
      const res = await mwApi('meeting.save', { meeting: m, expectedRevision: m.revision })
      upsertSummary(res.summary); if (res.followUps) setFollowUps(res.followUps)
      notify(m.status === 'archived' ? '会议已归档。归档会议中的个人跟进事项仍可继续处理。' : '会议已取消归档。')
    } catch (error) { notify(`归档操作失败：${errorMessage(error)}`, 'error') }
  }

  if (!followupQueueRef.current) {
    followupQueueRef.current = followupQueue(
      payload => mwApi('followup.patch', payload),
      (id, patch, result) => {
        if (result?.meeting) upsertSummary(result.meeting)
        setFollowUps(prev => prev.map(f => f.id === id ? { ...f, ...patch } : f))
      },
      message => notify(message, 'error'),
    )
  }
  const { edit: patchFollowupStable, flush: flushFollowupEdits } = followupQueueRef.current

  async function completeFollowupFromHome(f) {
    patchFollowupStable(f.id, f.meetingId, { completed: true }, true)
  }
  async function restoreRecovery() {
    if (!recovery?.meeting) return
    const current = activeRef.current
    if (!current || current.id !== recovery.meeting.id) return
    if (drafts.current.find()?.raw !== recovery.raw) {
      setRecovery(drafts.current.find())
      return notify('其他窗口已更新草稿，请重新核对。')
    }
    if (dirtyRef.current) return notify('请先保存当前修改，再恢复草稿。', 'error')
    if (!window.confirm('恢复将用本机草稿替换整场会议，包括会议信息、标注和跟进事项。当前原始记录和已有纪要会保留为历史版本。继续吗？')) return
    if (!await checkpoint(current, 'recovery')) return
    const restored = cloneMeetingForEdit(recovery.meeting)
    const at = nowIso()
    const snapshot = { at, kind: 'restore', label: '恢复本机草稿前' }
    const { html, plainText } = current.record
    restored.record.versions = [...current.record.versions, ...drafts.current.pending('record', restored)]
    restored.minutes.versions = [...current.minutes.versions, ...drafts.current.pending('minutes', restored)]
    if ((html || plainText) && (html !== restored.record.html || plainText !== restored.record.plainText))
      restored.record.versions.push({ ...snapshot, id: uid('record-version'), html, plainText, chars: plainText.length })
    if (current.minutes.data && JSON.stringify([current.minutes.data,current.actionItems]) !== JSON.stringify([restored.minutes.data,restored.actionItems]))
      restored.minutes.versions.push({ ...snapshot, id: uid('minutes-version'), ...archiveFields(current, workspace) })
    drafts.current.restoring(recovery)
    restored.exports = current.exports
    if (restored.status === 'finalized') restored.status = 'completed'
    if (restored.archivedFrom === 'finalized') restored.archivedFrom = 'completed'
    delete restored.minutes.finalizedAt
    delete restored.minutes.templateId
    restored.followUps = (restored.followUps || []).map(f => simpleFollowUp(f, current.id))
    restored.id = current.id
    restored.revision = current.revision
    activeRef.current = restored
    setActive(restored)
    dirtyRef.current = true; saveBlockedRef.current = false
    editSeqRef.current += 1
    setSaveState('saving'); setSaveError('')
    setRecovery(null)
    scheduleAutoSave()
    notify('已恢复本机未同步草稿，将重新保存。')
  }
  async function syncNow() {
    if (!sync.enabled || sync.busy || manualSync.current) return
    manualSync.current = true
    setSending(true)
    try {
      await flushActive()
      await flushFollowupEdits()
      const result = await mwApi('sync.run')
      setSync(result)
      const { at, applied, uploaded, conflicts, pending } = result.last
      if (applied) {
        await refreshDataStable()
        lastAppliedSync.current = at
      }
      const messages = [pending ? '本批同步完成，剩余 ' + pending + ' 项待续传' : '同步完成']
      if (uploaded || applied) messages.push('上传 ' + uploaded + ' 项，本机更新 ' + applied + ' 项')
      if (conflicts) messages.push('发现 ' + conflicts + ' 项冲突，请核对保留的版本')
      if (applied && ['meeting', 'knowledge'].includes(viewRef.current.page))
        messages.push('请保留未保存的编辑，再重新打开当前内容查看更新')
      notify(messages.join('。'), 'info', conflicts || applied ? 7000 : 3200)
    } catch (error) {
      notify('未能完成同步：' + errorMessage(error), 'error', 7000)
    } finally {
      manualSync.current = false
      setSending(false)
    }
  }
  function discardRecovery() {
    if (!recovery || !window.confirm('确定丢弃这份未同步的本机草稿？')) return
    drafts.current.discard(recovery)
    setRecovery(drafts.current.find())
  }

  if (loadingBoot) {
    return D({ className: 'mw-root' }, [
      h('style', { key: 'style' }, MW_STYLE),
      D({ key: 'loading', style: { margin: 'auto', padding: 30, textAlign: 'center' } }, [h(Spinner, { key: 's' }), D({ key: 't', style: { marginTop: 8 } }, '正在载入会议工作台…')]),
    ])
  }
  if (bootError || !workspace) {
    return D({ className: 'mw-root' }, [
      h('style', { key: 'style' }, MW_STYLE),
      D({ key: 'err', style: { margin: 'auto', maxWidth: 500, textAlign: 'center', padding: 24 } }, [
        h('h2', { key: 't' }, '会议工作台暂时无法载入'),
        h('p', { key: 'm', className: 'mw-muted' }, bootError || '无法读取工作区数据。'),
        D({ key: 'b', className: 'mw-row', style: { justifyContent: 'center', marginTop: 12 } }, [h(Button, { key: 'r', tone: 'primary', onClick: () => void loadInitial() }, '重试')]),
      ]),
    ])
  }

  const activePageNav = view.page === 'meeting' ? 'workspace' : view.page === 'import' ? 'calendar' : view.page
  const navItems = [
    { id: 'home', label: '首页', page: 'home', icon: 'home' },
    { id: 'meetings', label: '会议管理', page: 'meetings', icon: 'list' },
    { id: 'workspace', label: '工作区', page: 'workspace', icon: 'edit' },
    { id: 'knowledge', label: '会议知识库', page: 'knowledge', icon: 'book' },
    { id: 'calendar', label: '会议日历', page: 'calendar', icon: 'calendar' },
    { id: 'followups', label: '我的跟进', page: 'followups', icon: 'followup' },
    { id: 'settings', label: '设置', page: 'settings', icon: 'settings' },
  ]

  let content = null
  if (meetingLoading && !active) {
    content = D({ key: 'ml', className: 'mw-page', style: { display: 'grid', placeItems: 'center' } }, [h(Spinner, { key: 's' }), D({ key: 't', style: { marginTop: 8 } }, '正在打开会议…')])
  } else if (view.page === 'meeting') {
    if (!active) content = D({ key: 'ml', className: 'mw-page', style: { display: 'grid', placeItems: 'center' } }, '未找到可编辑的会议。')
    else content = h(MeetingDetail, {
      key: active.id, recordJump: recordJump.current?.id === active.id ? recordJump.current : null, meeting: active, workspace, meetings, tab: view.tab || 'info',
      onSetTab: tab => setView(v => ({ ...v, tab })), updateMeeting: mutateActive, onOpenMeeting: openMeeting,
      fromCalendar: view.fromCalendar, onBack: () => { void navigate(view.fromCalendar ? 'calendar' : 'meetings', { back: true }) }, onSaveNow: () => { saveBlockedRef.current = false; void saveNow() }, onFlush: flushActive, onCheckpoint: checkpoint,
      saveState, lastSavedAt, saveError, onReloadActive: reloadActiveFromServer,
      recovery, onRestoreRecovery: restoreRecovery, onDiscardRecovery: discardRecovery,
      onApplySaved: adoptServerMeeting, notify, onGo: (page, payload) => void navigate(page, payload),
      updateWorkspace,
    })
  } else if (view.page === 'workspace') {
    content = h(WorkspaceStart, { meetings, onOpen: openMeeting, onNew: () => handleNewMeeting({}), onBrowse: () => void navigate('meetings') })
  } else if (view.page === 'meetings') {
    content = h(MeetingsView, { key: 'meetings', cache: listSearch.current, meetings, onOpenMeeting: openMeeting, onDuplicate: duplicateMeeting, onDelete: deleteMeeting, onRestore: restoreMeeting, onArchive: toggleArchive, onNewMeeting: () => handleNewMeeting({}), onGo: (page, payload) => void navigate(page, payload), notify })
  } else if (view.page === 'knowledge') {
    content = h(KnowledgeView, { key: 'knowledge', notify })
  } else if (view.page === 'calendar') {
    content = h(CalendarView, { key: 'calendar', onImport: () => void navigate('import', { topNav: true }), meetings, selectedDay: calendarDay, onSelectDay: setCalendarDay, onOpenMeeting: openMeeting, onNewMeeting: date => handleNewMeeting({ initial: { date } }) })
  } else if (view.page === 'import') {
    content = h(ImportView, { key: `import-${view.nonce || 0}`, coremail, onRefreshSummaries: refreshDataStable, onOpenMeeting: openMeeting, onGo: (page, payload) => void navigate(page, payload) })
  } else if (view.page === 'followups') {
    content = h(FollowupsView, { key: 'followups', followUps, onOpenMeeting: openMeeting, onPatch: patchFollowupStable })
  } else if (view.page === 'settings') {
    content = h(SettingsView, { sync, setSync, key: `settings-${view.section || ''}`, workspace, templates, models, coremail, defaults, dataDir, loadWarnings, updateWorkspace, refreshData: refreshDataStable, leaveRef: settingsLeave, initialSection: view.section })
  } else {
    content = h(HomeView, { key: 'home', meetings, followUps, onOpenMeeting: openMeeting, onGo: (page, payload) => void navigate(page, payload), onNewMeeting: date => handleNewMeeting({ initial: { date } }), onCompleteFollowUp: completeFollowupFromHome, today })
  }

  return D({ className: 'mw-root' }, [
    h('style', { key: 'style' }, MW_STYLE),
    D({ key: 'topbar', className: 'mw-topbar' }, [
      D({ key: 'brand', className: 'mw-brand' }, [h('span', { key: 'm', className: 'mw-brand-mark' }, h(SidebarPanelIcon, { size: 18 })), h('span', { key: 't' }, '会议工作台')]),
      D({ key: 'nav', className: 'mw-nav', role: 'navigation', 'aria-label': '会议工作台导航' }, navItems.map(item => Btn({ key: item.id, type: 'button', title: item.label, 'aria-label': item.label, 'aria-current': activePageNav === item.id ? 'page' : undefined, className: `mw-navbtn ${activePageNav === item.id ? 'mw-active' : ''}`, onClick: () => void navigate(item.page, { topNav: true }) }, [h('span', { key: 'i', style: { marginRight: 4, verticalAlign: 'middle' } }, h(Icon, { name: item.icon, size: 16 })), item.id === 'settings' ? null : item.label]))),
      h('span', { key: 'sp', className: 'mw-topspacer' }),
      sync.enabled && h(Button, { key: 'sync', tone: 'ghost', size: 'sm', disabled: syncing,
        title: syncing ? '正在同步' : sync.error ? '重试同步 · ' + sync.error : '立即同步已保存的数据',
        onClick: syncNow }, h(Icon, { name: 'refresh', size: 14 }), syncing ? '同步中…' : '立即同步'),
      h(Button, { key: 'new', tone: view.page === 'meeting' ? 'ghost' : 'primary', onClick: () => handleNewMeeting(view.page === 'calendar' ? { initial: { date: calendarDay } } : {}) }, [h(Icon, { key: 'i', name: 'plus', size: 13 }), '新建会议']),
    ]),
    D({ key: 'content', ref: contentRef, 'aria-busy': meetingLoading, style: { flex: '1 1 auto', minHeight: 0, display: 'flex', flexDirection: 'column' } }, content),
    h(Toast, { key: 'toast', value: toast, onClose: clearToast }),
    createSeed ? h(CreateMeetingModal, { key: 'create-modal', onClose: handleCreateSeedClose, onCreate: createMeeting, quick: createSeed.quick, initial: createSeed.initial || {}, notify }) : null,
  ])
}

class MeetingWorkbenchErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return D({ className: 'mw-root' }, [
        h('style', { key: 'style' }, MW_STYLE),
        D({ key: 'e', style: { margin: 'auto', padding: 24, maxWidth: 560, textAlign: 'center' } }, [
          h('h2', { key: 't' }, '会议工作台界面遇到错误'),
          h('p', { key: 'm', className: 'mw-muted' }, '请重新加载界面并核对最近的修改和本机草稿。若问题持续，请查看 DSH 日志。'),
          h('pre', { key: 'p', className: 'mw-pre', style: { marginTop: 10, textAlign: 'left' } }, String(this.state.error?.message || this.state.error)),
          h('button', { key: 'r', type: 'button', className: 'mw-btn mw-btn-primary', style: { marginTop: 12 }, onClick: () => window.location.reload() }, '重新加载界面'),
        ]),
      ])
    }
    return this.props.children
  }
}

function MeetingWorkbenchRoot() { return h(MeetingWorkbenchErrorBoundary, null, h(MeetingWorkbenchApp, null)) }

function apply(ctx) {
  runtimeCtx = ctx
  ctx.effect(() => {
    const offMain = ctx.slots.inject('main', () => ctx.slots.register({
      name: 'main', key: 'meeting-workbench',
    }, MeetingWorkbenchRoot))
    const offSide = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
      name: 'sidebar.panellist', id: 'meeting-workbench', order: 20,
      label: () => '会议工作台',
    }, SidebarPanelIcon))
    return () => { offMain(); offSide() }
  }, 'meeting-workbench: main and sidebar entries')
}

module.exports = { inject: ['slots', 'locale', 'uiWorkspace'], apply }
