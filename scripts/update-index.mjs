// Run from the release checkout after tagging the tested code, before pushing.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const git = (...args) => execFileSync('git', args, { encoding:'utf8' }).trim()
const url = 'https://github.com/hanwyn817/dsh-meeting-workbench'
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const tag = 'v' + pkg.version
assert.match(pkg.version, /^\d+\.\d+\.\d+$/)
const commit = git('rev-parse', '--verify', 'refs/tags/' + tag + '^{commit}')
assert.equal(commit, git('rev-parse', 'HEAD'), '请在已打标签的发布提交上生成索引')
assert.equal(git('status', '--porcelain', '--untracked-files=no', '--', '.', ':!index.json'), '', '请先提交代码')
const previous = existsSync('index.json') ? JSON.parse(readFileSync('index.json', 'utf8')).plugins : []
assert.ok(!previous.length || (previous.length === 1 && previous[0].name === pkg.name))
const versions = previous[0]?.versions ?? []
const published = versions.find(v => v.version === pkg.version)
if (published) assert.equal(published.source.commit, commit, '已发布版本不能改指其他提交')
else {
  for (const v of versions) {
    assert.ok(pkg.version.localeCompare(v.version, 'en', {numeric:true}) > 0, '发布版本必须递增')
    assert.equal(v.source.url, url)
  }
  versions.unshift({
    version: pkg.version, publishTimestamp: Number(git('show', '-s', '--format=%ct', commit)),
    source: {type:'git', url, commit}, engines: {dsh:pkg.engines.dsh},
  })
}
const title = {en:'Meeting Workbench', zh:'会议工作台'}
const index = {
  format:1, title,
  plugins:[{
    name:pkg.name, title, description:pkg.description,
    icon:'data:image/svg+xml;base64,' + readFileSync('icon.svg').toString('base64'),
    homepage:url, repository:{url}, versions,
  }],
}
writeFileSync('index.json', JSON.stringify(index, null, 2) + '\n')
console.log(tag, commit)
