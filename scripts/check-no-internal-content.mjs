#!/usr/bin/env node
/**
 * Rejects Talkdesk-internal content in tracked files.
 *
 * The public engine must not carry the Cobalt documentation export, the HTML skill, the review library,
 * prototype generation, the Workspace shell template, the design skill and its guidance sections, or the
 * design gates and model-text modules: those belong to the private Synapse Studio repository. Two rules apply
 * to every tracked file outside an allowlist:
 *   1. path rules: a tracked path that names removed content;
 *   2. content rules: a marker only internal material contains (a private registry, a private npm scope).
 *
 * The allowlist lists class B content that stays public until its own task moves it: the Talkdesk Cobalt
 * variable library and design style, and development notes, which record history.
 *
 *   node scripts/check-no-internal-content.mjs        check the tracked files of this checkout
 *   node scripts/check-no-internal-content.mjs --dir <path>   check a directory, for example a staged runtime
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const PATH_RULES = [
  { id: 'cobalt-export', pattern: /(?:^|\/)packages\/talkdesk-cobalt(?:\/|$)/u, why: 'the Cobalt documentation export' },
  { id: 'html-review', pattern: /(?:^|\/)packages\/html-prototype-review(?:\/|$)/u, why: 'the HTML review library' },
  { id: 'html-skill', pattern: /(?:^|\/)skills\/synapse-design-html(?:\/|$)/u, why: 'the HTML design skill' },
  { id: 'design-skill', pattern: /(?:^|\/)skills\/synapse-design(?:\/|$)|(?:^|\/)wasm\/design-skill\.md$/u, why: 'the design skill and its guidance sections' },
  {
    id: 'gates-and-text',
    pattern: /(?:^|\/)(?:draft-review-gate|draft-review-checks|draft-quality-gate|draft-canvas-contract|design-discovery-gate|poc-evidence-validator|design-workflow-text|design-tool-text|design-stage-text)\.mjs$/u,
    why: 'a design gate or model-text module',
  },
  { id: 'prototype-generation', pattern: /(?:^|\/)prototype-(?:authoring|process|standalone)\.mjs$/u, why: 'prototype generation' },
  { id: 'workspace-shell', pattern: /(?:^|\/)workspace-(?:template|card|capture|view|board-cli)(?:\.mjs|\/|$)/u, why: 'the Workspace shell template' },
]

const CONTENT_RULES = [
  { id: 'private-registry', pattern: /hub\.talkdeskapp\.com/u, why: 'the internal package registry' },
  { id: 'private-scope', pattern: /@talkdesk\/(?:cobalt|atlas)/u, why: 'a private npm scope' },
  { id: 'private-repository', pattern: /Talkdesk\/(?:cobalt-docs|atlas)\b/u, why: 'a private source repository' },
]

/** Class B content that stays public for now. Each entry names why, so removing the reason removes the entry. */
export const ALLOWLIST = [
  { prefix: 'crates/op-editor-core/libraries/talkdesk-cobalt/', why: 'class B: the Cobalt variable library (task R5 moves it)' },
  { prefix: 'packages/design-data/styles/talkdesk-cobalt/', why: 'class B: the Talkdesk Cobalt design style (task R5 moves it)' },
  { prefix: 'docs/notes/', why: 'development notes record history' },
  { prefix: 'scripts/check-no-internal-content', why: 'this check names the patterns it rejects' },
]

const allowed = path => ALLOWLIST.some(entry => path.startsWith(entry.prefix))
const BINARY = /\.(?:png|jpe?g|gif|webp|ico|icns|wasm|ttf|otf|woff2?|zip|gz|pdf|op)$/iu

/** Findings for one file: every path rule and, for text files, every content rule that matches. */
export function inspectFile(path, read) {
  if (allowed(path)) return []
  const findings = PATH_RULES.filter(rule => rule.pattern.test(path)).map(rule => ({ path, rule: rule.id, why: rule.why }))
  if (BINARY.test(path)) return findings
  let text
  try {
    text = read(path)
  } catch {
    return findings
  }
  if (text.includes('\0')) return findings
  for (const rule of CONTENT_RULES) if (rule.pattern.test(text)) findings.push({ path, rule: rule.id, why: rule.why })
  return findings
}

export function checkFiles(paths, read) {
  return paths.flatMap(path => inspectFile(path, read))
}

function trackedFiles(root) {
  return execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean)
}

function directoryFiles(root, directory = root) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return directoryFiles(root, path)
    return entry.isFile() ? [relative(root, path).split(sep).join('/')] : []
  })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dirIndex = process.argv.indexOf('--dir')
  const root = dirIndex === -1 ? resolve(dirname(fileURLToPath(import.meta.url)), '..') : resolve(process.argv[dirIndex + 1] ?? '')
  const paths = dirIndex === -1 ? trackedFiles(root) : directoryFiles(root)
  const findings = checkFiles(paths.filter(path => { try { return statSync(join(root, path)).isFile() } catch { return false } }), path => readFileSync(join(root, path), 'utf8'))
  if (findings.length > 0) {
    for (const finding of findings) console.error(`internal-content: ${finding.path}: ${finding.why} (${finding.rule})`)
    console.error(`${findings.length} finding(s). Talkdesk-internal content belongs to the private Synapse Studio repository.`)
    process.exit(1)
  }
  console.log(`internal-content check passed (${paths.length} files)`)
}
