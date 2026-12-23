import { resolutionBlocks, resolutionBody } from '../resolutions.js'
export { chineseNumber } from '../resolutions.js'
import { inflateRawSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { REQUIRED_TEMPLATE_FIELDS, DEFAULT_SAMPLE_JSON } from './defaults.js'

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buffer) {
  let crc = 0xffffffff
  for (let i = 0; i < buffer.length; i++) crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function findEndOfCentralDirectory(buffer) {
  const min = Math.max(0, buffer.length - 0xffff - 22)
  for (let i = buffer.length - 22; i >= min; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) return i
  }
  throw new Error('不是有效的 ZIP 文件：找不到中央目录')
}

/**
 * Minimal ZIP reader sufficient for Office Open XML packages. It consumes the
 * central directory so Word/WPS entries with data descriptors read correctly.
 */
export function readZip(buffer) {
  if (!Buffer.isBuffer(buffer)) buffer = Buffer.from(buffer)
  const eocd = findEndOfCentralDirectory(buffer)
  const count = buffer.readUInt16LE(eocd + 10)
  if (count > 2048) throw new Error('ZIP 条目数量超出限制')
  let remaining = 96 * 1024 * 1024
  let offset = buffer.readUInt32LE(eocd + 16)
  const entries = new Map()
  const order = []
  for (let i = 0; i < count; i++) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) throw new Error('ZIP 中央目录损坏')
    const method = buffer.readUInt16LE(offset + 10)
    const compressedSize = buffer.readUInt32LE(offset + 20)
    const uncompressedSize = buffer.readUInt32LE(offset + 24)
    if (uncompressedSize > 32 * 1024 * 1024 || uncompressedSize > remaining)
      throw new Error('ZIP 解压大小超出限制')
    remaining -= uncompressedSize
    const nameLength = buffer.readUInt16LE(offset + 28)
    const extraLength = buffer.readUInt16LE(offset + 30)
    const commentLength = buffer.readUInt16LE(offset + 32)
    const localOffset = buffer.readUInt32LE(offset + 42)
    const name = buffer.subarray(offset + 46, offset + 46 + nameLength).toString('utf8')
    offset += 46 + nameLength + extraLength + commentLength
    if (updaterSafe(buffer, localOffset) !== 0x04034b50) throw new Error(`ZIP 本地文件头损坏：${name}`)
    const localNameLength = buffer.readUInt16LE(localOffset + 26)
    const localExtraLength = buffer.readUInt16LE(localOffset + 28)
    const dataStart = localOffset + 30 + localNameLength + localExtraLength
    const compressed = buffer.subarray(dataStart, dataStart + compressedSize)
    let data
    if (method === 0) {
      if (compressed.length !== uncompressedSize) throw new Error('ZIP 条目大小不一致')
      data = Buffer.from(compressed)
    } else if (method === 8) data = inflateRawSync(compressed, { maxOutputLength: Math.max(1, uncompressedSize) })
    else throw new Error(`不支持的 ZIP 压缩方式 ${method}：${name}`)
    if (data.length !== uncompressedSize) throw new Error(`ZIP 条目大小不一致：${name}`)
    entries.set(name, data)
    order.push(name)
  }
  return { entries, order }
}

function updaterSafe(buffer, offset) {
  return offset + 4 <= buffer.length ? buffer.readUInt32LE(offset) : 0
}

function dosDateTime() {
  // A stable timestamp is enough for Office; entry order and bytes are preserved.
  return { time: 0, date: ((2026 - 1980) << 9) | (1 << 5) | 1 }
}

/** Write a standards-compliant store-only ZIP. Office accepts this universally. */
export function writeZip(entries, order) {
  const parts = []
  const central = []
  let offset = 0
  const { time, date } = dosDateTime()
  for (const name of order) {
    const data = entries.get(name)
    if (!data) continue
    const nameBytes = Buffer.from(name, 'utf8')
    const crc = crc32(data)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6)
    local.writeUInt16LE(0, 8)
    local.writeUInt16LE(time, 10)
    local.writeUInt16LE(date, 12)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(nameBytes.length, 26)
    local.writeUInt16LE(0, 28)
    parts.push(local, nameBytes, data)
    const cd = Buffer.alloc(46)
    cd.writeUInt32LE(0x02014b50, 0)
    cd.writeUInt16LE(20, 4)
    cd.writeUInt16LE(20, 6)
    cd.writeUInt16LE(0x0800, 8)
    cd.writeUInt16LE(0, 10)
    cd.writeUInt16LE(time, 12)
    cd.writeUInt16LE(date, 14)
    cd.writeUInt32LE(crc, 16)
    cd.writeUInt32LE(data.length, 20)
    cd.writeUInt32LE(data.length, 24)
    cd.writeUInt16LE(nameBytes.length, 28)
    cd.writeUInt16LE(0, 30)
    cd.writeUInt16LE(0, 32)
    cd.writeUInt16LE(0, 34)
    cd.writeUInt16LE(0, 36)
    cd.writeUInt32LE(0, 38)
    cd.writeUInt32LE(offset, 42)
    central.push(cd, nameBytes)
    offset += 30 + nameBytes.length + data.length
  }
  const centralSize = central.reduce((sum, part) => sum + part.length, 0)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(0, 4)
  end.writeUInt16LE(0, 6)
  end.writeUInt16LE(order.length, 8)
  end.writeUInt16LE(order.length, 10)
  end.writeUInt32LE(centralSize, 12)
  end.writeUInt32LE(offset, 16)
  end.writeUInt16LE(0, 20)
  return Buffer.concat([...parts, ...central, end])
}

function decodeXmlText(value) {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&amp;/g, '&')
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function elementText(xml) {
  let out = ''
  for (const match of xml.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)) out += decodeXmlText(match[1])
  return out
}

function findElement(docXml, tag, placeholder) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>[\\s\\S]*?<\\/${tag}>`, 'g')
  for (const match of docXml.matchAll(re)) {
    if (elementText(match[0]).includes(`{{${placeholder}}}`)) {
      return { start: match.index, end: match.index + match[0].length, xml: match[0] }
    }
  }
  throw new Error(`模板中找不到字段：${placeholder}`)
}

function fillNodeText(nodeXml, fields) {
  return nodeXml.replace(/<w:t(?:\s([^>]*))?>([\s\S]*?)<\/w:t>/g, (whole, attrs, raw) => {
    if (!raw.includes('{{')) return whole
    const decoded = decodeXmlText(raw)
    const value = decoded.replace(/\{\{([^{}]+)\}\}/g, (_, key) => {
      if (!(key in fields)) throw new Error(`模板字段 "${key}" 没有对应的填充值`)
      return String(fields[key] ?? '')
    })
    const lines = value.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
    let out = `<w:t${attrs ? ` ${attrs}` : ''}>${esc(lines[0])}</w:t>`
    for (let i = 1; i < lines.length; i++) {
      out += `<w:br/><w:t xml:space="preserve">${esc(lines[i])}</w:t>`
    }
    return out
  })
}

function cloneAndFill(sampleXml, fields) {
  const out = fillNodeText(sampleXml, fields)
  if (out.includes('{{')) throw new Error(`模板示例行仍有未替换字段：${out.slice(0, 200)}`)
  return out
}

function renderResolutions(data, styles, sample) {
  const blocks = resolutionBlocks(resolutionBody(data)).filter(b => b.plain.trim())
  if (!blocks.length) blocks.push(...resolutionBlocks('无'))
  return blocks.map(({level, numbered, runs}, i) => {
    const intro = i === 0 && blocks.slice(1).some(b => b.level || b.numbered)
    const style = level ? 'MWH' + level : numbered ? 'MWNumber' : intro ? 'MWIntro' : 'MWBody'
    // Older custom templates supply paragraph and run formatting directly.
    const styled = styles.includes('w:styleId="' + style + '"')
    const source = level && sample.topic ? sample.topic : sample.body
    const paragraph = styled ? '<w:pPr><w:pStyle w:val="' + style + '"/></w:pPr>'
      : source.match(/<w:pPr>.*?<\/w:pPr>/s)?.[0] || ''
    const props = styled ? '' : source.match(/<w:r(?:\s[^>]*)?>\s*<w:rPr>(.*?)<\/w:rPr>/s)?.[1] || ''
    const content = runs.map(({value,bold}) => {
      let format = props
      if (bold || (level && !styled)) format = styled && styles.includes('w:styleId="MWBold"')
        ? '<w:rStyle w:val="MWBold"/>' : props.replace(/<w:b\b[^>]*\/>/g,'') + '<w:b/>'
      return '<w:r><w:rPr>' + format + '</w:rPr><w:t xml:space="preserve">' + esc(value) + '</w:t></w:r>'
    }).join('')
    return '<w:p>' + paragraph + content + '</w:p>'
  }).join('')
}

function normalizeArray(value) {
  return Array.isArray(value) ? value : []
}

/**
 * Equivalent JS port of the supplied 填充.py. It clones the template's sample
 * paragraphs and action row instead of rebuilding any layout. All original
 * headers, footers, page setup, images, styles and relationships stay in the
 * OOXML package unchanged.
 */
export function fillTemplate(templateBuffer, data) {
  if (!data || typeof data !== 'object') throw new Error('填充数据必须是对象')
  const zip = readZip(templateBuffer)
  const docBytes = zip.entries.get('word/document.xml')
  if (!docBytes) throw new Error('不是有效的 Word 模板：缺少 word/document.xml')
  const contentTypes = zip.entries.get('[Content_Types].xml')
  if (!contentTypes) throw new Error('不是有效的 Word 模板：缺少 [Content_Types].xml')
  let docXml = docBytes.toString('utf8')
  const people = findElement(docXml, 'w:p', '参会人员')
  const modern = elementText(docXml).includes('{{会议决议正文}}')
  const body = findElement(docXml, 'w:p', modern ? '会议决议正文' : '决议概述')
  const legacy = modern ? [] : ['议题','决议内容'].map(key => findElement(docXml, 'w:p', key))
  const row = findElement(docXml, 'w:tr', '事项')
  const samples = { people: people.xml, row: row.xml, body: body.xml, topic: legacy[0]?.xml }
  const peopleList = normalizeArray(data['参会人员']).map(x => String(x ?? '')).filter(x=>x.trim())
  const actions = normalizeArray(data['行动事项']).map(x => ({
    事项: String(x?.事项 ?? '—'),
    计划: String(x?.计划 ?? '—'),
    标准: String(x?.标准 ?? '—'),
    期限: String(x?.期限 ?? '—'),
    姓名: String(x?.姓名 ?? '—'),
    部门: String(x?.部门 ?? '—'),
  }))
  // Replace the sample nodes with inert comments. This keeps byte offsets from
  // drifting during scalar replacement and never lets user text be re-parsed.
  const markers = [
    [people, '<!--MW_PEOPLE-->'],
    [body, '<!--MW_BODY-->'],
    ...legacy.map(node => [node,'']),
    [row, '<!--MW_ACTION_ROW-->'],
  ].sort((a, b) => b[0].start - a[0].start)
  for (const [found, marker] of markers) {
    docXml = docXml.slice(0, found.start) + marker + docXml.slice(found.end)
  }
  docXml = fillNodeText(docXml, data)

  let peopleXml = ''
  for (const person of (peopleList.length ? peopleList : ['—'])) {
    peopleXml += cloneAndFill(samples.people, { 参会人员: person })
  }
  const resolutionsXml = renderResolutions(data, zip.entries.get('word/styles.xml')?.toString() || '', samples)
  let actionsXml = ''
  for (const action of (actions.length ? actions : [{ 事项: '—', 计划: '—', 标准: '—', 期限: '—', 姓名: '—', 部门: '—' }])) {
    // Keep ordinary rows together, but allow an exceptionally long plan to flow.
    const rowXml = cloneAndFill(samples.row, action)
    actionsXml += Object.values(action).some(v => v.length > 180 || v.split('\n').length > 10) || rowXml.includes('<w:cantSplit')
      ? rowXml : rowXml.replace(/<w:trHeight(?=[\s/>])/, '<w:cantSplit/><w:trHeight')
  }
  docXml = docXml
    .replace('<!--MW_PEOPLE-->', () => peopleXml)
    .replace('<!--MW_BODY-->', () => resolutionsXml)
    .replace('<!--MW_ACTION_ROW-->', () => actionsXml)

  if (/\{\{[^{}]+\}\}/.test(docXml)) {
    const left = [...docXml.matchAll(/\{\{([^{}]+)\}\}/g)].map(m => m[1])
    throw new Error(`生成后的文档仍有未替换模板占位符：${[...new Set(left)].join('、')}`)
  }

  const out = new Map(zip.entries)
  out.set('word/document.xml', Buffer.from(docXml, 'utf8'))
  out.set('[Content_Types].xml', Buffer.from(contentTypes.toString('utf8').replaceAll(
    'wordprocessingml.template.main+xml', 'wordprocessingml.document.main+xml',
  ), 'utf8'))
  // Keep the original part order; the document body is replaced in place.
  const buffer = writeZip(out, zip.order)
  return { buffer, bytes:buffer.length }
}

export function inspectTemplate(templateBuffer) {
  const zip = readZip(templateBuffer)
  const doc = zip.entries.get('word/document.xml')
  if (!doc) throw new Error('Word 模板缺少 word/document.xml')
  const text = doc.toString('utf8')
  const placeholders = [...new Set([...text.matchAll(/\{\{([^{}]+)\}\}/g)].map(m => m[1].trim()))]
  const legacy = !placeholders.includes('会议决议正文') && ['决议概述','议题','决议内容'].every(key => placeholders.includes(key))
  const missing = REQUIRED_TEMPLATE_FIELDS.filter(key => !placeholders.includes(key) && !(legacy && key === '会议决议正文'))
  return {
    legacy, valid: missing.length === 0,
    placeholders,
    missing,
    sha256: createHash('sha256').update(templateBuffer).digest('hex'),
    bytes: templateBuffer.length,
  }
}

export function sampleFillData() {
  return structuredClone(DEFAULT_SAMPLE_JSON)
}
