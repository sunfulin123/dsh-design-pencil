import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { defaultWorkspaceDocument, workspaceTemplate } from './workspace-template.mjs';

const layers = JSON.parse(readFileSync(new URL('./workspace-template/layers.json', import.meta.url)));
const content = { x: 261, y: 46, width: 765, height: 842 };
const captured = { width: 1440, height: 900, content, layers };
const mode = (doc, name) => doc.children[0].children[0].children.find(node => node.role === 'cobalt-workspace-copilot-' + name);

test('direct Workspace starts closed, reviewed Workspace keeps its actual Copilot width and visibility', () => {
  const closed = defaultWorkspaceDocument(), expanded = workspaceTemplate(captured);
  assert.equal(mode(closed, 'collapsed').visible, true);
  assert.equal(mode(expanded, 'expanded').visible, true);
  assert.equal(expanded.children[0].children.at(-2).width, 765);
  const hidden = workspaceTemplate(captured, false);
  assert.equal(hidden.children[0].children.at(-2).width, 1167);
  assert.equal(mode(hidden, 'expanded').visible, false);
  const panel = mode(expanded, 'expanded').children.find(node => node.role === 'cobalt-workspace-copilot-panel');
  assert.deepEqual([panel.x, panel.width], [1026, 402]);
  assert(panel.children.some(node => node.name === 'Copilot placeholder' && node.type === 'path' && node.d.includes('M13 0h3v1h-3Z')));
  assert(panel.children.some(node => node.content === "This secondary area app isn't part of the prototype." && node.textAlign === 'center'));
});

test('a reviewed closed Workspace can expand using local vectors and the original content edge', () => {
  const trimmed = layers.filter(layer => layer.y < 46 || layer.x < 1026);
  const source = { ...captured, content: { ...content, width: 1167 }, layers: trimmed };
  const reviewed = workspaceTemplate(source), opened = workspaceTemplate(source, true);
  assert.equal(mode(reviewed, 'collapsed').visible, true);
  assert.equal(mode(opened, 'expanded').visible, true);
  assert.equal(opened.children[0].children.at(-2).width, 765);
  const panel = mode(opened, 'expanded').children.find(node => node.role === 'cobalt-workspace-copilot-panel');
  assert(panel.children.some(node => node.type === 'path' && node.name === 'agent-assistant.svg'));
  assert(panel.children.some(node => node.type === 'text' && node.content === 'AI Powered'));
});

test('a hidden reviewed panel keeps its configured width and an unrelated secondary app keeps its chrome', () => {
  const closed = { ...captured, layers: layers.filter(layer => layer.y < 46 || layer.x < 1026),
    content: { ...content, width: 1167 }, secondaryArea: { title: 'Copilot', width: 360, resizable: false } };
  const open = workspaceTemplate(closed, true);
  assert.equal(open.children[0].children.at(-2).width, 807);
  const other = { ...captured, layers: layers.map(layer => layer.content === 'Copilot' ? { ...layer, content: 'Notes' } : layer) };
  const shell = workspaceTemplate(other).children[0].children.at(-1);
  assert(shell.children.some(node => node.content === 'Notes'));
  assert(!shell.children.some(node => node.role?.startsWith('cobalt-workspace-copilot')));
  assert.throws(() => workspaceTemplate(other, true), /reviewed secondary app is Notes/);
  const narrow = { ...closed, content: { ...content, width: 290 } };
  assert.equal(workspaceTemplate(narrow).children[0].children.at(-2).width, 290);
  assert.throws(() => workspaceTemplate(narrow, true), /too narrow/);
});

test('CanvasKit renders the Copilot placeholder as a one-pixel dashed line', {
  skip: process.env.DSH_E2E_CHROME !== '1' && 'set DSH_E2E_CHROME=1 with a built web-bundle',
}, async t => {
  const { startNodeHost } = await import('./node-host.mjs');
  const { decodePng } = await import('./png-diff.mjs');
  const { fileURLToPath } = await import('node:url');
  const doc = defaultWorkspaceDocument(true), root = doc.children[0];
  const slot = root.children.at(-2);
  slot.width = 1167;
  slot.children = [{ id: 'opaque-business-content', type: 'rectangle', width: slot.width, height: slot.height, fill: '#17eb41' }];
  const webRoot = fileURLToPath(new URL('./web-bundle/', import.meta.url));
  const host = await startNodeHost({ document: doc, headless: true, webRoot, canvaskitRoot: webRoot + 'canvaskit' });
  t.after(() => host.close());
  const response = await fetch(host.baseUrl + '/mcp', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: {
      name: 'get_screenshot', arguments: { nodeId: root.id, maxSize: 1440 },
    } }) });
  const { result } = await response.json();
  assert.equal(result.structuredContent.renderer, 'canvaskit-headless');
  const png = decodePng(Buffer.from(result.content.find(item => item.type === 'image').data, 'base64'));
  const color = (x, y) => png.pixels.readUInt32BE((y * png.width + x) * 4);
  const ink = 0xd6daddff, white = 0xffffffff;
  assert.equal(color(1025, 300), 0x17eb41ff);
  assert.equal(color(1038, 300), white, 'the foreground panel covers an opaque business slot resized through its area');
  assert.deepEqual(Array.from({ length: 10 }, (_, i) => color(1063 + i, 130)), [ink, ink, ink, white, white, ink, ink, ink, white, white]);
  assert.equal(color(1063, 129), white);
  assert.equal(color(1063, 131), white);
});

test('a Workspace without rounded card trim still has a protected foreground for its panel', () => {
  const compact = { ...captured, layers: layers.filter(layer => layer.name !== 'ws-areas') };
  const [foreground, app, shell] = workspaceTemplate(compact, true).children[0].children;
  assert.equal(foreground.role, 'cobalt-workspace-rim');
  assert(foreground.children.some(node => node.role === 'cobalt-workspace-copilot-expanded' && node.visible));
  assert.equal(app.width, 765);
  assert.equal(shell.role, 'cobalt-workspace-shell');
});
