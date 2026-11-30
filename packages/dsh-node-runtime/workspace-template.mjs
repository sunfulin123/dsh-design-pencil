// Create editable Workspace boards from native geometry and offline Cobalt vectors.
import { readFileSync } from 'node:fs';

const asset = file => JSON.parse(readFileSync(new URL('./workspace-template/' + file, import.meta.url), 'utf8'));
const sources = asset('sources.json');
let vectors;
let defaultLayers;
function loadDefaultLayers() {
  const nodes = defaultWorkspaceDocument().children[0].children[1].children.toReversed();
  let offset = 0;
  return new Map(asset('layers.json').map(({ nodes: count, ...layer }) => {
    const end = offset + count;
    const matching = nodes.slice(offset, end).map(({ id: _id, ...props }) => props);
    offset = end;
    return [JSON.stringify(layer), matching];
  }));
}
const round = n => Math.round(n * 100) / 100;
const solid = color => [{ type: 'solid', color }];
function path(name, box, d, color, rule) {
  const size = Math.min(box.width, box.height);
  const scaled = d.replace(/-?(?:\d*\.\d+|\d+)(?:e[-+]?\d+)?/gi, n => String(round(Number(n) * size)));
  return { ...box, name, type: 'path', d: scaled, fillRule: rule, fill: solid(color) };
}
function nodesFor(layer) {
  const { kind, name, x, y, width, height, color } = layer;
  const box = { x: round(x), y: round(y), width: round(width), height: round(height) };
  if (kind === 'text') return [{ ...box, type: 'text', name: layer.content, content: layer.content, fontFamily: 'Roboto',
    fontSize: layer.size, fontWeight: layer.weight, textGrowth: 'auto', fill: solid(color) }];
  if (kind === 'rect') return [{ ...box, type: 'rectangle', name, cornerRadius: layer.radius,
    ...(layer.fill && { fill: solid(layer.fill) }),
    ...(layer.border && layer.stroke && { stroke: { thickness: layer.border, align: 'inside', fill: solid(layer.stroke) } }) }];
  vectors ??= asset('vectors.json');
  if (kind === 'glyph' && Object.hasOwn(vectors.glyphs, layer.glyph)) {
    return [path(layer.glyph, box, vectors.glyphs[layer.glyph], color, 'nonzero')];
  }
  if (kind === 'asset' && Object.hasOwn(sources, layer.url)) {
    return vectors.products[sources[layer.url]].map(shape => path(sources[layer.url], box, shape.d, color || shape.color, shape.fillRule));
  }
  throw new Error('Workspace template has an unsupported shell asset');
}

/** Compile a new reviewed configuration. The resulting master can be used by every board. */
export function workspaceTemplate(view) {
  const { width, height, content, layers } = view;
  if (![width, height, content?.width, content?.height].every(n => Number.isFinite(n) && n > 0 && n <= 16384)
      || ![content.x, content.y].every(Number.isFinite) || !Array.isArray(layers) || layers.length > 2000) throw new Error('Invalid Workspace viewport');
  defaultLayers ??= loadDefaultLayers();
  const children = layers.flatMap(layer => {
    if (![layer.x, layer.y, layer.width, layer.height].every(Number.isFinite)) throw new Error('Invalid Workspace layer geometry');
    return defaultLayers.get(JSON.stringify(layer)) ?? nodesFor(layer);
  });
  const chrome = { type: 'frame', name: 'Cobalt Workspace shell', layout: 'none', clipContent: true, reusable: true,
    width, height, children: children.reverse() };
  const slot = { type: 'frame', name: 'Application content', layout: 'vertical', x: round(content.x), y: round(content.y),
    width: round(content.width), height: round(content.height), clipContent: true };
  return { version: '1.0', children: [{ type: 'frame', name: 'Workspace', layout: 'none', width, height, children: [slot, chrome] }] };
}

/** Emit a native transaction without sending the shell's nodes through the model. */
export function workspaceBoardScript(document, { existingRoot, shellId } = {}) {
  const board = document.children[0];
  const [content, chrome] = board.children;
  const frame = { type: 'frame', name: board.name, width: board.width, height: board.height, layout: 'vertical' };
  const viewport = { type: 'frame', name: 'Workspace viewport', layout: 'none', width: board.width, height: board.height, clipContent: true };
  const lines = existingRoot
    ? [`const board=${JSON.stringify(existingRoot)};`, `U(board,${JSON.stringify(frame)});`]
    : [`const board=I(null,${JSON.stringify(frame)});`];
  lines.push(`const viewport=I(board,${JSON.stringify(viewport)});`);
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
