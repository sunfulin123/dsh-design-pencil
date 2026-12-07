import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createInterface } from 'node:readline'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { stageRuntime } from '../../scripts/stage-dsh-runtime.mjs'

test('stages only the Node/WASM runtime and required browser assets', async context => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-node-package-'))
  context.after(() => rm(root, { recursive: true, force: true }))
  const runtime = join(root, 'packages/dsh-node-runtime')
  const files = [
    'workspace-template/default.op',
    'package.json', 'cli.mjs', 'offline-cli.mjs', 'document-file.mjs', 'document-store.mjs',
    'engine-session.mjs', 'node-host.mjs', 'static-assets.mjs', 'color-sampler.mjs', 'screenshot-renderer.mjs',
    'draft-recovery.mjs', 'document-history.mjs',
    'figma-rest-client.mjs', 'figma-images.mjs', 'figma-import-jobs.mjs', 'font-fetcher.mjs', 'font-inventory.mjs', 'headless-renderer.mjs',
    'figma-fidelity.mjs', 'png-diff.mjs', 'asset-directory.mjs', 'asset-store.mjs', 'host-http.mjs',
    'png-fixture.test-helper.mjs',
    'wasm/op_dsh_engine.js', 'wasm/op_dsh_engine_bg.wasm', 'wasm/design-skill.md',
    'skills/synapse-design-html/SKILL.md', 'skills/synapse-design-html/scripts/capture-poc.mjs',
    'skills/synapse-design-html/references/html-review.md',
    'skills/synapse-design-html/references/judgement.md',
    'skills/synapse-design-html/references/layout-sections-and-cards.md',
    'skills/synapse-design-html/references/harden-and-edge-cases.md',
    'cobalt-reference/source.json', 'cobalt-reference/content/registry.json',
    'cobalt-reference/content/components/core/button/button.md',
    'web-bundle/index.html', 'web-bundle/op_host_web.js',
    'web-bundle/op_host_web_bg.wasm', 'web-bundle/snippets/bridge.js',
    'web-bundle/canvaskit/canvaskit.js', 'web-bundle/canvaskit/canvaskit.wasm',
    'web-bundle/canvaskit/LICENSE', 'web-bundle/assets/fonts/Roboto-Regular.ttf',
    'web-bundle/assets/iconify-catalog-core.json',
    'web-bundle/assets/iconify-catalog-brands.json',
    'web-bundle/assets/i18n/ja.json',
    'web-bundle/assets/prompt_center_previews/unused.jpg',
    'node-host.test.mjs', 'build-web.sh', 'wasm/op_dsh_engine.d.ts',
    'web-bundle/op_host_web.d.ts', 'web-bundle/vendor/agent/source.rs',
    'web-bundle/node_modules/sdk/index.js', 'web-bundle/target/cache',
  ]
  for (const file of files) {
    const path = join(runtime, file)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, file === 'package.json' ? JSON.stringify({
      name: '@sunfulin123/dsh-design-pencil-runtime', version: '0.8.5-synapse.24',
      type: 'commonjs', engines: { node: '>=24' },
      dependencies: { 'quickjs-emscripten-core': '0.32.0', '@jitl/quickjs-wasmfile-release-sync': '0.32.0' },
    }) : file)
  }
  for (const name of ['quickjs-emscripten-core', '@jitl/quickjs-wasmfile-release-sync', '@jitl/quickjs-ffi-types']) {
    const path = join(runtime, 'node_modules', name)
    await mkdir(join(path, 'dist'), { recursive: true })
    await writeFile(join(path, 'package.json'), JSON.stringify({ name, version: '0.32.0', main: 'dist/index.js' }))
    await writeFile(join(path, 'dist/index.js'), '')
    await writeFile(join(path, 'dist/index.d.mts'), '')
  }
  await writeFile(join(root, 'LICENSE'), 'fixture license')
  const skillSource = join(root, 'crates/op-ai-skills/skills/synapse-design/SKILL.md')
  await mkdir(dirname(skillSource), { recursive: true })
  await writeFile(skillSource, 'wasm/design-skill.md')
  for (const path of files.filter(file => file.startsWith('skills/synapse-design-html/'))) {
    const source = join(root, 'crates/op-ai-skills', path)
    await mkdir(dirname(source), { recursive: true })
    await writeFile(source, path)
  }
  const destination = join(root, 'output')
  const manifest = await stageRuntime({ root, destination, revision: '1'.repeat(40) })
  assert.equal(manifest.runtime, 'node-wasm')
  assert.equal(manifest.entrypoint, 'cli.mjs')
  assert.ok(manifest.files['offline-cli.mjs'])
  assert.equal(manifest.node, '>=24')
  assert.equal(manifest.openPencilVersion, '0.8.5-synapse.24')
  assert.ok(manifest.files['wasm/op_dsh_engine_bg.wasm'])
  assert.ok(manifest.files['wasm/design-skill.md'])
  assert.ok(manifest.files['skills/synapse-design-html/scripts/capture-poc.mjs'])
  for (const path of ['scripts/prepare-html-review.mjs', 'scripts/html-review/review.html', 'scripts/html-review/review.js', 'scripts/html-review/review.css', 'scripts/html-review/page.js', 'references/html-review.md']) {
    assert.ok(manifest.files[`skills/synapse-design-html/${path}`], path)
  }
  assert.ok(manifest.files['skills/synapse-design-html/references/judgement.md'])
  assert.ok(manifest.files['skills/synapse-design-html/cobalt-reference/source.json'])
  assert.ok(manifest.files['skills/synapse-design-html/cobalt-reference/content/registry.json'])
  assert.ok(manifest.files['skills/synapse-design-html/cobalt-reference/content/components/core/button/button.md'])
  assert.ok(manifest.files['skills/synapse-design-html/cobalt-reference/components/extensions/src/react-app-env.d.ts'])
  assert.ok(manifest.files['skills/synapse-design-html/templates/cobalt/vendor/workspace-shell/theme.ts'])
  assert.ok(manifest.files['color-sampler.mjs'])
  assert.ok(manifest.files['screenshot-renderer.mjs'])
  assert.ok(manifest.files['draft-recovery.mjs'])
  assert.ok(manifest.files['document-history.mjs'])
  for (const module of ['asset-directory.mjs', 'asset-store.mjs', 'host-http.mjs']) {
    assert.ok(manifest.files[module], `${module} is imported by the host and must be staged`)
  }
  assert.equal(manifest.files['png-fixture.test-helper.mjs'], undefined)
  assert.ok(manifest.files['web-bundle/op_host_web_bg.wasm'])
  assert.ok(manifest.files['web-bundle/assets/i18n/ja.json'])
  assert.ok(manifest.files['web-bundle/snippets/bridge.js'])
  assert.ok(manifest.files['workspace-template/default.op'])
  assert.ok(manifest.files['node_modules/quickjs-emscripten-core/dist/index.js'])
  assert.ok(manifest.files['node_modules/@jitl/quickjs-wasmfile-release-sync/dist/index.js'])
  assert.ok(manifest.files['node_modules/@jitl/quickjs-ffi-types/dist/index.js'])
  assert.equal(manifest.files['node_modules/quickjs-emscripten-core/dist/index.d.mts'], undefined)
  for (const path of Object.keys(manifest.files)) {
    if (path.startsWith('skills/synapse-design-html/')) {
      // Prototype sources include the pinned shell and CSS module declarations.
      assert.doesNotMatch(path, /(?:^|\/)(?:node_modules|target|__tests__|test)(?:\/|$)|\.test\./)
    } else {
      assert.doesNotMatch(path, /(?:^|\/)(?:vendor|target)(?:\/|$)|\.test\.|\.d\.ts|build-web|prompt_center|op-host-web-server/)
    }
    if (path.startsWith('node_modules/')) {
      assert.match(path, /^node_modules\/(?:quickjs-emscripten-core|@jitl\/(?:quickjs-wasmfile-release-sync|quickjs-ffi-types))\//)
    }
  }
  const persisted = JSON.parse(await readFile(join(destination, 'openpencil-runtime.json')))
  assert.deepEqual(persisted, manifest)
  await writeFile(join(runtime, 'skills/synapse-design-html/scripts/capture-poc.mjs'), 'stale')
  await assert.rejects(stageRuntime({ root, destination, revision: '1'.repeat(40) }), /skill resource differs/)
  assert.deepEqual(JSON.parse(await readFile(join(destination, 'openpencil-runtime.json'))), manifest)
})
test('the staged real runtime starts a managed host with every imported module', async context => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-node-staged-'))
  context.after(() => rm(root, { recursive: true, force: true }))
  const repo = fileURLToPath(new URL('../..', import.meta.url))
  const destination = join(root, 'runtime')
  await stageRuntime({ root: repo, destination, revision: '1'.repeat(40) })
  const { EngineSession } = await import(pathToFileURL(join(destination, 'engine-session.mjs')).href)
  const engine = new EngineSession({ version: '0.8.5', children: [] })
  try {
    assert.equal(engine.callTool('batch_design', { script: `I(null, { type: 'frame', name: 'Staged' })` }).isError, false)
    assert.equal(engine.callTool('batch_design', { script: `__record.constructor('return process')()` }).isError, true)
  } finally {
    engine.close()
  }
  const document = join(root, 'design.op')
  await writeFile(document, JSON.stringify({ version: '0.8.5', children: [] }))
  const child = spawn(process.execPath, [
    join(destination, 'cli.mjs'), '--serve-web', '--managed', '--port', '0', '--file', document,
    '--draft-dir', join(root, 'drafts'),
  ], { stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, DSH_ASSET_DIR: join(root, 'assets'), DSH_HEADLESS: '0' } })
  const exited = once(child, 'exit')
  context.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL')
    await exited
  })
  let diagnostics = ''
  child.stderr.setEncoding('utf8').on('data', message => { diagnostics += message })
  const [line] = await Promise.race([
    once(createInterface({ input: child.stdout }), 'line', { signal: AbortSignal.timeout(10_000) }),
    exited.then(() => { throw new Error(`staged CLI exited: ${diagnostics}`) }),
  ])
  assert.equal(JSON.parse(line).ok, true)
  child.stdin.end()
  assert.equal((await exited)[0], 0, diagnostics)
})

test('managed CLI reports the schema error when a WASM document load throws a string', async context => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-invalid-op-'))
  context.after(() => rm(root, { recursive: true, force: true }))
  const source = join(root, 'invalid.op')
  await writeFile(source, JSON.stringify({
    version: '0.8.5',
    children: [{ type: 'image', id: 'image', src: 'data:image/png;base64,', objectFit: 'contain', width: 24, height: 24 }],
  }))
  const child = spawn(process.execPath, [
    fileURLToPath(new URL('cli.mjs', import.meta.url)),
    '--serve-web', '--managed', '--port', '0', '--file', source,
    '--draft-dir', join(root, 'drafts'), '--asset-dir', join(root, 'assets'), '--no-headless',
  ], { stdio: ['pipe', 'pipe', 'pipe'] })
  context.after(() => { if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL') })
  let stderr = ''
  child.stderr.setEncoding('utf8').on('data', data => { stderr += data })
  const [code] = await once(child, 'close', { signal: AbortSignal.timeout(10000) })
  assert.equal(code, 1)
  assert.match(stderr, /JSON parse error: unknown variant `contain`/)
})
