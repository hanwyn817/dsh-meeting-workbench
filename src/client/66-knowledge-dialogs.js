function KnowledgeEdit({ record, revision, onClose, onDone }) {
  const [form, setForm] = useState(record || { title: '', date: localDateStr(), body: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = useRef(null)
  const fields = useRef(null)
  useFieldPosition('knowledge.edit.' + record?.id, fields, !!record)
  const changed = ['title','date','body'].some(k => form[k] !== (record?.[k] ?? (k === 'date' ? localDateStr() : '')))
  function close() {
    if (!changed || window.confirm('放弃未保存的纪要修改？')) onClose()
  }
  async function save() {
    setBusy(true)
    try { onDone(await mwApi('knowledge.save', { record: form, id: record?.id, revision })) }
    catch (e) { setError(errorMessage(e)); setBusy(false) }
  }
  function field(key, label, props) {
    return h(Field, { label }, h(key === 'body' ? 'textarea' : 'input', {
      'data-position': key === 'date' ? undefined : key, className: key === 'body' ? 'mw-textarea' : 'mw-input', ...props,
      value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }),
    }))
  }
  return h(Modal, { title: record ? '编辑历史纪要' : '新增历史纪要', width: 780, initialFocus: title,
    onClose: busy ? null : close, footer: h(Fragment, null,
      h(Button, { disabled: busy, onClick: close }, '取消'),
      h(Button, { busy, tone: 'primary', onClick: save, disabled: !form.title.trim() || !form.date || !form.body.trim() }, '保存纪要')) },
    D({ ref: fields, className: 'mw-kb-form' },
      field('title', '会议名称', { ref: title }), field('date', '会议日期', { type: 'date' }),
      field('body', '纪要正文', { rows: 14 }), error && h(Notice, { tone: 'error' }, error)))
}

const KB_KINDS = { new: '可新增', duplicate: '完全重复', conflict: '同名同日', similar: '正文相同', invalid: '异常' }

function KnowledgeImport({ records, onClose, onDone }) {
  const [batch, setBatch] = useState(null)
  const [choices, setChoices] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  async function preview(files) {
    if (!files.length) return
    setBusy(true); setError(''); setBatch(null); setChoices([]); setFilter('')
    try {
      const rows = [], labels = [], issues = []
      for (const file of files) {
        let data
        try { data = JSON.parse((await file.text()).replace(/^\uFEFF/, '')) }
        catch { issues.push(file.name + ' 无法读取，请检查 JSON 格式。'); continue }
        if (!Array.isArray(data) || !data.length) { issues.push(file.name + ' 需要包含非空的纪要数组。'); continue }
        data.forEach((entry, i) => {
          const row = {}
          for (const k of ['title','date','body']) if (typeof entry?.[k] === 'string') row[k] = entry[k]
          rows.push(row)
          labels.push(file.name + ' · 第 ' + (i + 1) + ' 条')
        })
      }
      setError(issues.join(' '))
      if (!rows.length) return
      const result = await mwApi('knowledge.preview', { rows })
      setBatch({ ...result, rows, labels })
      setChoices(result.plan.map(item => item.kind === 'new' ? 'add' : 'skip'))
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }
  async function commit() {
    setBusy(true)
    try {
      onDone(await mwApi('knowledge.import', { rows: batch.rows, actions: choices, revision: batch.revision }))
    } catch (e) { setError(errorMessage(e)); setBusy(false) }
  }
  const count = choices.filter(v => v !== 'skip').length
  const updates = choices.filter(v => v === 'update').length
  return h(Modal, { title: '导入历史会议纪要', width: 900, onClose: busy ? null : onClose,
    footer: h(Fragment, null,
      Span({ className: 'mw-grow mw-muted' }, batch && ('新增 ' + (count - updates) + ' · 更新 ' + updates + ' · 跳过 ' + (choices.length - count))),
      h(Button, { onClick: onClose, disabled: busy }, '取消'),
      h(Button, { onClick: commit, tone: 'primary', busy, disabled: !count }, '导入 ' + count + ' 份')) },
    D({ className: 'mw-kb-form' },
      h(Field, { label: '选择一个或多个 JSON 文件', hint: '每个文件为数组，每条纪要需包含 title（会议名称）、date（日期）和 body（正文）。' },
        Inp({ type: 'file', multiple: true, accept: '.json,application/json', disabled: busy,
          onChange: e => { preview(Array.from(e.target.files)); e.target.value = '' } })),
      error && h(Notice, { tone: 'error' }, error),
      batch && D(null,
        D({ className: 'mw-row mw-row-wrap' },
          ...Object.entries({ '': '全部', ...KB_KINDS }).map(([kind, label]) =>
            Btn({ type: 'button', key: kind, className: 'mw-toolbtn' + (filter === kind ? ' mw-on' : ''),
              onClick: () => setFilter(kind) }, label + ' ' + batch.plan.filter(x => !kind || x.kind === kind).length)),
          Span({ className: 'mw-grow' }),
          h(Button, { size: 'sm', onClick: () => setChoices(batch.plan.map(() => 'skip')) }, '全部跳过'),
          h(Button, { size: 'sm', onClick: () => setChoices(batch.plan.map(x => x.kind === 'new' ? 'add' : 'skip')) }, '仅选新增')),
        D({ className: 'mw-kb-preview mw-scroll' }, ...batch.plan.map((item, i) => {
          if (filter && filter !== item.kind) return null
          const row = batch.rows[i]
          const old = item.target && records.find(r => r.id === item.target)
          return D({ className: 'mw-kb-import-row', key: i },
            h('details', null,
              h('summary', { title: batch.labels[i] }, (row.date || '日期缺失') + '　' + (row.title || '未命名')),
              D({ className: 'mw-xs mw-muted' }, batch.labels[i]),
              old && h('strong', null, '库中正文'), old && D({ className: 'mw-kb-text' }, old.body),
              h('strong', null, '待导入正文'), D({ className: 'mw-kb-text' }, row.body)),
            Span({ className: 'mw-xs' }, KB_KINDS[item.kind], item.message && D({ className: 'mw-muted' }, item.message)),
            Sel({ className: 'mw-select', value: choices[i], 'aria-label': '第 ' + (i + 1) + ' 条处理方式',
              disabled: busy || ['duplicate','invalid'].includes(item.kind),
              onChange: e => setChoices(choices.map((v, j) => i === j ? e.target.value : v)) },
              Opt({ value: 'skip' }, '跳过'), Opt({ value: 'add' }, item.kind === 'new' ? '新增' : '另存一份'),
              item.target && Opt({ value: 'update' }, '更新已有')))
        })))))
}

function CollectMinutes({ meeting, onFlush, notify }) {
  const [busy, setBusy] = useState(false)
  async function collect() {
    setBusy(true)
    try {
      const params = { id: meeting.id, expectedRevision: await onFlush() }
      let result = await mwApi('knowledge.collect', params)
      if (result.status === 'conflict') {
        if (!window.confirm('知识库中已有「' + result.title + '」（' + result.date + '）。是否用当前决议更新这份纪要？原版本将保留在本机。')) return
        result = await mwApi('knowledge.collect', { ...params, replaceId: result.id, revision: result.revision })
      }
      notify(result.status === 'duplicate' ? '知识库已收录相同纪要。' : '已收录到会议知识库。')
    } catch (e) { notify(errorMessage(e), 'error') }
    finally { setBusy(false) }
  }
  return h(Button, { size: 'sm', tone: 'ghost', busy, onClick: collect, title: '收录会议名称、日期和当前会议决议正文' },
    h(Icon, { name: 'book' }), '收录到知识库')
}
