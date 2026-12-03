import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { ENGINE_DOC_SECTIONS, HELPER_MODULES, buildDesignContract, resultText, writeDesignContract } from './design-contract.mjs'

function fakeEngine({ tools = [{ name: 'b_tool', inputSchema: { type: 'object' } }, { name: 'a_tool' }], failSection } = {}) {
  return {
    listTools: () => tools,
    callTool: (name, { section }) => {
      assert.equal(name, 'get_design_prompt')
      if (section === failSection) return { isError: true }
      return { structuredContent: { content: `  ${section} text  ` } }
    },
  }
}

const versions = { runtime: '0.8.5', mcpProtocol: '2025-03-26' }
const importModule = async specifier => ({ default: 1, [`from_${specifier.split('/').at(-1).replace('.mjs', '')}`]: 1, shared: 2 })

test('resultText reads the engine result shapes', () => {
  assert.equal(resultText('plain'), 'plain')
  assert.equal(resultText({ structuredContent: 'structured' }), 'structured')
  assert.equal(resultText({ structuredContent: { content: 'nested' } }), 'nested')
  assert.equal(resultText({ content: [{ text: 'a' }, { text: 'b' }] }), 'a\nb')
  assert.equal(resultText({}), '')
})

test('the contract lists sorted tools, helper exports, docs hashes, and libraries', async () => {
  const { contract, docs } = await buildDesignContract({
    runtimeDirectory: '/runtime', engine: fakeEngine(), libraryIds: ['zeta', 'alpha'], versions, importModule,
  })
  assert.deepEqual(contract.tools.map(tool => tool.name), ['a_tool', 'b_tool'])
  assert.deepEqual(contract.variableLibraries, ['alpha', 'zeta'])
  assert.deepEqual(contract.protocols, { mcp: '2025-03-26' })
  assert.equal(contract.runtimeVersion, '0.8.5')
  assert.deepEqual(Object.keys(contract.helpers), HELPER_MODULES)
  assert.deepEqual(contract.helpers['png-diff.mjs'], ['from_png-diff', 'shared'])
  assert.deepEqual([...docs.keys()], ENGINE_DOC_SECTIONS.map(section => `engine-docs/${section}.md`))
  assert.equal(docs.get('engine-docs/schema.md'), 'schema text\n')
  assert.deepEqual(Object.keys(contract.engineDocs), [...docs.keys()])
})

test('a changed tool schema changes the contract', async () => {
  const build = tools => buildDesignContract({ runtimeDirectory: '/runtime', engine: fakeEngine({ tools }), libraryIds: ['a'], versions, importModule })
  const before = await build([{ name: 'x', inputSchema: { type: 'object' } }])
  const after = await build([{ name: 'x', inputSchema: { type: 'object', required: ['id'] } }])
  assert.notEqual(before.contract.tools[0].schemaSha256, after.contract.tools[0].schemaSha256)
})

test('an engine without tools, a missing section, or an unnamed tool fails the build', async () => {
  const build = engine => buildDesignContract({ runtimeDirectory: '/runtime', engine, libraryIds: ['a'], versions, importModule })
  await assert.rejects(build(fakeEngine({ tools: [] })), /lists no tools/)
  await assert.rejects(build(fakeEngine({ failSection: 'layout' })), /no design prompt section "layout"/)
  await assert.rejects(build(fakeEngine({ tools: [{}] })), /without a name/)
})

test('writeDesignContract writes the manifest and every engine doc', async () => {
  const destination = await mkdtemp(join(tmpdir(), 'design-contract-'))
  try {
    await mkdir(destination, { recursive: true })
    const built = await buildDesignContract({ runtimeDirectory: '/runtime', engine: fakeEngine(), libraryIds: ['a'], versions, importModule })
    await writeDesignContract(destination, built)
    const written = JSON.parse(await readFile(join(destination, 'design-contract.json'), 'utf8'))
    assert.deepEqual(written, built.contract)
    assert.equal(await readFile(join(destination, 'engine-docs/schema.md'), 'utf8'), 'schema text\n')
  } finally {
    await rm(destination, { recursive: true, force: true })
  }
})
