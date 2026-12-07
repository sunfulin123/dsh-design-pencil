import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { prepareCommentEvidence, resolveLivePocEvidence } from './live-poc-evidence.mjs';

const root = '/fixture/temporary';
const review = { sourceDirectory: '/fixture/source', devUrl: 'http://localhost:4318/', sourceHash: 'current' };
const inputs = [{ path: '/fixture/source/DESIGN.md', sha256: 'current' }];
const byPath = new Map();

function capture(name, { screenshots = [], actions = [], sourceFiles = inputs, reviewedGrids, sessions, reviewedCells } = {}) {
  const path = root + '/' + name;
  byPath.set(path, {
    file: { path, sha256: name },
    bytes: Buffer.from(JSON.stringify({
      sourceTarget: review.sourceDirectory, mode: 'dev', status: 'ok', version: 1,
      devUrl: review.devUrl, sourceFiles, inspections: [{ findings: [] }], actions, screenshots, sessions, reviewedGrids, reviewedCells,
    })),
  });
  return path;
}

function shot(session) {
  return { path: session + '.png', sha256: 'image', session, width: 1440, height: 900, fullViewport: true,
    url: review.devUrl, workspaceView: { menu: {} } };
}

const readers = {
  readCapture: async path => byPath.get(path),
  readShot: async path => ({ path, width: 1440, height: 900, sha256: 'image' }),
  fingerprint: (_root, files) => files[0]?.sha256,
};

test('reuse named captures and request only absent actions and grid proof', async () => {
  const images = capture('images', { screenshots: [shot('Users'), shot('Settings')] });
  const stale = capture('stale', { sourceFiles: [{ ...inputs[0], sha256: 'old' }],
    actions: [{ label: 'Open details', kind: 'verifiable', screen: 'Users' }] });
  const input = { review, root, screens: [{ name: 'Users', actions: ['Open details'] }, { name: 'Settings' }],
    canvasWidth: 1440, workspace: true };
  const partial = await resolveLivePocEvidence({ ...input, paths: [stale, images] }, readers);
  assert.deepEqual(partial.missing, []);
  assert.deepEqual(partial.missingActions, [{ screen: 'Users', label: 'Open details' }]);
  assert.equal(partial.needsGrid, true);

  const added = capture('actions', { actions: [{ label: 'Open details', kind: 'verifiable', session: 'Users' }],
    reviewedGrids: [
      { session: 'Settings', width: 1440, cells: [] },
      { session: 'Users', width: 1440, cells: [{ key: 'a', detail: 'A19' }, { key: 'b', detail: 'B27' }] },
    ] });
  const complete = await resolveLivePocEvidence({ ...input, paths: [added, images] }, readers);
  assert.deepEqual(complete.missingActions, []);
  assert.equal(complete.needsGrid, false);
  assert.equal(complete.selected.length, 2);
  assert.deepEqual(complete.reviewedCells, [{ key: 'a', state: 0, detail: 'A19', screen: 'Users' }, { key: 'b', state: 1, detail: 'B27', screen: 'Users' }]);
});

test('viewport aliases reuse only evidence for the corresponding plan and size', async () => {
  const captures = capture('widths', {
    sessions: [{ name: 'Users-1440', width: 1440 }, { name: 'Settings-1440', width: 1440 }],
    screenshots: [shot('Users-1440'), shot('Settings-1440'), { ...shot('Review-1440'), screen: 'Unplanned' }],
    actions: [{ label: 'Open details', kind: 'verifiable', session: 'Users-1440' }],
  });
  const input = { review, root, paths: [captures], canvasWidth: 1440, screens: [
    { name: 'Users', actions: ['Open details'] }, { name: 'Settings' },
  ] };
  const reused = await resolveLivePocEvidence(input, readers);
  assert.deepEqual(reused.selected.map(item => item.file.screen), ['Users', 'Settings']);
  assert.deepEqual(reused.missingActions, []);
  assert.deepEqual(reused.missing, []);
  const narrow = await resolveLivePocEvidence({ ...input, canvasWidth: 390 }, readers);
  assert.deepEqual(narrow.missing.map(item => item.screen), ['Users', 'Settings']);
});

test('partial and empty grid captures preserve useful details and request only uninspected screens', async () => {
  const older = capture('old-users-grid', { reviewedGrids: [
    { session: 'Users-1440', width: 1440, cells: [{ key: 'row', detail: 'Users: 19' }] },
  ] });
  const blank = capture('new-users-grid', { reviewedGrids: [{ session: 'Users', width: 1440, cells: [] }] });
  const overview = capture('new-overview-grid', { reviewedGrids: [{ session: 'Overview', width: 1440, cells: [] }], reviewedCells: [] });
  const input = { review, root, canvasWidth: 1440, workspace: true, screens: [{ name: 'Overview' }, { name: 'Users' }] };
  const partial = await resolveLivePocEvidence({ ...input, paths: [overview] }, readers);
  assert.deepEqual(partial.missingGridScreens, ['Users']);
  const complete = await resolveLivePocEvidence({ ...input, paths: [overview, blank, older] }, readers);
  assert.equal(complete.needsGrid, false);
  assert.deepEqual(complete.reviewedCells, [{ key: 'row', detail: 'Users: 19', state: 0, screen: 'Users' }]);
});

test('a revision reuses only sessions with observed unchanged resources', async () => {
  const users = '/fixture/source/project/src/users.tsx';
  const settings = '/fixture/source/project/src/settings.tsx';
  const shared = '/fixture/source/project/src/shared.css';
  const old = [users, settings, shared].map(path => ({ path, sha256: 'old' }));
  const capturePath = capture('previous-source', {
    sourceFiles: old,
    sessions: [
      { name: 'Users', sourceResources: [users, shared] },
      { name: 'Settings', sourceResources: [settings, shared] },
      { name: 'Report' },
    ],
    screenshots: ['Users', 'Settings', 'Report'].map(shot),
    actions: ['Users', 'Settings'].map(session => ({ session, label: 'Open details', kind: 'verifiable' })),
    reviewedGrids: ['Users', 'Settings'].map(session => ({ session, cells: [] })),
  });
  const input = { review, root, paths: [capturePath], canvasWidth: 1440, workspace: true, screens: [
    { name: 'Users', actions: ['Open details'] }, { name: 'Settings', actions: ['Open details'] }, { name: 'Report' },
  ] };
  const relativeRevision = async (changed, extra = []) => resolveLivePocEvidence(input, {
    ...readers, fingerprint: (_root, files) => files.some(file => file.sha256 === 'current') ? 'current' : 'old',
    readSources: async () => [...old.map(file => changed.includes(file.path) ? { ...file, sha256: 'current' } : file), ...extra],
  });
  const partial = await relativeRevision([users]);
  assert.deepEqual(partial.selected.map(item => item.file.screen), ['Settings']);
  assert.deepEqual(partial.missing.map(item => item.screen), ['Users', 'Report']);
  assert.deepEqual(partial.missingActions, [{ screen: 'Users', label: 'Open details' }]);
  assert.deepEqual(partial.missingGridScreens, ['Users', 'Report']);
  assert.deepEqual((await relativeRevision([shared])).selected, []);
  assert.deepEqual((await relativeRevision([users], [{ path: '/fixture/source/project/vite.config.ts', sha256: 'added' }])).selected, []);
});

test('a confirmed Comment supplies a compact task-bound reference at its observed width', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'comment-capture-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const evidenceId = 'f8e0f26a-49bd-4d9f-8af0-357598ac839f';
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j1B8AAAAASUVORK5CYII=';
  let sourceHash = review.sourceHash;
  const confirm = await prepareCommentEvidence({
    root: directory, sourceDirectory: review.sourceDirectory, devUrl: review.devUrl, url: review.devUrl,
  }, async () => sourceHash);
  const evidence = { evidenceId, summary: 'Observed the changed filter', scope: { tool: 'browser_screenshot', surfaceId: 'tab-1' } };
  const screenshot = { png, url: review.devUrl, width: 1, height: 1, viewportOnly: true,
    viewport: { width: 1, height: 1 }, capturedAt: new Date().toISOString() };
  const path = join(directory, 'review', 'dev', 'comment-' + evidenceId, 'capture.json');
  sourceHash = 'changed before confirmation';
  await confirm(evidence, screenshot);
  await assert.rejects(readFile(path), { code: 'ENOENT' });
  sourceHash = review.sourceHash;
  await confirm(evidence, screenshot);
  const bytes = await readFile(path);
  const input = { review, root: directory, paths: [path], canvasWidth: 1440, workspace: false,
    screens: [{ name: 'Users', states: ['Details'] }] };
  const commentReaders = { ...readers, readCapture: async () => ({ file: { path, sha256: 'ref' }, bytes }) };
  const result = await resolveLivePocEvidence(input, commentReaders);
  assert.deepEqual(result.commentEvidence, [{
    evidenceId, summary: 'Observed the changed filter',
    scope: { tool: 'browser_screenshot', surfaceId: 'tab-1', route: '/', viewport: { width: 1, height: 1 } },
  }]);
  assert.equal(result.selected.length, 0);
  assert.equal(result.missing.length, 2);
  const stale = await resolveLivePocEvidence({ ...input, review: { ...review, sourceHash: 'later' } }, commentReaders);
  assert.deepEqual(stale.commentEvidence, []);
});
