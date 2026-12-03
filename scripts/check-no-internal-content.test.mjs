import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { ALLOWLIST, checkFiles, inspectFile } from './check-no-internal-content.mjs'

const script = fileURLToPath(new URL('./check-no-internal-content.mjs', import.meta.url))
const none = () => ''

test('every removed class A path is rejected by name', () => {
  for (const path of [
    'packages/talkdesk-cobalt/README.md',
    'packages/html-prototype-review/scripts/prepare-html-review.mjs',
    'crates/op-ai-skills/skills/synapse-design-html/SKILL.md',
    'packages/dsh-node-runtime/prototype-authoring.mjs',
    'packages/dsh-node-runtime/prototype-standalone.mjs',
    'packages/dsh-node-runtime/workspace-template.mjs',
    'packages/dsh-node-runtime/workspace-template/default.op',
    'packages/dsh-node-runtime/workspace-capture.mjs',
    'dist/runtime/skills/synapse-design-html/scripts/capture-poc.mjs',
    'crates/op-ai-skills/skills/synapse-design/SKILL.md',
    'packages/dsh-node-runtime/wasm/design-skill.md',
    'packages/dsh-node-runtime/draft-review-gate.mjs',
    'packages/dsh-node-runtime/design-tool-text.mjs',
  ]) assert.equal(inspectFile(path, none).length, 1, path)
})

test('engine and class B paths pass', () => {
  for (const path of [
    'packages/dsh-node-runtime/engine-session.mjs',
    'packages/dsh-node-runtime/design-style-plan.mjs',
    'crates/op-editor-core/src/variable_library/cobalt.rs',
    'packages/dsh-node-runtime/prototype-notes.md',
  ]) assert.deepEqual(inspectFile(path, none), [], path)
})

test('private registries, scopes, and repositories are rejected in text, with the rule that matched', () => {
  const read = text => () => text
  assert.equal(inspectFile('docs/x.md', read('registry=https://hub.talkdeskapp.com:8443/repository/npm'))[0].rule, 'private-registry')
  assert.equal(inspectFile('src/a.ts', read("import '@talkdesk/cobalt-react-button'"))[0].rule, 'private-scope')
  assert.equal(inspectFile('src/a.ts', read('https://github.com/Talkdesk/cobalt-docs.git'))[0].rule, 'private-repository')
  assert.deepEqual(inspectFile('docs/x.md', read('Talkdesk Cobalt is a style id')), [])
})

test('binary files are judged by path only and an unreadable file does not hide a path finding', () => {
  assert.deepEqual(inspectFile('assets/logo.png', () => { throw new Error('must not read') }), [])
  assert.equal(inspectFile('packages/talkdesk-cobalt/a.png', () => { throw new Error('must not read') }).length, 1)
  assert.equal(inspectFile('packages/talkdesk-cobalt/a.ts', () => { throw new Error('unreadable') }).length, 1)
})

test('the allowlist admits class B content and nothing broader', () => {
  const marker = () => '@talkdesk/cobalt-react-button'
  for (const entry of ALLOWLIST) assert.deepEqual(inspectFile(`${entry.prefix}file.md`, marker), [], entry.prefix)
  assert.equal(checkFiles(['crates/op-ai-skills/skills/other/file.md'], marker).length, 1)
  assert.equal(checkFiles(['crates/op-editor-core/libraries/other/DESIGN.md'], marker).length, 1)
  for (const entry of ALLOWLIST) assert.ok(entry.why.length > 10, `${entry.prefix} needs a reason`)
})

test('the CLI fails on a directory that holds internal content and passes on a clean one', async t => {
  const root = await mkdtemp(join(tmpdir(), 'internal-content-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await mkdir(join(root, 'clean'), { recursive: true })
  await writeFile(join(root, 'clean/engine.mjs'), 'export {}')
  assert.match(execFileSync(process.execPath, [script, '--dir', join(root, 'clean')], { encoding: 'utf8' }), /passed/)
  await mkdir(join(root, 'dirty/skills/synapse-design-html'), { recursive: true })
  await writeFile(join(root, 'dirty/skills/synapse-design-html/SKILL.md'), '# skill')
  await writeFile(join(root, 'dirty/.npmrc'), '@talkdesk:registry=https://hub.talkdeskapp.com:8443/repository/talkdesk-npm')
  const run = () => execFileSync(process.execPath, [script, '--dir', join(root, 'dirty')], { encoding: 'utf8', stdio: 'pipe' })
  assert.throws(run, error => {
    assert.equal(error.status, 1)
    assert.match(error.stderr, /skills\/synapse-design-html\/SKILL\.md: the HTML design skill/)
    assert.match(error.stderr, /\.npmrc: the internal package registry/)
    return true
  })
})

test('this checkout is clean', () => {
  const root = dirname(dirname(script))
  assert.match(execFileSync(process.execPath, [script], { cwd: root, encoding: 'utf8' }), /passed/)
})
