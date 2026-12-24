const ICON_PATHS = {
  book: ['M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14'],
  pin: ['M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z', 'M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'],
  undo: ['M9 5 4 10l5 5M4 10h10a6 6 0 0 1 6 6v2'],
  redo: ['m15 5 5 5-5 5M20 10H10a6 6 0 0 0-6 6v2'],
  ordered: ['M10 6h10M10 12h10M10 18h10M4 5l1-1v4M4 12q2-2 2 0l-2 2h2M4 17h2l-1 1q2 2-1 2'],
  indent: ['M4 5h16M11 10h9M11 14h9M4 19h16M4 10l3 2-3 2'],
  outdent: ['M4 5h16M11 10h9M11 14h9M4 19h16M7 10l-3 2 3 2'],
  marker: ['m6 14 10-11 5 5-11 10-4-4ZM7 16l-3 3h5M13 20h8'],
  clear: ['M4 5h14M11 5 7 19M14 14l6 6M20 14l-6 6'],
  expand: ['M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'],
  shrink: ['M4 9h5V4M15 4v5h5M20 15h-5v5M9 20v-5H4'],
  panel: ['M3 5h18v14H3zM14 5v14'],
  chevronUp: ['m5 15 7-7 7 7'],

  home: ['M3.5 10.5 12 3.5l8.5 7', 'M5.5 9.2v10.3h13V9.2', 'M9.5 19.5v-5.8h5v5.8'],
  calendar: ['M4 6.4h16v14H4z', 'M4 10.2h16', 'M8 3.8v4.6M16 3.8v4.6', 'M8 14h2M14 14h2M8 17h2'],
  list: ['M8 6.5h12M8 12h12M8 17.5h12', 'M4 6.5h.01M4 12h.01M4 17.5h.01'],
  followup: ['M5 4.5h14v16H5z', 'M8.5 9h7M8.5 12.5h7M8.5 16h4', 'm8 3 1.5 2.2h5L16 3'],
  settings: ['M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z', 'M19.1 13.2a7.7 7.7 0 0 0 0-2.4l2-1.5-2-3.4-2.3.9a7.6 7.6 0 0 0-2.1-1.2L14.3 3h-4l-.4 2.6a7.6 7.6 0 0 0-2.1 1.2l-2.3-.9-2 3.4 2 1.5a7.7 7.7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7.6 7.6 0 0 0 2.1 1.2l.4 2.6h4l.4-2.6a7.6 7.6 0 0 0 2.1-1.2l2.3.9 2-3.4-2-1.5Z'],
  import: ['M12 3.8v10', 'm8.2 10.3 3.8 3.8 3.8-3.8', 'M4.2 15.5v4.2h15.6v-4.2'],
  plus: ['M12 5v14M5 12h14'],
  search: ['M10.7 17.2a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z', 'm15.5 15.5 4.2 4.2'],
  back: ['m14.5 5-7 7 7 7'],
  chevronRight: ['m9.5 5 7 7-7 7'],
  chevronLeft: ['m14.5 5-7 7 7 7'],
  chevronDown: ['m5 9 7 7 7-7'],
  close: ['M5.5 5.5l13 13M18.5 5.5l-13 13'],
  copy: ['M8 8h11v12H8z', 'M5 16V4h11'],
  trash: ['M5 7h14M9 7V4.5h6V7M7 7l1 13h8l1-13', 'M10 11v5.5M14 11v5.5'],
  archive: ['M4 5h16v4H4z', 'M6 9v10h12V9', 'M9.5 13h5'],
  download: ['M12 4v10', 'm8.2 10.3 3.8 3.8 3.8-3.8', 'M5 19.5h14'],
  upload: ['M12 19.5v-10', 'm8.2 13.2 3.8-3.8 3.8 3.8', 'M5 4.5h14'],
  check: ['m5 12.2 4.5 4.5L19 7'],
  warning: ['M12 3.5 22 20H2z', 'M12 9v5M12 17h.01'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
  folder: ['M3.5 6.5h6l2 2h9v10h-17z'],
  sparkles: ['m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z', 'M19 15.5l.9 2.1 2.1.9-2.1.9L19 21.5l-.9-2.1-2.1-.9 2.1-.9.9-2.1Z', 'M5.5 15.3l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7.7-1.7Z'],
  save: ['M4.5 4.5h12l3 3v12h-15z', 'M8 4.5v5h7v-5M8 19.5v-6h8v6'],
  edit: ['M4 20h4l11.5-11.5a2.1 2.1 0 0 0-3-3L5 17v3Z', 'm13.5 6.5 3 3'],
  refresh: ['M20 7.5V3.8h-3.7', 'M20 7.5A8.5 8.5 0 1 0 20.5 14', 'M4 16.5v3.7h3.7'],
  filter: ['M4 5h16l-6.2 7.3v5.2l-3.6 1.7v-6.9z'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 10.5v5.5M12 7.5h.01'],
  eyeOff: ['M3 3l18 18', 'M9 6.4A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6s-1 1.8-3 3.4M15 17.6A10 10 0 0 1 12 18c-6 0-9.5-6-9.5-6s1-1.8 3-3.4', 'M10 10a2.8 2.8 0 0 0 4 4'],
  eye: ['M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z', 'M12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z'],
  more: ['M4 12h.01M12 12h.01M20 12h.01'],
}

function Icon({ name, size = 15, style = undefined }) {
  const paths = ICON_PATHS[name] || ICON_PATHS.info
  return h('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
    style: { flex: '0 0 auto', display: 'block', ...(style || {}) },
  }, paths.map((d, i) => h('path', { key: i, d })))
}

function RegenerateMinutesIcon() {
  const gradientId = 'mw-regenerate-' + React.useId()
  return h('svg', {
    width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true,
    style: { flex: '0 0 auto', display: 'block' },
  },
    h('defs', null, h('linearGradient', { id: gradientId, x2: '100%', y2: '100%' },
      h('stop', { offset: '0%', stopColor: '#0088ce' }),
      h('stop', { offset: '100%', stopColor: '#9462f5' }))),
    h('path', {
      d: 'M20 9a8 8 0 1 0 .2 5M20 4v5h-5',
      stroke: 'url(#' + gradientId + ')', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round',
    }),
    h('path', { d: 'M12 7.5l1.3 3.2 3.2 1.3-3.2 1.3-1.3 3.2-1.3-3.2L7.5 12l3.2-1.3Z',
      fill: 'url(#' + gradientId + ')' }))
}

function Button({ children, onClick, tone = '', size = '', disabled = false, title, type = 'button', style, className, busy = false, form }) {
  return Btn({
    type, form, onClick, disabled: disabled || busy, title,
    className: `mw-btn ${tone ? `mw-btn-${tone}` : ''} ${size ? `mw-btn-${size}` : ''} ${className || ''}`.trim(),
    style,
  }, busy ? D({ className: 'mw-spinner' }) : null, children)
}

function IconButton({ icon, label, onClick, disabled = false, title, size = 15, style = undefined }) {
  return Btn({ type: 'button', className: 'mw-iconbtn', 'aria-label': label || title, title: title || label, onClick, disabled, style },
    h(Icon, { name: icon, size }))
}

function Badge({ tone = 'gray', children, title }) {
  return Span({ className: `mw-badge mw-badge-${tone}`, title }, children)
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status || '未设置', tone: 'gray' }
  return h(Badge, { tone: meta.tone }, meta.label)
}

function Field({ label, hint, children, style, className }) {
  return Lbl({ className: `mw-field ${className || ''}`, style }, [
    h('span', { key: 'l', className: 'mw-field-title' }, label),
    children,
    hint ? h('span', { key: 'h', className: 'mw-xs mw-muted' }, hint) : null,
  ])
}

function EmptyState({ title, children, action = null }) {
  return D({ className: 'mw-empty' }, h('strong', null, title), children || null, action ? D({ style: { marginTop: 10 } }, action) : null)
}

function Notice({ tone = 'info', children, style }) {
  return D({ className: `mw-notice ${tone === 'info' ? '' : tone}`, style }, children)
}

function Spinner() { return D({ className: 'mw-spinner', 'aria-label': '处理中' }) }

function Modal({ title, onClose, children, footer, width = 680, className = '', initialFocus }) {
  const dialog = useRef(null)
  const opener = useRef(document.activeElement)
  useLayoutEffect(() => {
    if (initialFocus?.current) initialFocus.current.focus()
    else if (!dialog.current.contains(document.activeElement)) dialog.current.focus()
    return () => opener.current?.focus?.({ preventScroll: true })
  }, [])
  function handleKey(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose?.()
    }
    if (event.key !== 'Tab') return
    const controls = [...dialog.current.querySelectorAll('button, input, textarea, select, a[href], [tabindex]')]
      .filter(el => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length)
    const first = controls[0], last = controls.at(-1)
    if (!first || event.target === dialog.current || event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      ;(event.shiftKey ? last : first)?.focus()
    }
  }
  return D({ className: 'mw-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget) onClose?.() } },
    D({ ref: dialog, tabIndex: -1, onKeyDown: handleKey, className: `mw-modal ${className}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title, style: { width } }, [
      D({ key: 'head', className: 'mw-modal-head' }, [
        h('h2', { key: 't' }, typeof title === 'function' ? title() : title),
        h('button', { key: 'x', type: 'button', className: 'mw-iconbtn', 'aria-label': '关闭', disabled: !onClose, onClick: onClose }, h(Icon, { name: 'close' })),
      ]),
      D({ key: 'body', className: 'mw-modal-body' }, children),
      footer ? D({ key: 'foot', className: 'mw-modal-foot' }, footer) : null,
    ]))
}

function Tabs({ value, onChange, items, className = '', style = undefined }) {
  const strip = useRef(null)
  useLayoutEffect(() => {
    const el = strip.current
    const selected = el.querySelector('.mw-active')
    if (!selected || el.scrollWidth <= el.clientWidth) return
    const bounds = el.getBoundingClientRect()
    const tab = selected.getBoundingClientRect()
    if (tab.left < bounds.left) el.scrollLeft += tab.left - bounds.left
    if (tab.right > bounds.right) el.scrollLeft += tab.right - bounds.right
  }, [value])
  return D({ ref: strip, className: `mw-tabstrip ${className}`, style }, items.filter(Boolean).map(item =>
    Btn({ key: item.id, type: 'button', 'aria-pressed': value === item.id, className: `mw-tab ${value === item.id ? 'mw-active' : ''}`, onClick: () => onChange(item.id) },
      item.label, item.badge !== undefined && item.badge !== null ? h('span', { className: 'mw-xs mw-muted', style: { marginLeft: 4 } }, item.badge) : null)))
}

function SidebarPanelIcon({ size = 18 }) {
  return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, style: { display: 'block' } }, [
    h('rect', { key: 'r', x: 3.5, y: 4.8, width: 17, height: 16, rx: 3, stroke: 'currentColor', strokeWidth: 1.55 }),
    h('path', { key: 'a', d: 'M3.5 9.2h17', stroke: 'currentColor', strokeWidth: 1.55 }),
    h('path', { key: 'b', d: 'M8 3.5v4M16 3.5v4', stroke: 'currentColor', strokeWidth: 1.55, strokeLinecap: 'round' }),
    h('path', { key: 'c', d: 'M7.8 13h3M7.8 16.5h5.8', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
    h('circle', { key: 'd', cx: 16.3, cy: 15.6, r: 3.1, stroke: 'currentColor', strokeWidth: 1.5 }),
    h('path', { key: 'e', d: 'm14.9 15.7 1 1 1.7-1.9', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }),
  ])
}

function Toast({ value, onClose }) {
  useEffect(() => {
    if (!value) return
    const timer = setTimeout(() => onClose && onClose(), value.duration || 4800)
    return () => clearTimeout(timer)
  }, [value, onClose])
  if (!value) return null
  return D({ className: `mw-toast ${value.tone === 'error' ? 'error' : ''}`, role: 'status' }, [
    D({ key: 'm' }, value.message),
  ])
}

function useConfirmState() {
  const [request, setRequest] = useState(null)
  const ask = useCallback((message, options = {}) => {
    return new Promise(resolve => setRequest({ message, ...options, resolve }))
  }, [])
  const dialog = request ? h(Modal, {
    title: request.title || '请确认', width: 500, onClose: () => { request.resolve(false); setRequest(null) },
    footer: [
      h(Button, { key: 'c', onClick: () => { request.resolve(false); setRequest(null) } }, request.cancelLabel || '取消'),
      h(Button, { key: 'o', tone: request.danger ? 'danger' : 'primary', onClick: () => { request.resolve(true); setRequest(null) } }, request.confirmLabel || '确认'),
    ],
  }, h('div', { className: 'mw-wrap' }, request.message), request.detail ? h('div', { className: 'mw-muted mw-small', style: { marginTop: 8 } }, request.detail) : null) : null
  return { ask, dialog }
}

function ToolMenu({ label, trigger, children }) {
  const root = useRef(null)
  const [open, setOpen] = useState(false)
  useLayoutEffect(() => {
    if (!open) return
    const menu = root.current.lastElementChild
    const bounds = root.current.closest('.mw-draft-scroll, .mw-root').getBoundingClientRect()
    const trigger = root.current.getBoundingClientRect()
    const below = bounds.bottom - trigger.bottom
    const above = trigger.top - bounds.top
    const flip = below < menu.offsetHeight + 6 && above > below
    menu.style.top = flip ? 'auto' : ''
    menu.style.bottom = flip ? 'calc(100% + 4px)' : ''
    menu.style.maxHeight = Math.max(40, (flip ? above : below) - 8) + 'px'
  }, [open])
  useEffect(() => {
    if (!open) return
    const dismiss = e => { if (!root.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])
  return D({ ref: root, className: 'mw-tool-menu', onMouseDown: e => e.preventDefault(),
    onKeyDown: e => {
      if (open && e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
        root.current.firstElementChild.focus({preventScroll:true})
      }
    } },
    Btn({ type: 'button', className: 'mw-toolbtn', title: label, 'aria-label': label,
      'aria-expanded': open, onClick: () => setOpen(!open) }, trigger),
    D({ className: 'mw-tool-options', hidden: !open, style: {right:0},
      onClick: e => { if (e.target.closest('button')) setOpen(false) } }, children))
}
