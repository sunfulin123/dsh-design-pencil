import assert from 'node:assert/strict'
import { basename } from 'node:path'
import test from 'node:test'

import { designTaskDirectory, designTempDirectory, generatedOpPath, legacyDesignArtifactDirectories, legacyDesignTaskDirectory, recognizeHtmlPrototype } from './document-file.mjs'

test('HTML and OP use the same slug and task hash inside their respective workspace roots', () => {
  const name = 'Coverage / Staffing Overview'
  assert.equal(designTaskDirectory('html-design', name, 'task-a'), '.synapse/html-design/artifacts/coverage-staffing-overview-37bbbbed5fd8')
  assert.equal(generatedOpPath(name, 'task-a'), '.synapse/op-design/artifacts/coverage-staffing-overview-37bbbbed5fd8/coverage-staffing-overview.op')
})

test('new output normalizes its basename, while the immutable task ID distinguishes duplicates', () => {
  const name = '/arbitrary/directory/Team Request.OP'
  assert.equal(generatedOpPath(name, 'task-a'), '.synapse/op-design/artifacts/team-request-37bbbbed5fd8/team-request.op')
  assert.equal(generatedOpPath(name, 'task-b'), '.synapse/op-design/artifacts/team-request-b977da3c7aa3/team-request.op')
  assert.equal(generatedOpPath(generatedOpPath(name, 'task-a'), 'task-a'), generatedOpPath(name, 'task-a'))
})

test('task directories handle multilingual, empty, and long business descriptions safely', () => {
  for (const brief of ['排班主管每天早上要看各技能组的人力覆盖', '日本語の HTML プレビュー', 'احتياجات الفريق', '4 个组，10 个时段', 'Please build an interactive staffing page for our review']) {
    const folder = 'design-37bbbbed5fd8'
    assert.equal(basename(designTaskDirectory('html-design', brief, 'task-a')), folder)
    assert.equal(basename(designTempDirectory('html-design', brief, 'task-a')), folder)
    assert.equal(generatedOpPath(brief, 'task-a'), `.synapse/op-design/artifacts/${folder}/design.op`)
  }
  assert.equal(basename(designTaskDirectory('html-design', '/synapse-design Staffing Coverage', 'task-a')), 'staffing-coverage-37bbbbed5fd8')
  assert.equal(basename(legacyDesignTaskDirectory('html-design', '/synapse-design 工单详情', 'task-a')), '工单详情-37bbbbed5fd8')
  assert.equal(generatedOpPath('...', 'task-a'), '.synapse/op-design/artifacts/design-37bbbbed5fd8/design.op')
  const long = basename(designTaskDirectory('html-design', '𐐀'.repeat(255), 'task-a'))
  assert.ok(Buffer.byteLength(long) <= 255)
  assert.throws(() => designTaskDirectory('../other', 'Coverage', 'task-a'), /design task kind/i)
  assert.throws(() => generatedOpPath('Coverage', ''), /task identity/i)
})

test('deliverables, temporary review data and the earlier task folder share one task folder name', () => {
  const name = 'Coverage / Staffing Overview'
  assert.equal(designTaskDirectory('op-design', name, 'task-a'), '.synapse/op-design/artifacts/coverage-staffing-overview-37bbbbed5fd8')
  assert.equal(designTempDirectory('html-design', name, 'task-a'), '.synapse/html-design/temp/coverage-staffing-overview-37bbbbed5fd8')
  assert.equal(legacyDesignTaskDirectory('html-design', name, 'task-a'), '.synapse/html-design/tasks/coverage-staffing-overview-37bbbbed5fd8')
  for (const derive of [designTempDirectory, legacyDesignTaskDirectory]) {
    assert.throws(() => derive('../other', name, 'task-a'), /design task kind/i)
    assert.throws(() => derive('html-design', name, ''), /task identity/i)
  }
})

test('only lookup uses the exact previous artifact and temporary folder names', () => {
  const name = '/synapse-design 工单详情'
  assert.deepEqual(legacyDesignArtifactDirectories('html-design', name, 'task-a'), {
    taskDirectory: '.synapse/html-design/artifacts/工单详情-37bbbbed5fd8',
    temporaryDirectory: '.synapse/html-design/temp/工单详情-37bbbbed5fd8',
  })
  assert.equal(legacyDesignArtifactDirectories('html-design', 'Team Request', 'task-a'), undefined)
})

test('recognizes tracked plain HTML, standalone and Cobalt source without delivery evidence', async () => {
  const directory = '.synapse/html-design/artifacts/example';
  const recognize = (file, path = directory) => recognizeHtmlPrototype(path, async name => ['DESIGN.md', file].includes(name));
  assert.equal(await recognize('index.html'), 'html');
  assert.equal(await recognize('standalone/index.html'), 'standalone');
  assert.equal(await recognize('project/talkdesk-prototype.json'), 'cobalt-workspace');
  await assert.rejects(recognize('preview.html'), /must contain its HTML source/);
  await assert.rejects(recognize('index.html', '../other/.synapse/html-design/artifacts/example'), /in this checkout/);
});
