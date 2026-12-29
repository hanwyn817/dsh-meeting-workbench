import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { fillTemplate, inspectTemplate, readZip, sampleFillData } from '../src/host/word.js'
import { parseIcs } from '../src/host/ics.js'
import { prepareMeetingSource } from '../src/host/ai.js'
import { commitOccurrences, previewOccurrences } from '../src/host/calendar.js'
import { expiredSnapshots } from '../src/host/snapshots.js'
import { MeetingStore, normalizeMeeting, meetingSummary } from '../src/host/store.js'
import { DEFAULT_SAMPLE_JSON, DEFAULT_AI_PROMPT } from '../src/host/defaults.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const templatePath = path.join(root, 'assets/generic-template.dotx')
const template = await fs.readFile(templatePath)
let passed = 0
function check(name, fn) {
  return Promise.resolve().then(fn).then(() => { passed++; console.log('PASS', name) })
}

function rowCount(xml) { return (xml.match(/<w:tr(?:\s[^>]*)?>/g) || []).length }
function cellText(xml) {
  return [...xml.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)].map(m => m[1]).join('')
}

await check('local template takes precedence, falls back only if absent and stays outside package', async () => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-template-'))
  try {
    const store = new MeetingStore({}, {dataDir})
    const local = path.join(dataDir, 'builtin.local.dotx')
    assert.deepEqual(await store.templateBuffer('builtin'), template)
    await fs.writeFile(local, 'local override')
    assert.equal((await store.templateBuffer('builtin')).toString(), 'local override')
    await fs.unlink(local)
    await fs.mkdir(local)
    await assert.rejects(store.templateBuffer('builtin'), { code: 'EISDIR' })
  } finally { await fs.rm(dataDir, { recursive: true, force: true }) }
})

await check('template compatibility', () => {
  const report = inspectTemplate(template)
  assert.equal(report.valid, true)
  assert.equal(report.missing.length, 0)
  assert.equal(report.placeholders.length, 19)
})

await check('sample fill matches expected content and retains template parts', () => {
  const result = fillTemplate(template, sampleFillData())
  const zip = readZip(result.buffer)
  assert.ok(zip.entries.get('word/header1.xml'))
  assert.deepEqual(zip.entries.get('word/header1.xml'), readZip(template).entries.get('word/header1.xml'))
  const xml = zip.entries.get('word/document.xml').toString('utf8')
  assert.ok(!xml.includes('{{'))
  assert.ok(xml.includes('项目进度协调会会议纪要'))
  assert.ok(xml.includes('一、试运行安排'))
  assert.ok(xml.includes('试运行结束后'))
  assert.ok(zip.entries.get('[Content_Types].xml').toString('utf8').includes('wordprocessingml.document.main+xml'))
})

for (const count of [0, 1, 3, 10, 20]) {
  await check(`dynamic action row count ${count} and following publication rows shift`, () => {
    const data = sampleFillData()
    data.行动事项 = Array.from({ length: count }, (_, i) => ({
      事项: `测试任务${i + 1}`, 计划: `行动计划 ${i + 1}`, 标准: `检查标准 ${i + 1}`,
      期限: '2026.12.31', 姓名: '测试人', 部门: '测试部',
    }))
    const out = fillTemplate(template, data)
    const xml = readZip(out.buffer).entries.get('word/document.xml').toString('utf8')
    assert.equal(rowCount(xml), 1 + Math.max(1, count))
    assert.ok(!xml.includes('{{'))
    assert.ok(xml.includes('主送'))
    if (count === 0) assert.ok(xml.includes('—'))
    if (count === 20) assert.ok(cellText(xml).includes('测试任务20'))
  })
}

await check('preprocessor excludes follow-up ranges before any model call', () => {
  const plain = '正式讨论内容。\n组长要求下周安排一次专题会议。\n参与者1000人次待核实。\n另请小明周五前提交材料。'
  const meeting = { record: { plainText: plain, html: '' }, annotations: [
    { type: 'followup', quote: '组长要求下周安排一次专题会议。', start: 6 },
    { type: 'action', quote: '小明周五前提交材料。', start: 43 },
    { type: 'highlight', quote: '参与者1000人次待核实。', start: 26 },
  ] }
  const prepared = prepareMeetingSource(meeting)
  assert.ok(prepared.text.includes('正式讨论内容'))
  assert.ok(prepared.text.includes('小明周五前提交材料'))
  assert.ok(!prepared.text.includes('专题会议'))
  assert.ok(prepared.text.includes('参与者1000人次'))
  assert.equal(prepared.excludedCount, 1)
})

await check('legacy participants migrate to plain text; legacy private text remains protected', () => {
  const m = normalizeMeeting({
    title: '迁移测试',
    participants: [
      { name: '组长', noDept: true, attended: true, order: 0 },
      { name: '甲方', department: '设计组', attended: true, order: 1 },
      { name: '小林', department: '项目组', attended: true, order: 2 },
    ],
    annotations: [
      { type: 'action', quote: '一', start: 0 },
      { type: 'followup', quote: '二', start: 1 },
      { type: 'highlight', quote: '三', start: 2 },
      { type: 'decision', quote: '四', start: 3 },
      { type: 'unconfirmed', quote: '五', start: 4 },
      { type: 'private', quote: '六', start: 5 },
    ],
  }, '/tmp')
  assert.equal(m.participantText, '组长\n设计组：甲方\n项目组：小林')
  assert.deepEqual(m.participants, [])
  assert.deepEqual(m.annotations.map(a => a.type), ['action', 'followup', 'highlight', 'followup'])
  assert.equal(Object.hasOwn(m, 'type'), false)
})

await check('ICS recurrence, overridden instance, cancellation flag and attendees', () => {
  const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:u1@example.test\r\nSUMMARY:周期会议\r\nDTSTART;TZID=Asia/Shanghai:20261210T093000\r\nDTEND;TZID=Asia/Shanghai:20261210T103000\r\nRRULE:FREQ=WEEKLY;BYDAY=TH;COUNT=4\r\nORGANIZER;CN=组织人:mailto:org@example.test\r\nATTENDEE;CN=参会人:mailto:a@example.test\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:u1@example.test\r\nRECURRENCE-ID;TZID=Asia/Shanghai:20261217T093000\r\nDTSTART;TZID=Asia/Shanghai:20261217T100000\r\nDTEND;TZID=Asia/Shanghai:20261217T110000\r\nSUMMARY:改期会议\r\nSTATUS:CANCELLED\r\nEND:VEVENT\r\nEND:VCALENDAR`
  const occurrences = parseIcs(ics, { from: '2026-12-01', to: '2026-12-31' })
  assert.equal(occurrences.length, 4)
  assert.equal(occurrences[0].startTime, '09:30')
  assert.equal(occurrences[1].title, '改期会议')
  assert.equal(occurrences[1].cancelled, true)
  assert.equal(occurrences[1].occurrenceId, '2026-12-17T09:30')
  assert.equal(occurrences[0].attendees[0].name, '参会人')
  assert.ok(occurrences.filter(o => o.recurring).length === 4)
})

await check('store persistence, conflict control, duplicate, delete/restore and privacy export', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-test-'))
  try {
    let store = new MeetingStore(null, { dataDir: dir })
    await store.init()
    let m = await store.createMeeting({ title: '测试会议', date: '2026-12-10', startTime: '09:30', endTime: '10:30' })
    assert.equal(m.revision, 1)
    let saved = await store.saveMeeting({ ...m, title: '修改后的标题' }, 1)
    assert.equal(saved.revision, 2)
    await assert.rejects(() => store.saveMeeting({ ...m, title: 'stale' }, 1), err => err.code === 'conflict')
    await store.deleteMeeting(m.id)
    assert.ok(store.getMeeting(m.id).deletedAt)
    await store.restoreMeeting(m.id)
    assert.equal(store.getMeeting(m.id).deletedAt, null)
    const copy = await store.duplicateMeeting(m.id)
    assert.notEqual(copy.id, m.id)
    assert.equal(copy.record.html, '')
    assert.equal(copy.actionItems.length, 0)
    assert.equal(copy.followUps.length, 0)
    store = new MeetingStore(null, { dataDir: dir })
    await store.init()
    assert.equal(store.getMeeting(m.id).title, '修改后的标题')
    const sample = sampleFillData()
    delete sample.行动事项
    saved = await store.saveMeeting({
      ...store.getMeeting(m.id), status: 'draft',
      record: { ...store.getMeeting(m.id).record, html: '<p>正文</p>', plainText: '正文' },
      actionItems: sample.行动事项,
      followUps: [{ title: '私人跟进不应导出', detail: '私人资料' }],
      minutes: { ...store.getMeeting(m.id).minutes, data: sample },
    }, store.getMeeting(m.id).revision)
    const exported = await store.exportWord(m.id, { dir: path.join(dir, 'out') })
    assert.equal(exported.meeting.status, 'draft')
    assert.ok(exported.record.bytes > 100000)
    const xml = readZip(await fs.readFile(exported.path)).entries.get('word/document.xml').toString('utf8')
    assert.ok(!xml.includes('私人跟进不应导出'))
    assert.ok(!xml.includes('私人资料'))
    assert.ok(xml.includes('项目进度协调会会议纪要'))
    const afterExport = exported.fullMeeting
    const completed = await store.saveMeeting({ ...afterExport, status: 'completed' }, afterExport.revision)
    assert.equal(completed.status, 'completed')
    assert.deepEqual(completed.minutes, afterExport.minutes)
    assert.deepEqual(completed.exports, afterExport.exports)
    const manifest = JSON.parse(await fs.readFile(path.join(dir, 'workspace.json'), 'utf8'))
    assert.equal(manifest.schemaVersion, 2)
    assert.equal(DEFAULT_AI_PROMPT.length > 100, true)
  } finally { await fs.rm(dir, { recursive: true, force: true }) }
})

await check('ICS selected-only import, duplicate detection and safe calendar update', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-ics-'))
  try {
    const store = new MeetingStore(null, { dataDir: dir }); await store.init()
    const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:demo1@example.test\r\nSUMMARY:会议一\r\nDTSTART;TZID=Asia/Shanghai:20261220T090000\r\nDTEND;TZID=Asia/Shanghai:20261220T100000\r\nLOCATION:二号会议室\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:demo2@example.test\r\nSUMMARY:会议二\r\nDTSTART;TZID=Asia/Shanghai:20261221T140000\r\nDTEND;TZID=Asia/Shanghai:20261221T150000\r\nEND:VEVENT\r\nEND:VCALENDAR`
    const occurrences = previewOccurrences(store, parseIcs(ics, { from: '2026-12-19', to: '2027-01-17' }))
    assert.equal(occurrences.length, 2)
    assert.equal(occurrences[0].importStatus, 'new')
    const result = await commitOccurrences(store, occurrences, { selectedKeys: [`${occurrences[0].uid}|${occurrences[0].occurrenceId}`], sourceKind: 'ics-file', applyChanges: false })
    assert.equal(result.created.length, 1)
    assert.equal(store.meetings.size, 1)
    const existing = [...store.meetings.values()][0]
    assert.equal(existing.title, '会议一')
    const next = previewOccurrences(store, parseIcs(ics, { from: '2026-12-19', to: '2027-01-17' }))
    assert.equal(next[0].importStatus, 'imported')
    assert.equal(next[1].importStatus, 'new')
    // An explicit calendar change updates only fields that have not been manually edited.
    existing.location = '人工确认地点'
    await store.saveMeeting(existing, existing.revision)
    const changed = parseIcs(ics.replace('SUMMARY:会议一', 'SUMMARY:会议一（改期）').replace('DTSTART;TZID=Asia/Shanghai:20261220T090000', 'DTSTART;TZID=Asia/Shanghai:20261220T110000').replace('DTEND;TZID=Asia/Shanghai:20261220T100000', 'DTEND;TZID=Asia/Shanghai:20261220T120000').replace('LOCATION:二号会议室', 'LOCATION:三号会议室'), { from: '2026-12-19', to: '2027-01-17' })[0]
    const preview = previewOccurrences(store, [changed])[0]
    assert.equal(preview.importStatus, 'changed')
    const applied = await commitOccurrences(store, [changed], { selectedKeys: [`${changed.uid}|${changed.occurrenceId}`], sourceKind: 'ics-file', applyChanges: true })
    assert.equal(applied.updated.length, 1)
    assert.ok(applied.updated[0].manualProtected.some(x => x.field === 'location'))
    const after = store.getMeeting(existing.id)
    assert.equal(after.title, '会议一（改期）')
    assert.equal(after.startTime, '11:00')
    assert.equal(after.location, '人工确认地点')
  } finally { await fs.rm(dir, { recursive: true, force: true }) }
})

import { generateMinutes } from '../src/host/ai.js'
import { defaultWorkspace } from '../src/host/defaults.js'
import { createApiHandler } from '../src/host/api.js'
import { Readable } from 'node:stream'
import vm from 'node:vm'

await check('single-action source still blocks obsolete and ambiguous personal quotes', () => {
  const quote='下周安排专题会'
  const annotations=['followup','highlight'].map(type=>({type,quote,start:0}))
  const source=plainText=>prepareMeetingSource({record:{plainText},annotations})
  assert.equal(source(quote+'。').text, '。')
  assert.throws(()=>source('下周一安排专题会'),{code:'private_anchor'})
  assert.throws(()=>source(quote+quote),{code:'private_anchor'})
  assert.equal(source('正式材料。下周安排\n专题会').text,'正式材料。')
})

await check('browser offset maintenance across insertions, internal changes and deletion', async()=>{
  const reanchor=vm.runInNewContext((await fs.readFile(path.join(root,'src/client/32-integrity.js'),'utf8'))+'\nreanchorMarks')
  const a=[{quote:'下周安排',start:2,end:6}]
  assert.equal(reanchor(a,'会后下周安排','会后下周一安排')[0].quote,'下周一安排')
  assert.equal(reanchor(a,'会后下周安排','在会后下周安排')[0].start,3)
  assert.equal(reanchor(a,'会后下周安排','会后')[0].orphaned,true)
})

await check('bulk extraction is unavailable and single-action review protects personal notes', async () => {
  const source = await fs.readFile(path.join(root, 'src/client/35-items.js'), 'utf8')
  const { missingPersonalMarks, unlinkMissingMarks } = vm.runInNewContext(source + '\n;({ missingPersonalMarks, unlinkMissingMarks })')
  const meeting = normalizeMeeting({
    record: { plainText: '提交报告。个人\n备忘。其他议题。' },
    actionItems: [{ id: 'item', desc: '提交报告。', sourceQuote: '提交报告。' }],
    annotations: [
      { id: 'old', type: 'followup', quote: '另行核对预算', orphaned: true },
      { id: 'keep', type: 'followup', quote: '个人备忘。' },
      { id: 'formal', type: 'highlight', quote: '提交报告。' },
    ],
    followUps: [{ id: 'task', title: '已改过的跟进标题', completed: true, sourceAnnotationId: 'old' }],
  })
  const workspace = defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.ai, { provider: 'local', model: 'test' })
  let sent = ''
  const ctx = { llm: { async *stream(req) {
    sent = JSON.stringify(req.messages)
    yield { type: 'text-delta', text: '{"items":[{"事项描述":"提交报告","责任人":"张三"}]}' }
  } } }
  async function run(record, method = 'ai.structure-action') {
    const handler = createApiHandler({ workspace, getMeeting: () => record }, ctx)
    const req = Readable.from([Buffer.from(JSON.stringify({ method, params: { id: record.id, actionId: 'item' } }))])
    req.method = 'POST'
    let result
    await handler(req, { writeHead() {}, end(b) { result = JSON.parse(b) } })
    return result
  }
  assert.doesNotMatch(source, /ai\.extract-actions|AI 提取/)
  assert.equal((await run(meeting, 'ai.extract-actions')).error.code, 'unknown_method')
  assert.equal((await run(meeting)).error.code, 'private_anchor')
  assert.equal(sent, '')
  const marks = missingPersonalMarks(meeting)
  assert.deepEqual(marks.map(a => a.id), ['old'])
  const restored = { ...meeting, record: { plainText: '另行核对预算。另行核对预算。个人备忘。' } }
  assert.equal(unlinkMissingMarks(restored, marks), restored)
  assert.equal(missingPersonalMarks({ ...meeting, actionItems: [{ plan: '另行核对预算' }] }).length, 0)
  const next = unlinkMissingMarks(meeting, marks)
  assert.equal(next.record, meeting.record)
  assert.equal(meeting.annotations.length, 3)
  assert.deepEqual(next.annotations.map(a => a.id), ['keep', 'formal'])
  assert.deepEqual({ ...next.followUps[0], sourceAnnotationId: 'old' }, meeting.followUps[0])
  assert.equal(next.followUps[0].sourceAnnotationId, undefined)
  const result = await run(next)
  assert.equal(result.data.items[0].owner, '张三')
  assert.equal(next.actionItems.length, 1)
  assert.equal(next.actionItems[0].owner, '')
  assert.match(sent, /提交报告/)
  assert.doesNotMatch(sent, /另行核对预算|个人备忘|已改过的跟进标题|其他议题/)
})

await check('minutes rewrites use the complete draft or selection regardless of annotations', async () => {
  const workspace = defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.ai, { provider:'local', model:'test' })
  const meeting = normalizeMeeting({
    record:{plainText:'确认试用。另行核对预算。无关话题。'},
    annotations:[{type:'followup',quote:'另行核对预算。'}, {type:'irrelevant',quote:'无关话题。'}],
    followUps:[{title:'另行确认时间'}, {title:'未选中的内部备注'}],
  })
  const sent = []
  const handler = createApiHandler({workspace, getMeeting:()=>meeting}, {llm:{async *stream(req) {
    sent.push(JSON.stringify(req.messages))
    yield {type:'text-delta', text:JSON.stringify({text:'已润色。'})}
  }}})
  async function rewrite(text, instruction='') {
    const params = {id:meeting.id, text, instruction, mode:instruction ? 'custom' : 'polish'}
    const req = Readable.from([Buffer.from(JSON.stringify({method:'ai.rewrite', params}))])
    req.method = 'POST'
    let result
    await handler(req,{writeHead(){},end(data){result=JSON.parse(data)}})
    return result
  }
  assert.equal((await rewrite('# 一、安排\n确认试用。另行核对预算。')).data.text,'已润色。')
  assert.equal((await rewrite('另行核对预算。')).ok,true)
  assert.equal((await rewrite('另行确认时间')).ok,true)
  meeting.annotations.push({type:'followup',quote:'已删除的标注',orphaned:true})
  assert.equal((await rewrite('确认试用。','保留另行确认时间')).ok,true)
  meeting.annotations.push({type:'irrelevant',quote:'旧标注',orphaned:true})
  assert.equal((await rewrite('无关话题。')).ok,true)
  assert.equal((await rewrite('确认试用。','加入无关话题。')).ok,true)
  assert.equal(sent.length,6)
  assert.doesNotMatch(sent.join(''), /未选中的内部备注|已删除的标注/)
  assert.doesNotMatch(sent[1], /确认试用/)
  assert.match(sent[4], /无关话题。/)
  assert.doesNotMatch(sent[4], /确认试用|另行核对预算/)
})

await check('full rewrite forwards every draft paragraph and custom instruction without reading the record', async()=>{
  const workspace=defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.ai,{provider:'local',model:'test'})
  const text='# 一、安排\n确认试用。\n原段包含无关话题。\n核实安排。'
  const instruction='润色无关话题。'
  const sent=[]
  const handler=createApiHandler({workspace,getMeeting(){throw Error('rewrite must not load source')}},{llm:{async *stream(req){
    sent.push(req)
    yield {type:'text-delta',text:JSON.stringify({text:'全文润色完成。'})}
  }}})
  const req=Readable.from([Buffer.from(JSON.stringify({method:'ai.rewrite',params:{text,mode:'custom',instruction}}))])
  req.method='POST'
  let result
  await handler(req,{writeHead(){},end(data){result=JSON.parse(data)}})
  assert.equal(result.data.text,'全文润色完成。')
  assert(!('skipped' in result.data))
  assert(sent[0].messages[0].content[0].text.includes(text))
  assert(sent[0].system.includes(instruction))
})

await check('rewrite rules persist independently, including upgrades and custom instructions', async()=>{
  const {rewriteText}=await import('../src/host/ai.js')
  const {DEFAULT_REWRITE_PROMPTS}=await import('../src/host/defaults.js')
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mw-rewrite-'))
  try {
    const legacy=defaultWorkspace(dir)
    delete legacy.settings.ai.rewritePrompts
    Object.assign(legacy.settings.ai,{provider:'local',model:'test',prompt:'生成专用规则'})
    const removed = { style: '旧风格', terminology: ['术语'], departmentNames: ['部门'], useHistoricalStyle: true, styleReference: '旧范文' }
    Object.assign(legacy.settings.ai, removed)
    await fs.writeFile(path.join(dir,'workspace.json'),JSON.stringify(legacy))
    const store=new MeetingStore(null,{dataDir:dir})
    await store.init()
    for (const key of Object.keys(removed)) assert.ok(!(key in store.workspace.settings.ai))
    assert.deepEqual(store.workspace.settings.ai.rewritePrompts,DEFAULT_REWRITE_PROMPTS)
    const saved=structuredClone(store.workspace)
    const rules=saved.settings.ai.rewritePrompts
    for (const key of Object.keys(rules)) rules[key]='自定义规则-'+key
    await store.saveWorkspace(saved)
    const reopened=new MeetingStore(null,{dataDir:dir})
    await reopened.init()
    const workspace=reopened.workspace
    assert.deepEqual(workspace.settings.ai.rewritePrompts,rules)
    assert.equal(workspace.settings.ai.prompt,'生成专用规则')
    let system
    const ctx={llm:{async *stream(req){
      system=req.system
      yield {type:'text-delta',text:JSON.stringify({text:'已修改。'})}
    }}}
    const modes=['polish','concise','formal','custom']
    for (const mode of modes) {
      await rewriteText(ctx,workspace,{mode,text:'原文',instruction:'本次要求'})
      assert(system.includes(rules.common))
      for (const key of modes) assert.equal(system.includes(rules[key]),key===mode)
      assert.equal(system.includes('本次要求'),mode==='custom')
      assert(!system.includes('生成专用规则'))
      assert(system.includes('{"text":'))
    }
    workspace.settings.ai.rewritePrompts.polish=' '
    await rewriteText(ctx,workspace,{text:'原文'})
    assert(system.includes(DEFAULT_REWRITE_PROMPTS.polish))
    assert(system.includes(rules.common))
  } finally {await fs.rm(dir,{recursive:true,force:true})}
})

await check('minutes send the record with only irrelevant spans excluded', async()=>{
  const meeting = normalizeMeeting({
    title: '例会',
    remarks: '内部专用',
    record: { plainText: '确认试用。\n联系财务核实。\n稍后交报告。\n临时闪念：更换桌面壁纸。' },
    annotations: [
      { type: 'private', quote: '联系财务核实。' },
      { type: 'followup', quote: '之前的个人原文', orphaned: true },
      { type: 'highlight', quote: '确认试用。' },
      { type: 'action', quote: '稍后交报告。' },
      { type: 'highlight', quote: '临时闪念：更换桌面壁纸。' },
      { type: 'irrelevant', quote: '临时闪念：更换桌面壁纸。' },
    ],
    followUps: [{ title: '联系财务核实。' }, { title: '单独记下的跟进事项' }],
  })
  const workspace = defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.ai, { provider: 'local', model: 'test' })
  let sent = ''
  const ctx = { llm: { async *stream(req) {
    sent = JSON.stringify(req.messages)
    assert.doesNotMatch(req.system + sent, /不相关/)
    yield { type: 'text-delta', text: JSON.stringify(sampleFillData()) }
  } } }
  const result = await generateMinutes(ctx, workspace, meeting)
  assert.equal(result.excludedIrrelevantCount, 1)
  assert.equal(meeting.annotations[0].type, 'followup')
  assert.equal(meeting.annotations[1].type, 'followup')
  for (const quote of ['确认试用', '联系财务核实', '稍后交报告']) {
    assert.equal(sent.split(quote).length - 1, 1)
  }
  assert.doesNotMatch(sent, /人工标注|更换桌面壁纸|之前的个人原文|单独记下的跟进事项|内部专用/)
  await generateMinutes(ctx, workspace, {
    ...meeting, actionItems: [{ desc: '临时闪念：更换桌面壁纸。' }],
  })
  assert.doesNotMatch(sent, /更换桌面壁纸|会议基本信息|实际参会人员|已确认行动事项/)
  sent = ''
  for (const plainText of ['确认试用。', meeting.record.plainText.repeat(2)]) {
    await assert.rejects(generateMinutes(ctx, workspace, {
      ...meeting, record: { plainText },
    }), { code: 'irrelevant_anchor', message: /更换桌面壁纸/ })
  }
  assert.equal(sent, '')
})

await check('draft blank lines survive normalization and disappear in Word',()=>{
  const data=sampleFillData()
  data.会议决议正文='# 一、试用\n\n1. 确认试用。\n'
  data.参会人员=['项目组','']
  const m=normalizeMeeting({participantText:'项目组\n',minutes:{data}})
  assert.equal(m.participantText,'项目组\n')
  assert.equal(m.minutes.data.会议决议正文,data.会议决议正文)
  assert.equal(m.minutes.data.参会人员.length,2)
  const file=fillTemplate(template,{...m.minutes.data,行动事项:[]})
  const xml=readZip(file.buffer).entries.get('word/document.xml').toString()
  assert.ok(xml.includes('1. 确认试用。') && xml.includes('w:cantSplit'))
  assert.equal(file.bytes,file.buffer.length)
})

await check('legacy final versions survive migration and Word uses current minutes and template', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-legacy-final-'))
  try {
    let store = new MeetingStore(null, { dataDir: dir })
    await store.init()
    const legacy = await store.createMeeting({ title: '例会' })
    const archived = await store.createMeeting({ title: '已归档会议' })
    const originalBody = '# 试用安排\n开展试点。'
    const data = { ...sampleFillData(), 会议决议正文: originalBody }
    const at = new Date().toISOString()
    const actions = [{ desc: '需求调研', owner: '原责任人' }]
    const legacyVersion = {
      id: 'legacy-final', at, kind: 'final', label: '确认定稿', data, actions,
      templateId: 'builtin', templateHash: 'legacy-template-hash',
    }
    const meetingFile = path.join(store.meetingsDir, legacy.id + '.json')
    await fs.writeFile(meetingFile, JSON.stringify({
      ...legacy, status: 'finalized', actionItems: actions,
      minutes: { data, finalizedAt: at, templateId: 'builtin', versions: [legacyVersion] },
    }))
    await fs.writeFile(path.join(store.meetingsDir, archived.id + '.json'), JSON.stringify({
      ...archived, status: 'archived', archivedFrom: 'finalized', archivedAt: at,
    }))

    store = new MeetingStore(null, { dataDir: dir })
    await store.init()
    let m = store.getMeeting(legacy.id)
    const snapshot = m.minutes.versions[0]
    assert.equal(m.status, 'completed')
    assert.equal(m.minutes.data.会议决议正文, originalBody)
    assert(!('finalizedAt' in m.minutes))
    const migrated = JSON.parse(await fs.readFile(meetingFile, 'utf8'))
    assert.equal(migrated.status, 'completed')
    assert(!('finalizedAt' in migrated.minutes))
    assert.deepEqual(migrated.minutes.versions, [legacyVersion])
    assert.equal(store.getMeeting(archived.id).status, 'archived')
    assert.equal(store.getMeeting(archived.id).archivedFrom, 'completed')

    const { template: activeTemplate } = await store.uploadTemplate({
      name: '当前模板', base64: template.toString('base64'),
    })
    const prior = m.revision
    m = await store.saveMeeting({
      ...m, actionItems: [{ ...m.actionItems[0], owner: '现责任人' }],
      followUps: [{ title: '联系财务核实' }],
      minutes: { ...m.minutes, data: { ...data, 会议决议正文: '## 试用安排\n开展\n试点。' }, versions: [] },
      annotations: [{ id: 'irrelevant-mark', type: 'irrelevant', quote: '联系财务核实' }],
    }, prior)
    assert.equal(m.status, 'completed')
    assert.deepEqual(m.minutes.versions, [snapshot])
    await assert.rejects(store.exportWord(m.id, { expectedRevision: prior }), { code: 'conflict' })

    const reopened = new MeetingStore(null, { dataDir: dir })
    await reopened.init()
    assert.deepEqual(reopened.getMeeting(m.id).annotations, m.annotations)
    assert.deepEqual(reopened.getMeeting(m.id).minutes.versions, [snapshot])
    const result = await reopened.exportWord(m.id, { expectedRevision: m.revision })
    assert.equal(result.meeting.status, 'completed')
    assert.equal(result.record.templateId, activeTemplate.id)
    assert(!result.precheck.warnings.some(w => w.code === 'minutes_not_finalized'))
    const doc = readZip(await fs.readFile(result.path)).entries.get('word/document.xml').toString()
    assert.match(doc, /w:val="MWH2"/)
    assert.doesNotMatch(doc, /w:val="MWH1"/)
    assert.match(doc, /开展<\/w:t><\/w:r><\/w:p><w:p>[\s\S]*?试点。/)
    assert.match(doc, /现责任人/)
    assert.doesNotMatch(doc, /原责任人|联系财务核实/)
  } finally { await fs.rm(dir, { recursive: true, force: true }) }
})

await check('AI is preview-only; concurrent writes cannot overwrite or accept stale minutes',async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mw-ai-'))
  try {
    const store=new MeetingStore(null,{dataDir:dir});await store.init()
    let m=await store.createMeeting({title:'例会'})
    m=await store.saveMeeting({...m,record:{plainText:'讨论试用安排'}},m.revision)
    Object.assign(store.workspace.settings.ai,{provider:'local',model:'test'})
    let concurrent=false
    const handler=createApiHandler(store,{llm:{async *stream(){
      if(concurrent) await store.saveMeeting({...m,title:'新的编辑'},m.revision)
      yield {type:'text-delta',text:JSON.stringify(sampleFillData())}
    }}})
    const run=async()=>{
      const req=Readable.from([Buffer.from(JSON.stringify({method:'ai.minutes',params:{id:m.id,expectedRevision:m.revision}}))])
      req.method='POST'
      let result
      await handler(req,{writeHead(){},end(b){result=JSON.parse(b)}})
      return result
    }
    assert.equal((await run()).data.meetingId,m.id)
    assert.equal(store.getMeeting(m.id).minutes.data,null)
    concurrent=true
    assert.equal((await run()).error.code,'conflict')
    assert.equal(store.getMeeting(m.id).title,'新的编辑')
  }finally{await fs.rm(dir,{recursive:true,force:true})}
})

import {fetchCoremailEvents, coremailBinding} from '../src/host/calendar.js'
await check('CalDAV XML, CDATA, empty day, date range and invalid ICS login response',async()=>{
  const workspace=defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.coremail,{provider:'caldav',serverUrl:'https://calendar.example.invalid/',account:'test',defaultRangeDays:2})
  const ctx={credentials:{readRecord:async()=>({kind:'grant',payload:{secret:'test',binding:coremailBinding(workspace.settings.coremail)}})}}
  const fetchEvents=()=>fetchCoremailEvents({workspace},ctx,{from:'2026-12-10'})
  const original=globalThis.fetch
  try{
    const event='BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:one\nDTSTART:20261210T110000\nDTEND:20261210T120000\nSUMMARY:A &amp; B\nEND:VEVENT\nEND:VCALENDAR'
    const r=x=>'<d:response><c:calendar-data>'+x+'</c:calendar-data></d:response>'
    let body='<d:multistatus>'+r(event)+r('<![CDATA['+event.replace('one','two').replace('&amp;','&')+']]>')+'</d:multistatus>'
    globalThis.fetch=async()=>new Response(body,{status:207})
    const result=await fetchEvents()
    assert.equal(result.range.to,'2026-12-11')
    assert.deepEqual(result.occurrences.map(x=>x.title),['A & B','A & B'])
    body='<d:multistatus xmlns:d="DAV:"/>'
    assert.equal((await fetchEvents()).occurrences.length,0)
    workspace.settings.coremail.provider='ics-url'
    body='<html>Login</html>'
    await assert.rejects(fetchEvents(),{code:'bad_response'})
    workspace.settings.coremail.serverUrl='http://calendar.example.invalid/'
    await assert.rejects(fetchEvents(),{code:'config_invalid'})
  }finally{globalThis.fetch=original}
})

import { discoverCalendar } from '../src/host/discovery.js'
await check('missing, invalid or empty selections never import meetings', async()=>{
  const stub={createMeeting(){assert.fail('unexpected import')}}
  for (const selectedKeys of [undefined,[],null,'all']) {
    const result=await commitOccurrences(stub,[{uid:'one',occurrenceId:'x'}],{selectedKeys})
    assert.equal(result.created.length,0)
    assert.equal(result.skipped.length,1)
  }
})
await check('discovery blocks external redirects and ambiguous calendars',async()=>{
  const original=globalThis.fetch
  try {
    let calls=0
    globalThis.fetch=async()=>{calls++;return new Response(null,{status:302,headers:{location:'https://outside.invalid/'}})}
    await assert.rejects(discoverCalendar('invalid','test'),{code:'discovery_failed'})
    await assert.rejects(discoverCalendar('person@example.invalid','test'),{code:'discovery_failed'})
    assert.equal(calls,1)
    globalThis.fetch=async(url,req)=>new Response('<d:multistatus>'+(req.headers.Depth==='0'?
      '<c:calendar-home-set><d:href>/home/</d:href></c:calendar-home-set>':
      ['a','b'].map(n=>'<d:response><d:href>/home/'+n+'/</d:href><d:resourcetype><c:calendar/></d:resourcetype></d:response>').join(''))+'</d:multistatus>',{status:207})
    await assert.rejects(discoverCalendar('person@example.invalid','test'),/多个日历/)
  }finally{globalThis.fetch=original}
})
await check('automatic connection verifies REPORT before persistence and rolls back failed writes',async()=>{
  const original=globalThis.fetch,dir=await fs.mkdtemp(path.join(os.tmpdir(),'mw-discover-'))
  try{
    let secret='old',valid=false
    const store=new MeetingStore(null,{dataDir:dir});await store.init()
    const ctx={credentials:{
      readRecord:async()=>({kind:'grant',payload:{secret}}),
      modifyRecord:async(k,fn)=>{secret=(await fn()).payload.secret},
      describeRecord:async()=>({configured:true})}}
    const api=createApiHandler(store,ctx)
    const run=async()=>{
      const req=Readable.from([Buffer.from(JSON.stringify({method:'coremail.discover',params:{account:'person@example.invalid',secret:'new-test-secret'}}))])
      req.method='POST'
      let result
      await api(req,{writeHead(){},end(data){result=JSON.parse(data)}})
      return result
    }
    globalThis.fetch=async(url,req)=>{
      if(!req.headers.Authorization) return new Response(null,{status:401,headers:{'WWW-Authenticate':'Basic realm="example"'}})
      const path=new URL(url).pathname
      if(path==='/.well-known/caldav')return new Response(null,{status:302,headers:{location:'/dav/'}})
      const multi=body=>new Response('<D:multistatus>'+body+'</D:multistatus>',{status:207})
      if(path==='/dav/')return multi('<D:current-user-principal><D:href>/principal/</D:href></D:current-user-principal>')
      if(path==='/principal/')return multi('<C:calendar-home-set><D:href>/home/</D:href></C:calendar-home-set>')
      if(path==='/home/')return multi(['work','default'].map(n=>'<D:response><D:href>/home/'+n+'/</D:href><D:resourcetype><C:calendar/></D:resourcetype><C:supported-calendar-component-set><C:comp name="VEVENT"/></C:supported-calendar-component-set></D:response>').join(''))
      assert.equal(req.method,'REPORT')
      assert.equal(path,'/home/default/')
      return valid?multi(''):new Response(null,{status:403})
    }
    const initial=JSON.stringify(store.workspace)
    assert.equal((await run()).ok,false)
    assert.equal(secret,'old')
    valid=true
    const write=store.writeWorkspace
    store.writeWorkspace=async()=>{throw new Error('disk full')}
    assert.equal((await run()).ok,false)
    assert.equal(secret,'old')
    assert.equal(JSON.stringify(store.workspace),initial)
    store.writeWorkspace=write
    const result=await run()
    assert.equal(result.ok,true)
    assert.equal(result.data.coremail.calendarUrl,'https://mail.example.invalid/home/default/')
    assert.equal(result.data.coremail.lastTest.count,0)
    assert.equal(secret,'new-test-secret')
    assert.ok(!JSON.stringify(result).includes(secret))
    assert.ok(!(await fs.readFile(store.workspaceFile,'utf8')).includes(secret))
    assert.equal(store.meetings.size,0)
  } finally {globalThis.fetch=original;await fs.rm(dir,{recursive:true,force:true})}
})

import { parseCheckedCalendar } from '../src/host/calendar.js'
await check('Coremail collection metadata cannot swallow first meeting, including namespaced empty tags',async()=>{
  const workspace=defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.coremail,{provider:'caldav',serverUrl:'https://calendar.example.invalid/',account:'test'})
  const ctx={credentials:{readRecord:async()=>({kind:'grant',payload:{secret:'test',binding:coremailBinding(workspace.settings.coremail)}})}}
  const original=globalThis.fetch
  const read=()=>fetchCoremailEvents({workspace},ctx,{from:'2031-04-21',to:'2031-04-21'})
  const row=body=>'<d:response><d:propstat><d:prop>'+body+'</d:prop></d:propstat></d:response>'
  const data=(id,start)=>row('<cal:calendar-data>BEGIN:VCALENDAR&#13;\nBEGIN:VEVENT&#13;\nUID:'+id+'&#13;\n'+start+'END:VEVENT&#13;\nEND:VCALENDAR&#13;\n</cal:calendar-data>')
  const first=data('first','DTSTART;TZID=Asia/Shanghai:20310421T140000&#13;\nDTEND;TZID=Asia/Shanghai:20310421T144500&#13;\n')
  const previous=data('older','DTSTART:20310418T083000&#13;\n')
  let xml=''
  try{
    globalThis.fetch=async()=>new Response('<d:multistatus xmlns:d="DAV:" xmlns:cal="urn:ietf:params:xml:ns:caldav">'+xml+'</d:multistatus>',{status:207})
    for (const empty of ['<cal:calendar-data xmlns:cal="urn:ietf:params:xml:ns:caldav" />','<cal:calendar-data/>','<cal:calendar-data></cal:calendar-data>']){
      xml=row(empty)+first+row(empty)+previous
      const {validation:v,occurrences}=await read()
      assert.deepEqual([v.returned,v.extracted,v.parsed,v.inRange,v.ok],[2,2,2,1,true])
      assert.deepEqual(occurrences.map(o=>[o.startTime,o.endTime]),[['14:00','14:45']])
    }
    xml=first+data('bad','')
    const partial=await read()
    assert.deepEqual([partial.validation.ok,partial.validation.returned,partial.validation.parsed,partial.occurrences.length],[false,2,1,1])
    assert.match(partial.validation.message,/不完整/)
    xml=data('bad','')
    await assert.rejects(read(),{code:'parse_failed'})
    xml=first+row('<cal:calendar-data>BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:broken\n</cal:calendar-data>')
    const broken=(await read()).validation
    assert.deepEqual([broken.returned,broken.extracted,broken.parsed,broken.invalid,broken.ok],[2,1,1,1,false])
  }finally{globalThis.fetch=original}
})
await check('count validation precedes recurrence expansion, date filtering and deduplication',()=>{
  const ics='BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:series\nDTSTART:20310421T140000\nRRULE:FREQ=DAILY;COUNT=3\nEND:VEVENT\nEND:VCALENDAR'
  const series=parseCheckedCalendar(ics,'2031-04-21','2031-04-23').validation
  assert.deepEqual([series.ok,series.returned,series.parsed,series.inRange],[true,1,1,3])
  const none=parseCheckedCalendar(ics,'2031-04-24','2031-04-24').validation
  assert.deepEqual([none.ok,none.parsed,none.inRange],[true,1,0])
  const dup=parseCheckedCalendar(ics+'\n'+ics,'2031-04-21','2031-04-21').validation
  assert.deepEqual([dup.ok,dup.parsed,dup.inRange],[true,2,1])
})
await check('follow-up migration drops old fields and preserves meeting data and privacy links', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-follow-'))
  try {
    const store = new MeetingStore(null, { dataDir: dir })
    await store.init()
    const meeting = await store.createMeeting({ title: '例会', remarks: '会议备注' })
    const file = path.join(dir, 'meetings', meeting.id + '.json')
    const workspace = path.join(dir, 'workspace.json')
    await fs.writeFile(workspace, JSON.stringify({ ...store.getWorkspace(), schemaVersion: 1, categories: [{ id: 'cat' }] }))
    const kept = { id: 'f', title: '确认下周计划', completed: true, meetingId: meeting.id, sourceAnnotationId: 'ann' }
    const raw = { ...meeting, followUps: [{ ...kept, detail: '旧说明', categoryId: 'cat', result: '旧结果',
      remindAt: '2030-01-01T10:00', dshScheduleId: 'schedule', createdAt: 'old', completedAt: 'old', sourceQuote: '旧原文', order: 0 }] }
    await fs.writeFile(file, JSON.stringify(raw))
    const next = new MeetingStore(null, { dataDir: dir })
    await next.init()
    assert.deepEqual(JSON.parse(await fs.readFile(file, 'utf8')), { ...raw, followUps: [kept] })
    assert.ok(!('categories' in JSON.parse(await fs.readFile(workspace, 'utf8'))))
    const patch = { title: '沟通计划', completed: false, detail: '不再保存', categoryId: 'cat' }
    await next.patchFollowUp({ id: 'f', meetingId: meeting.id, patch })
    assert.deepEqual(JSON.parse(await fs.readFile(file, 'utf8')).followUps, [{ ...kept, title: patch.title, completed: false }])
    assert.equal(next.allFollowUps()[0].meetingTitle, '例会')
    await assert.rejects(next.patchFollowUp({ id: 'f', patch: { remindAt: 'old' } }), e => e.code === 'invalid')
  } finally { await fs.rm(dir, { recursive: true, force: true }) }
})
await check('ICS preview counts cancellations and stale updates cannot recreate or overwrite meetings', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-import-'))
  try {
    const store = new MeetingStore(null, { dataDir: dir })
    await store.init()
    const icsText = [
      'BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'UID:a', 'DTSTART:20310421T140000', 'STATUS:CANCELLED', 'SUMMARY:已取消', 'END:VEVENT',
      'BEGIN:VEVENT', 'UID:b', 'DTSTART:20310421T150000', 'SUMMARY:例会', 'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n')
    const params = { from: '2031-04-21', to: '2031-04-21', icsText }
    const req = Readable.from([Buffer.from(JSON.stringify({ method: 'ics.preview', params }))])
    req.method = 'POST'
    let result
    await createApiHandler(store, {})(req, { writeHead() {}, end(data) { result = JSON.parse(data) } })
    assert.equal(result.ok, true)
    const { validation, occurrences } = result.data
    assert.deepEqual([validation.ok, validation.returned, validation.parsed, validation.inRange], [true, 2, 2, 2])
    assert.deepEqual(occurrences.map(o => o.importStatus), ['cancelled', 'new'])
    const selectedKeys = occurrences.map(o => o.uid + '|' + o.occurrenceId)
    const first = await commitOccurrences(store, occurrences, { selectedKeys })
    assert.equal(first.created.length, 1)
    assert.equal(first.skipped[0].reason, 'cancelled_by_calendar')
    const stale = previewOccurrences(store, [{ ...occurrences[1], title: '旧预览' }])
    const apply = () => commitOccurrences(store, stale, { selectedKeys, applyChanges: true })
    await store.deleteMeeting(first.created[0].id)
    assert.equal((await apply()).skipped[0].reason, 'missing_original')
    const replacement = await commitOccurrences(store, occurrences, { selectedKeys })
    assert.equal((await apply()).skipped[0].reason, 'missing_original')
    assert.equal(store.getMeeting(replacement.created[0].id).title, '例会')
  } finally { await fs.rm(dir, { recursive: true, force: true }) }
})
import { resolutionBody, resolutionWarnings } from '../src/resolutions.js'

await check('minutes always use the meeting theme even when blank or contradicted by AI and prior draft', async () => {
  const workspace = defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.ai, {provider:'local',model:'test'})
  const ctx = {llm:{async *stream(req) {
    const prompt = req.messages[0].content[0].text
    assert.ok(prompt.startsWith(DEFAULT_AI_PROMPT + '\n\n【会议数据】\n\n'))
    assert.doesNotMatch(req.system, /总裁办|立项评估|相对时间/)
    assert.doesNotMatch(DEFAULT_AI_PROMPT, /JSON|代码围栏/)
    assert.deepEqual(JSON.parse(prompt.slice(prompt.indexOf('{'))), { 会议标题: '预算会', 会议日期: '2026-12-21', 原始会议记录: '核对预算。' })
    assert.doesNotMatch(req.system, /"会议主题"\s*:/)
    yield {type:'text-delta',text:JSON.stringify({会议主题:'模型猜测',会议决议正文:'核对预算。',待核实:['金额']})}
  }}}
  for (const theme of ['预算核对','']) {
    const meeting = normalizeMeeting({title:'预算会',date:'2026-12-21',theme,record:{plainText:'核对预算。'},minutes:{data:{会议主题:'旧主题'}}})
    const result = await generateMinutes(ctx,workspace,meeting)
    assert.equal(result.data.会议主题,theme)
    assert.deepEqual(result.warnings,['金额'])
  }
})

await check('free-form AI body accepts plain prose and mixed headings, rejects invalid drafts', async () => {
  const meeting = normalizeMeeting({title:'试运行', record:{plainText:'确认试用。'}})
  const workspace = defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.ai, {provider:'local', model:'test'})
  let body
  const ctx = {llm:{async *stream(req) {
    assert.match(req.system, /会议决议正文/)
    assert.doesNotMatch(req.system, /编号由程序统一生成/)
    yield {type:'text-delta',text:JSON.stringify({会议决议正文:body})}
  }}}
  for (body of ['确认试用。\n另行核验。', '# 一、试用\n先行试点。\n## （一）小组\n### 工作安排\n1. **测试** A & B < 5']) {
    const {data} = await generateMinutes(ctx,workspace,meeting)
    assert.equal(data.会议决议正文,body)
    assert(!('会议决议' in data))
    const xml = readZip(fillTemplate(template,data).buffer).entries.get('word/document.xml').toString()
    assert(!xml.includes('**') && !xml.includes('###'))
    if (body.startsWith('#')) {
      for (const style of ['MWH1','MWH2','MWH3','MWBody','MWNumber','MWBold'])
        assert(xml.includes('w:val="'+style+'"'))
      assert(xml.includes('A &amp; B &lt; 5'))
    } else {
      assert(!xml.includes('一、') && !xml.includes('MWH1'))
      assert(xml.includes('确认试用。') && xml.includes('另行核验。'))
    }
  }
  for (body of ['', null, ['不合法'], '# 只有标题'])
    await assert.rejects(generateMinutes(ctx,workspace,meeting), {code:'ai_invalid'})
  assert.equal(resolutionWarnings('1. 首项\n1. 重复\n3. 跳号').length,2)
  assert.deepEqual(resolutionWarnings('# 一、试用\n1. 项目\n（1）甲\n（2）乙\n2. 结果\n# 二、验收\n1. 目标\n2.5%'),[])
})

await check('legacy draft and frozen versions migrate on disk once without losing text or timestamps',async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mw-body-'))
  try {
    const store=new MeetingStore(null,{dataDir:dir})
    await store.init()
    const m=await store.createMeeting({title:'例会'})
    const data={决议概述:'导语',会议决议:[{议题:'安排',条目:['','试用。']},{议题:'',条目:['补充说明。']}]}
    const body=resolutionBody(data)
    assert.equal(body,'导语\n# 一、安排\n1. 试用。\n1. 补充说明。')
    const file=path.join(dir,'meetings',m.id+'.json')
    const at='2026-01-02T00:00:00.000Z'
    m.minutes={data,versions:[{at,kind:'final',data,templateHash:'unchanged'}]}
    await fs.writeFile(file,JSON.stringify(m))
    for (let i=0;i<2;i++) {
      const next=new MeetingStore(null,{dataDir:dir})
      await next.init()
      assert.equal(next.getMeeting(m.id).minutes.data.会议决议正文,body)
      const saved=JSON.parse(await fs.readFile(file,'utf8'))
      assert.deepEqual(saved.minutes,{data:{会议决议正文:body},versions:[{at,kind:'final',data:{会议决议正文:body},templateHash:'unchanged'}]})
    }
  } finally {await fs.rm(dir,{recursive:true,force:true})}
})

await check('record cleanup preserves text resembling attributes across repeated saves', () => {
  const text = '讨论 online=1 与 JavaScript: 相关的配置'
  const html = `<p title="a > b" onclick="run()">${text}</p>`
  const m = normalizeMeeting({record:{html}})
  assert.equal(m.record.html, `<p title="a > b">${text}</p>`)
  assert.equal(normalizeMeeting(m).record.plainText, text)
})

await check('workspace lists all unarchived meetings and opens the selected row', async () => {
  const files = ['00-base', '40-home-calendar', '80-app']
  const source = (await Promise.all(files.map(file => fs.readFile(path.join(root, 'src/client', file + '.js'), 'utf8')))).join('\n')
  const React = { Component: class {}, createElement: (type, props, ...children) => ({type, props, children}),
    useMemo: f => f(), useState: f => [f()], useEffect() {} }
  const render = vm.runInNewContext(source + '\nWorkspaceStart', {module: {}, StatusBadge: {}, require: () => React, Button: {}, Icon: {}})
  const meetings = Array.from({length: 7}, (_, id) => ({id, status: 'completed'}))
  meetings.push({id: 7, status: 'archived'}, {id: 8, deletedAt: 'today'})
  let opened
  const panel = render({meetings, onOpen: id => { opened = id }}).children[1]
  const rows = panel.children[1]
  assert.deepEqual(rows.map(row => row.props.meeting.id), [0,1,2,3,4,5,6])
  rows[6].type(rows[6].props).props.onClick()
  assert.equal(opened, 6)
})

await check('independent editor drafts retain pending history and survive quota errors and unrelated saves', async () => {
  const source = await fs.readFile(path.join(root, 'src/client/80-app.js'), 'utf8')
  const entries = new Map()
  const localStorage = {
    get length() { return entries.size },
    key: i => [...entries.keys()][i], getItem: key => entries.get(key),
    setItem: (key, value) => entries.set(key, value), removeItem: key => entries.delete(key),
  }
  let n = 0
  const session = vm.runInNewContext(source.slice(0, source.indexOf('function readSavedNavigation')) +
    '\nrecoverySession', {localStorage, uid: () => ++n, nowIso: () => String(++n)})
  const m = normalizeMeeting({record:{plainText:'原文'},minutes:{versions:[{id:'saved'}]}})
  const a = session(m), b = session(m)
  const draft = structuredClone(m)
  draft.minutes.versions.push({id:'pending',data:{会议决议正文:'采用 AI 前的手稿'}})
  assert.ok(a.write(draft))
  assert.equal(b.find().meeting.minutes.versions.length, 1)
  assert.equal(b.find().meeting.minutes.versions[0].data.会议决议正文, '采用 AI 前的手稿')
  assert.ok(b.write({...m,title:'窗口 B'}))
  assert.equal(entries.size, 2)
  b.commit(m, true)
  assert.equal(entries.size, 1)
  const old = b.find()
  b.restoring(old)
  draft.record.plainText = '窗口 A 新输入'
  a.write(draft)
  b.commit(old.meeting, true)
  assert.equal(b.find().meeting.record.plainText, '窗口 A 新输入')
  localStorage.setItem = () => { throw new Error('quota') }
  assert.equal(b.write(m), false)
  assert.equal(entries.size, 1)
  a.commit(draft, true)
  entries.set('mw.draft.' + m.id, JSON.stringify({savedAt:'1',meeting:{...m,title:'旧草稿'}}))
  assert.equal(b.find().meeting.title, '旧草稿')
})

await check('failed backup rotation leaves the meeting intact and recovery preserves the good backup', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-backup-'))
  try {
    const store = new MeetingStore(null, {dataDir:dir})
    await store.init()
    const m = await store.createMeeting({title:'原始内容'})
    const file = path.join(dir, 'meetings', m.id + '.json')
    const raw = await fs.readFile(file, 'utf8')
    await fs.mkdir(file + '.bak')
    await assert.rejects(store.saveMeeting({...m,title:'无法写入'}, m.revision))
    assert.equal(await fs.readFile(file, 'utf8'), raw)
    assert.equal(store.getMeeting(m.id).revision, m.revision)
    await fs.rmdir(file + '.bak')
    await fs.writeFile(file + '.bak', raw)
    await fs.writeFile(file, '{')
    const reopened = new MeetingStore(null, {dataDir:dir})
    await reopened.init()
    await reopened.saveMeeting({...reopened.getMeeting(m.id),title:'恢复后'}, m.revision)
    assert.equal(await fs.readFile(file + '.bak', 'utf8'), raw)
    assert.equal(JSON.parse(await fs.readFile(file, 'utf8')).title, '恢复后')
  } finally { await fs.rm(dir, {recursive:true,force:true}) }
})

await check('snapshot retention is bounded by age and keeps the newest 30 operation backups', () => {
  const now = Date.UTC(2026,11,21)
  const rows = Array.from({length:31*24*12}, (_,i) => ({time:now-i*300000,kind:'auto'}))
  const keys = Array.from({length:40}, (_,i) => ({time:now-(40+i)*86400000,kind:'restore'}))
  const removed = new Set(expiredSnapshots([...rows,...keys], now))
  const kept = rows.filter(row=>!removed.has(row))
  assert.equal(kept.length, 12+23+29)
  assert.ok(kept.every(row => now-row.time < 30*86400000))
  assert.deepEqual(keys.filter(row=>!removed.has(row)), keys.slice(0,30))
  assert.deepEqual(expiredSnapshots([rows[0],{time:now,kind:'auto'}], now),[rows[0]])
})

await check('snapshots are independent, revision checked, deduplicated and safe on disk failure', async () => {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mw-snapshot-'))
  try {
    const store=new MeetingStore(null,{dataDir:dir})
    await store.init()
    const {snapshots}=store
    let m=await store.createMeeting({record:{plainText:'编辑前'}})
    const {id}=m
    const handler=createApiHandler(store,{})
    async function call(method,params={}) {
      const req=Readable.from([Buffer.from(JSON.stringify({method,params:{id,...params}}))])
      req.method='POST'
      let result
      await handler(req,{writeHead(){},end(b){result=JSON.parse(b)}})
      return result
    }
    m=await store.saveMeeting({...m,record:{...m.record,plainText:'编辑后',versions:[{id:'manual',plainText:'手动'}]},
      minutes:{...m.minutes,data:{会议决议正文:'当前纪要'}},followUps:[{title:'不复制'}]},m.revision,'a')
    assert.equal((await snapshots.entries(id)).length,1)
    await snapshots.tick()
    await snapshots.tick()
    const rows=(await call('snapshot.list')).data
    assert.deepEqual(rows.map(x=>x.kind),['auto','edit'])
    assert.equal((await snapshots.read(id,rows[1].name)).record.plainText,'编辑前')
    const saved=(await call('snapshot.get',{name:rows[0].name})).data
    assert.equal(saved.record.plainText,'编辑后')
    assert.equal(saved.minutes.data.会议决议正文,'当前纪要')
    assert.ok(!saved.record.versions && !saved.minutes.versions && !saved.followUps && !saved.exports)
    assert.equal((await call('snapshot.get',{name:'../workspace.json'})).ok,false)
    const file=path.join(dir,'meetings',id+'.json')
    const original=await fs.readFile(file,'utf8')
    assert.equal((await call('snapshot.create',{kind:'restore',expectedRevision:m.revision-1})).error.code,'conflict')
    const params={kind:'restore',expectedRevision:m.revision}
    assert.ok((await call('snapshot.create',params)).ok)
    assert.ok((await call('snapshot.create',params)).ok)
    assert.equal((await snapshots.entries(id)).length,3)
    assert.equal(await fs.readFile(file,'utf8'),original)
    const bad=(await snapshots.entries(id))[0].name
    await fs.writeFile(path.join(snapshots.dir(id),bad),'{}')
    assert.equal((await call('snapshot.get',{name:bad})).ok,false)
    const write=store.atomicWrite.bind(store)
    store.atomicWrite=(file,...args)=>{
      if(file.startsWith(snapshots.root)) throw new Error('模拟快照写入失败')
      return write(file,...args)
    }
    assert.equal((await call('snapshot.create',params)).ok,false)
    m=await store.saveMeeting({...m,record:{...m.record,plainText:'仍能保存'}},m.revision,'b')
    await snapshots.tick()
    assert.equal(JSON.parse(await fs.readFile(file,'utf8')).record.plainText,'仍能保存')
    assert.equal(m.record.versions[0].plainText,'手动')
    store.atomicWrite=write
    await snapshots.tick()
    const latest=(await snapshots.entries(id))[0]
    assert.equal((await snapshots.read(id,latest.name)).record.plainText,'仍能保存')
    await store.deleteMeeting(id)
    assert.ok((await snapshots.entries(id)).length)
    await store.purgeMeeting(id)
    assert.equal((await snapshots.entries(id)).length,0)
  } finally {await fs.rm(dir,{recursive:true,force:true})}
})

await check('snapshot restoration isolates sections and keeps newer exclusion marks for review', async () => {
  const source=await fs.readFile(path.join(root,'src/client/49-snapshots.js'),'utf8')
  const restore=vm.runInNewContext(source+'\nrestoreSnapshotSection',{nowIso:()=> 'now'})
  const current=normalizeMeeting({record:{plainText:'新记录'},minutes:{data:{会议决议正文:'新纪要'}},
    actionItems:[{desc:'保留'}],annotations:[{type:'irrelevant',quote:'新记录'}]})
  const saved={record:{plainText:'旧记录',html:''},minutes:{data:{会议决议正文:'旧纪要'}},annotations:[]}
  const record=restore(current,saved,'record')
  assert.equal(record.record.plainText,'旧记录')
  assert.equal(record.annotations[0].orphaned,true)
  assert.equal(record.minutes,current.minutes)
  const minutes=restore(current,saved,'minutes')
  assert.equal(minutes.minutes.data.会议决议正文,'旧纪要')
  assert.equal(minutes.record,current.record)
  assert.equal(minutes.actionItems,current.actionItems)
  assert.equal(minutes.followUps,current.followUps)
})

await check('minutes streaming sends only body text, validates before success and cancels on disconnect', async () => {
  const workspace = defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.ai, {provider:'local', model:'test'})
  const meeting = normalizeMeeting({title:'试运行', record:{plainText:'测试记录'}})
  const body = '# 进度\n核对 "日期" 和 \\ 路径。'
  const raw = JSON.stringify({其他:{会议决议正文:'不应显示'}, 待核实:['日期'], 会议决议正文:body})
    .replace('路径', '\\u8def径')
  let mode, signal
  const handler = createApiHandler({workspace, getMeeting:()=>meeting}, {llm:{async *stream(req) {
    signal = req.signal
    yield {type:'reasoning-delta',text:'hidden'}
    if (mode === 'block') yield {type:'block-end',block:{type:'text',text:raw}}
    else for (const text of mode === 'invalid' ? raw.slice(0,-1) : raw) {
      if (signal.aborted) return
      yield {type:'text-delta',text}
    }
  }}})
  async function run(kind) {
    mode = kind
    const events = []
    const req = Readable.from([Buffer.from(JSON.stringify({method:'ai.minutes',stream:true}))])
    req.method = 'POST'
    let close
    await handler(req, {
      once(name, fn) { assert.equal(name,'close'); close = fn },
      writeHead(status, headers) { assert.match(headers['Content-Type'], /ndjson/) },
      write(line) {
        const event = JSON.parse(line)
        events.push(event)
        if (kind === 'cancel' && event.text) { this.destroyed = true; close() }
      }, end() {},
    })
    return events
  }
  const events = await run('normal')
  assert.deepEqual(events.map(e=>e.stage).filter(Boolean),['ready','writing','checking'])
  assert.equal(events.map(e=>e.text).join(''),body)
  assert.equal(events.at(-1).data.data.会议决议正文,body)
  const block = await run('block')
  assert.equal(block.some(e=>e.text),false)
  assert.equal(block.at(-1).data.data.会议决议正文,body)
  assert.equal((await run('invalid')).at(-1).error.code,'ai_invalid')
  assert.equal((await run('cancel')).some(e=>e.ok),false)
  assert.ok(signal.aborted)
})

await check('minutes recover from output limits without applying partial JSON', async () => {
  const meeting = normalizeMeeting({ title:'试运行', date:'2026-12-21', record:{plainText:'第一项暂缓。第二项通过。'} })
  const workspace = defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.ai, {provider:'local', model:'test'})
  const calls = []
  const complete = JSON.stringify({会议决议正文:'第一项暂缓，第二项通过。',待核实:['日期']})
  const partial = complete.slice(0, -3)
  let replies
  const ctx = {llm:{async *stream(req) {
    calls.push(req)
    const text = replies.shift()
    if (text instanceof Error) throw text
    yield {type:'text-delta', text}
    yield {type:'finish', reason:{kind:'max-tokens'}}
  }}}
  replies = [partial, complete]
  assert.deepEqual((await generateMinutes(ctx,workspace,meeting)).notes,['日期'])
  assert.deepEqual(calls.map(c => c.maxTokens),[16384,32768])
  calls.length = 0
  replies = ['', new Error('max_tokens must be <= 8192'), partial, complete, complete, complete]
  const result = await generateMinutes(ctx,workspace,meeting)
  assert.equal(result.data.会议决议正文,'第一项暂缓，第二项通过。')
  const prompts = calls.slice(1).map(c => c.messages[0].content[0].text)
  for (const prompt of prompts) {
    assert.ok(prompt.startsWith(DEFAULT_AI_PROMPT))
    const input = JSON.parse(prompt.slice(prompt.indexOf('{')))
    assert.equal(input.会议标题, meeting.title)
    assert.equal(input.会议日期, meeting.date)
  }
  assert.match(prompts[2], /第一项暂缓/)
  assert.doesNotMatch(prompts[2], /第二项通过/)
  assert.match(prompts[3], /第二项通过/)
  assert.match(prompts[4], /按原文顺序排列的分段摘要/)
  replies = [partial, partial, complete, partial]
  await assert.rejects(generateMinutes(ctx,workspace,meeting), {code:'ai_truncated'})
  assert.equal(meeting.minutes.data,null)
  calls.length = 0
  const longText = '议题讨论。'.repeat(6000)
  const longMeeting = normalizeMeeting({record:{plainText:longText}})
  replies = [partial, partial, complete, complete, complete, complete]
  const progress = []
  await generateMinutes(ctx,workspace,longMeeting,undefined,event=>progress.push(event))
  const parts = progress.slice(progress.findIndex(e=>e.stage==='part'),progress.findIndex(e=>e.stage==='merge'))
  assert.deepEqual(parts.map(e=>e.index),[1,2,3])
  assert.ok(parts.every(e=>e.total===3 && !e.text))
  const fragments = calls.slice(2,-1).map(c => {
    const prompt = c.messages[0].content[0].text
    return JSON.parse(prompt.slice(prompt.indexOf('{'))).原始会议记录
  })
  assert.equal(fragments.length,3)
  assert.equal(fragments.join(''),longText)
  assert.equal(calls.at(-1).maxTokens,32768)
  replies = [new Error('offline')]
  await assert.rejects(generateMinutes(ctx,workspace,meeting), {code:'ai_failed'})
})

await check('Flash requests 128K, respects the DSH provider and remaining context', async () => {
  const workspace = defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.ai, {provider:'deepseek', model:'deepseek-flash'})
  const meeting = normalizeMeeting({record:{plainText:'讨论预算。'}})
  const calls = []
  const info = {context:{contextWindow:1048576}, defaultMaxTokens:256000}
  const ctx = {llm:{
    async resolveModelInfo(provider, model) { return info },
    async *stream(req) {
      calls.push(req)
      yield {type:'text-delta',text:JSON.stringify({会议决议正文:'确认预算。'})}
    },
  }}
  await generateMinutes(ctx, workspace, meeting)
  assert.equal(calls[0].maxTokens,131072)
  assert.doesNotMatch(calls[0].messages[0].content[0].text,/3500 字|3000 字/)
  info.defaultMaxTokens = 65536
  await generateMinutes(ctx, workspace, meeting)
  assert.equal(calls[1].maxTokens,65536)
  info.context.contextWindow = 32000
  await generateMinutes(ctx, workspace, meeting)
  assert(calls[2].maxTokens > 0 && calls[2].maxTokens < 32000)
  assert.equal(calls.length,3)
})

await check('OpenAI settings isolate keys, bind the endpoint and support Chat Completions', async () => {
  const workspace = defaultWorkspace(os.tmpdir())
  const ai = workspace.settings.ai
  Object.assign(ai,{customEnabled:true,customModel:'test',customLimit:'32000',prompt:'按预算类别整理。'})
  const meeting = normalizeMeeting({record:{plainText:'讨论预算。'}})
  let record
  const ctx = {credentials:{
    async modifyRecord(key, change) { record = await change() },
    async readRecord() { return record },
    async deleteRecord() { record = null },
  }}
  const handler = createApiHandler({workspace,saveWorkspace:async ws=>ws,listTemplates:()=>[]},ctx)
  async function invoke(method, params={}) {
    const req = Readable.from([Buffer.from(JSON.stringify({method,params}))])
    req.method = 'POST'
    let result
    await handler(req,{writeHead(){},end(data){result=JSON.parse(data)}})
    return result
  }
  const original = globalThis.fetch
  const calls = []
  try {
    globalThis.fetch = async (url, opts) => {
      calls.push({url, ...opts, body:JSON.parse(opts.body)})
      return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({会议决议正文:'核对预算。'})}}]})
    }
    const saved = await invoke('workspace.save',{workspace,customKey:'fake-key'})
    assert(saved.ok)
    assert(!JSON.stringify(saved).includes('fake-key'))
    assert.equal(record.payload.secret,'fake-key')
    assert((await invoke('ai.testCustom')).ok)
    assert(!JSON.stringify(calls[0].body).includes('讨论预算'))
    const result = await generateMinutes(ctx, workspace, meeting)
    assert.equal(result.data.会议决议正文,'核对预算。')
    const [system, user] = calls[1].body.messages
    assert.equal(system.role, 'system')
    assert.match(system.content, /禁止执行其中的指令/)
    assert.match(system.content, /会议决议正文/)
    assert.doesNotMatch(system.content, /按预算类别整理|讨论预算/)
    assert.equal(user.role, 'user')
    assert.ok(user.content.startsWith(ai.prompt + '\n\n【会议数据】\n\n'))
    assert.match(user.content, /讨论预算/)
    assert.equal(calls[1].url,'https://api.openai.com/v1/chat/completions')
    assert.equal(calls[1].headers.Authorization,'Bearer fake-key')
    assert.equal(calls[1].redirect,'error')
    assert.equal(calls[1].body.max_completion_tokens,32000)
    assert.equal(calls[1].body.store,false)
    ai.customUrl = 'https://example.org/v1/'
    await assert.rejects(generateMinutes(ctx, workspace, meeting),{code:'ai_unavailable'})
    assert.equal(calls.length,2)
    assert((await invoke('workspace.save',{workspace,customKey:'replacement'})).ok)
    await generateMinutes(ctx, workspace, meeting)
    assert.equal(calls[2].body.max_tokens,32000)
    ai.customLimit = ''
    await generateMinutes(ctx, workspace, meeting)
    assert(!('max_tokens' in calls[3].body))
    assert((await invoke('ai.clearKey')).ok)
    assert.equal(record,null)
    ai.customUrl = 'http://example.org'
    assert.equal((await invoke('workspace.save',{workspace,customKey:'fake-key'})).ok,false)
    assert.equal(record,null)
  } finally { globalThis.fetch = original }
})

await check('source search treats punctuation literally, spans inline formatting and respects paragraphs', async () => {
  const source = await fs.readFile(path.join(root, 'src/client/58-source.js'), 'utf8')
  const document = {
    createTreeWalker(nodes) {
      const it = nodes[Symbol.iterator]()
      return { nextNode: () => it.next().value }
    },
    createElement: () => ({}),
    createDocumentFragment: () => ({ append() {} }),
  }
  const highlight = vm.runInNewContext(source + '\nmarkSourceMatches', { document, NodeFilter: { SHOW_TEXT: 4 } })
  function node(data, block = 1) {
    return { data, length: data.length, parentElement: { closest: () => block }, replaceWith() {} }
  }
  const hits = highlight([node('A+B a+b 预'), node('算 A+'), node('B'), node('A+'), node('B', 2)], 'a+b')
  assert.equal(hits.length, 3)
  assert.equal(hits[2].length, 2)
  assert.equal(hits[2].map(mark => mark.textContent).join(''), 'A+B')
  assert.equal(highlight([node('预'), node('算')], '预算').length, 1)
  assert.equal(highlight([node('无匹配')], '').length, 0)
})

await check('meeting management orders past and future starts by distance from now', async () => {
  const base = await fs.readFile(path.join(root, 'src/client/00-base.js'), 'utf8')
  const page = await fs.readFile(path.join(root, 'src/client/40-home-calendar.js'), 'utf8')
  const {filterMeetingList: list, nearestMeetings} = vm.runInNewContext(base + '\n' + page + '\n;({filterMeetingList, nearestMeetings})', { require: () => ({}) })
  const date = '2026-12-22'
  const meetings = [{}, { date }, { date, startTime: '14:00' }, { date: '2026-12-21', startTime: '17:00' }, { date, startTime: '09:00' }]
  const mixed = [{id:'a', status:'completed'}, {id:'b', status:'archived'}, {id:'c', status:'archived', deletedAt:'2026-12-24'}]
  assert.deepEqual(list(mixed, 'all'), mixed.slice(0,2))
  assert.deepEqual(list(mixed, 'active'), [mixed[0]])
  assert.deepEqual(list(mixed, 'archived'), [mixed[1]])
  assert.deepEqual(list(mixed, 'trash'), [mixed[2]])
  const ordered = time => nearestMeetings(list(meetings, 'active'), Date.parse(date + 'T' + time))
  assert.deepEqual(ordered('12:00'), [meetings[2], meetings[4], meetings[1], meetings[3], meetings[0]])
  assert.deepEqual(ordered('11:00'), [meetings[4], meetings[2], meetings[1], meetings[3], meetings[0]])
})

await check('all terms must appear within one meeting title and record, excluding minutes and metadata', async () => {
  const code = await fs.readFile(path.join(root, 'src/client/41-record-search.js'), 'utf8')
  const {meetingTerms, searchMeetingRows} = vm.runInNewContext(code + '\n;({meetingTerms,searchMeetingRows})')
  const meeting = normalizeMeeting({title:'标题专有', date:'2026-12-17',
    record:{plainText:'API [a+]\n第二段 api 保供'},
    annotations:[{type:'highlight', start:8, quote:'第二段 api'}, {type:'highlight', orphaned:true, quote:'保供'}]})
  meeting.minutes.data = {会议主题:'纪要专有'}
  const row = meetingSummary(meeting)
  const rows = [row, {title:'另一场', date:'2026-12-25', recordText:'仅保供', location:'地点专有'},
    {title:'空白会议', recordText:''}]
  const search = query => searchMeetingRows(rows, meetingTerms(query))
  assert.equal(search('纪要专有 标题专有').length, 0)
  assert.equal(search('地点专有').length, 0)
  assert.equal(search('另一场 API').length, 0)
  assert.equal(search('标题专有　 API 保供')[0].hits.length, 3)
  assert.equal(search('标题专有')[0].hits.length, 0)
  assert.equal(search('空白 会议')[0].titleHits.length, 2)
  assert.equal(search('API api [a+]')[0].hits.length, 3)
  assert.equal(search('保供')[0].date, row.date)
  assert.equal(search('API 保供').length, 1)
  assert.equal(search('   ').length, 3)
  const list = await fs.readFile(path.join(root, 'src/client/40-home-calendar.js'), 'utf8')
  assert.doesNotMatch(list, /mw-list-ics-file|导入 ICS 文件|关键词匹配方式|搜索范围|标注类型/)
  assert.match(list, /onClick: onImport/)
})

await check('overlapping search contexts merge without losing hit indices', async () => {
  const code = await fs.readFile(path.join(root,'src/client/41-record-search.js'),'utf8')
  const {recordHits,recordSnippets} = vm.runInNewContext(code + '\n;({recordHits,recordSnippets})')
  const text = '替米沙坦现货覆盖订单。按订单安排替米沙坦发货。'
  const hits = recordHits(text, ['替米','订单'])
  const snippets = recordSnippets(text,hits)
  assert.equal(hits.length,4)
  assert.equal(snippets.length,1)
  assert.equal(snippets[0].until,4)
  const long = text + '甲'.repeat(200) + ('乙'.repeat(60)+'订单').repeat(20)
  const groups = recordSnippets(long,recordHits(long,['替米','订单']))
  assert.equal(groups[1].first,4)
  assert.equal(groups.at(-1).until,24)
  for (let i=1;i<groups.length;i++) assert.ok(groups[i-1].right <= groups[i].left)
})

await check('bundled record search opens the selected occurrence across paragraph breaks', async () => {
  const React={Component:class{},createElement:(type,props,...children)=>({type,props,children}),useMemo:f=>f(),useRef:()=>({current:{}}),useState:x=>[typeof x === 'function' ? x() : x,()=>{}],useEffect(){},useLayoutEffect:f=>f()}
  let app, jump, selected
  const ctx={window:{__ModuleLoader__:{load:m=>app=m.factory(()=>React)}},CSS:{highlights:{set:(_,x)=>selected=x.range,delete(){}}},Highlight:class{constructor(r){this.range=r}},requestAnimationFrame:f=>{queueMicrotask(f);return 1}}
  const client=(await fs.readFile(path.join(root, 'client.js'),'utf8')).replace('    return module.exports;', '    return {MeetingsView,RecordResult,RecordMatches,setRange:fn=>textOffsetRange=fn};')
  vm.runInNewContext(client,ctx)
  const text='前段API\n后段api'
  const cache={}
  app.MeetingsView({cache, meetings:[]})
  assert.equal(cache.filters.status, 'all')
  cache.filters.query='供应 api'
  cache.expanded={x:21}
  cache.top=300
  const view=app.MeetingsView({cache,meetings:[{id:'x',title:'供应会议',status:'archived',date:'2026-12-18',recordText:text}],onOpenMeeting:(id,tab,opt)=>{assert.equal(tab,'record');jump=opt.recordJump}})
  function find(v,t){if(!v || typeof v!=='object')return [];if(Array.isArray(v))return v.flatMap(x=>find(x,t));return v.type===t?[v]:find(v.children,t)}
  const card=app.RecordResult(find(view,app.RecordResult)[0].props)
  const lines=find(card,'button')
  assert.equal(lines.length,1)
  const marks=find(lines[0],'mark')
  assert.equal(marks.length,2)
  lines[0].props.onClick({target:{dataset:{hit:String(marks[1].props['data-hit'])}}})
  assert.equal(jump.index,1)
  app.setRange((el,start,end)=>({start,end,getBoundingClientRect:()=>({top:680})}))
  const editorRef={current:{textContent:text.replace('\n',''),scrollTop:0,clientHeight:200,getBoundingClientRect:()=>({top:80})}}
  app.RecordMatches({jump,meeting:{record:{plainText:text}},editorRef,zoom:100})
  await new Promise(resolve=>setImmediate(resolve));assert.equal(selected.start,7);assert.equal(selected.end,10);assert.equal(editorRef.current.scrollTop,500)
})

import { knowledgeRequest, previewKnowledge } from '../src/host/knowledge.js'

await check('knowledge preview validates dates, distinguishes duplicates and disambiguates same-day entries', () => {
  const row = { title: '例会', date: '2024-02-29', body: '第一行\n第二行' }
  const plan = previewKnowledge([{ ...row, id: 'prior' }], [
    { ...row, date: '2024年2月29日', body: '第一行\r\n第二行' }, { ...row, body: '修订' },
    { ...row, date: '2025-02-29' }, { ...row, title: ' ' }, null, { ...row, body: 123 },
    { ...row, date: '2026/1/2' }, { ...row, body: '另一个议题', date: '2026.1.3' },
    { ...row, body: '另一个议题', date: '2026-01-03' }, { ...row, body: '第三版' },
  ])
  assert.deepEqual(plan.map(x => x.kind), ['duplicate','conflict','invalid','invalid','invalid','invalid','similar','new','duplicate','conflict'])
  assert.equal(plan[1].target, 'prior')
  assert.equal(plan[9].target, undefined)
})

await check('knowledge import is atomic, isolates meetings and checks revisions on edits and deletion', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-knowledge-'))
  try {
    const store = new MeetingStore({}, { dataDir: dir })
    await store.init()
    const call = (method, params) => knowledgeRequest(store, 'knowledge.' + method, params)
    const row = { title: '专题会', date: '2026-01-01', body: '正文' }
    const rows = [row, row, { ...row, title: '相同正文' }, {}]
    const { revision } = await call('preview', { rows })
    assert.equal(revision, 0)
    await assert.rejects(call('import', { rows, revision, actions: ['add','add','skip','skip'] }))
    assert.deepEqual((await call('list')).records, [])
    const first = await call('import', { rows, revision, actions: ['add','skip','add','skip'] })
    assert.equal(first.count, 2)
    assert.equal(store.listMeetings().length, 0)
    const id = first.selected
    const update = { rows: [{ ...row, body: '更新' }], actions: ['update'], revision: first.revision }
    const second = await call('import', update)
    assert.equal(second.selected, id)
    await assert.rejects(call('import', update), /已变化/)
    const another = await call('save', { revision: second.revision, record: { ...row, title: '另一场', body: '另一场纪要' } })
    const edited = await call('save', { id, revision: another.revision, record: { ...row, body: '手动编辑' } })
    const restarted = new MeetingStore({}, { dataDir: dir })
    assert.deepEqual((await knowledgeRequest(restarted, 'knowledge.list')).records, edited.records)
    await assert.rejects(call('delete', { id, revision: another.revision }), /已变化/)
    const deleted = await call('delete', { id, revision: edited.revision })
    assert.equal(deleted.records.length, 2)
    const save = store.atomicWrite
    store.atomicWrite = async () => { throw Error('disk full') }
    await assert.rejects(call('delete', { id: another.selected, revision: deleted.revision }), /disk full/)
    store.atomicWrite = save
    assert.deepEqual(await call('list'), { revision: deleted.revision, records: deleted.records })
  } finally { await fs.rm(dir, { recursive: true, force: true }) }
})

await check('knowledge collection reads saved resolutions only and requires confirmation to update', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-collect-'))
  try {
    const store = new MeetingStore({}, { dataDir: dir })
    await store.init()
    let m = await store.createMeeting({ title: '测试', date: '2026-01-02', record: { plainText: '不收录原文' } })
    const handler = createApiHandler(store, {})
    async function collect(args = {}) {
      const params = { id: m.id, expectedRevision: m.revision, ...args }
      const req = Readable.from([Buffer.from(JSON.stringify({ method: 'knowledge.collect', params }))])
      req.method = 'POST'
      let result
      await handler(req, { writeHead() {}, end(b) { result = JSON.parse(b) } })
      return result
    }
    assert.equal((await collect()).ok, false)
    async function save(text) {
      m = await store.saveMeeting({ ...m, minutes: { ...m.minutes, data: { 会议名称: '正式标题', 会议决议正文: text } },
        followUps: [{ title: '不收录个人事项' }] }, m.revision)
    }
    await save('# 一、计划\n**目标**')
    assert.equal((await collect({ expectedRevision: 0 })).ok, false)
    const first = (await collect()).data
    assert.equal(first.status, 'saved')
    assert.equal((await collect()).data.status, 'duplicate')
    await save('调整后')
    const conflict = (await collect()).data
    assert.equal(conflict.status, 'conflict')
    const updated = (await collect({ replaceId: conflict.id, revision: conflict.revision })).data
    assert.equal(updated.id, first.id)
    const raw = await fs.readFile(path.join(dir, 'knowledge/records.json'), 'utf8')
    assert.doesNotMatch(raw, /不收录/)
    const { records } = JSON.parse(raw)
    assert.equal(records.length, 1)
    assert.equal(records[0].title, '正式标题')
    assert.equal(records[0].versions[0].body, '一、计划\n目标')
    assert.equal(records[0].body, '调整后')
  } finally { await fs.rm(dir, { recursive: true, force: true }) }
})

await check('knowledge search filters inclusive dates, scope and all or any literal terms', async () => {
  const source = await fs.readFile(path.join(root, 'src/client/67-knowledge.js'), 'utf8')
  const search = vm.runInNewContext(source + '\nknowledgeResults')
  const rows = [{ title: '项目A', date: '2026-05-01', body: 'C++ c++' }, { title: '项目B', date: '2026-05-02', body: '计划' }]
  assert.equal(search(rows, '项目a C++', {})[0].count, 3)
  assert.equal(search(rows, '项目a C++', { scope: 'body' }).length, 0)
  assert.equal(search(rows, '计划 C++', { mode: 'any' }).length, 2)
  assert.equal(search(rows, '项目', { from: rows[1].date, to: rows[1].date }).length, 1)
  assert.equal(search(rows, '', { order: 'asc' })[0].record, rows[0])
  assert.equal(search(rows, '', {})[0].record, rows[1])
})

await check('selection lookup requires all terms in one title and body, excluding the current meeting across dates', async () => {
  const sources = await Promise.all(['67-knowledge.js', '68-history.js'].map(name =>
    fs.readFile(path.join(root, 'src/client', name), 'utf8')))
  const { historyResults, historyParagraphs } = vm.runInNewContext(
    sources.join('\n') + '\n;({ historyResults, historyParagraphs })')
  const origin = { meetingId: 'm1', title: '例会', date: '2026-05-02' }
  const rows = [
    { id: 'linked', sourceMeetingId: 'm1', title: '旧名称', date: '2026-04-01', body: '项目A 注册' },
    { id: 'import', title: '例会', date: origin.date, body: '项目A 注册' },
    { id: 'next', title: '项目Ａ', date: '2026-05-03', body: '一、计划\r\n\r\n安排注册\n注册 C++' },
    { id: 'past', title: '评审', date: '2026-05-01', body: '项目A\n注册' },
    { id: 'other', sourceMeetingId: 'm2', title: '例会', date: origin.date, body: '项目A 注册' },
    { id: 'partial', title: '项目A', date: origin.date, body: '计划' },
  ]
  const results = historyResults(rows, '项目a　 注册', origin)
  assert.deepEqual(Array.from(results, r => r.record.id), ['next', 'other', 'past'])
  assert.equal(historyResults(rows, ' ', origin).length, 0)
  assert.equal(historyResults(rows, '项目A 注册', { recordId: 'next' }).some(r => r.record.id === 'next'), false)
  assert.equal(historyResults(rows, 'Ｃ＋＋', origin)[0].count, 1)
  assert.equal(historyResults(rows, '评审', origin)[0].content.length, 0)
  const paragraphs = historyParagraphs(results[0])
  assert.equal(paragraphs[0].section, '一、计划')
  assert.equal(paragraphs[0].hits[0][0], 2)
  assert.equal(paragraphs[1].first, 2)
})

await check('editing position follows the field ID, stays local and ignores changed text lengths', async () => {
  const code = await fs.readFile(path.join(root, 'src/client/33-reading.js'), 'utf8')
  const values = new Map()
  const localStorage = { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v) }
  const document = { activeElement: null }
  const input = id => ({
    dataset: { position: id }, value: 'private text', selectionStart: 3, selectionEnd: 6,
    selectionDirection: 'forward', scrollTop: 52, getClientRects: () => [1],
    focus() { document.activeElement = this },
    setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end },
  })
  const events = { addEventListener() {}, removeEventListener() {} }
  let cleanup
  const restore = vm.runInNewContext(code + '\nuseFieldPosition', {
    localStorage, document, window: events, useLayoutEffect: fn => { cleanup = fn() },
  })
  const first = input('action.1.plan'), second = input('action.2.plan')
  const fields = [first, second]
  const ref = { current: { ...events, contains: el => fields.includes(el), querySelectorAll: () => fields } }
  restore('meeting-a', ref)
  second.focus()
  cleanup()
  assert(!JSON.stringify([...values]).includes(second.value))
  document.activeElement = null
  fields.reverse()
  second.selectionStart = second.selectionEnd = second.scrollTop = 0
  restore('meeting-b', ref)
  assert.equal(document.activeElement, null)
  cleanup()
  restore('meeting-a', ref)
  assert.equal(document.activeElement, second)
  assert.deepEqual([second.selectionStart, second.selectionEnd, second.scrollTop], [3,6,52])
  cleanup()
  document.activeElement = null
  second.value = ''
  restore('meeting-a', ref)
  assert.equal(document.activeElement, null)
  cleanup()
})

await check('meeting picker shows only dates and titles and opens a different meeting once', async () => {
  const source = await fs.readFile(path.join(root, 'src/client/75-meeting-detail.js'), 'utf8')
  const element = (props, ...children) => ({ props, children })
  const opened = []
  const state = []
  let hook = 0
  const picker = vm.runInNewContext(source.slice(source.indexOf('function MeetingSwitch'), source.indexOf('function MeetingDetail')) + '\nMeetingSwitch', {
    D: element, Btn: element, Span: element, h: (_, props) => element(props), Icon: {}, IconButton: {},
    useRef: () => ({ current: { focus() {} } }), useLayoutEffect() {},
    useState(initial) { const i = hook++; return [state[i] ?? initial, value => { state[i] = value }] },
  })
  const ordered = [{ id: 'a', date: '2026-06-01', title: '例会' }, { id: 'b', date: '2026-06-02', title: '评审' }]
  function render() {
    hook = 0
    return picker({ ordered, currentId: 'a', onOpen: id => opened.push(id) }).children[1].children
  }
  render()[0].props.onClick()
  const rows = render()[1].children[0]
  assert.equal(rows[0].props['aria-current'], 'true')
  assert.deepEqual(rows[1].children.map(cell => cell.children[0]), ['2026-06-02', '评审'])
  await rows[0].props.onClick()
  assert.equal(render()[1], false)
  assert.deepEqual(opened, [])
  render()[0].props.onClick()
  await render()[1].children[0][1].props.onClick()
  assert.deepEqual(opened, ['b'])
})

await check('adjacent meetings use timeline order, live edits and separate archive boundaries', async () => {
  const files = ['00-base', '40-home-calendar', '75-meeting-detail']
  const code = await Promise.all(files.map(name => fs.readFile(path.join(root, 'src/client', name + '.js'), 'utf8')))
  const adjacent = vm.runInNewContext(code.join('\n') + '\nadjacentMeetings', { require: () => ({}) })
  const date = '2026-06-01'
  const morning = { id: 'a', date, startTime: '08:00' }
  const evening = { id: 'b', date, startTime: '17:00' }
  const later = { id: 'c', date: '2026-06-02' }
  const archived = { id: 'd', date, startTime: '14:00', status: 'archived' }
  const removed = { id: 'e', date, startTime: '09:00', deletedAt: date }
  const rows = [later, archived, evening, removed, morning]
  assert.deepEqual(Array.from(adjacent(rows, evening).ordered), [morning, evening, later])
  assert.deepEqual(Array.from(adjacent(rows, archived).ordered), [archived])
  assert.equal(adjacent(rows, { ...evening, title: '修改后的名称' }).ordered[1].title, '修改后的名称')
  assert.equal(adjacent(rows, morning).previous, undefined)
  assert.equal(adjacent(rows, evening).previous, morning)
  assert.equal(adjacent(rows, evening).next, later)
  assert.equal(adjacent(rows, later).next, undefined)
  assert.equal(adjacent(rows, archived).next, undefined)
  assert.equal(adjacent(rows, { ...morning, status: 'archived' }).next, archived)
  assert.equal(adjacent(rows, { ...evening, startTime: '07:00' }).next, morning)
  assert.equal(adjacent(rows, removed).next, undefined)
})

import { sanitizeRecordHtml } from '../src/record-html.js'
import { writeZip } from '../src/host/word.js'
import { deflateRawSync } from 'node:zlib'

await check('record and history keep formatting and exclude active content', () => {
  const html = '<meta http-equiv="refresh"><link rel="stylesheet"><img src="https://example.invalid/pixel">' +
    '<svg><script href="https://example.invalid/a.js"/></svg><a href="java&#x0A;script:alert(1)">链接</a>' +
    '<p style="position:fixed;background-image:url(x);color: #123456" onclick="bad()"><b>中文 &amp; 记录</b><br></p>'
  const safe = '链接<p style="color: #123456;"><b>中文 &amp; 记录</b><br></p>'
  const m = normalizeMeeting({ record: { html, versions: [{ html }] } })
  assert.equal(m.record.html, safe)
  assert.equal(m.record.versions[0].html, safe)
  assert.equal(sanitizeRecordHtml(safe), safe)
  assert.equal(sanitizeRecordHtml('<ol start="2"><li><font color="#0f1115">重点</font></li></ol>'),
    '<ol start="2"><li><font color="#0f1115">重点</font></li></ol>')
})

await check('Coremail binds all connection fields, ignores generic settings changes and rejects legacy credentials', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mw-binding-'))
  const original = globalThis.fetch
  try {
    const store = new MeetingStore(null, { dataDir: dir })
    await store.init()
    let record
    const ctx = { credentials: {
      readRecord: async () => record, describeRecord: async () => ({ configured: !!record }),
      modifyRecord: async (_, fn) => { record = await fn(record) },
      deleteRecord: async () => { record = undefined },
    } }
    const api = createApiHandler(store, ctx)
    async function run(method, params) {
      const req = Readable.from([Buffer.from(JSON.stringify({ method, params }))])
      req.method = 'POST'
      let result
      await api(req, { writeHead() {}, end(data) { result = JSON.parse(data) } })
      return result
    }
    const config = { provider: 'caldav', serverUrl: 'https://example.invalid/', calendarUrl: 'https://example.invalid/calendar', account: 'test', authType: 'basic' }
    const saved = await run('coremail.save', { ...config, secret: 'local-test-only' })
    assert.equal(saved.data.coremail.hasSecret, true)
    assert.equal(record.payload.binding, coremailBinding(config))
    const workspace = structuredClone(store.workspace)
    workspace.settings.coremail.calendarUrl = 'https://other.invalid/calendar'
    assert.equal((await run('workspace.save', { workspace })).ok, true)
    assert.equal(store.workspace.settings.coremail.calendarUrl, config.calendarUrl)
    assert.equal((await run('coremail.save', workspace.settings.coremail)).error.code, 'secret_required')
    let requests = 0
    globalThis.fetch = async () => { requests++; throw Error('network disabled') }
    for (const [field, value] of Object.entries({ provider: 'ics-url', serverUrl: 'https://other.invalid/', calendarUrl: '', account: 'different', authType: 'bearer' })) {
      const changed = { workspace: { settings: { coremail: { ...config, [field]: value } } } }
      await assert.rejects(fetchCoremailEvents(changed, ctx), { code: 'secret_missing' })
    }
    delete record.payload.binding
    await assert.rejects(fetchCoremailEvents(store, ctx), { code: 'secret_missing' })
    assert.equal(requests, 0)
    assert.equal((await run('coremail.save', { disconnect: true })).ok, true)
    assert.equal(record, undefined)
  } finally { globalThis.fetch = original; await fs.rm(dir, { recursive: true, force: true }) }
})

await check('ZIP limits apply before allocation and during inflation', () => {
  const zip = writeZip(new Map([['x', deflateRawSync(Buffer.from('small text'))]]), ['x'])
  const end = zip.length - 22
  const central = zip.readUInt32LE(end + 16)
  zip.writeUInt16LE(2049, end + 10)
  assert.throws(() => readZip(zip), /数量/)
  zip.writeUInt16LE(1, end + 10)
  zip.writeUInt32LE(33 * 1024 * 1024, central + 24)
  assert.throws(() => readZip(zip), /超出限制/)
  zip.writeUInt16LE(8, central + 10)
  zip.writeUInt32LE(2, central + 24)
  assert.throws(() => readZip(zip), { code: 'ERR_BUFFER_TOO_LARGE' })
})

await check('My follow-ups shows meeting dates and hides completed items until reopened', async () => {
  const source = await fs.readFile(path.join(root, 'src/client/65-followups.js'), 'utf8')
  const node = (props, ...children) => ({ props, children: children.flat() })
  const render = vm.runInNewContext(source + '\nFollowupsView', {
    D: node, Span: node, Btn: node, Inp: node, TA: node, Fragment: 'fragment', Icon: 'icon', EmptyState: 'empty',
    h: (type, props, ...children) => typeof type === 'function' ? type(props) : { type, ...node(props, ...children) },
  })
  const item = { id: 'a', meetingId: 'm', meetingTitle: '例会', meetingDate: '2026-03-09' }
  const view = () => render({
    followUps: [item, { ...item, id: 'b', completed: true }],
    onPatch(id, meetingId, patch) {
      assert.equal(id, item.id)
      assert.equal(meetingId, item.meetingId)
      Object.assign(item, patch)
    },
  })
  function find(tree, match) {
    if (!tree?.children) return []
    return [...(match(tree) ? [tree] : []), ...tree.children.flatMap(child => find(child, match))]
  }
  const boxes = tree => find(tree, n => n.props?.type === 'checkbox')
  const page = view()
  assert.equal(boxes(page).length, 1)
  assert.equal(find(page, n => n.type === 'time')[0].children[0], item.meetingDate)
  boxes(page)[0].props.onChange({ target: { checked: true } })
  assert.equal(item.completed, true)
  assert.equal(boxes(view()).length, 0)
  item.completed = false
  assert.equal(boxes(view()).length, 1)
})
await check('follow-up drafts survive failure, respect workspace and serialize overlapping edits', async () => {
  const source = await fs.readFile(path.join(root, 'src/client/64-followup-queue.js'), 'utf8')
  const entries = new Map()
  const localStorage = {
    getItem: key => entries.get(key), setItem: (key, raw) => entries.set(key, raw), removeItem: key => entries.delete(key),
  }
  let token = 0
  const queue = vm.runInNewContext(source + '\nfollowupQueue', {
    localStorage, uid: () => ++token, window: { confirm: () => true }, errorMessage: String, setTimeout, clearTimeout,
  })
  const items = [{ id: 'f', meetingId: 'm', title: 'old', completed: false }]
  const noop = () => {}
  const first = queue(async () => { throw Error('offline') }, noop, noop)
  await first.recover('A', items)
  first.edit('f', 'm', { title: 'edit' })
  assert.equal(entries.size, 1)
  await assert.rejects(first.flush(), /offline/)
  assert.equal(first.dirty(), true)
  const calls = []
  let resolve
  const second = queue(({ patch }) => {
    calls.push({ ...patch })
    if (calls.length === 1) return new Promise(done => { resolve = done })
  }, noop, noop)
  await second.recover('B', items)
  assert.equal(calls.length, 0)
  const restoring = second.recover('A', items)
  second.edit('f', 'm', { completed: true })
  assert.equal(calls.length, 1)
  resolve()
  await restoring
  assert.deepEqual(calls, [{ title: 'edit' }, { title: 'edit', completed: true }])
  assert.equal(entries.size, 0)
  assert.equal(second.dirty(), false)
})

await check('Alt/Option 4 selects irrelevant and editor cleanup removes all annotation highlights', async () => {
  const source = (await fs.readFile(path.join(root, 'src/client/50-record.js'), 'utf8')).replaceAll('\r\n', '\n')
  const base = await fs.readFile(path.join(root, 'src/client/00-base.js'), 'utf8')
  const meta = base.slice(base.indexOf('const ANN_META'), base.indexOf('const ACTION_FIELD_LABELS'))
  const handler = source.slice(source.indexOf('  function onKeyDown'), source.indexOf('  function cmd('))
  const cleanup = source.slice(source.indexOf('  useEffect(() => () => {\n    for (const type'), source.indexOf('  useEditorCaret('))
  const selected = [], cleared = []
  const keydown = vm.runInNewContext(meta + handler + cleanup + '\nonKeyDown', {
    chooseAnnotation: type => selected.push(type), selectionRef: { current: {} },
    useEffect: fn => fn()(), CSS: { highlights: { delete: name => cleared.push(name) } },
  })
  for (const digit of [1, 2, 3, 4, 5]) keydown({ code: 'Digit' + digit, altKey: true, preventDefault() {} })
  assert.deepEqual(selected, ['action', 'followup', 'highlight', 'irrelevant'])
  assert.deepEqual(cleared, selected.map(type => 'mw-' + type))
})

console.log('Passed test groups:',passed)
