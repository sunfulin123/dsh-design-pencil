import { createHash, randomUUID } from 'node:crypto'
import { open, readFile, rename, stat, unlink } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'

function normalizedSlug(name) {
  const normalized = name.normalize('NFKC').toLowerCase().trim().replace(/^\/synapse-design(?:\s+|$)/u, '')
  return normalized.replace(/[^\p{Letter}\p{Mark}\p{Number}]+/gu, '-').replace(/^-|-$/gu, '')
}

function businessSlug(name) {
  const slug = normalizedSlug(name)
  return slug.length <= 32 && /^[a-z][a-z0-9]*(?:-[a-z0-9]+){0,3}$/u.test(slug) ? slug : 'design'
}

function legacySlug(name) {
  return Array.from(normalizedSlug(name)).slice(0, 56).join('').replace(/-$/u, '') || 'design'
}

function taskFolder(kind, slug, taskId) {
  if (kind !== 'html-design' && kind !== 'op-design') throw new TypeError('Invalid design task kind')
  if (typeof taskId !== 'string' || taskId.length === 0) throw new TypeError('A generated design requires a task identity')
  const hash = createHash('sha256').update(taskId).digest('hex').slice(0, 12)
  return `${slug}-${hash}`
}

/**
 * Workspace-relative folder for a task's deliverables: the design, HTML sources, DESIGN.md and
 * handoff evidence. Derived from the business name and the immutable task identity.
 */
export function designTaskDirectory(kind, name, taskId) {
  return join('.synapse', kind, 'artifacts', taskFolder(kind, businessSlug(name), taskId))
}

/** Workspace-relative folder for the same task's temporary review data, which the host deletes after 72 hours. */
export function designTempDirectory(kind, name, taskId) {
  return join('.synapse', kind, 'temp', taskFolder(kind, businessSlug(name), taskId))
}

/** Validate a checkout-relative prototype binding using files authorized by the host. */
export async function recognizeHtmlPrototype(directory, isFile) {
  if (!/^\.synapse\/html-design\/(?:artifacts|tasks)\/[^/]+$/u.test(directory)) {
    throw new Error('Select a prototype source folder in this checkout’s .synapse/html-design directory')
  }
  if (!await isFile('DESIGN.md')) throw new Error('The existing prototype must contain DESIGN.md')
  if (await isFile('standalone/index.html')) return 'standalone'
  if (await isFile('project/talkdesk-prototype.json')) return 'cobalt-workspace'
  if (await isFile('index.html')) return 'html'
  throw new Error('The existing prototype must contain its HTML source or Cobalt project')
}

/** Folder an earlier release used for the same task; read only to continue a task created there. */
export function legacyDesignTaskDirectory(kind, name, taskId) {
  return join('.synapse', kind, 'tasks', taskFolder(kind, legacySlug(name), taskId))
}

/** Prior artifacts/temp pair, when its old slug differs. Only reuse it if the artifacts folder exists. */
export function legacyDesignArtifactDirectories(kind, name, taskId) {
  const prior = legacySlug(name)
  if (prior === businessSlug(name)) return undefined
  const folder = taskFolder(kind, prior, taskId)
  return {
    taskDirectory: join('.synapse', kind, 'artifacts', folder),
    temporaryDirectory: join('.synapse', kind, 'temp', folder),
  }
}

/** Place a new OP in its task directory. Use literal paths for existing files. */
export function generatedOpPath(name, taskId) {
  const title = /\.op$/iu.test(name) ? basename(name).slice(0, -3) : name
  return join(designTaskDirectory('op-design', title, taskId), `${businessSlug(title)}.op`)
}

export async function readDocumentFile(sourcePath) {
  try {
    return await readFile(sourcePath)
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

export async function writeDocumentFile(sourcePath, document, expectedContents) {
  let mode = 0o600
  try {
    const current = await stat(sourcePath)
    if (!current.isFile()) throw new Error('The bound document is not a regular file')
    mode = current.mode & 0o777
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  const temporaryPath = join(dirname(sourcePath), `.${basename(sourcePath)}.${randomUUID()}.tmp`)
  const handle = await open(temporaryPath, 'wx', mode)
  const contents = Buffer.from(`${JSON.stringify(document, null, 2)}\n`)
  try {
    await handle.writeFile(contents)
    await handle.sync()
    await handle.close()
    const current = await readDocumentFile(sourcePath)
    if (!(current === null && expectedContents === null) && !(current && expectedContents && current.equals(expectedContents))) {
      const error = new Error('The bound document changed on disk')
      error.code = 'file-conflict'
      throw error
    }
    await rename(temporaryPath, sourcePath)
    return contents
  } finally {
    await handle.close()
    await unlink(temporaryPath).catch(error => {
      if (error.code !== 'ENOENT') throw error
    })
  }
}