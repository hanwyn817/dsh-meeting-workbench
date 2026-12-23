import { parseFragment } from './vendor/parse.js'

const recordTags = new Set('div p br h1 h2 h3 h4 h5 h6 blockquote ol ul li span b strong i em u s strike mark font sub sup pre code'.split(' '))
const discardTags = new Set('script style iframe object embed template noscript textarea title xmp noembed'.split(' '))
const recordColor = /^(?:#[0-9a-f]{3,4}|#[0-9a-f]{6}|#[0-9a-f]{8}|[a-z]+|rgba?\([\d.,% ]+\))$/i
const recordStyles = new Map([
  ['color', recordColor], ['background-color', recordColor],
  ['font-weight', /^(normal|bold|[1-9]00)$/],
  ['font-style', /^(italic|normal)$/],
  ['text-decoration-line', /^(underline|line-through)$/],
])

function recordAttributes(node) {
  const attrs = []
  for (const { name, value } of node.attrs) {
    if (name === 'title' || (name === 'start' && node.tagName === 'ol' && /^-?\d+$/.test(value))
        || (name === 'color' && node.tagName === 'font' && recordColor.test(value))) {
      attrs.push(name + '="' + value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;') + '"')
    } else if (name === 'style') {
      const styles = []
      for (const declaration of value.split(';')) {
        const [key, val, extra] = declaration.toLowerCase().split(':').map(s => s.trim())
        if (val && extra === undefined && recordStyles.get(key)?.test(val)) styles.push(key + ': ' + val + ';')
      }
      if (styles.length) attrs.push('style="' + styles.join(' ') + '"')
    }
  }
  return attrs.length ? ' ' + attrs.join(' ') : ''
}

// Rebuild only editor formatting. Never serialize source markup, URLs or foreign namespaces.
export function sanitizeRecordHtml(html) {
  const root = parseFragment(String(html ?? ''))
  const out = []
  const stack = root.childNodes.slice().reverse()
  while (stack.length) {
    const node = stack.pop()
    if (typeof node === 'string') { out.push(node); continue }
    if (node.nodeName === '#text') {
      out.push(node.value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('\u00a0', '&nbsp;'))
      continue
    }
    const tag = node.tagName
    if (node.namespaceURI !== 'http://www.w3.org/1999/xhtml' || discardTags.has(tag)) continue
    if (recordTags.has(tag)) {
      out.push('<' + tag + recordAttributes(node) + '>')
      if (tag !== 'br') stack.push('</' + tag + '>')
    }
    for (let i = node.childNodes.length - 1; i >= 0; i--) stack.push(node.childNodes[i])
  }
  return out.join('')
}
