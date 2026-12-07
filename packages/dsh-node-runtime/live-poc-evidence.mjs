/** Match source-bound live captures to the screens and interactions needed by an editable canvas. */
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { lstat, mkdir, rename, writeFile } from 'node:fs/promises';

function within(root, path) {
  const rel = relative(root, path);
  return Boolean(rel) && !isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep);
}

function validCapture(capture, review) {
  return capture.mode === 'dev' && capture.version === 1 && capture.status === 'ok'
    && capture.sourceTarget === review.sourceDirectory
    && (!capture.devUrl || capture.devUrl === review.devUrl)
    && Array.isArray(capture.sourceFiles) && capture.sourceFiles.every(file =>
      typeof file?.path === 'string' && within(review.sourceDirectory, file.path))
    && capture.inspections?.length > 0
    && !capture.inspections.some(inspection => inspection.findings.some(finding => ['P0', 'P1'].includes(finding.severity)));
}

async function currentSessions(capture, review, { fingerprint, readSources }) {
  if (fingerprint(review.sourceDirectory, capture.sourceFiles) === review.sourceHash) return () => true;
  if (!readSources || !capture.devUrl || !capture.sessions?.some(session => session.sourceResources)) return () => false;
  const sources = await readSources();
  if (fingerprint(review.sourceDirectory, sources) !== review.sourceHash) return () => false;
  const delivery = resolve(review.sourceDirectory, 'project/delivery');
  const before = new Map(capture.sourceFiles.filter(file => !within(delivery, file.path))
    .map(file => [file.path, file.sha256]));
  const after = new Map(sources.map(file => [file.path, file.sha256]));
  const paths = [...new Set([...before.keys(), ...after.keys()])];
  const changed = paths.filter(path => before.get(path) !== after.get(path));
  const observed = new Set(capture.sessions.flatMap(session => session.sourceResources ?? []));
  // Unknown or shared inputs keep the whole capture source-bound. A resource must
  // have been observed in another session before its absence can qualify a session.
  if (!changed.length || changed.some(path => !before.has(path) || !after.has(path) || !observed.has(path))) {
    return () => false;
  }
  const scopes = new Map(capture.sessions.filter(session => !session.sourceResourcesIncomplete)
    .map(session => [session.name, session.sourceResources]));
  return name => {
    const resources = scopes.get(name);
    return Array.isArray(resources) && resources.length > 0 && changed.every(path => !resources.includes(path));
  };
}

/** Record only the observation the Comment reviewer confirmed, using task-owned temp storage. */
export async function prepareCommentEvidence(binding, fingerprint) {
  const sourceHash = await fingerprint();
  return async (evidence, screenshot) => {
    if (await fingerprint() === sourceHash) {
      await recordCommentEvidence({ ...binding, sourceHash, evidence, screenshot });
    }
  };
}

export async function recordCommentEvidence({ root, sourceDirectory, sourceHash, devUrl, url, evidence, screenshot }) {
  if (!/^[0-9a-f-]{36}$/iu.test(evidence.evidenceId) || URL.parse(url)?.origin !== new URL(devUrl).origin) return;
  const directory = resolve(root, 'review', 'dev', `comment-${evidence.evidenceId}`);
  await mkdir(root, { recursive: true });
  for (const parent of [resolve(root, 'review'), resolve(root, 'review', 'dev')]) {
    await mkdir(parent).catch(error => { if (error.code !== 'EEXIST') throw error; });
    if (!(await lstat(parent)).isDirectory()) throw new Error('Comment evidence requires a task-owned review directory.');
  }
  await mkdir(directory);
  const capture = {
    version: 1, mode: 'dev', kind: 'comment', devUrl, sourceTarget: sourceDirectory, sourceHash,
    observation: { ...evidence, scope: { ...evidence.scope, route: new URL(url).pathname } },
  };
  if (screenshot?.url === url) {
    const { png, viewport, viewportOnly, width, height, capturedAt } = screenshot;
    const bytes = Buffer.from(png, 'base64');
    if (bytes.length <= 20 * 1024 * 1024 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
      && bytes.length >= 24 && bytes.readUInt32BE(16) === width && bytes.readUInt32BE(20) === height) {
      const path = resolve(directory, 'observation.png');
      await writeFile(path, bytes, { mode: 0o600 });
      capture.observation.scope.viewport = viewport;
      capture.screenshot = { path, width, height, viewport, viewportOnly, url, capturedAt,
        sha256: createHash('sha256').update(bytes).digest('hex') };
    }
  }
  const manifest = resolve(directory, 'capture.json');
  await writeFile(manifest + '.tmp', JSON.stringify(capture) + '\n', { mode: 0o600 });
  await rename(manifest + '.tmp', manifest);
}

function plannedScreen(screens, screen, session, width) {
  const label = (screen ?? session)?.toLowerCase();
  const find = name => screens.find(item => item.name.toLowerCase() === name)?.name;
  const suffix = '-' + width;
  return find(label) ?? (!screen && label?.endsWith(suffix) ? find(label.slice(0, -suffix.length)) : undefined)
    ?? (!screen && screens.length === 1 ? screens[0].name : undefined);
}

function eligibleShot(shot, { review, screens, root }, capture) {
  const url = URL.parse(shot.url);
  const base = new URL(review.devUrl);
  if (url?.origin !== base.origin || (!capture.devUrl && url.href !== base.href)) return;
  const screen = plannedScreen(screens, shot.screen, shot.session, shot.width);
  if (!screen) return;
  const path = resolve(root, shot.path);
  if (within(root, path)) return { path, screen };
}

async function readCaptureShots(capture, input, readShot, isCurrent) {
  const shots = [];
  for (const shot of capture.screenshots) {
    if (!isCurrent(shot.session)) continue;
    const target = eligibleShot(shot, input, capture);
    if (!target) continue;
    const file = await readShot(target.path);
    if (file?.sha256 === shot.sha256 && file.width === shot.width && file.height === shot.height) {
      shots.push({ file: { ...file, screen: target.screen, state: shot.state, viewport: shot.width }, capture: shot });
    }
  }
  return shots;
}

function actionKey(screen, label) {
  return JSON.stringify([screen, label.toLowerCase()]);
}

async function readLiveCapture(path, input, readers) {
  const { readCapture, readShot } = readers;
  try {
    const read = await readCapture(path);
    if (!read) return;
    const { file, bytes } = read;
    if (input.recorded && !input.recorded.some(item => item.path === file.path && item.sha256 === file.sha256)) return;
    const capture = JSON.parse(Buffer.from(bytes).toString('utf8'));
    if (capture.kind === 'comment') {
      const { review, root, screens, canvasWidth } = input;
      if (capture.version !== 1 || capture.sourceTarget !== review.sourceDirectory ||
        capture.devUrl !== review.devUrl || capture.sourceHash !== review.sourceHash || !capture.observation?.evidenceId) return;
      const shots = [];
      const shot = capture.screenshot;
      // A Comment confirms its observed region. Only an unambiguous base screen
      // at the exact viewport can also supply a canvas screenshot.
      if (shot?.viewportOnly && screens.length === 1 && !screens[0].states?.length && !screens[0].actions?.length
        && shot.url === review.devUrl && shot.viewport?.width === canvasWidth && shot.width === canvasWidth
        && shot.viewport.height === shot.height && within(root, shot.path)) {
        const image = await readShot(shot.path);
        if (image?.sha256 === shot.sha256 && image.width === shot.width && image.height === shot.height) {
          shots.push({ file: { ...image, screen: screens[0].name, viewport: canvasWidth },
            capture: { ...shot, fullViewport: true } });
        }
      }
      return { file, comment: capture.observation, actions: [], grids: [], shots };
    }
    if (!validCapture(capture, input.review)) return;
    const isCurrent = await currentSessions(capture, input.review, readers);
    const actions = (capture.actions ?? []).flatMap(action => {
      if (!isCurrent(action.session)) return [];
      const width = capture.sessions?.find(session => session.name === action.session)?.width;
      const screen = plannedScreen(input.screens, action.screen, action.session, width);
      return screen && action.kind === 'verifiable' ? [{ label: action.label, kind: action.kind, screen }] : [];
    });
    const grids = (capture.reviewedGrids ?? []).flatMap(grid => {
      if (!isCurrent(grid.session)) return [];
      const screen = plannedScreen(input.screens, grid.screen, grid.session, grid.width);
      return screen && Array.isArray(grid.cells) ? [{ screen, cells: grid.cells }] : [];
    });
    return { file, actions, grids, shots: await readCaptureShots(capture, input, readShot, isCurrent) };
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }
}

function mergeLiveCapture({ shots, actions }, run) {
  let reused = false;
  for (const shot of run.shots) {
    const key = JSON.stringify([shot.file.screen, shot.file.state, shot.file.viewport, shot.capture.fullViewport === true]);
    const prior = shots.get(key);
    if (!prior || (shot.capture.workspaceView?.menu && !prior.capture.workspaceView?.menu)) {
      shots.set(key, shot);
      reused = true;
    }
  }
  for (const action of run.actions) {
    const key = actionKey(action.screen, action.label);
    if (!actions.has(key)) {
      actions.set(key, action);
      reused = true;
    }
  }
  return reused;
}

function shotCoverage(selected, { review, screens, canvasWidth, workspace }) {
  const covers = (screen, state) => selected.some(shot => shot.capture.fullViewport &&
    shot.file.screen === screen && (state === undefined || shot.file.state === state) && shot.file.viewport === canvasWidth);
  const missing = screens.flatMap(screen => {
    const base = covers(screen.name) ? [] : [{ screen: screen.name, viewport: canvasWidth }];
    const states = (screen.states ?? []).filter(state => !covers(screen.name, state));
    return [...base, ...states.map(state => ({ screen: screen.name, state, viewport: canvasWidth }))];
  });
  const shell = selected.find(shot => shot.capture.fullViewport && shot.file.viewport === canvasWidth && shot.capture.workspaceView?.menu);
  const workspaceReview = workspace && shell
    ? { entry: review.devUrl, width: canvasWidth, height: shell.capture.height, view: shell.capture.workspaceView }
    : undefined;
  return { missing, needsWorkspace: workspace && !workspaceReview, selected, workspaceReview };
}

function mergeGrids(grids, inspected) {
  let reused = false;
  for (const { screen, cells } of inspected) {
    const previous = grids.get(screen);
    if (previous === undefined || (!previous.length && cells.length)) {
      grids.set(screen, cells);
      reused = true;
    }
  }
  return reused;
}

function cellsForCanvas(grids) {
  const entries = [...grids].flatMap(([screen, cells]) => cells.map(cell => ({ ...cell, screen })));
  const counts = new Map();
  for (const { key } of entries) counts.set(key, (counts.get(key) ?? 0) + 1);
  const states = new Map();
  return entries.map(({ key, detail, screen }) => {
    if (!states.has(detail)) states.set(detail, states.size);
    return { key: counts.get(key) === 1 ? key : `${screen}:${key}`, state: states.get(detail), detail, screen };
  });
}

export async function resolveLivePocEvidence(input, readers) {
  const shots = new Map();
  const actions = new Map();
  const captures = [];
  const commentEvidence = [];
  const grids = new Map();
  for (const path of input.paths) {
    const run = await readLiveCapture(path, input, readers);
    if (!run) continue;
    if (run.comment) commentEvidence.push(run.comment);
    const reusedGrid = input.workspace && mergeGrids(grids, run.grids);
    const reused = mergeLiveCapture({ shots, actions }, run);
    if (reusedGrid || reused) captures.push(run.file);
  }
  const coverage = shotCoverage([...shots.values()], input);
  const missingActions = input.screens.flatMap(screen => (screen.actions ?? [])
    .filter(label => !actions.has(actionKey(screen.name, label)))
    .map(label => ({ screen: screen.name, label })));
  const missingGridScreens = input.workspace ? input.screens.filter(({ name }) => !grids.has(name)).map(({ name }) => name) : [];
  return { captures, ...coverage, commentEvidence, actions: [...actions.values()], missingActions,
    reviewedCells: input.workspace ? cellsForCanvas(grids) : undefined, needsGrid: missingGridScreens.length > 0, missingGridScreens };
}
