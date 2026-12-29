function GenerationTime({ start, end }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (end) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [end])
  const seconds = Math.max(0, Math.floor(((end || now) - start) / 1000))
  return Span({ className: 'mw-row mw-small mw-muted', style: { fontVariantNumeric: 'tabular-nums' } },
    h(Icon, { name: 'clock', size: 14 }),
    [Math.floor(seconds / 60), seconds % 60].map(v => String(v).padStart(2, '0')).join(':'))
}

function MinutesGeneration({ generation, proposal, stale, onClose, onApply }) {
  const { start, end, stage, body, count, excluded, index, total } = generation
  const done = !!proposal
  const [expanded, setExpanded] = useState(null)
  const open = expanded ?? (!body && !done)
  const scroll = useRef(null)
  const streamed = useRef(false)
  const [following, setFollowing] = useState(true)
  useLayoutEffect(() => {
    const el = scroll.current
    if (body && !done) streamed.current = true
    if (following && (!done || streamed.current)) el.scrollTop = el.scrollHeight
  }, [body, following, open, done])

  const length = useMemo(() => Array.from(body.replace(/\s/g, '')).length, [body])
  const status = {
    saving: '正在保存会议记录', preparing: '正在准备会议记录', ready: '正在连接 AI 模型',
    writing: body ? '正在撰写会议决议' : '正在整理会议内容',
    retry: '输出受限，正在精简后重新生成',
    part: '正在整理第 ' + index + ' / ' + total + ' 段记录',
    merge: '正在合并 ' + total + ' 段摘要，生成完整纪要',
    checking: '正在核查纪要结构', done: '纪要已生成，请核对草稿',
  }[stage]
  const steps = []
  if (count != null) steps.push('已读取 ' + count.toLocaleString() + ' 字正式记录' +
    (excluded ? '，已排除 ' + excluded + ' 处不相关内容' : ''))
  if (total && stage !== 'part') steps.push('已整理 ' + total + ' 段记录')
  if (body && !done && stage !== 'checking') steps.push('已开始接收纪要正文')
  if (stage === 'checking' || done) steps.push('已收到模型输出')
  if (done) steps.push('已核查纪要结构')
  const warnings = proposal?.warnings || []
  return h(Modal, {
    title: done ? '核对 AI 纪要草稿' : 'AI 正在整理会议纪要',
    width: 940, className: 'mw-generation', onClose,
    footer: h(Fragment, null,
      Span({ className: 'mw-grow mw-small mw-muted' },
        done ? '采用后将自动备份已有原稿。' : '停止生成不会修改原稿和个人事项。'),
      done ? h(Fragment, null,
        h(Button, { onClick: onClose }, '保留原稿'),
        h(Button, { tone: 'primary', disabled: !!stale, onClick: onApply }, '采用草稿'))
        : h(Button, { onClick: onClose }, '停止生成')),
  },
    D({ className: 'mw-gen-progress' },
      D({ className: 'mw-row' },
        Span({ className: done ? 'mw-gen-ok' : 'mw-gen-light' }, h(Icon, { name: done ? 'check' : 'sparkles', size: 18 })),
        Span({ className: 'mw-grow', role: 'status' }, status),
        h(GenerationTime, { start, end }),
        steps.length > 0 && Btn({ type: 'button', className: 'mw-toolbtn', 'aria-expanded': open,
          onClick: () => setExpanded(!open) }, open ? '收起' : '展开', h(Icon, { name: open ? 'chevronUp' : 'chevronDown', size: 13 }))),
      open && steps.map(label => D({ key: label, className: 'mw-row mw-gen-step mw-muted mw-small' },
        Span({ className: 'mw-gen-ok' }, h(Icon, { name: 'check', size: 14 })), label))),
    stale && h(Notice, { tone: 'warn' }, '会议已有新编辑，请保留原稿后重新生成。'),
    D({ className: 'mw-row mw-gen-caption' },
      h('strong', null, '会议决议'),
      Span({ className: 'mw-grow mw-small mw-muted' }, body ? length.toLocaleString() + ' 字' +
        (warnings.length ? ' · ' + warnings.length + ' 项待核实' : '') : '等待正文'),
      !following && !done && h(Button, { size: 'sm', tone: 'ghost', onClick: () => setFollowing(true) },
        h(Icon, { name: 'chevronDown', size: 13 }), '回到最新内容')),
    D({ ref: scroll, tabIndex: 0, className: 'mw-gen-scroll mw-scroll' + (!done && body ? ' mw-gen-live' : ''),
      onScroll: e => {
        const el = e.currentTarget
        setFollowing(el.scrollHeight - el.scrollTop - el.clientHeight < 10)
      } },
      body ? resolutionPreview(body) : D({ className: 'mw-gen-placeholder', 'aria-hidden': true },
        ...[32, 98, 88, 64].map(width => D({ key: width, style: { width: width + '%' } }))),
      warnings.length > 0 && D({ style: { marginTop: 16 } }, h('strong', null, '待核实'),
        h('ul', null, warnings.map((note, i) => h('li', { key: i }, note))))))
}
