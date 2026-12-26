import { randomUUID, createHash } from 'node:crypto'
import { Dav, derive, check, SyncError, folder } from './webdav.js'
import { synchronize } from './sync-engine.js'
import { backupForSync } from './sync-backup.js'

function initialMode(params) {
  const mode = params.mode ?? 'local'
  check(['local', 'cloud', 'merge'].includes(mode), '请选择数据处理方式。')
  if (params.mode !== undefined && mode !== 'merge') check(params.confirmMode === mode, '请确认数据处理方式。')
  return mode
}

export class SyncService {
  constructor(store, ctx) {
    this.cache = new Map()
    this.store = store
    this.ctx = ctx
    this.record = 'meeting-workbench/nutstore-' + createHash('sha256').update(store.dataDir).digest('hex').slice(0, 20)
    this.status = { folder, enabled: false, busy: false, error: '', last: null }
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
    this.status.folder = config?.folder ?? folder
    this.status.backup = config?.backup || ''
    this.status.incomplete = !!config?.incomplete
    return config
  }

  async saveConfig(config) {
    await this.credentials().modifyRecord(this.record, async () => ({ kind: 'grant', payload: config }))
    this.status.enabled = config.enabled
    this.status.account = config.account
    this.status.folder = config.folder ?? folder
    this.status.backup = config.backup || ''
    this.status.incomplete = !!config.incomplete
  }

  async migrate(dav, key, account, secret, mode) {
    const config = { account, secret, folder: dav.folder, key: key.toString('base64'), device: randomUUID() }
    // No requests to the former account. Keep its credentials until the target
    // has accepted the encrypted index and the local snapshot is still current.
    const result = await synchronize(this.store, dav, key, config.device, {
      mode,
      backup: async () => {
        config.backup = await backupForSync(this.store)
      },
      beforeApply: async () => {
        // A crash during local updates must not sync partially restored data
        // to either account on restart.
        await this.saveConfig({ ...config, enabled: false, incomplete: true })
        clearTimeout(this.timer)
        this.cache.clear()
        this.status.last = null
      },
    })
    await this.saveConfig({ ...config, enabled: true })
    this.status.last = { ...result, at: Date.now() }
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
      if (['sync.unlink', 'sync.switch', 'sync.folder'].includes(method)) {
        check(old && params.previousAccount === old.account && (params.previousFolder ?? folder) === (old.folder ?? folder),
          '绑定账号或目录已变化，请刷新设置后重试。')
      }
      if (method === 'sync.folder') {
        check(!old.incomplete && params.folder, '请先完成上次迁移并填写新目录。')
        const dav = new Dav({ ...old, folder: params.folder })
        check(dav.folder !== (old.folder ?? folder), '请填写与当前目录不同的名称。')
        const mode = initialMode(params)
        await dav.test()
        await this.migrate(dav, Buffer.from(old.key, 'base64'), old.account, old.secret, mode)
      } else if (method === 'sync.unlink') {
        const service = this.credentials()
        check(service.deleteRecord, 'DSH 凭据库无法删除授权。')
        await service.deleteRecord(this.record)
        clearTimeout(this.timer)
        this.cache.clear()
        Object.assign(this.status, { folder, account: '', enabled: false, incomplete: false, backup: '', last: null })
      } else if (method === 'sync.disable') {
        if (old) await this.credentials().modifyRecord(this.record, async () => ({ kind: 'grant', payload: { ...old, enabled: false } }))
        this.status.enabled = false
        clearTimeout(this.timer)
      } else if (['sync.configure', 'sync.switch', 'sync.test'].includes(method)) {
        const account = String(params.account || '').trim().toLowerCase()
        const secret = String(params.secret || '').trim()
        check(account.length <= 320 && secret.length <= 1024 && String(params.phrase || '').length <= 1024, '账号或密码长度超出限制。')
        check(/^[^\s:@]+@[^\s:@]+$/.test(account) && secret, '请输入坚果云邮箱和应用专用密码。')
        const dav = new Dav({ account, secret, folder: params.folder ?? old?.folder })
        await dav.test()
        if (method !== 'sync.test') {
          const phrase = String(params.phrase || '')
          check(phrase.trim().length >= 16 && phrase.trim() !== secret && phrase === params.confirm,
            '请两次输入相同的独立加密口令，至少 16 个字符，不能使用应用密码。')
          const key = await derive(account, phrase)
          if (method === 'sync.switch' || !old) {
            check(method !== 'sync.configure' || !params.previousAccount, '绑定账号已变化，请刷新设置后重试。')
            const mode = initialMode(params)
            check(!old || old.account !== account || old.incomplete, '相同账号请使用「更新连接凭据」。')
            await this.migrate(dav, key, account, secret, mode)
          } else {
            check(dav.folder === (old.folder ?? folder), '请通过「更换目录」切换同步目录。')
            check(!old.incomplete && old.account === account && old.key === key.toString('base64'),
              '账号或口令与原绑定不一致，请使用「更换账户」。')
            const config = { ...old, enabled: true, secret }
            await this.saveConfig(config)
            await this.run(config)
          }
        }
      } else if (method === 'sync.resume') {
        check(old, '请先配置坚果云。')
        check(!old.incomplete, '上次迁移未完成，请重新绑定并核对备份。')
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
      if (!['sync.test', 'sync.switch', 'sync.folder'].includes(method) && this.status.enabled) this.status.error = message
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
