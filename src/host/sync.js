import { randomUUID, createHash } from 'node:crypto'
import { Dav, derive, check, SyncError } from './webdav.js'
import { indexes, synchronize } from './sync-engine.js'

export class SyncService {
  constructor(store, ctx) {
    this.cache = new Map()
    this.store = store
    this.ctx = ctx
    this.record = 'meeting-workbench/nutstore-' + createHash('sha256').update(store.dataDir).digest('hex').slice(0, 20)
    this.status = { enabled: false, busy: false, error: '', last: null }
  }

  credentials() {
    const service = this.ctx.get ? this.ctx.get('credentials') : this.ctx.credentials
    check(service?.readRecord && service.modifyRecord, 'DSH 凭据库不可用，无法启用同步。')
    return service
  }

  async config() {
    const record = await this.credentials().readRecord(this.record)
    const config = record?.kind === 'grant' ? record.payload : undefined
    this.status.enabled = !!config?.enabled
    this.status.account = config?.account || ''
    return config
  }

  start() {
    this.stopped = false
    this.store.onChange = () => {
      if (!this.status.enabled || this.stopped) return
      clearTimeout(this.timer)
      this.timer = setTimeout(() => this.auto(), 30000)
    }
    this.interval = setInterval(() => this.auto(), 300000)
    this.auto()
    return () => {
      this.stopped = true
      clearInterval(this.interval)
      clearTimeout(this.timer)
      this.store.onChange = null
    }
  }

  auto() {
    if (!this.stopped && !this.status.busy) this.dispatch('sync.auto').catch(() => {})
  }

  async dispatch(method, params = {}) {
    if (method === 'sync.status') return { ...this.status }
    check(!this.status.busy, '正在同步，请稍后再试。')
    this.status.busy = true
    try {
      const old = await this.config()
      if (method === 'sync.auto' && !old?.enabled) return
      if (method === 'sync.disable') {
        if (old) await this.credentials().modifyRecord(this.record, async () => ({ kind: 'grant', payload: { ...old, enabled: false } }))
        this.status.enabled = false
        clearTimeout(this.timer)
      } else if (method === 'sync.configure' || method === 'sync.test') {
        const account = String(params.account || '').trim().toLowerCase()
        const secret = String(params.secret || '').trim()
        check(account.length <= 320 && secret.length <= 1024 && String(params.phrase || '').length <= 1024, '账号或密码长度超出限制。')
        check(/^[^\s:@]+@[^\s:@]+$/.test(account) && secret, '请输入坚果云邮箱和应用专用密码。')
        const dav = new Dav({ account, secret })
        await dav.test()
        if (method === 'sync.configure') {
          const phrase = String(params.phrase || '')
          check(phrase.trim().length >= 16 && phrase.trim() !== secret && phrase === params.confirm,
            '请两次输入相同的独立加密口令，至少 16 个字符，不能使用应用密码。')
          const key = await derive(account, phrase)
          const same = old?.account === account && old.key === key.toString('base64')
          check(!old || same, '本机已绑定其他账号或口令，请核对后重试。')
          if (!old) await indexes(dav, key)
          const device = old?.device || randomUUID()
          const config = { enabled: true, account, secret, device, key: key.toString('base64') }
          await this.credentials().modifyRecord(this.record, async () => ({ kind: 'grant', payload: config }))
          this.status.enabled = true
          this.status.account = account
          await this.run(config)
        }
      } else if (method === 'sync.resume') {
        check(old, '请先配置坚果云。')
        await this.credentials().modifyRecord(this.record, async () => ({ kind: 'grant', payload: { ...old, enabled: true } }))
        this.status.enabled = true
        await this.run(old)
      } else {
        check(old?.enabled, '请先启用坚果云同步。')
        await this.run(old)
      }
      this.status.error = ''
    } catch (e) {
      const message = e instanceof SyncError ? e.message : '同步失败，请检查本机文件、凭据库和可用空间。'
      if (method !== 'sync.test' && this.status.enabled) this.status.error = message
      throw new SyncError(message)
    } finally { this.status.busy = false }
    return { ...this.status }
  }

  async run(config) {
    const dav = new Dav(config)
    dav.cache = this.cache
    const result = await synchronize(this.store, dav, Buffer.from(config.key, 'base64'), config.device)
    this.status.last = { ...result, at: Date.now() }
  }
}
