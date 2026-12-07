/** The HTML POC Skill loads references only through its condition table and never installs packages from a shell. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { checkEvidenceLedger } from '../../crates/op-ai-skills/skills/synapse-design-html/scripts/verify-evidence.mjs'
import { PROTOTYPE_TOOL_TEXT } from './prototype-authoring.mjs'
import { entrySkill, constructionInstructions, handoffInstructions, HTML_POC_BROWSER_GUIDANCE, STANDALONE_HANDOFF } from './design-stage-text.mjs'
import { readGuide } from './guide-text.test-helper.mjs'

const skillRoot = new URL('../../crates/op-ai-skills/skills/synapse-design-html/', import.meta.url)
// The Cobalt package exports its skill references into the same `references/` folder at staging.
const cobaltSkillRoot = new URL('../talkdesk-cobalt/skill/', import.meta.url)
const VAGUE = [/when relevant/i, /if relevant/i, /only if needed/i, /as needed/i, /if helpful/i, /where appropriate/i, /optional supporting/i]

async function skill() {
  return readFile(new URL('SKILL.md', skillRoot), 'utf8')
}

/** Parse the `## Reference Loading` table into rows of {row, condition, stage, files}. */
export function loadingTable(text) {
  const start = text.indexOf('## Reference Loading')
  assert.ok(start >= 0, 'SKILL.md has a Reference Loading section')
  const section = text.slice(start, text.indexOf('\n## ', start + 1))
  return section.split('\n').filter(line => /^\| `[a-z-]+` \|/u.test(line)).map(line => {
    const [row, condition, stage, read] = line.split('|').slice(1, -1).map(cell => cell.trim())
    return { row: row.replaceAll('`', ''), condition, stage, files: [...read.matchAll(/`(references\/[^`]+)`/gu)].map(match => match[1]) }
  })
}

async function exists(path) {
  const found = await Promise.all([skillRoot, cobaltSkillRoot].map(root => access(new URL(path, root)).then(() => true, () => false)))
  return found.includes(true)
}

test('every loading-table row names an observable condition, a stage and existing files', async () => {
  const rows = loadingTable(await skill())
  assert.ok(rows.length >= 8, `${rows.length} rows`)
  assert.equal(new Set(rows.map(row => row.row)).size, rows.length, 'row ids are unique')
  for (const row of rows) {
    assert.ok(row.stage.split(', ').every(stage => ['B', 'build', 'D'].includes(stage)), `${row.row} stage ${row.stage}`)
    assert.ok(row.condition.length > 0, `${row.row} has a condition`)
    for (const pattern of VAGUE) assert.doesNotMatch(row.condition, pattern, `${row.row} condition`)
    assert.ok(row.files.length > 0, `${row.row} reads at least one file`)
  }
  const files = rows.flatMap(row => row.files.map(file => ({ row: row.row, file })))
  const present = await Promise.all(files.map(item => exists(item.file)))
  files.forEach((item, index) => assert.ok(present[index], `${item.row}: ${item.file} exists`))
  for (const always of ['judgement', 'poc-review']) {
    assert.equal(rows.find(row => row.row === always)?.condition, 'always', always)
  }
})

test('Workspace JSX guidance is a conditional detail and stays out of other stage payloads', async () => {
  const html = await skill()
  const cobalt = loadingTable(html).find(row => row.row === 'cobalt')
  assert.equal(cobalt.stage, 'build, D')
  assert.match(cobalt.condition, /talkdesk-cobalt.*business JSX edit/)
  assert.match(cobalt.condition, /without an earlier read/)
  assert.match(html, /Read matching files once per task and reuse them in later stages and revisions/)
  assert.match(html, /If the receipt supplies `prototype\.designMd`, read the prepared file/)
  assert.match(html, /before writing Cobalt business UI, read the bound DESIGN/i)
  assert.match(html, /bounded query and `--id <id> --paths-only`/)
  assert.match(html, /recipe contract and relevant project-local implementation, the official component APIs.*the APIs and copied source of its Extensions/)
  assert.match(html, /Resolve planned official imports in one `--packages <pkg,pkg>` call/)
  assert.match(html, /a failed read leaves that API unresolved/)
  assert.match(html, /During review, reuse the sections already read and open only missing or changed material/)
  const summaryUrl = new URL(cobalt.files[0], cobaltSkillRoot)
  const summary = await readFile(summaryUrl, 'utf8')
  assert.match(summary, /After live acceptance and separate export approval, run final review/)
  const trigger = summary.match(/When about to write or revise Workspace business JSX, read \[.*?\]\(([^)]+)\) once/)
  assert.ok(trigger, 'the stage summary links the guide on business JSX authoring')
  const guidance = await readFile(new URL(trigger[1], summaryUrl), 'utf8')
  for (const mapping of [
    /`Box`.*`Flex`.*as="main".*as="section".*as="header"/,
    /`h1`.*`p`.*`Heading`.*`Text`/,
    /`table`.*`Table`.*BasicTable/,
    /`button`.*`Button`/,
    /`select`.*`select multiple`.*`Dropdown`.*`MultiDropdown`/,
    /gap="1" padding=\{4\}.*4px gap and 16px padding/,
    /import \{ useTheme \} from '@talkdesk\/cobalt-react-theme-provider'/,
  ]) assert.match(guidance, mapping)
  assert.match(guidance, /interaction-review\.md/)
  const design = await readFile(new URL('../design-data/styles/talkdesk-cobalt/DESIGN.md', import.meta.url), 'utf8')
  for (const payload of [entrySkill('test'), design, html, summary, handoffInstructions, constructionInstructions(true)]) {
    assert.doesNotMatch(payload, /interaction-review\.md|forms-and-validation\.md|gap="1" padding=\{4\}|@talkdesk\/cobalt-react-theme-provider.*const theme = useTheme/)
  }
})

test('review and revisions use one planned Preview pass after source work', async () => {
  const html = await skill()
  assert.match(html, /Before any review browser call, inspect the current source and supplied evidence/)
  assert.match(html, /group the unresolved checks by page, region and state/)
  assert.match(html, /When the supplied evidence is enough, make zero browser calls before finishing the edits/)
  assert.match(html, /Finish the full batch, run source checks and wait for hot updates to settle/)
  assert.match(html, /Run one focused retest on the existing Preview tab/)
  assert.match(html, /Reference current evidence by ID or path/)
  assert.match(HTML_POC_BROWSER_GUIDANCE, /Follow the Stage D review and retest sequence/)
  assert.match(HTML_POC_BROWSER_GUIDANCE, /preview_review_batch.*changed files.*Comment numbers.*confirmEvidenceId/)
  const reviewIndex = await readFile(new URL('references/review/_index.md', skillRoot), 'utf8')
  assert.match(reviewIndex, /Existing Preview evidence and its tab are shared across review guides/)
  const browserGuide = await readFile(new URL('references/poc-review/04-review-the-visible-page-with-browser-use.md', skillRoot), 'utf8')
  assert.match(browserGuide, /Reuse the existing Preview tab and current captures/)
})

test('reference paths appear only in the loading table and the Skill has no vague loading words', async () => {
  const text = await skill()
  const start = text.indexOf('## Reference Loading')
  const end = text.indexOf('\n## ', start + 1)
  const outside = text.slice(0, start) + text.slice(end)
  assert.deepEqual([...outside.matchAll(/references\/[\w./-]+\.md/gu)].map(match => match[0]), [])
  for (const pattern of VAGUE) assert.doesNotMatch(text, pattern)
})

test('the Skill, review guide and prototype tool forbid shell package installs', async () => {
  const shellBan = /never run `?pnpm`?, `?npm`? or `?yarn`? `?install`?\/`?add`?\/`?i`? in a shell/i
  assert.match(await skill(), shellBan)
  assert.match(await readGuide(new URL('references/poc-review.md', skillRoot)), shellBan)
  assert.match(PROTOTYPE_TOOL_TEXT.description, shellBan)
  assert.match(PROTOTYPE_TOOL_TEXT.description, /\.pnpm-store/)
  for (const pattern of VAGUE) assert.doesNotMatch(PROTOTYPE_TOOL_TEXT.description, pattern)
})

test('the evidence ledger accepts an optional contextSelection and rejects a malformed one', () => {
  const base = { targetViewports: [], renderedEvidence: [] }
  const contextErrors = report => checkEvidenceLedger({ ...base, ...report }, '/nonexistent').filter(error => error.startsWith('contextSelection'))
  assert.deepEqual(contextErrors({}), [], 'older ledgers omit it')
  assert.deepEqual(contextErrors({ contextSelection: [{ row: 'judgement', stage: 'B', files: ['references/judgement.md'] }] }), [])
  for (const contextSelection of [{}, [{ row: 'judgement', stage: 'A', files: [] }], [{ row: '', stage: 'B', files: [] }], [{ row: 'forms', stage: 'C' }]]) {
    assert.equal(contextErrors({ contextSelection }).length, 1, JSON.stringify(contextSelection))
  }
})

/** Bytes the model must read on the normal path: SKILL.md plus every unconditional row and the style row. */
async function forcedReadBytes(styleRow) {
  const text = await skill()
  const rows = loadingTable(text)
  const files = rows.filter(row => row.condition === 'always' || row.row === styleRow).flatMap(row => row.files)
  // Each file lives in exactly one source; the other read fails and counts zero.
  const sizes = await Promise.all(files.flatMap(file => [skillRoot, cobaltSkillRoot]
    .map(root => readFile(new URL(file, root)).then(bytes => bytes.byteLength, () => 0))))
  return { bytes: Buffer.byteLength(text) + sizes.reduce((sum, size) => sum + size, 0), files }
}

test('forced reads stay within 24 KiB for ordinary HTML and 32 KiB for Cobalt', async () => {
  const html = await forcedReadBytes('html-review')
  const cobalt = await forcedReadBytes('cobalt')
  assert.ok(html.bytes <= 24 * 1024, `ordinary HTML forced read is ${html.bytes} bytes: ${html.files.join(', ')}`)
  assert.ok(cobalt.bytes <= 32 * 1024, `Cobalt forced read is ${cobalt.bytes} bytes: ${cobalt.files.join(', ')}`)
  const pageRules = await readFile(new URL('references/cobalt-workspace/page-authoring.md', cobaltSkillRoot))
  const behavior = await readFile(new URL('references/cobalt-workspace/interaction-review.md', cobaltSkillRoot))
  const hostGuidance = Buffer.byteLength(HTML_POC_BROWSER_GUIDANCE + '\n\n' + STANDALONE_HANDOFF)
  assert.ok(cobalt.bytes + pageRules.byteLength + behavior.byteLength + hostGuidance <= 32 * 1024,
    'Workspace authoring including its page rules and appended runtime guidance fits the stage budget')
  for (const file of [...html.files, ...cobalt.files]) assert.match(file, /summary\.md$/u, `${file} is a stage summary`)
})

test('every stage summary links existing section files and its full guide', async () => {
  const summaries = [
    [skillRoot, 'references/judgement-summary.md'], [skillRoot, 'references/direction/surface-modes-summary.md'],
    [skillRoot, 'references/poc-review/summary.md'], [skillRoot, 'references/html-review/summary.md'],
    [cobaltSkillRoot, 'references/cobalt-workspace/summary.md'],
  ]
  await Promise.all(summaries.map(async ([root, path]) => {
    const url = new URL(path, root)
    const links = [...(await readFile(url, 'utf8')).matchAll(/\]\(([^)#]+\.md)\)/gu)].map(match => match[1])
    assert.ok(links.length >= 1, `${path} links its guide`)
    await Promise.all(links.map(link => access(new URL(link, url)).catch(() => { throw new Error(`${path} links missing ${link}`) })))
  }))
})
