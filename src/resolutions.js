// Shared by the host and the generated browser bundle. No HTML in the data model.
export function chineseNumber(i) {
  const digits = '零一二三四五六七八九'
  if (i < 10) return digits[i]
  if (i >= 100) return String(i)
  return (i >= 20 ? digits[Math.floor(i / 10)] : '') + '十' + (i % 10 ? digits[i % 10] : '')
}

export function resolutionBody(data) {
  if (typeof data?.会议决议正文 === 'string') return data.会议决议正文
  const lines = [data?.决议概述 || '']
  let n = 0
  for (const group of Array.isArray(data?.会议决议) ? data.会议决议 : []) {
    if (String(group?.议题 ?? '').trim()) lines.push('# ' + chineseNumber(++n) + '、' + group.议题)
    let j = 0
    for (const item of Array.isArray(group?.条目) ? group.条目 : []) {
      if (String(item ?? '').trim()) lines.push(++j + '. ' + item)
    }
  }
  return lines.filter(Boolean).join('\n')
}

export function resolutionBlocks(body) {
  return body.split(/\r\n?|\n/).map(line => {
    const heading = line.match(/^(#{1,3})[ \t]+/)
    const level = heading?.[1].length || 0
    const text = line.slice(heading?.[0].length || 0)
    const runs = text.split(/\*\*([^*]+)\*\*/g).map((value, i) => ({ value, bold: i % 2 === 1 })).filter(r => r.value)
    const plain = runs.map(r => r.value).join('')
    const numbered = /^(?:\d+[、．]|\d+\.(?!\d)|[（(]\d+[）)])/.test(plain)
    return { level, runs, plain, numbered }
  })
}

const chineseIndices = new Map(Array.from({length: 99}, (_, i) => [chineseNumber(i + 1), i + 1]))

export function resolutionWarnings(body) {
  const warnings = []
  const blocks = resolutionBlocks(body)
  if (!blocks.some(b => !b.level && b.plain.trim())) warnings.push({code:'resolutions_missing', message:'会议决议缺少正文。'})
  const sequence = new Map()
  for (const {plain,level} of blocks) {
    const match = plain.match(/^([（(]?)([一二三四五六七八九十]+|\d+)([）)、．]|\.(?!\d))/)
    if (!match && !level) continue
    const [,open,number] = match || []
    const cn = chineseIndices.has(number)
    const depth = level || (cn ? (open ? 2 : 1) : (open ? 4 : 3))
    for (const key of sequence.keys()) if (key > depth) sequence.delete(key)
    if (!match) { sequence.delete(depth); continue }
    const current = cn ? chineseIndices.get(number) : Number(number)
    const previous = sequence.get(depth)
    if (previous && previous.cn === cn && previous.open === open && current !== previous.current + 1)
      warnings.push({code:'resolution_number', message:'请核对重复或跳号的段落编号「' + match[0] + '」'})
    sequence.set(depth, {current, cn, open})
  }
  return warnings
}
