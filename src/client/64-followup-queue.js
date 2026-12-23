// Keep unacknowledged fields together, even when a second edit overlaps a write.
function followupQueue(send, show, warn) {
  const pending = new Map()
  const timers = new Map()
  const writes = new Map()
  let scope = ''
  const keyFor = (id, meetingId) => 'mw.followup.' + JSON.stringify([scope, meetingId, id])

  function forget(entry) {
    try {
      if (localStorage.getItem(entry.key) === entry.raw) localStorage.removeItem(entry.key)
    } catch { warn('无法清理跟进草稿，请检查浏览器存储。') }
  }

  function save(id) {
    clearTimeout(timers.get(id))
    timers.delete(id)
    if (writes.has(id)) return writes.get(id)
    if (!pending.has(id)) return Promise.resolve()
    const write = (async () => {
      while (pending.has(id)) {
        const entry = pending.get(id)
        const result = await send({ id, meetingId: entry.meetingId, patch: entry.patch })
        forget(entry)
        if (pending.get(id) === entry) pending.delete(id)
        show(id, pending.get(id)?.patch || entry.patch, result)
      }
    })().catch(error => {
      warn('跟进事项尚未保存，修改后或离开页面时将重试。' + errorMessage(error))
      throw error
    }).finally(() => writes.delete(id))
    writes.set(id, write)
    return write
  }

  function edit(id, meetingId, changes, immediate = false) {
    const patch = { ...pending.get(id)?.patch, ...changes }
    const key = keyFor(id, meetingId)
    const raw = JSON.stringify({ token: uid('edit'), patch })
    pending.set(id, { meetingId, patch, key, raw })
    show(id, patch)
    try { localStorage.setItem(key, raw) }
    catch {
      immediate = true
      warn('本机跟进草稿写入失败，正在尝试立即保存，请勿关闭页面。')
    }
    clearTimeout(timers.get(id))
    const run = () => { void save(id).catch(() => {}) }
    if (immediate || 'completed' in changes) run()
    else timers.set(id, setTimeout(run, 500))
  }

  async function recover(dataDir, items) {
    scope = dataDir
    const drafts = []
    for (const item of items) {
      const key = keyFor(item.id, item.meetingId)
      try {
        const raw = localStorage.getItem(key)
        if (!raw) continue
        const { patch } = JSON.parse(raw)
        const changes = {}
        if (typeof patch.title === 'string' && patch.title !== item.title) changes.title = patch.title
        if (typeof patch.completed === 'boolean' && patch.completed !== item.completed) changes.completed = patch.completed
        if (Object.keys(changes).length) drafts.push({ ...item, key, raw, patch: changes })
        else forget({ key, raw })
      } catch { warn('本机跟进草稿读取失败。') }
    }
    if (!drafts.length) return
    const restore = window.confirm('发现 ' + drafts.length + ' 条未同步的跟进修改。确定将恢复并保存这些修改，取消将保留草稿，稍后再处理。')
    if (!restore) return
    for (const draft of drafts) {
      pending.set(draft.id, draft)
      show(draft.id, draft.patch)
    }
    await flush()
  }

  function flush() {
    return Promise.all([...pending.keys()].map(save))
  }
  return { edit, recover, flush, dirty: () => pending.size > 0 }
}
