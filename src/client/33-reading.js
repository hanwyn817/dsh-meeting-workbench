// View preferences stay on this device. Never store meeting text or search terms here.
function readViewSetting(key, fallback) {
  try { return JSON.parse(localStorage.getItem('mw.view.' + key)) ?? fallback }
  catch { return fallback }
}

function writeViewSetting(key, value) {
  try { localStorage.setItem('mw.view.' + key, JSON.stringify(value)) } catch {}
}

// MeetingDetail is keyed by meeting ID, so settings are loaded once on each visit.
function useViewSetting(key, fallback) {
  const [value, setValue] = useState(() => readViewSetting(key, fallback))
  useLayoutEffect(() => { writeViewSetting(key, value) }, [key, value])
  return [value, setValue]
}

function ViewZoom({ label, value, onChange }) {
  function button(text, title, next) {
    return Btn({ type: 'button', className: 'mw-toolbtn', title, 'aria-label': label + title,
      disabled: next < 60 || next > 200, onMouseDown: e => e.preventDefault(),
      onClick: () => onChange(next) }, text)
  }
  return Span({ className: 'mw-zoom', role: 'group', 'aria-label': label + '缩放' },
    button('−', '缩小', value - 10), button(value + '%', '恢复 100%', 100), button('+', '放大', value + 10))
}

function useReadingPosition(key, ref, enabled = true) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    const saved = readViewSetting(key, 0)
    // The host measures its pane after mounting, which can reflow a long document.
    el.scrollTop = saved
    const frame = el.scrollTop < saved - 1 ? requestAnimationFrame(() => { el.scrollTop = saved }) : 0
    let timer, last = saved
    function save() {
      clearTimeout(timer)
      writeViewSetting(key, last)
    }
    function schedule() {
      clearTimeout(timer)
      if (el.getClientRects().length) last = el.scrollTop
      timer = setTimeout(save, 150)
    }
    el.addEventListener('scroll', schedule)
    window.addEventListener('pagehide', save)
    return () => {
      cancelAnimationFrame(frame)
      save()
      el.removeEventListener('scroll', schedule)
      window.removeEventListener('pagehide', save)
    }
  }, [key, ref, enabled])
}

// A DOM path distinguishes empty paragraphs and line breaks with identical text offsets.
function useEditorCaret(key, ref) {
  useLayoutEffect(() => {
    const root = ref.current
    const saved = readViewSetting(key, null)
    if (Array.isArray(saved?.path) && saved.length === root.textContent.length) {
      let node = root
      for (const index of saved.path) node = node?.childNodes[index]
      if (node && Number.isInteger(saved.offset) && saved.offset >= 0 && saved.offset <= (node.nodeType === 3 ? node.length : node.childNodes.length)) {
        root.focus({ preventScroll: true })
        window.getSelection().collapse(node, saved.offset)
      }
    }
    let timer
    function remember() {
      const sel = window.getSelection()
      let node = sel?.focusNode
      if (!node || !root.contains(node)) return
      const path = []
      while (node !== root) {
        path.unshift(Array.prototype.indexOf.call(node.parentNode.childNodes, node))
        node = node.parentNode
      }
      writeViewSetting(key, { path, offset: sel.focusOffset, length: root.textContent.length })
    }
    function schedule() {
      clearTimeout(timer)
      timer = setTimeout(remember, 150)
    }
    document.addEventListener('selectionchange', schedule)
    root.addEventListener('focusout', remember)
    window.addEventListener('pagehide', remember)
    return () => {
      clearTimeout(timer)
      remember()
      document.removeEventListener('selectionchange', schedule)
      root.removeEventListener('focusout', remember)
      window.removeEventListener('pagehide', remember)
    }
  }, [key, ref])
}
