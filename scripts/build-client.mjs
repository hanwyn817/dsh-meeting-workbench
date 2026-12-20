import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceDir = path.join(root, 'src/client')
const files = (await fs.readdir(sourceDir)).filter(name => name.endsWith('.js')).sort()
const shared = await fs.readFile(path.join(root, 'src/resolutions.js'), 'utf8')
const chunks = [shared.replace(/^export /gm, '')]
for (const file of files) {
  chunks.push(`\n/* ---- ${file} ---- */\n` + await fs.readFile(path.join(sourceDir, file), 'utf8'))
}
const output = [
  'window.__ModuleLoader__.load({',
  '  id: "dsh-meeting-workbench",',
  '  factory(require) {',
  '    var module = { exports: {} };',
  '    var exports = module.exports;',
  ...chunks,
  '    return module.exports;',
  '  }',
  '});',
  '',
].join('\n')
await fs.writeFile(path.join(root, 'client.js'), output)
console.log(`client.js built from ${files.length} modules (${output.length} chars)`)
