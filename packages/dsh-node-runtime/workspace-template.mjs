// Create editable Workspace boards from native geometry and offline Cobalt vectors.
import { workspaceCard } from './workspace-card.mjs';
import { readFileSync } from 'node:fs';

const asset = file => JSON.parse(readFileSync(new URL('./workspace-template/' + file, import.meta.url), 'utf8'));
const sources = asset('sources.json');
let vectors;
const round = n => Math.round(n * 100) / 100;
const solid = color => [{ type: 'solid', color }];
function path(name, box, { d, bounds }, color, rule) {
  const size = Math.min(box.width, box.height);
  const scaled = d.replace(/-?(?:\d*\.\d+|\d+)(?:e[-+]?\d+)?/gi, n => String(round(Number(n) * size)));
  const [left, top, right, bottom] = bounds;
  return { name, type: 'path', x: round(box.x + (box.width - size) / 2 + left * size),
    y: round(box.y + (box.height - size) / 2 + top * size),
    width: round((right - left) * size), height: round((bottom - top) * size),
    d: scaled, fillRule: rule, fill: solid(color) };
}
function nodesFor(layer) {
  const { kind, name, x, y, width, height, color } = layer;
  const box = { x: round(x), y: round(y), width: round(width), height: round(height) };
  if (kind === 'text') return [{ ...box, type: 'text', name: layer.content, content: layer.content, fontFamily: 'Roboto',
    fontSize: layer.size, fontWeight: layer.weight, ...(layer.lineHeight && { lineHeight: layer.lineHeight }), textGrowth: 'auto', fill: solid(color) }];
  if (kind === 'rect') return [{ ...box, type: 'rectangle', name, ...(layer.drawerLink && { role: 'cobalt-workspace-menu-link', fill: [] }), cornerRadius: layer.radius,
    ...(layer.fill && { fill: solid(layer.fill) }),
    ...(layer.border && layer.stroke && { stroke: { thickness: layer.border, align: 'inside', fill: solid(layer.stroke) } }) }];
  vectors ??= asset('vectors.json');
  if (kind === 'glyph' && Object.hasOwn(vectors.glyphs, layer.glyph)) {
    const node = path(layer.glyph, box, vectors.glyphs[layer.glyph], color, 'nonzero');
    if (layer.rotation) {
      const radians = layer.rotation * Math.PI / 180;
      const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
      const dx = node.x + node.width / 2 - cx, dy = node.y + node.height / 2 - cy;
      node.x = round(cx + dx * Math.cos(radians) - dy * Math.sin(radians) - node.width / 2);
      node.y = round(cy + dx * Math.sin(radians) + dy * Math.cos(radians) - node.height / 2);
      node.rotation = layer.rotation;
    }
    return [node];
  }
  if (kind === 'asset' && Object.hasOwn(sources, layer.url)) {
    return vectors.products[sources[layer.url]].map(shape => path(sources[layer.url], box, shape, color || shape.color, shape.fillRule));
  }
  throw new Error('Workspace template has an unsupported shell asset');
}

/** Compile a new reviewed configuration. The resulting master can be used by every board. */
export function workspaceTemplate(view) {
  const { width, height, content, layers } = view;
  if (![width, height, content?.width, content?.height].every(n => Number.isFinite(n) && n > 0 && n <= 16384)
      || ![content.x, content.y].every(Number.isFinite) || !Array.isArray(layers) || layers.length > 2000) throw new Error('Invalid Workspace viewport');
  const card = workspaceCard(layers);
  const controls = [];
  const children = layers.flatMap(layer => {
    if (![layer.x, layer.y, layer.width, layer.height].every(Number.isFinite)) throw new Error('Invalid Workspace layer geometry');
    if (card?.toggle.has(layer)) { controls.push(...nodesFor(layer)); return []; }
    if (card && (layer === card.area || layer === card.drawer)) return nodesFor({ ...layer, radius: 0, border: 0 });
    return nodesFor(layer);
  });
  const chrome = { type: 'frame', name: 'Cobalt Workspace shell', role: 'cobalt-workspace-shell', layout: 'none', clipContent: true, reusable: true,
    width, height, children: children.reverse() };
  const slot = { type: 'frame', name: 'Application content', layout: 'vertical', x: round(content.x), y: round(content.y),
    width: round(content.width), height: round(content.height), clipContent: true };
  const rim = card && { type: 'frame', role: 'cobalt-workspace-rim', name: 'Workspace card trim', layout: 'none', width, height, reusable: true, children: [...controls.reverse(), ...card.parts] };
  return { version: '1.0', children: [{ type: 'frame', name: 'Workspace', layout: 'none', width, height, children: rim ? [rim, slot, chrome] : [slot, chrome] }] };
}

/** Emit a native transaction without sending the shell's nodes through the model. */
export function workspaceBoardScript(document, { existingRoot, shellId, rimId } = {}) {
  const board = document.children[0];
  const [content, chrome] = board.children.slice(-2);
  const rim = board.children.length === 3 && board.children[0];
  const frame = { type: 'frame', name: board.name, width: board.width, height: board.height, layout: 'vertical' };
  const viewport = { type: 'frame', name: 'Workspace viewport', layout: 'none', width: board.width, height: board.height, clipContent: true };
  const lines = existingRoot
    ? [`const board=${JSON.stringify(existingRoot)};`, `U(board,${JSON.stringify(frame)});`]
    : [`const board=I(null,${JSON.stringify(frame)});`];
  lines.push(`const viewport=I(board,${JSON.stringify(viewport)});`);
  if (rim) {
    const { children, id: _id, ...props } = rim;
    lines.push(`const rim=I(viewport,${JSON.stringify(rimId ? {type:'ref', ref:rimId, width:rim.width, height:rim.height} : props)});`);
    if (!rimId) for (const { id: _nodeId, ...node } of children) lines.push(`I(rim,${JSON.stringify(node)});`);
  }
  const { id: _slotId, ...slot } = content;
  lines.push(`const content=I(viewport,${JSON.stringify(slot)});`);
  if (shellId) {
    lines.push(`const shell=I(viewport,${JSON.stringify({ type: 'ref', ref: shellId, width: chrome.width, height: chrome.height })});`);
  } else {
    const { children, id: _id, ...master } = chrome;
    lines.push(`const shell=I(viewport,${JSON.stringify(master)});`);
    for (const { id: _nodeId, ...node } of children) lines.push(`I(shell,${JSON.stringify(node)});`);
  }
  return lines.join('\n');
}

export function defaultWorkspaceDocument() { return asset('default.op'); }

/** Add one bundled glyph in the next free dock slot using only template-owned geometry. */
export function workspaceMenuIconScript(shellId, menu, glyph, count) {
  vectors ??= asset('vectors.json');
  if (!Object.hasOwn(vectors.glyphs, glyph)) throw new Error('Unknown bundled Cobalt menu glyph');
  const y = menu.y + (count + 1) * menu.step;
  if (!(menu.step > 0 && y + menu.height <= menu.bottom)) throw new Error('The reviewed dock has no free menu slot');
  const node = path('Cobalt menu icon: ' + glyph, { ...menu, y }, vectors.glyphs[glyph], menu.color, 'nonzero');
  return `const menuIcon=I(${JSON.stringify(shellId)},${JSON.stringify(node)}); M(menuIcon,${JSON.stringify(shellId)},0);`;
}
