// Match Range.toString() offsets, excluding layout-induced line breaks.
function reanchorMarks(list, before, after) {
  if (!list.length || before === after) return list
  let left = 0, end = before.length, tail = after.length
  while (left < end && before[left] === after[left]) left++
  while (end > left && tail > left && before[end-1] === after[tail-1]) { end--; tail-- }
  return list.map(a => {
    if (a.orphaned) return a
    const start = a.start, stop = start + a.quote.length
    if (before.slice(start, stop) !== a.quote) return { ...a, orphaned:true }
    if (stop <= left) return a
    const delta = tail - end
    if (start >= end) return { ...a, start:start + delta, end:stop + delta }
    if (left < start || end > stop || (left === start && end === stop))
      return { ...a, orphaned:true }
    const quote = after.slice(start, stop + delta)
    return quote.trim() ? { ...a, quote, end:stop + delta } : { ...a, orphaned:true }
  })
}
function sourceStamp(m) {
  const text = JSON.stringify([m.title,m.date,m.startTime,m.endTime,m.location,m.theme,
    m.participantText.trim(),m.record.plainText,m.annotations.map(a=>[a.type,a.quote]),
    m.actionItems.map(a=>ACTION_FIELD_KEYS.map(k=>a[k]))])
  let n = 0
  for (let i=0;i<text.length;i++) n=(Math.imul(n,31)+text.charCodeAt(i))|0
  return text.length + '-' + n
}
function archiveFields(m, workspace) {
  return {data:cloneMinutesData(m.minutes.data), actions:cloneMinutesData(m.actionItems),
    templateId:m.minutes.templateId || workspace.settings.templateId}
}
