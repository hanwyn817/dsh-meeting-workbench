function resolutionPreview(body) {
  return D({ className: 'mw-body-prose' }, resolutionBlocks(body).map(({level, runs}, i) =>
    h(level ? 'h' + level : 'p', { key:i }, runs.map(({value,bold}, j) =>
      bold ? h('strong', {key:j}, value) : value))))
}

function renderResolutionEditor(root, body) {
  const nodes = resolutionBlocks(body).map(({level, runs}) => {
    const block = document.createElement(level ? 'h' + level : 'p')
    for (const {value,bold} of runs) {
      const run = document.createTextNode(value)
      if (bold) block.appendChild(document.createElement('b')).append(run)
      else block.append(run)
    }
    if (!runs.length) block.append(document.createElement('br'))
    return block
  })
  root.replaceChildren(...nodes)
}

// Only read text, headings, paragraph breaks and bold from the editing surface.
function readResolutionEditor(root) {
  const lines = []
  let line = null
  function flush() {
    if (line !== null) lines.push(line)
    line = null
  }
  function visit(node, bold = false) {
    if (node.nodeType === 3) {
      if (node.data) line = (line ?? '') + (bold ? '**' + node.data + '**' : node.data)
      return
    }
    const tag = node.nodeName
    if (tag === 'BR') {
      if (node.nextSibling) { line ??= ''; flush() }
      return
    }
    const block = /^(P|DIV|H[1-3]|LI)$/.test(tag)
    if (block) {
      flush()
      line = tag.startsWith('H') ? '#'.repeat(Number(tag[1])) + ' ' : ''
    }
    const weight = node.style?.fontWeight
    const strong = weight ? weight === 'bold' || Number(weight) >= 600 : bold || tag === 'B' || tag === 'STRONG'
    for (const child of node.childNodes) visit(child, strong)
    if (block) flush()
  }
  for (const child of root.childNodes) visit(child)
  flush()
  return lines.join('\n')
}

// Mark boundaries on a detached copy so opening the dialog leaves undo and IME untouched.
function selectedResolution(root, range) {
  const copy = root.cloneNode(true)
  function locate(node) {
    if (node === root) return copy
    const parent = node.parentNode
    return locate(parent).childNodes[Array.prototype.indexOf.call(parent.childNodes, node)]
  }
  const selected = document.createRange()
  selected.setStart(locate(range.startContainer), range.startOffset)
  selected.setEnd(locate(range.endContainer), range.endOffset)
  const start = '\uE000', end = '\uE001'
  if (root.textContent.includes(start) || root.textContent.includes(end)) return null
  for (const marker of [end, start]) {
    const edge = selected.cloneRange()
    edge.collapse(marker === start)
    if (edge.startContainer === copy) {
      const offset = edge.startOffset
      const node = copy.childNodes[marker === start ? offset : offset - 1]
      if (node?.nodeType === 1) {
        edge.selectNodeContents(node)
        edge.collapse(marker === start)
      }
    }
    edge.insertNode(document.createTextNode(marker))
  }
  // Keep formatting when editing a few words within a bold run.
  copy.normalize()
  const marked = readResolutionEditor(copy)
    .replace(/^(#{1,3} )\uE000/gm, start + '$1')
    .replace(/\*\*\uE000/g, start + '**').replace(/\uE001\*\*/g, '**' + end)
  const [before, part] = marked.split(start)
  const [text, after] = part.split(end)
  return {before,text,after}
}

function ResolutionEditor({body, onChange, onRewrite, notify}) {
  const editor = useRef(null)
  const previous = useRef(null)
  useLayoutEffect(() => {
    if (previous.current !== body) renderResolutionEditor(editor.current, body)
    previous.current = body
  }, [body])
  function sync() {
    const value = readResolutionEditor(editor.current)
    if (previous.current === value) return
    previous.current = value
    onChange(value)
  }
  function selection() {
    const sel = window.getSelection()
    const range = sel?.rangeCount && sel.getRangeAt(0)
    return range && editor.current.contains(range.commonAncestorContainer) ? range : null
  }
  function format(command, value) {
    editor.current.focus()
    document.execCommand(command, false, value)
    sync()
  }
  function number() {
    editor.current.focus()
    const range = selection()
    if (!range) return
    const blocks = Array.from(editor.current.children)
    const picked = blocks.filter(node => range.intersectsNode(node))
    if (!picked.length) return format('insertText', '1. ')
    const prev = picked[0].previousElementSibling?.textContent.match(/^(\d+)\.\s/)
    let index = Number(prev?.[1] || 0)
    const remove = picked.every(node => /^\d+\.\s/.test(node.textContent))
    for (const node of picked) {
      const edge = document.createRange()
      edge.selectNodeContents(node)
      edge.collapse(true)
      const first = document.createTreeWalker(node, NodeFilter.SHOW_TEXT).nextNode()
      const prefix = first?.data.match(/^\d+\.\s/)
      if (prefix) edge.setEnd(first,prefix[0].length)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(edge)
      if (remove) format('delete')
      else format('insertText', ++index + '. ')
    }
  }
  function rewrite(selected) {
    const range = selection()
    const part = selected ? range && !range.collapsed && selectedResolution(editor.current, range)
      : {before:'', text:body, after:''}
    if (!part?.text.trim()) return notify?.(selected ? '请先选中需要修改的正文。' : '请先填写会议决议。','error')
    onRewrite({...part, body, label:selected ? '选中内容' : '会议决议全文'})
  }
  function tool(label, click) {
    return Btn({key:label,type:'button',className:'mw-btn mw-btn-ghost mw-btn-sm',
      onMouseDown:e=>e.preventDefault(),onClick:click},label)
  }
  return D({className:'mw-body-edit'},
    D({className:'mw-row mw-row-wrap mw-gap4 mw-body-tools'},
      h('strong',null,'会议决议'),
      ...['正文','一级标题','二级标题','三级标题'].map((label,i)=>tool(label,()=>format('formatBlock', i ? 'h'+i : 'p'))),
      tool('加粗',()=>format('bold')),tool('编号',number),
      tool('撤销',()=>format('undo')),tool('重做',()=>format('redo')),
      tool('AI 润色选中内容',()=>rewrite(true)),tool('AI 润色全文',()=>rewrite(false))),
    D({ref:editor, className:'mw-body-prose', role:'textbox', 'aria-label':'会议决议正文', 'aria-multiline':true,
      contentEditable:true, suppressContentEditableWarning:true, onInput:sync,
      onDrop:e=>e.preventDefault(), onPaste:e=>{
        e.preventDefault()
        format('insertText',e.clipboardData.getData('text/plain'))
      }}))
}
