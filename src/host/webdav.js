import { createCipheriv, createDecipheriv, randomBytes, scrypt } from 'node:crypto'
import { promisify } from 'node:util'

export const endpoint = 'https://dav.jianguoyun.com/dav/'
export const folder = 'MeetingWorkbench'
export const limit = 64 * 1024 * 1024

export class SyncError extends Error {}
export function check(ok, message = '同步数据异常，已停止。请检查云端文件和本机备份。') {
  if (!ok) throw new SyncError(message)
}

export async function derive(account, phrase) {
  return promisify(scrypt)(phrase, 'DSH-meeting-v3/' + account, 32,
    { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 })
}

// Authenticate the protocol and object location as well as its contents.
export function seal(key, name, value) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(Buffer.from('meeting-v3/' + name))
  const data = Buffer.concat([iv, cipher.update(JSON.stringify(value), 'utf8'), cipher.final(), cipher.getAuthTag()])
  check(data.length <= limit, '单条同步数据超过 64 MiB。')
  return data
}

export function unseal(key, name, data) {
  try {
    const cipher = createDecipheriv('aes-256-gcm', key, data.subarray(0, 12))
    cipher.setAAD(Buffer.from('meeting-v3/' + name))
    cipher.setAuthTag(data.subarray(-16))
    return JSON.parse(Buffer.concat([cipher.update(data.subarray(12, -16)), cipher.final()]).toString())
  } catch { throw new SyncError('无法验证云端数据。请检查加密口令是否一致，或文件是否损坏。') }
}

// A single top-level directory, never a URL or an arbitrary WebDAV path.
export function folderName(input = folder) {
  check(typeof input === 'string', '请输入云端目录名称。')
  const name = input.trim().normalize('NFC')
  check(/^[\p{L}\p{N}_（）() -][\p{L}\p{M}\p{N}_（）() .-]*$/u.test(name) && !name.endsWith('.'),
    '请填一个目录名，可用中文、字母、数字、空格、括号、点、横线和下划线，请勿填写路径或网址。')
  return name
}

export class Dav {
  constructor({ account, secret, folder: name }) {
    this.folder = folderName(name)
    this.root = encodeURIComponent(this.folder)
    this.auth = 'Basic ' + Buffer.from(account + ':' + secret).toString('base64')
    this.calls = 0
  }

  async request(method, name, body, headers = {}, allow = []) {
    check(++this.calls <= 450, '本轮已达到请求上限，请稍后重试。')
    try {
      const response = await fetch(endpoint + name, {
        method, redirect: 'error', signal: AbortSignal.timeout(30000),
        headers: { Authorization: this.auth, ...headers }, body,
      })
      if (allow.includes(response.status)) { await response.body?.cancel(); return null }
      check(response.ok, response.status === 401 ? '坚果云登录失败，请检查邮箱和应用密码。'
        : '坚果云请求失败（HTTP ' + response.status + '），请检查权限、流量及请求频率。')
      const chunks = []
      let size = 0
      for await (const chunk of response.body || []) {
        size += chunk.length
        check(size <= limit)
        chunks.push(chunk)
      }
      return { data: Buffer.concat(chunks), etag: response.headers.get('etag') }
    } catch (e) {
      if (e instanceof SyncError) throw e
      throw new SyncError('无法连接坚果云，请检查网络后重试。本机仍可编辑。')
    }
  }

  test() { return this.request('PROPFIND', '', undefined, { Depth: '0' }) }

  async ensureFolder(name) {
    const probe = () => this.request('PROPFIND', name + '/', undefined, { Depth: '0' }, [404])
    if (await probe()) return
    // A second device may create the directory between our probe and MKCOL.
    // Only accept a conflict if a subsequent lookup confirms the directory.
    const created = await this.request('MKCOL', name, undefined, {}, [405, 409])
    if (!created) check(await probe(), '坚果云无法创建同步目录，请检查同名文件或写入权限。')
  }

  async list(create = false) {
    // Nutstore returns 409 AncestorsNotFound for a nested PROPFIND if the
    // top-level sync folder is missing. Initialize from the root down.
    if (create) {
      await this.ensureFolder(this.root)
      await this.ensureFolder(this.root + '/objects')
      await this.ensureFolder(this.root + '/devices')
    }
    const result = await this.request('PROPFIND', this.root + '/devices/', undefined, { Depth: '1' }, [404, 409])
    check(result, '云端同步目录缺失，请先恢复目录。')
    const xml = result.data.toString()
    const paths = [...xml.matchAll(/<(?:\w+:)?href\b[^>]*>([^<]+)<\//gi)].map(m => m[1])
    check(paths.length > 0 && paths.length < 750 && /<\/(?:\w+:)?multistatus>/i.test(xml))
    const ids = []
    for (const p of paths) {
      if (/\/devices\/?$/.test(p)) continue
      const id = p.match(/\/devices\/([a-f0-9-]{36})\.bin$/)?.[1]
      check(id, '设备目录有未知文件，已停止同步。')
      ids.push(id)
    }
    return ids.sort()
  }
}
