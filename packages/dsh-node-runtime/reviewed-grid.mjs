/** Capture visible grid details in Preview and verify their destinations in an editable OP. */
import { draftRootNodes, isRecord } from './draft-canvas-contract.mjs';
import { NEXT } from './design-workflow-text.mjs';
export const reviewedGridExpression = `(async () => {
  const frame = document.querySelector('iframe[data-primary-frame]');
  let doc = frame ? frame.contentDocument : document;
  // Hidden capture windows can update the application and its dialogs without painting.
  const waitForUpdate = () => new Promise(resolve => setTimeout(resolve, 50));
  const frameDeadline = performance.now() + 25_000;
  while (frame && (!doc?.body?.innerText.trim() || doc.readyState !== 'complete')) {
    if (performance.now() > frameDeadline) throw Error('Reviewed application frame did not load');
    await waitForUpdate();
    doc = frame.contentDocument;
  }
  const cellSelector = 'td,[role="cell"],[role="gridcell"]';
  const visible = el => !el.disabled && el.getAttribute('aria-disabled') !== 'true' && el.checkVisibility();
  const marked = doc.querySelectorAll(':is(' + cellSelector + ') [aria-haspopup="dialog"]');
  const cells = new Set([...marked].filter(visible));
  // In a matrix, each data column can contain a plain Cobalt Button opening the same panel.
  // Probe only repeated, individually labelled cell buttons, never a row's action menu.
  const buttonSelector = 'button[aria-label]:not([aria-haspopup],[aria-pressed],[aria-expanded])';
  for (const row of doc.querySelectorAll('tr,[role="row"]')) {
    const buttons = [...row.children].filter(el => el.matches(cellSelector)).map(el => {
      const items = el.querySelectorAll('button,[role="button"],a[href],input,select');
      return items.length === 1 && items[0].matches(buttonSelector) && visible(items[0]) ? items[0] : null;
    }).filter(Boolean);
    if (buttons.length >= 2) for (const button of buttons) cells.add(button);
  }
  const states = new Map(), keys = new Set(), rows = [];
  const openDialog = () => [...doc.querySelectorAll('dialog[open],[role="dialog"],[role="alertdialog"]')].find(el => el.checkVisibility() && el.innerText.trim());
  for (const [index, cell] of [...cells].entries()) {
    const key = cell.dataset.qa || cell.dataset.testid || cell.id || 'grid-dialog-' + (index + 1);
    const implicit = cell.getAttribute('aria-haspopup') !== 'dialog';
    const previous = openDialog();
    if (previous) {
      previous.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));
      if (previous.matches('dialog[open]')) previous.close();
      const closeDeadline = performance.now() + 2000;
      while (openDialog()) {
        if (performance.now() > closeDeadline) throw Error('The reviewed dialog did not close before ' + key);
        await waitForUpdate();
      }
    }
    cell.click();
    await waitForUpdate();
    let dialog = openDialog();
    if (implicit && !dialog) continue;
    const until = performance.now() + 2000;
    while (!dialog) {
      if (performance.now() > until) throw Error('Cannot verify the reviewed dialog for ' + key);
      await waitForUpdate();
      dialog = openDialog();
    }
    if (keys.has(key)) throw Error('Duplicate reviewed grid dialog key: ' + key);
    keys.add(key);
    const text = dialog.innerText.trim();
    if (!states.has(text)) states.set(text, states.size);
    rows.push({ key, state: states.get(text), detail: text });
  }
  return rows;
})()`


export async function captureReviewedGrid(page, { workspace = false, evalTimeoutMs }) {
  const expression = workspace
    ? `document.querySelector('[data-testid="workspace-window"] iframe[data-primary-frame]') ? ${reviewedGridExpression} : undefined`
    : reviewedGridExpression;
  return page.evaluate(expression, { awaitPromise: true, evalTimeoutMs });
}

/** For cells that expose different states, common labels cannot identify the matching detail. */
function detailLines(cells) {
  const details = new Map(cells.filter(cell => cell.detail).map(cell =>
    [cell.state, cell.detail.split(/\r?\n/u).map(normalizeText).filter(Boolean)]));
  return new Map([...details].map(([state, lines]) => {
    const others = [...details].filter(([other]) => other !== state);
    const distinguishing = lines.filter(line => !others.some(([, content]) => content.includes(line)));
    return [state, distinguishing.length ? distinguishing : lines];
  }));
}

function normalizeText(text) {
  return text.replace(/\s+/gu, ' ').trim();
}

function collectVisible(node, nodes) {
  if (!isRecord(node) || node.enabled === false || node.visible === false || node.opacity === 0) return;
  nodes.push(node);
  if (Array.isArray(node.children)) for (const child of node.children) collectVisible(child, nodes);
}

function clickDestination(node) {
  const actions = node.reactions?.filter(reaction => reaction.trigger?.type === 'ON_CLICK')
    .flatMap(reaction => reaction.actions ?? []).filter(action => action.type === 'NODE');
  const action = actions?.length === 1 ? actions[0] : undefined;
  return action && ['NAVIGATE', 'OVERLAY'].includes(action.navigation) ? action.destinationId : undefined;
}

export function reviewedGridDiagnostics(documentJson, rootId, cells) {
  if (!cells?.length) return [];
  const boards = new Map();
  const triggers = new Map();
  for (const root of draftRootNodes(JSON.parse(documentJson))) {
    const nodes = [];
    collectVisible(root, nodes);
    if (nodes.length && root.type === 'frame' && root.id !== rootId) {
      boards.set(root.id, nodes.filter(node => node.type === 'text' && typeof node.content === 'string')
        .flatMap(node => node.content.split(/\r?\n/u).map(normalizeText)));
    }
    for (const node of nodes) {
      if (typeof node.name !== 'string' || !node.name.startsWith('review:')) continue;
      const key = node.name.slice('review:'.length);
      const entries = triggers.get(key) ?? [];
      entries.push({ node, source: root.id });
      triggers.set(key, entries);
    }
  }
  const expected = detailLines(cells);
  const stateForBoard = new Map();
  const missing = [];
  for (const { key, state } of cells) {
    const matches = triggers.get(key);
    const trigger = matches?.length === 1 ? matches[0] : undefined;
    const destination = trigger && clickDestination(trigger.node);
    const text = boards.get(destination);
    const required = expected.get(state) ?? [];
    if (!text || destination === trigger.source || !required.every(line => text.includes(line))
      || (stateForBoard.has(destination) && stateForBoard.get(destination) !== state)) {
      missing.push(key);
    } else {
      stateForBoard.set(destination, state);
    }
  }
  return missing.length ? [NEXT.reviewedGridDiagnostics({ total: cells.length, missing })] : [];
}

export function reviewedGridReceipt(cells) {
  if (!cells?.length) return {};
  const details = new Map();
  for (const { key, state, detail } of cells) {
    if (!detail) continue;
    if (!details.has(state)) details.set(state, { keys: [], detail });
    details.get(state).keys.push(key);
  }
  return { reviewedGrid: { keys: cells.map(cell => cell.key), details: [...details.values()], instructions: NEXT.reviewedGrid } };
}

export const reviewedGridPrelude = 'function reviewLink(node,key,boardId){U(node,{name:"review:"+key,reactions:[{trigger:{type:"ON_CLICK"},actions:[{type:"NODE",navigation:"NAVIGATE",destinationId:boardId}]}]});}\n';
