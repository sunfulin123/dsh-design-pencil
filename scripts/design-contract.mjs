/**
 * Builds `design-contract.json`, the capability manifest of the design runtime.
 *
 * The runtime is a pure engine. Its consumers (Synapse Studio) pin a runtime version and check this manifest
 * before they register anything: the contract version, the engine tools, the helper modules and their exports,
 * the protocol versions, the engine reference documents, and the built-in variable libraries.
 *
 * `stage-dsh-runtime.mjs` writes the manifest and `engine-docs/*.md` into the staged runtime before it indexes the
 * payload, so both are covered by the runtime file hashes.
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

/** Semver of the manifest's meaning. A removed or incompatible capability raises the major version. */
export const CONTRACT_VERSION = '2.0.0'

/** Modules a consumer may load from the runtime directory; the manifest lists each one's exports. */
export const HELPER_MODULES = [
  'asset-directory.mjs', 'chrome-cdp.mjs', 'design-code-context.mjs', 'device-frame.mjs', 'document-file.mjs',
  'html-local-server.mjs', 'managed-daemon-client.mjs', 'managed-mcp-client.mjs', 'png-diff.mjs', 'png-rgba-codec.mjs',
  'selection-visual-evidence.mjs',
]

/**
 * Sections of `get_design_prompt` that state engine facts (file format, node and layout semantics, variables, tool
 * reference) rather than design guidance. Guidance sections are not exported.
 */
export const ENGINE_DOC_SECTIONS = ['schema', 'layout', 'roles', 'text', 'icons', 'variables', 'design-tools', 'design-md', 'elements', 'cjk']

const sha256 = value => createHash('sha256').update(value).digest('hex')

/** The text of an MCP-style tool result, wherever the engine put it. */
export function resultText(result) {
  if (typeof result === 'string') return result
  const structured = result?.structuredContent
  if (typeof structured === 'string') return structured
  if (typeof structured?.content === 'string') return structured.content
  if (Array.isArray(result?.content)) return result.content.map(part => part?.text ?? '').join('\n')
  return ''
}

function describeTools(engine) {
  const tools = engine.listTools()
  if (!Array.isArray(tools) || tools.length === 0) throw new Error('The engine lists no tools')
  return tools.map(tool => {
    if (typeof tool?.name !== 'string' || tool.name === '') throw new Error('The engine lists a tool without a name')
    const schema = tool.inputSchema ?? tool.input_schema ?? tool.parameters ?? null
    return { name: tool.name, schemaSha256: sha256(JSON.stringify(schema)) }
  }).toSorted((a, b) => (a.name < b.name ? -1 : 1))
}

async function describeHelpers(runtimeDirectory, importModule) {
  const helpers = {}
  for (const file of HELPER_MODULES) {
    const module = await importModule(pathToFileURL(join(runtimeDirectory, file)).href)
    helpers[file] = Object.keys(module).filter(name => name !== 'default').toSorted()
  }
  return helpers
}

function exportEngineDocs(engine) {
  const docs = new Map()
  for (const section of ENGINE_DOC_SECTIONS) {
    const result = engine.callTool('get_design_prompt', { section })
    if (result?.isError) throw new Error(`The engine has no design prompt section "${section}"`)
    const text = resultText(result).trim()
    if (text === '') throw new Error(`The design prompt section "${section}" is empty`)
    docs.set(`engine-docs/${section}.md`, `${text}\n`)
  }
  return docs
}

/**
 * @param runtimeDirectory - the staged runtime, which holds the helper modules.
 * @param engine - an `EngineSession`-shaped object: `listTools()` and `callTool(name, args)`.
 * @param libraryIds - ids of the built-in variable libraries.
 * @param versions - `{ runtime, mcpProtocol }`.
 * @param importModule - overridable `import()` for tests.
 */
export async function buildDesignContract({ runtimeDirectory, engine, libraryIds, versions, importModule = specifier => import(specifier) }) {
  const docs = exportEngineDocs(engine)
  const contract = {
    schemaVersion: 1,
    contractVersion: CONTRACT_VERSION,
    runtimeVersion: versions.runtime,
    protocols: { mcp: versions.mcpProtocol },
    tools: describeTools(engine),
    helpers: await describeHelpers(runtimeDirectory, importModule),
    engineDocs: Object.fromEntries([...docs].map(([path, text]) => [path, sha256(text)])),
    variableLibraries: [...libraryIds].toSorted(),
  }
  return { contract, docs }
}

/** Library ids are the directory names under `crates/op-editor-core/libraries`. */
export async function builtInLibraryIds(root) {
  const entries = await readdir(join(root, 'crates/op-editor-core/libraries'), { withFileTypes: true })
  const ids = entries.filter(entry => entry.isDirectory()).map(entry => entry.name)
  if (ids.length === 0) throw new Error('No built-in variable library found')
  return ids
}

/** Writes `design-contract.json` and `engine-docs/*.md` into the staged runtime directory. */
export async function writeDesignContract(destination, built) {
  for (const [path, text] of built.docs) {
    await mkdir(join(destination, 'engine-docs'), { recursive: true })
    await writeFile(join(destination, path), text)
  }
  await writeFile(join(destination, 'design-contract.json'), `${JSON.stringify(built.contract, null, 2)}\n`)
  return built.contract
}

/** The real engine of a staged runtime. */
export async function openStagedEngine(destination) {
  const { EngineSession } = await import(pathToFileURL(join(destination, 'engine-session.mjs')).href)
  return new EngineSession({ version: '0.8.5', children: [] })
}

export async function readRuntimeVersions(root) {
  const metadata = JSON.parse(await readFile(join(root, 'packages/dsh-node-runtime/package.json'), 'utf8'))
  const host = await readFile(join(root, 'packages/dsh-node-runtime/node-host.mjs'), 'utf8')
  const mcp = /protocolVersion:\s*'([^']+)'/u.exec(host)?.[1]
  if (mcp === undefined) throw new Error('The MCP protocol version is not declared in node-host.mjs')
  return { runtime: metadata.version, mcpProtocol: mcp }
}
