import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { fillTemplate, inspectTemplate, readZip, sampleFillData } from '../src/host/word.js'
import { parseIcs } from '../src/host/ics.js'
import { prepareMeetingSource } from '../src/host/ai.js'
import { commitOccurrences, previewOccurrences } from '../src/host/calendar.js'
import { MeetingStore, normalizeMeeting } from '../src/host/store.js'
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
  assert.equal(report.placeholders.length, 21)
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
  assert.ok(xml.includes('1. 试运行结束后'))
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
    assert.ok(exported.record.bytes > 100000)
    const xml = readZip(await fs.readFile(exported.path)).entries.get('word/document.xml').toString('utf8')
    assert.ok(!xml.includes('私人跟进不应导出'))
    assert.ok(!xml.includes('私人资料'))
    assert.ok(xml.includes('项目进度协调会会议纪要'))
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

await check('same-range highlight never reintroduces personal text; obsolete and ambiguous quotes fail closed', () => {
  const quote='下周安排专题会'
  const annotations=['followup','highlight'].map(type=>({type,quote,start:0}))
  const source=plainText=>prepareMeetingSource({record:{plainText},annotations})
  assert.deepEqual(source(quote+'。').formalAnnotations,[])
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

await check('model input excludes personal notes and legacy private spans', async()=>{
  const meeting=normalizeMeeting({title:'例会',remarks:'内部专用',record:{plainText:'确认试用。联系财务核实。'},
    annotations:[{type:'private',quote:'联系财务核实。'},{type:'highlight',quote:'联系财务核实。'}],
    followUps:[{title:'联系财务核实。'}]})
  const workspace=defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.ai,{provider:'local',model:'test'})
  let sent=''
  const ctx={llm:{async *stream(req){sent=JSON.stringify(req.messages);yield {type:'text-delta',text:JSON.stringify(sampleFillData())}}}}
  const result=await generateMinutes(ctx,workspace,meeting)
  assert.ok(result.data.会议决议.length && sent.includes('确认试用'))
  assert.doesNotMatch(sent,/联系财务核实|内部专用/)
})

await check('draft blank lines survive normalization and disappear in Word',()=>{
  const data=sampleFillData()
  data.会议决议=[{议题:'试用',条目:['','确认试用。','']}]
  data.参会人员=['项目组','']
  const m=normalizeMeeting({participantText:'项目组\n',minutes:{data}})
  assert.equal(m.participantText,'项目组\n')
  assert.equal(m.minutes.data.会议决议[0].条目.length,3)
  assert.equal(m.minutes.data.参会人员.length,2)
  const file=fillTemplate(template,{...m.minutes.data,行动事项:[]})
  const xml=readZip(file.buffer).entries.get('word/document.xml').toString()
  assert.ok(xml.includes('1. 确认试用。') && xml.includes('w:cantSplit'))
  assert.equal(file.bytes,file.buffer.length)
})

await check('final action snapshot, revision, privacy checks, durable reload and stale export refusal',async()=>{
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mw-snapshot-'))
  try {
    let store=new MeetingStore(null,{dataDir:dir}); await store.init()
    let m=await store.createMeeting({title:'例会'})
    const data=sampleFillData(),at=new Date().toISOString()
    m=await store.saveMeeting({...m,status:'finalized',actionItems:[{desc:'需求调研',owner:'小林'}],
      minutes:{data,finalizedAt:at,versions:[{kind:'final',at,data}]}},m.revision)
    const snapshot=m.minutes.versions[0]
    assert.equal(snapshot.templateHash.length,64)
    assert.equal(snapshot.actions[0].owner,'小林')
    const prior=m.revision
    m=await store.saveMeeting({...m,actionItems:[{...m.actionItems[0],owner:'小安'}]},prior)
    assert.equal(m.status,'draft')
    assert.equal(m.minutes.finalizedAt,null)
    await assert.rejects(store.exportWord(m.id,{expectedRevision:prior}),{code:'conflict'})
    store=new MeetingStore(null,{dataDir:dir});await store.init()
    m=store.getMeeting(m.id)
    assert.equal(m.minutes.versions[0].actions[0].owner,'小林')
    assert.equal(store.buildExportData(m).行动事项[0].姓名,'小安')
    m=await store.saveMeeting({...m,followUps:[{title:'联系财务核实'}],
      minutes:{...m.minutes,data:{...data,决议概述:'联系财务核实。'}}},m.revision)
    assert.equal(store.precheck(m).followUpLeakage,true)
    await assert.rejects(store.exportWord(m.id),{code:'precheck_failed'})
  } finally {await fs.rm(dir,{recursive:true,force:true})}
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

import {fetchCoremailEvents} from '../src/host/calendar.js'
await check('CalDAV XML, CDATA, empty day, date range and invalid ICS login response',async()=>{
  const workspace=defaultWorkspace(os.tmpdir())
  Object.assign(workspace.settings.coremail,{provider:'caldav',serverUrl:'https://calendar.example.invalid/',account:'test',defaultRangeDays:2})
  const ctx={credentials:{readRecord:async()=>({kind:'grant',payload:{secret:'test'}})}}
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
  const ctx={credentials:{readRecord:async()=>({kind:'grant',payload:{secret:'test'}})}}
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
console.log('Passed test groups:',passed)
