import fs from 'node:fs/promises'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { SyncError } from './webdav.js'

// Called inside the store queue, before uploading or applying any changes.
// Publish only finished backups. Never recursively include prior backups.
export async function backupForSync(store) {
  const name = 'before-sync-' + new Date().toISOString().replace(/[:.]/g, '-') + '-' + randomUUID().slice(0, 8)
  const tmp = path.join(store.backupsDir, '.' + name + '.partial')
  try {
    await fs.mkdir(tmp, { mode: 0o700 })
    for (const child of await fs.readdir(store.dataDir)) {
      if (child === 'backups') continue
      await fs.cp(path.join(store.dataDir, child), path.join(tmp, child), {
        recursive: true, verbatimSymlinks: true, preserveTimestamps: true,
      })
    }
    await fs.rename(tmp, path.join(store.backupsDir, name))
    return 'backups/' + name
  } catch {
    await fs.rm(tmp, { recursive: true, force: true }).catch(() => {})
    throw new SyncError('本机备份失败，已停止迁移。请检查数据目录权限和可用磁盘空间。')
  }
}
