import { CalendarError, fetchCaldav, decodeXmlEntities, statusError, parseCheckedCalendar } from './calendar.js'
import { dateInTimeZone } from './text.js'

const fail = message => new CalendarError('discovery_failed', message)
const property = (xml, name) => xml.match(new RegExp('<(?:[\\w.-]+:)?'+name+'\\b[^>]*>([\\s\\S]*?)</(?:[\\w.-]+:)?'+name+'>','i'))?.[1] || ''
const href = xml => decodeXmlEntities(property(xml,'href').trim())

function sameServer(path, base) {
  const url = new URL(path,base)
  if (url.origin !== new URL(base).origin || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw fail('日历服务器返回了其他来源或含额外参数的地址，请通过手动配置核对。')
  return url.href
}

async function properties(url, fields, depth, auth, signal) {
  const body = '<d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:prop>'+fields+'</d:prop></d:propfind>'
  let authorized = false
  for (let i=0;i<6;i++) {
    const headers = { Depth:String(depth), 'Content-Type':'application/xml; charset=utf-8' }
    if (authorized) headers.Authorization = auth
    const res = await fetch(url, {method:'PROPFIND',headers,body,signal,redirect:'manual'})
    if (res.status===401 && !authorized && /\bBasic\b/i.test(res.headers.get('www-authenticate') || '')) {
      await res.body?.cancel()
      authorized=true
      continue
    }
    if ([301,302,307,308].includes(res.status) && res.headers.get('location')) {
      await res.body?.cancel()
      url=sameServer(res.headers.get('location'),url)
      continue
    }
    if (!res.ok) throw statusError(res,'CalDAV ')
    const xml=await res.text()
    if (res.status!==207 || !/<(?:[\w.-]+:)?multistatus\b/i.test(xml))
      throw fail('服务器没有返回 CalDAV 目录，请检查邮箱域名或使用手动配置。')
    return {url,xml}
  }
  throw fail('日历服务重定向次数过多，请手动指定日历地址。')
}

export async function discoverCalendar(email, secret) {
  const account=String(email || '').trim()
  const domain=account.split('@')[1]?.toLowerCase()
  if (!/^[^\s@:]+@[^\s@]+$/.test(account) || !domain?.includes('.') ||
      !domain.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) ||
      !/[a-z]$/.test(domain)) throw fail('请输入完整的公司邮箱地址。')
  if (!secret) throw fail('请输入客户端专用密码。')
  const auth='Basic '+Buffer.from(account+':'+secret).toString('base64')
  const signal=AbortSignal.timeout(30000)
  try {
    let root
    for (const host of ['mail.'+domain,domain]) {
      try {
        root=await properties('https://'+host+'/.well-known/caldav','<d:current-user-principal/><c:calendar-home-set/>',0,auth,signal)
        break
      } catch(e) {
        if (host===domain || signal.aborted || (e instanceof CalendarError && e.code!=='not_found')) throw e
      }
    }
    let home=href(property(root.xml,'calendar-home-set'))
    const principal=href(property(root.xml,'current-user-principal'))
    if (!home && principal) {
      root=await properties(sameServer(principal,root.url),'<c:calendar-home-set/>',0,auth,signal)
      home=href(property(root.xml,'calendar-home-set'))
    }
    if (!home) throw fail('未找到账号的日历根目录，请检查 CalDAV 权限或使用手动配置。')
    const list=await properties(sameServer(home,root.url),'<d:resourcetype/><c:supported-calendar-component-set/>',1,auth,signal)
    const calendars=new Set()
    for (const [row] of list.xml.matchAll(/<(?:[\w.-]+:)?response\b[^>]*>[\s\S]*?<\/(?:[\w.-]+:)?response>/gi)) {
      if (!/<(?:[\w.-]+:)?calendar(?:\s|\/|>)/i.test(property(row,'resourcetype'))) continue
      const components=property(row,'supported-calendar-component-set')
      if (components && !/name\s*=\s*["']VEVENT["']/i.test(components)) continue
      if (href(row)) calendars.add(sameServer(href(row),list.url))
    }
    const urls=[...calendars]
    const calendarUrl=urls.find(url=>/\/default\/?$/i.test(url)) || (urls.length===1 ? urls[0] : '')
    if (!calendarUrl) throw fail(urls.length?'找到多个日历，无法确定默认日历，请手动选择地址。':'没有找到可读取会议的日历。')
    const config={account,serverUrl:new URL(calendarUrl).origin,calendarUrl,provider:'caldav',authType:'basic'}
    const today=dateInTimeZone()
    const audit={}
    const ics=await fetchCaldav(config,secret,today,today,signal,'error',audit)
    const {validation}=parseCheckedCalendar(ics,today,today,audit)
    if (!validation.ok) throw new CalendarError('parse_failed',validation.message)
    const count=validation.inRange
    return {...config,lastTest:{ok:true,at:new Date().toISOString(),count,message:'日历读取成功，今天有 '+count+' 条行程。'}}
  } catch(e) {
    if (e instanceof CalendarError) throw e
    throw fail(signal.aborted?'自动发现超时，请稍后重试。':'无法完成日历发现，请核对邮箱域名、网络及日历服务，或使用手动配置。')
  }
}
