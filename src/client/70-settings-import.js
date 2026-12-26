const SETTINGS_SECTIONS = [
  ['coremail', 'Coremail 连接', 'calendar', '连接'],
  ['publication', '默认发布信息', 'followup', '发布'],
  ['ai', 'AI 写作偏好', 'sparkles', 'AI 写作'],
  ['template', 'Word 模板', 'copy', '模板'],
  ['sync', '远程同步', 'refresh', '同步'],
  ['data', '数据、快照与导出', 'folder', '数据与快照'],
]

function SettingsGroup({ title, hint, action, children }) {
  return h('section', { className: 'mw-pref-group' },
    D({ className: 'mw-pref-line' },
      D({ className: 'mw-grow' }, h('h3', null, title), hint && h('p', null, hint)), action),
    children)
}

function SettingsView({ sync = {}, setSync, workspace, templates, models, coremail, defaults, dataDir, loadWarnings, updateWorkspace, refreshData, initialSection, leaveRef }) {
  const [section, setSection] = useState(() => SETTINGS_SECTIONS.some(([id]) => id === initialSection) ? initialSection : 'coremail')
  const [drafts, setDrafts] = useState({})
  const [rewriteMode, setRewriteMode] = useState('polish')
  const [busy, setBusy] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [manual, setManual] = useState(coremail.provider === 'ics-url' && (coremail.hasSecret || coremail.reconnect))
  const upload = useRef(null)
  const scroll = useRef(null)
  const settings = workspace.settings
  const ai = settings.ai
  const saved = {
    coremail: {
      provider: coremail.provider, serverUrl: coremail.serverUrl || '', calendarUrl: coremail.calendarUrl || '',
      account: coremail.account || '', authType: coremail.authType, defaultRangeDays: String(coremail.defaultRangeDays || 30), secret: '',
    },
    publication: settings.defaultPublication,
    ai: { ...ai, apiKey: '' },
    sync: { account: sync.account || '', secret: '', phrase: '', confirm: '', folder: sync.folder || 'MeetingWorkbench', mode: 'local', switching: false, changingFolder: false },
    data: { exportDir: settings.exportDir || '' },
  }
  const draft = drafts[section] || saved[section]
  const dirty = !!drafts[section]
  const pending = Object.keys(drafts).length > 0
  useLayoutEffect(() => {
    leaveRef.current = busy ? 'busy' : pending ? 'dirty' : ''
    return () => { leaveRef.current = '' }
  }, [busy, pending, leaveRef])
  function edit(patch) {
    setFeedback(null)
    setDrafts(prev => {
      const next = { ...prev }
      const value = { ...(prev[section] || saved[section]), ...patch }
      if (Object.keys(value).some(k => value[k] !== saved[section][k])) next[section] = value
      else delete next[section]
      return next
    })
  }
  function discard() {
    setDrafts(prev => { const next = { ...prev }; delete next[section]; return next })
    setFeedback(null)
  }
  async function run(name, action) {
    if (busy) return
    setBusy(name); setFeedback(null)
    try {
      const message = await action()
      if (message) setFeedback({ message })
    } catch (e) { setFeedback({ error: true, message: errorMessage(e) }) }
    finally { setBusy('') }
  }
  function ask(title, message, label, action, danger = false) {
    setConfirm({ title, message, label, action, danger })
  }
  const button = (label, onClick, tone = '', op = '', disabled = false, icon) =>
    h(Button, { onClick, tone, busy: !!op && busy === op, disabled: !!busy || disabled },
      icon && h(Icon, { name: icon }), label)
  const group = (title, hint, action, ...children) => h(SettingsGroup, { title, hint, action }, ...children)
  const grid = (...children) => D({ className: 'mw-grid2' }, ...children)
  const line = (...children) => D({ className: 'mw-pref-line' }, ...children)
  const field = (key, label, placeholder = '', attrs = {}) =>
    h(Field, { label }, h(attrs.rows ? 'textarea' : 'input', {
      className: attrs.rows ? 'mw-textarea' : 'mw-input', 'aria-label': label, value: draft[key] ?? '', placeholder,
      onChange: e => edit({ [key]: e.target.value }), ...attrs,
    }))
  const select = (key, label, options, change, disabled) =>
    h(Field, { label }, h('select', { className: 'mw-select', value: draft[key], disabled, 'aria-label': label,
      onChange: e => change ? change(e.target.value) : edit({ [key]: e.target.value }) },
      options.map(([value, text]) => h('option', { key: value, value }, text))))
  const cancel = () => dirty && button('撤销修改', discard, 'ghost')
  const status = feedback && D({ role: feedback.error ? 'alert' : 'status', className: 'mw-pref-feedback' },
    h(Icon, { name: feedback.error ? 'warning' : 'check' }), Span(null, feedback.message))
  function saveDefaults() {
    return run('save', async () => {
      if (section === 'ai' && Object.keys(defaults?.rewritePrompts || {}).some(k => !draft.rewritePrompts?.[k]?.trim()))
        throw new Error('会议决议编辑提示词不能为空，请填写内容或恢复默认。')
      const { apiKey, ...preferences } = draft
      const custom = section === 'ai' && draft.customEnabled
      if (custom && !draft.customModel.trim()) throw new Error('请填写模型 ID。')
      const patch = section === 'publication' ? { defaultPublication: draft } : section === 'data' ?
        { exportDir: draft.exportDir.trim() } :
        { ai: preferences }
      await updateWorkspace(ws => ({ ...ws, settings: { ...ws.settings, ...patch } }), custom ? apiKey : undefined)
      discard()
      return '已保存修改'
    })
  }
  function connection() {
    const last = coremail.lastTest
    const configured = coremail.hasSecret
    const caldav = draft.provider === 'caldav'
    const token = manual && draft.authType === 'bearer'
    const changed = ['account','provider','authType','serverUrl','calendarUrl'].some(k => draft[k] !== saved.coremail[k])
    const needsSecret = !manual || !configured || changed
    const switchMode = value => {
      if (manual === value) return
      const change = () => { discard(); setManual(value) }
      if (dirty) ask('切换连接方式？', '当前未保存的连接信息会被清空。', '切换', change)
      else change()
    }
    async function test() {
      try {
        const { test } = await mwApi('coremail.test')
        return test.message
      } finally { await refreshData() }
    }
    const disconnect = () => ask('断开 Coremail 连接？', '将删除已保存的密码或令牌，保留账号、服务地址和已导入的会议。', '断开连接',
      () => run('disconnect', async () => {
        await mwApi('coremail.save', { disconnect: true })
        discard(); await refreshData()
        return '已断开连接并清除凭据'
      }), true)
    function connect(verify) {
      return run(!manual ? 'discover' : verify ? 'verify' : 'save', async () => {
        const account = draft.account.trim()
        if (!manual) {
          await mwApi('coremail.discover', { account, secret: draft.secret })
          discard(); await refreshData()
          return '已验证并保存默认日历'
        }
        if (!draft.serverUrl.trim()) throw new Error('请填写服务地址。')
        const days = Number(draft.defaultRangeDays)
        if (!Number.isInteger(days) || days < 1 || days > 365) throw new Error('查询范围应为 1 到 365 之间的整数。')
        if (configured && changed && !draft.secret) throw new Error('连接信息已变更，请重新输入密码或令牌。')
        await mwApi('coremail.save', { ...draft, account, calendarUrl: caldav ? draft.calendarUrl : '' })
        discard()
        if (verify) return test()
        await refreshData()
        return '配置已保存，尚未测试连接'
      })
    }
    const canConnect = manual ? !!draft.serverUrl.trim() && (!needsSecret || !!draft.secret) : !!draft.account.trim() && !!draft.secret
    const account = field('account', '邮箱账号', 'name@example.com', { autoComplete: 'username', type: manual ? 'text' : 'email' })
    const secret = field('secret', token ? '授权令牌' : manual ? '密码或专用密码' : '客户端专用密码',
      !needsSecret ? '已安全保存，留空保持不变' : token ? '输入 Bearer 令牌' : '输入邮箱客户端专用密码',
      { type: 'password', autoComplete: 'off', onKeyDown: e => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing && canConnect && dirty) void connect(true)
      } })
    return h(React.Fragment, null,
      coremail.reconnect && h(Notice, { tone: 'warn' }, '旧凭据无法确认连接地址，请重新输入专用密码或令牌并连接。'),
      configured && group(coremail.account || '已保存的连接',
        [coremail.provider === 'ics-url' ? 'ICS 订阅' : 'CalDAV', coremail.serverUrl?.split('/')[2],
          last?.at && '上次测试 ' + fmtDateTime(last.at)].filter(Boolean).join(' · '),
        h(Badge, { tone: last?.ok ? 'green' : last ? 'red' : 'gray' }, last?.ok ? '测试通过' : last ? '测试失败' : '尚未测试'),
        last && !last.ok && !feedback && h(Notice, { tone: 'error' }, last.message),
        line(button('测试已保存连接', () => run('test', test), '', 'test', dirty, 'refresh'),
          button('断开连接', disconnect, 'ghost', 'disconnect', dirty))),
      group(configured ? '更改连接' : '连接日历', '连接后可在「日历导入」中预览并选择会议。',
        D({ className: 'mw-import-switch' }, ...[false, true].map(value =>
          Btn({ type: 'button', 'aria-pressed': manual === value, onClick: () => switchMode(value) }, value ? '手动配置' : '自动发现'))),
        manual && grid(select('provider', '接入方式', [['caldav','CalDAV'],['ics-url','ICS 订阅（只读）']]),
          select('authType', '授权方式', [['basic','Basic · 账号和密码'],['bearer','Bearer · 授权令牌']])),
        manual && field('serverUrl', caldav ? '服务地址' : 'ICS 订阅地址', caldav ? 'https://mail.example.com/dav/' : 'https://example.com/calendar.ics'),
        manual && caldav && field('calendarUrl', '日历集合地址（可选）', '与服务地址不同时填写，读取时优先使用'),
        grid(account, secret),
        manual && configured && changed && !draft.secret && h('p', null, '更改账号、地址或授权方式后，请重新输入密码或令牌。'),
        manual && field('defaultRangeDays', '默认查询天数', '1 – 365', { type: 'number', min: 1, max: 365 }),
        h('p', null, !manual ? '验证默认日历可读取后才会保存连接。' : '保存并测试会先写入配置，测试失败时仍保留新配置。',
          '密码和令牌仅存入 DSH 凭据存储。'),
        coremail.credentialWritable === false && needsSecret && h(Notice, { tone: 'warn' }, '当前环境无法写入凭据，仍可导入本地 ICS 文件。'),
        line(cancel(), manual && button('保存配置', () => connect(false), '', 'save', !dirty || (configured && changed && !draft.secret)),
          button(!manual ? '自动发现并连接' : '保存并测试', () => connect(true), 'primary', manual ? 'verify' : 'discover', !dirty || !canConnect))))
  }
  function publication() {
    return h(React.Fragment, null,
      group('收件范围', '仅用于新生成的纪要，单场会议可另行修改。', null,
        grid(field('to', '主送', '与会人员'), field('cc', '抄送', '可留空'))),
      group('发布与签发', null, null,
        grid(field('department', '发布部门'), field('classification', '密级'),
          field('recorder', '记录人', '可留空'), field('signer', '审核 / 签发人', '可留空'))))
  }
  function writing() {
    const list = models?.models || []
    const current = list.find(m => m.provider === draft.provider && m.model === draft.model)
    const key = m => m.provider && m.model ? m.provider + '||' + m.model : ''
    const efforts = current?.reasoningEfforts || []
    const modelSelect = h(Field, { label: '纪要整理模型' },
      h('select', { className: 'mw-select', value: draft.customEnabled ? 'custom' : key(draft), onChange: e => {
        if (e.target.value === 'custom') return edit({ customEnabled: true })
        const m = list.find(item => key(item) === e.target.value)
        edit({ customEnabled: false, apiKey: '', provider: m?.provider || '', model: m?.model || '', reasoningEffort: m?.defaultReasoningEffort || '' })
      } }, h('option', { value: '' }, '沿用 DSH 默认模型'),
      h('option', { value: 'custom' }, '自定义 · OpenAI / 兼容接口'),
      !current && key(draft) && h('option', { value: key(draft) }, draft.model + '（当前设置）'),
      list.map(m => h('option', { key: key(m), value: key(m) }, (m.providerName || m.provider) + ' / ' + (m.name || m.model)))))
    const modes = { polish: '润色', concise: '精简', formal: '正式公文表述', custom: '自定义要求' }
    const rules = draft.rewritePrompts || defaults?.rewritePrompts || {}
    function editRule(name, value) {
      const next = { ...rules, [name]: value }
      const unchanged = Object.keys(next).every(k => next[k] === saved.ai.rewritePrompts?.[k])
      edit({ rewritePrompts: unchanged ? saved.ai.rewritePrompts : next })
    }
    function ruleEditor(name, label, rows) {
      const original = defaults?.rewritePrompts?.[name]
      const restore = () => ask('恢复「' + label + '」默认提示词？', '只替换这一项，保存修改后生效。', '恢复默认', () => editRule(name, original))
      return D({ key: name, className: 'mw-rewrite-rule' },
        line(h('strong', { className: 'mw-grow' }, label),
          button('恢复默认', restore, 'ghost', '', !original || rules[name] === original)),
        h('textarea', { className: 'mw-textarea', rows, 'aria-label': label + '提示词',
          value: rules[name] ?? '', onChange: e => editRule(name, e.target.value) }))
    }
    const reset = () => ask('恢复默认提示词？', '这会替换当前编辑的提示词，保存修改后生效。', '恢复默认', () => edit({ prompt: defaults.aiPrompt }))
    return h(React.Fragment, null,
      group('模型', '用于纪要、行动事项和文字修改。', null,
        grid(modelSelect, !draft.customEnabled && select('reasoningEffort', '推理强度', [['','模型默认'],
          ...Array.from(new Set([...efforts, draft.reasoningEffort].filter(Boolean)), e => [e,e])], null, !efforts.length && !draft.reasoningEffort)),
        draft.customEnabled && h(React.Fragment, null,
          field('customUrl', 'Base URL', 'https://api.openai.com/v1', { type: 'url', autoComplete: 'off' }),
          grid(field('customModel', '模型 ID', '例如 gpt-4.1'),
            field('customLimit', '纪要输出上限（Tokens）', '留空使用服务默认值', { type: 'number', min: 1, step: 1 })),
          field('apiKey', 'API Key', '首次使用或更换地址时必填，其余情况留空保留', { type: 'password', autoComplete: 'new-password' }),
          h('p', null, '仅支持 HTTPS Chat Completions，自动追加 /chat/completions。密钥保存在 DSH 凭据库，保存新密钥会替换旧密钥。'),
          h(Notice, { tone: 'warn' }, '使用 AI 时，会议资料会直接发送到上方地址。请确认服务可信且获准处理这些资料。')),
        ai.customEnabled && !dirty && button('测试已保存模型', () => run('probe', async () => {
          await mwApi('ai.testCustom')
          return '模型连接成功'
        }), '', 'probe'),
        ai.customModel && !dirty && button('删除已保存的 API Key', () => ask('删除自定义模型密钥？', '删除后需重新填写才能使用自定义模型。', '删除', () => run('clearKey', async () => {
          await mwApi('ai.clearKey')
          return '密钥已删除'
        }), true), 'ghost', 'clearKey'),
        !draft.customEnabled && !!models?.failures?.length && h(Notice, { tone: 'warn' }, models.failures.map(f => (f.name || f.id) + ' · ' + f.message).join('\n'))),
      h('details', { className: 'mw-pref-advanced' }, h('summary', null, '生成会议纪要提示词'),
        group('纪要整理规则', '提示词将与会议标题、会议日期和过滤后的原始记录一起发送。系统自动指定输出格式。',
          button('恢复默认提示词', reset, '', '', !defaults?.aiPrompt || draft.prompt === defaults.aiPrompt),
          h('textarea', { className: 'mw-textarea', 'aria-label': '生成会议纪要提示词', rows: 12, value: draft.prompt, onChange: e => edit({ prompt: e.target.value }) }))),
      h('details', { className: 'mw-pref-advanced' }, h('summary', null, '会议决议编辑提示词'),
        group('全文与选区润色', '全文和选区共用以下规则。每次只使用通用规则和当前模式的提示词。工作台自动附加返回格式。', null,
          ruleEditor('common', '通用规则', 5),
          D({ className: 'mw-row mw-row-wrap mw-gap4' },
            ...Object.entries(modes).map(([id, label]) => Btn({ key: id, type: 'button',
              className: 'mw-btn ' + (rewriteMode === id ? 'mw-btn-primary' : ''),
              'aria-pressed': rewriteMode === id, onClick: () => setRewriteMode(id) }, label))),
          ruleEditor(rewriteMode, modes[rewriteMode], 3),
          rewriteMode === 'custom' && h('p', null, '编辑时输入的本次要求会追加在这条提示词之后，不会改写这里的设置。'))))
  }
  function word() {
    const active = templates.find(t => t.active)
    function mutate(op, method, params, message) {
      return run(op, async () => { await mwApi(method, params); await refreshData(); return message })
    }
    const activate = t => mutate('use-' + t.id, 'template.activate', { id: t.id }, '已切换至「' + t.name + '」')
    const remove = t => ask('删除「' + t.name + '」？',
      (t.active ? '将恢复内置默认模板。' : '') + '已导出的 Word 文件不受影响。',
      '删除模板', () => mutate('delete-' + t.id, 'template.delete', { id: t.id }, '已删除模板'), true)
    const test = () => run('test', async () => {
      const result = await mwApi('template.test', { id: active.id })
      return h('details', null, h('summary', null, '测试通过 · 已用示例数据生成 Word 文档，查看 ' + result.fields.length + ' 个字段'),
        result.report?.legacy ? h('p', null, '当前为旧版模板，建议将三个决议占位段替换为单独一段 {{会议决议正文}}。') : null, h('p', null, result.fields.join('、')))
    })
    function uploadFile(file) {
      if (!file) return
      run('upload', async () => {
        const base64 = await readFileAsBase64(file)
        await mwApi('template.upload', { name: file.name.replace(/\.[^.]+$/, ''), base64 })
        await refreshData()
        return '模板已通过字段检查并启用'
      })
    }
    return h(React.Fragment, null,
      group('当前模板', '导出时沿用模板的页面设置、页眉页脚和表格样式。', null,
        D({ className: 'mw-pref-line mw-pref-surface' }, h(Icon, { name: 'copy', size: 18 }),
          D({ className: 'mw-grow' }, h('strong', null, active?.name || '未找到模板'),
            h('p', null, active?.source === 'builtin' ? '内置默认模板' : active?.fileName)),
          button('测试兼容性', test, '', 'test', !active))),
      group('模板库', '支持 .docx 和 .dotx，上传后检查必需字段，通过后自动启用。',
        button('上传模板', () => upload.current.click(), 'primary', 'upload', false, 'upload'),
        Inp({ type: 'file', hidden: true, ref: upload, accept: '.dotx,.docx', onChange: e => {
          uploadFile(e.target.files?.[0]); e.target.value = ''
        } }),
        templates.map(t => D({ className: 'mw-pref-line mw-pref-template', key: t.id },
          D({ className: 'mw-grow' }, h('strong', null, t.name),
            h('p', null, t.source === 'builtin' ? '内置模板' : [fmtDateTime(t.uploadedAt), (t.size / 1024).toFixed(1) + ' KB', t.fileName].join(' · '))),
          t.active ? h(Badge, { tone: 'green' }, '使用中') :
            button(t.source === 'builtin' ? '恢复默认模板' : '使用', () => activate(t), '', 'use-' + t.id),
          t.source !== 'builtin' && button('删除', () => remove(t), 'ghost', 'delete-' + t.id)))))
  }
  function synchronization() {
    const locked = busy || sync.busy
    const switching = draft.switching
    const changingFolder = draft.changingFolder
    const binding = switching || changingFolder || !sync.account
    const operation = changingFolder ? 'folder' : switching ? 'switch' : 'configure'
    const currentFolder = sync.folder || 'MeetingWorkbench'
    const previous = { previousAccount: sync.account, previousFolder: currentFolder }
    const folderChanged = draft.folder.trim() && draft.folder.trim() !== currentFolder
    const modes = [
      ['local', '以本地为准 · 迁入空账号或新目录'],
      ['cloud', '以云端为准 · 恢复到本机'],
      ['merge', '合并两端数据 · 保留冲突副本'],
    ]
    const explanation = {
      local: '加密上传本机数据。目标目录已有同步记录时会停止，避免覆盖。第二台电脑接入同一目录时请选择合并或恢复。',
      cloud: '云端内容将替换本机会议、知识库及上传的模板。本机独有的记录只保留在备份中。云端为空时不会替换。',
      merge: '合并本机和云端数据。同一记录有不同内容时保留冲突副本。',
    }[draft.mode]
    const changeFolder = () => edit({ ...saved.sync, changingFolder: true })
    const changeAccount = () => edit({ ...saved.sync, switching: true, mode: sync.incomplete ? 'merge' : 'local', account: '', secret: '', phrase: '', confirm: '' })
    const password = { type: 'password', autoComplete: 'new-password', spellCheck: false }
    const act = op => run(op, async () => {
      if (['configure', 'switch', 'test'].includes(op) && window.isSecureContext === false)
        throw new Error('请使用本机 localhost 或 HTTPS 打开 DSH 后再提交凭据。')
      const target = { ...previous, folder: draft.folder.trim(), mode: draft.mode, confirmMode: draft.mode }
      const params = op === 'folder' ? target
        : ['configure', 'switch'].includes(op) ? { ...draft, ...target }
        : op === 'test' ? { account: draft.account, secret: draft.secret, folder: draft.folder }
        : op === 'unlink' ? previous : {}
      try {
        const result = await mwApi('sync.' + op, params)
        setSync(result)
        if (op === 'test') return '已通过坚果云登录验证。'
        if (op === 'disable') return '本机已暂停同步，云端数据保留。'
        if (op === 'unlink') {
          discard()
          return '已解除本机绑定。本机会议和原云端文件均保留。'
        }
        if (['configure', 'switch', 'folder'].includes(op)) discard()
        await refreshData()
        const prefix = op === 'folder' ? '已更换同步目录。' : op === 'switch' ? '已更换账户。' : ''
        return prefix + (result.last?.pending ? '本批已完成，剩余数据将分批续传。' : '同步完成。')
      } catch (e) {
        setSync(await mwApi('sync.status').catch(() => sync))
        throw e
      }
    })
    const last = sync.last
    const submit = () => {
      const title = changingFolder ? '确认更换云端目录' : switching ? '确认更换账户' : binding ? '确认启用同步' : '确认更新凭据'
      const message = binding
        ? '目标账号为 ' + draft.account.trim() + '，云端目录为 /' + draft.folder.trim() + '/。' + (changingFolder ? '原目录保留，其他设备需单独切换。' : '') + explanation + '操作前将自动备份本机数据。请妥善保存加密口令。'
        : '将更新应用密码并立即执行双向同步，删除操作也会同步。'
      ask(title, message, binding && draft.mode === 'cloud' ? '备份并替换本机数据' : '确认并同步',
        () => act(operation), binding && draft.mode === 'cloud')
    }
    return h(Fragment, null,
      group('坚果云 WebDAV', '同步会议、纪要、个人跟进、知识库和上传的 Word 模板。导出文件、附件原件、自动快照和其他服务凭据仅保留在本机。', null,
        D({ className: 'mw-pref-line mw-pref-surface' },
          D({ className: 'mw-grow', role: 'status' },
            h('strong', null, sync.busy ? '正在同步…' : sync.enabled ? '自动同步已开启' : sync.account ? '已暂停' : '尚未连接'),
            h('p', null, last ? '上次成功 ' + new Date(last.at).toLocaleString() + ' · 上传 ' + last.uploaded + ' 项 · 本机更新 ' + last.applied + ' 项' : '尚未完成首次同步')),
          sync.enabled && button('立即同步', () => act('run'), 'primary', 'run', locked, 'refresh'),
          sync.account && !sync.incomplete && button(sync.enabled ? '暂停' : '恢复同步', () => act(sync.enabled ? 'disable' : 'resume'), '', '', locked)),
        sync.account && line(Span({ className: 'mw-grow mw-mono' }, '云端目录 /' + currentFolder + '/'),
          !binding && !sync.incomplete && button('更换目录', changeFolder, '', '', locked)),
        sync.account && line(Span({ className: 'mw-grow mw-mono' }, sync.account),
          !binding && button('更换账户', changeAccount, '', '', locked),
          button('解除绑定', () => ask('解除本机绑定', '将删除本机保存的坚果云应用密码和派生密钥。不会删除本机会议或云端数据，其他设备不受影响。', '解除绑定', () => act('unlink'), true), 'ghost', 'unlink', locked)),
        sync.incomplete && h(Notice, { tone: 'warn' }, '上次迁移未完成，自动同步已停用。请核对备份并通过「更换账户」重新合并或恢复。'),
        sync.backup && line(Span({ className: 'mw-grow mw-mono' }, '迁移前备份 · ' + sync.backup),
          button('打开数据目录', () => run('open', async () => { await mwApi('data.openDir') }), '', 'open', locked, 'folder')),
        sync.error && h(Notice, { tone: 'warn' }, sync.error),
        !!last?.pending && h(Notice, null, '还有 ' + last.pending + ' 项待同步。每 5 分钟自动续传，也可点击「立即同步」。'),
        !!last?.conflicts && h(Notice, { tone: 'warn' }, '发现 ' + last.conflicts + ' 项冲突。并发编辑已保留为「【同步冲突】」副本，删除与编辑冲突时保留编辑。'),
        h('p', { className: 'mw-muted' }, '启动时、停止修改 30 秒后和每 5 分钟自动同步。删除也会同步，首次连接前请备份两台设备的数据。')),
      (!sync.incomplete || switching) && group(changingFolder ? '更换云端目录' : switching ? '更换坚果云账户' : binding ? '连接与端到端加密' : '更新连接凭据',
        changingFolder ? '沿用当前账户和加密口令。切换后会启用同步，原目录不会被改名或删除。' : '在坚果云网页版「账户信息 → 安全选项 → 第三方应用管理」生成专用密码。两台电脑使用同一邮箱和加密口令。', null,
        switching && h('p', { className: 'mw-muted' }, '只需新账号的凭据，无需登录旧账号。换号不会删除原云端数据。'),
        binding && field('folder', '云端目录名称', '例如：会议工作台', { autoComplete: 'off', spellCheck: false }),
        binding && h('p', { className: 'mw-muted' }, '只填坚果云根目录下的文件夹名称，无需斜杠。两台电脑请填写相同名称。'),
        binding && select('mode', '首次同步方式', modes),
        binding && h(Notice, { tone: draft.mode === 'cloud' ? 'warn' : 'info' }, explanation),
        !changingFolder && grid(field('account', switching ? '新账号邮箱' : '坚果云邮箱', '输入账号邮箱', { type: 'email', readOnly: !binding }),
          field('secret', '应用专用密码', '由坚果云生成', password)),
        !changingFolder && grid(field('phrase', '加密口令', '至少 16 个字符', password),
          field('confirm', '确认加密口令', '再次输入相同口令', password)),
        !changingFolder && h(Notice, null, '请用密码管理器生成并保存独立口令。遗失后无法在新设备上解密。应用密码和派生密钥保存在本机 DSH 凭据库，本机会议文件仍为明文。'),
        changingFolder ? line(button('取消', discard, 'ghost'),
          button('切换并同步', submit, 'primary', operation, locked || !folderChanged))
        : line(switching ? button('取消换号', discard, 'ghost') : cancel(), button('测试连接', () => act('test'), '', 'test', locked || !draft.folder.trim() || !draft.account || !draft.secret),
          button(switching ? '换号并同步' : binding ? '启用并同步' : '更新并同步', submit,
            'primary', operation, locked || !draft.folder.trim() || !draft.account || !draft.secret || !draft.phrase || !draft.confirm))))
  }
  function storage() {
    const choose = () => run('choose', async () => {
      const picked = await runtimeCtx.uiWorkspace.pickDirectory()
      if (picked) edit({ exportDir: picked })
    })
    const open = () => run('open', async () => { await mwApi('data.openDir', {}) })
    return h(React.Fragment, null,
      group('自动快照', h(React.Fragment, null,
        '记录或纪要有改动时，每 5 分钟在本机保存一次快照，最长保留 30 天。采用 AI 修改前也会备份。',
        h('br'), '在「会议记录」或「会议纪要输出」中打开「历史版本 → 自动快照」，即可预览、复制或恢复。')),
      group('Word 导出', '每次导出前仍可修改位置。同名文件会自动添加序号。', null,
        field('exportDir', '默认导出文件夹', '留空使用默认导出目录'),
        runtimeCtx.uiWorkspace?.pickDirectory && line(button('选择文件夹', choose, '', 'choose', false, 'folder'))),
      group('本地数据', '会议按文件保存在本机，并保留备份。普通日志不记录会议正文或邮箱凭据。', null,
        D({ className: 'mw-pref-line mw-pref-surface' }, D({ className: 'mw-grow mw-mono' }, dataDir),
          button('打开数据目录', open, '', 'open', false, 'folder')),
        !!loadWarnings?.length && h(Notice, { tone: 'warn' }, loadWarnings.join('\n'))))
  }
  const render = { sync: synchronization, coremail: connection, publication, ai: writing, template: word, data: storage }
  const showSave = section !== 'sync' && section !== 'template' && section !== 'coremail'
  return D({ className: 'mw-settings mw-scroll', ref: scroll },
    D({ className: 'mw-pref-layout' },
      h('nav', { className: 'mw-pref-nav', 'aria-label': '设置分组' },
        h('h1', { className: 'mw-page-title' }, '设置'),
        SETTINGS_SECTIONS.map(([id, label, icon, short]) =>
          Btn({ type: 'button', key: id, disabled: !!busy, 'aria-label': label, 'aria-current': section === id ? 'page' : undefined,
            onClick: e => {
              if (section === id) return
              setSection(id); setFeedback(null); scroll.current.scrollTop = 0
              e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
            } }, h(Icon, { name: icon, size: 16 }), Span({ className: 'mw-pref-label' }, label), Span({ className: 'mw-pref-short' }, short),
          drafts[id] && Span({ className: 'mw-pref-dot', title: '有未保存的修改', 'aria-label': '有未保存的修改' })))),
      h('main', { className: 'mw-pref-body', key: section },
        h('h2', null, SETTINGS_SECTIONS.find(([id]) => id === section)[1]),
        h('fieldset', { disabled: !!busy }, render[section]()),
        (showSave || status) && D({ className: 'mw-pref-footer mw-pref-line' },
          D({ className: 'mw-grow' }, status || (dirty && Span({ className: 'mw-muted' }, '有未保存的修改'))),
          showSave && cancel(), showSave && button('保存修改', saveDefaults, 'primary', 'save', !dirty)))),
    confirm && h(Modal, { width: 420, title: confirm.title, onClose: () => setConfirm(null),
      footer: line(button('取消', () => setConfirm(null)), button(confirm.label, () => {
        setConfirm(null); confirm.action()
      }, confirm.danger ? 'danger' : 'primary')) }, confirm.message))
}
