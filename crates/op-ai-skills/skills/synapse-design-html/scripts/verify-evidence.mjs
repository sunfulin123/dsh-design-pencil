import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { collectEvidenceFiles } from './verify-source.mjs';

const CONTENT_STATES = ['loading', 'empty', 'error', 'partial', 'success', 'permission'];
const ACTION_KINDS = ['verifiable', 'visual-only', 'not-implemented'];

export function checkEvidenceLedger(report, reportDir) {
  const errors = [];
  const nonEmptyText = v => typeof v === 'string' && v.trim().length > 0;
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

  if (!isObj(report)) return ['Report must be a JSON object'];
  if (report.mode && report.mode !== 'final') errors.push('Development/history reports cannot be used for POC handoff');
  if (!nonEmptyText(report.contract)) errors.push('contract is required');

  const targets = Array.isArray(report.targetViewports) ? report.targetViewports : [];
  const renders = Array.isArray(report.renderedEvidence) ? report.renderedEvidence : [];
  if (!targets.length) errors.push('targetViewports must be a non-empty array');

  if (!Array.isArray(report.sourceFiles) || report.sourceFiles.length === 0) {
    errors.push('sourceFiles must contain the inspected source and its fingerprint');
  } else {
    for (const source of report.sourceFiles) {
      try {
        if (!nonEmptyText(source?.path) || !/^[a-f0-9]{64}$/.test(source?.sha256 || '')) throw new Error('missing fingerprint');
        const hash = createHash('sha256').update(fs.readFileSync(source.path)).digest('hex');
        if (hash !== source.sha256) errors.push(`Source changed since review: ${source.path}`);
      } catch { errors.push(`Source is missing or unreadable: ${source?.path || '(unknown)'}`); }
    }
  }

  if (!nonEmptyText(report.sourceTarget) || !reportDir) {
    errors.push('sourceTarget and report directory are required to verify the source inventory');
  } else {
    try {
      const current = collectEvidenceFiles(report.sourceTarget, reportDir).sort();
      const recorded = (report.sourceFiles || []).map(source => path.resolve(source.path)).sort();
      if (JSON.stringify(current) !== JSON.stringify(recorded)) errors.push('Source inventory changed since review');
    } catch (error) { errors.push(`Cannot verify source inventory: ${error.message}`); }
  }

  // `unverified` is an honest result: a check proves only what it covered, so
  // the ledger accepts it with a statement of what was not checked.
  const honestlyUnverified = item => isObj(item) && item.status === 'unverified' && nonEmptyText(item.uncovered);

  for (const vp of targets) {
    const match = renders.find(r => isObj(r) && String(r.viewport).trim().toLowerCase() === String(vp).trim().toLowerCase());
    if (!match) {
      errors.push(`renderedEvidence is missing target viewport ${vp}`);
    } else if (honestlyUnverified(match)) {
      continue;
    } else if (match.status !== 'captured' || !nonEmptyText(match.artifact)) {
      errors.push(`renderedEvidence for ${vp} must name a captured artifact or status="unverified" + uncovered`);
    } else if (reportDir) {
      const fullArtifact = path.resolve(reportDir, match.artifact);
      if (!fs.existsSync(fullArtifact) || fs.statSync(fullArtifact).size === 0) {
        errors.push(`Evidence artifact ${match.artifact} for viewport ${vp} is missing or empty`);
      } else {
        try {
          const root = fs.realpathSync(reportDir);
          const artifact = fs.realpathSync(fullArtifact);
          const relative = path.relative(root, artifact);
          if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) throw new Error('outside report directory');
          const data = fs.readFileSync(artifact);
          if (!data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) throw new Error('not a PNG');
          if (!nonEmptyText(match.renderer) || !/^[a-f0-9]{64}$/.test(match.sha256 || '')) throw new Error('missing renderer or fingerprint');
          if (createHash('sha256').update(data).digest('hex') !== match.sha256) errors.push(`Evidence artifact changed since review: ${match.artifact}`);
        } catch (error) { errors.push(`Evidence artifact ${match.artifact} is invalid: ${error.message}`); }
      }
    }
  }

  for (const key of ['accessibility', 'responsive', 'visualReview']) {
    const item = report[key];
    const validPass = isObj(item) && item.status === 'pass' && nonEmptyText(item.evidence);
    if (!validPass && !honestlyUnverified(item)) {
      errors.push(`${key} requires status="pass" + the observed evidence OR status="unverified" + uncovered (what was not checked)`);
    }
  }

  for (const state of CONTENT_STATES) {
    const st = report.contentStates?.[state];
    const validPass = isObj(st) && st.status === 'pass' && nonEmptyText(st.evidence);
    const validNA = isObj(st) && st.status === 'not-applicable' && nonEmptyText(st.reason);
    if (!validPass && !validNA && !honestlyUnverified(st)) {
      errors.push(`contentStates.${state} requires status="pass" + evidence, status="not-applicable" + reason, OR status="unverified" + uncovered`);
    }
  }

  if (!Array.isArray(report.actions)) {
    errors.push(`actions must list each primary action as ${ACTION_KINDS.join(', ')} ([] states that the prototype has no actions)`);
  } else {
    for (const action of report.actions) {
      if (!isObj(action) || !nonEmptyText(action.label) || !ACTION_KINDS.includes(action.kind)) {
        errors.push(`actions entries require a label and kind (${ACTION_KINDS.join(', ')})`);
      } else if (action.kind === 'verifiable' && !nonEmptyText(action.evidence)) {
        errors.push(`action "${action.label}" is verifiable and requires evidence of the observed result; a "not available" notice makes it not-implemented`);
      }
    }
  }

  // Optional: which rows of the Skill's reference-loading table were applied. Older ledgers omit it.
  if (report.contextSelection !== undefined) {
    const rows = report.contextSelection;
    const valid = Array.isArray(rows) && rows.every(item => isObj(item) && nonEmptyText(item.row)
      && ['B', 'C', 'build', 'D'].includes(item.stage) && Array.isArray(item.files) && item.files.every(nonEmptyText));
    if (!valid) errors.push('contextSelection must list applied loading-table rows as {row, stage: "B"|"build"|"D", files: [paths]}');
  }

  return errors;
}

/** Check local evidence only; the host separately verifies the user's style choice. */
export function checkStyleContext(outDir) {
  const contextPath = path.join(outDir, 'style-context.json');
  const fail = message => [{ severity: 'P0', category: 'style-context', rule: 'selected-design', location: contextPath, message }];
  try {
    const context = JSON.parse(fs.readFileSync(contextPath, 'utf8'));
    if (context.schemaVersion !== 1 || typeof context.styleId !== 'string' || !context.styleId.trim()
      || typeof context.contentHash !== 'string' || !/^[0-9a-f]{64}$/.test(context.contentHash)
      || typeof context.guidePath !== 'string') return fail('The selected product style context is incomplete.');
    const root = fs.realpathSync(outDir);
    const guide = fs.realpathSync(path.resolve(root, context.guidePath));
    const relative = path.relative(root, guide);
    if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
      return fail('The selected DESIGN must be inside the task directory.');
    }
    const bytes = fs.readFileSync(guide);
    if (!bytes.length || createHash('sha256').update(bytes).digest('hex') !== context.contentHash) {
      return fail('The selected DESIGN changed or is empty; reload it from the product style catalogue.');
    }
    return [];
  } catch (error) {
    return fail(`Cannot verify the task-local product style context: ${error.message}`);
  }
}

