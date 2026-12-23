import { build } from 'esbuild'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceDir = path.join(root, 'src/client')
const files = (await fs.readdir(sourceDir)).filter(name => name.endsWith('.js')).sort()
const shared = await fs.readFile(path.join(root, 'src/resolutions.js'), 'utf8')
// Ship the same offline HTML parser in the host package and web bundle.
const result = await build({
  stdin: { contents: "export { parseFragment } from 'parse5'", resolveDir: root },
  bundle: true, write: false, minify: true, format: 'iife', globalName: 'mwHtmlParser',
})
const parser = result.outputFiles[0].text
const vendor = path.join(root, 'src/vendor')
await fs.mkdir(vendor, { recursive: true })
await fs.writeFile(path.join(vendor, 'parse.js'), parser + 'export const { parseFragment } = mwHtmlParser\n')
const licenses = await Promise.all(['parse5', 'entities'].map(async name =>
  name + '\n' + await fs.readFile(path.join(root, 'node_modules', name, 'LICENSE'), 'utf8')))
await fs.writeFile(path.join(vendor, 'LICENSE.txt'), licenses.join('\n'))
const sanitizer = await fs.readFile(path.join(root, 'src/record-html.js'), 'utf8')
const chunks = [parser, sanitizer.replace(/^import .*$/m, 'const { parseFragment } = mwHtmlParser').replace(/^export /gm, ''), shared.replace(/^export /gm, '')]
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
].join('\n').replaceAll('\r\n', '\n')
await fs.writeFile(path.join(root, 'client.js'), output)
console.log(`client.js built from ${files.length} modules (${output.length} chars)`)
