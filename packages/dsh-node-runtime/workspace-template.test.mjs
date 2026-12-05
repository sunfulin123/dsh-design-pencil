import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { EngineSession } from './engine-session.mjs';
import { workspaceBoardScript, workspaceTemplate, defaultWorkspaceDocument } from './workspace-template.mjs';

test('offline Workspace is editable and a new state links the original shell', () => {
  const doc = defaultWorkspaceDocument();
  const [, content, master] = doc.children[0].children;
  assert(master.reusable && master.children.some(node => node.type === 'path'));
  assert(master.children.some(node => node.content === 'Overview' && node.fontFamily === 'Roboto'));
  assert(!JSON.stringify(doc).includes('https://'));
  const session = new EngineSession({ version: '1.0', children: [] });
  try {
    const run = script => {
      const reply = session.callTool('batch_design', { script, postProcess: true, canvasWidth: 1440 });
      assert(!reply.isError, JSON.stringify(reply.content));
    };
    run(workspaceBoardScript(doc));
    const board = session.snapshot().document.children[0];
    const [rim, slot, shell] = board.children[0].children;
    assert.deepEqual(rim.children.filter(node => node.locked).map(node => node.name), ['Workspace card outline']);
    assert.equal(board.height, master.height);
    assert.equal(slot.x, content.x);
    run(workspaceBoardScript(doc, { shellId: shell.id, rimId: rim.id }));
    const second = session.snapshot().document.children[1];
    assert.equal(second.children[0].children[2].ref, shell.id);
    assert.notEqual(second.children[0].children[1].id, slot.id);
  } finally { session.close(); }
});

test('observed shell keeps the reviewed slot, local glyphs, names and theme colors', () => {
  const doc = workspaceTemplate({ width: 960, height: 640, content: { x: 64, y: 44, width: 896, height: 596 }, layers: [
    { kind: 'glyph', name: '検索', glyph: 'search', color: '#ffeedd', x: 2, y: 3, width: 20, height: 20 },
    { kind: 'text', name: 'nav', content: '受信箱', color: '#eeeeee', size: 14, weight: '400', x: 10, y: 8, width: 44, height: 16 },
  ] });
  const [slot, shell] = doc.children[0].children;
  assert.equal(shell.children[1].type, 'path');
  assert.equal(shell.children[1].fill[0].color, '#ffeedd');
  assert.equal(shell.children[0].content, '受信箱');
  assert.equal(slot.width, 896);
});

test('native paths preserve the icon padding, component bounds and reviewed rotation', () => {
  const layers = [
    { kind: 'asset', name: 'brand', url: 'https://prd-cdn-talkdesk.talkdesk.com/cdn-assets/latest/talkdesk/brand/main_brand/icon/talkdesk_icon.svg', x: 4, y: 8, width: 28, height: 28 },
    { kind: 'glyph', name: 'collapse', glyph: 'last_page', x: 40, y: 8, width: 16, height: 16, color: '#333333', rotation: 180 },
  ];
  const { children: [, shell] } = workspaceTemplate({ width: 640, height: 480, content: { x: 0, y: 44, width: 640, height: 436 }, layers }).children[0];
  const [collapse, ...brand] = shell.children;
  assert.equal(collapse.rotation, 180);
  assert(collapse.width < 16 && collapse.x > 40);
  const base = brand.find(node => node.fill[0].color === '#5405bd');
  assert(base);
  assert(brand.some(part => part.x > base.x && part.y > base.y && part.width < base.width && part.height < base.height));
});

test('the local icon source set and OP font ship with the runtime', async () => {
  const assets = new URL('./workspace-template/', import.meta.url);
  const sources = JSON.parse(await readFile(new URL('sources.json', assets)));
  for (const file of Object.values(sources)) assert.match(await readFile(new URL(file, assets), 'utf8'), /<svg/);
  assert((await readFile(new URL('Material-Icons-TD-3.6.0.ttf', assets))).length > 1000);
  assert((await readFile(new URL('./web-bundle/assets/fonts/Roboto-Regular.ttf', import.meta.url))).length > 1000);
});

for (const mode of ['offline', 'batch']) test(`CanvasKit paints the ${mode} title bar, dock, vectors and business layer in order`, {
  skip: process.env.DSH_E2E_CHROME !== '1' && 'set DSH_E2E_CHROME=1 with a built web-bundle',
}, async t => {
  const { startNodeHost } = await import('./node-host.mjs');
  const { decodePng } = await import('./png-diff.mjs');
  const { fileURLToPath } = await import('node:url');
  const seed = defaultWorkspaceDocument();
  const [, slot] = seed.children[0].children;
  slot.children = [{ type: 'rectangle', id: 'business-marker', width: slot.width, height: slot.height, fill: '#17eb41' }];
  let doc = seed;
  if (mode === 'batch') {
    const session = new EngineSession({ version: '1.0', children: [] });
    t.after(() => session.close());
    const created = session.callTool('batch_design', { script: workspaceBoardScript(seed), postProcess: true, canvasWidth: 1440 });
    assert(!created.isError, JSON.stringify(created.content));
    doc = session.snapshot().document;
  }
  const root = doc.children[0];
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
  const lavender = 0xf1edffff, pill = 0xe1dff3ff;
  assert.equal(color(700, 16), lavender);
  assert.equal(color(47, 7), lavender, 'search pill has a curved end');
  assert.equal(color(49, 22), pill);
  assert.equal(color(324, 22), pill);
  assert.equal(color(327, 22), lavender);
  const searchInk = [];
  for (let y = 10; y < 34; y++) for (let x = 80; x < 262; x++) {
    const pixel = color(x, y);
    if (Math.max(pixel >>> 24, (pixel >>> 16) & 255, (pixel >>> 8) & 255) < 130) searchInk.push(y);
  }
  assert.deepEqual([Math.min(...searchInk), Math.max(...searchInk)], [17, 27], 'batch layout keeps the search baseline');
  assert(searchInk.length >= 480 && searchInk.length <= 520, 'reference-weight Roboto label');
  for (const [left, right] of [[266, 290], [294, 317]]) {
    assert.equal(color(left + 4, 15), 0xeceef0ff);
    const ink = [];
    for (let y = 14; y < 30; y++) for (let x = left; x < right; x++) {
      if ((color(x, y) >>> 24) < 165) ink.push([x, y]);
    }
    assert(ink.length > 12, 'shortcut symbol renders inside the key');
    const center = d => (Math.min(...ink.map(p => p[d])) + Math.max(...ink.map(p => p[d]))) / 2;
    assert(Math.abs(center(0) - (left + right - 1) / 2) <= 1);
    assert(Math.abs(center(1) - 21.5) <= 1);
  }
  assert.equal(color(1199, 7), lavender, 'status pill has a curved end');
  assert.equal(color(1214, 11), 0x007c43ff, 'available status fill');
  const edge = color(1214, 10);
  assert((edge >>> 24) <= 6 && Math.abs(((edge >>> 16) & 255) - 124) <= 5
    && Math.abs(((edge >>> 8) & 255) - 67) <= 5, '24 px marker retains its antialiased green edge');
  assert.equal(color(1214, 9), 0xffffffff, 'thin white ring outside the status marker');
  assert.notEqual(color(1341, 19), 0xdc2b1bff, 'translated badge has a partially covered bottom edge');
  assert.equal(color(18, 9), 0x4d00b7ff, 'product mark has an inset brand-color surface');
  assert.notEqual(color(18, 8), color(18, 9));
  assert.equal(color(1342, 5), 0xdc2b1bff, 'notification count background');
  assert.equal(color(1357, 7), lavender, 'profile uses a round avatar');
  assert.equal(color(1423, 22), lavender, 'collapsed secondary toggle has a transparent background');
  assert.equal(color(slot.x + 15, slot.y + 15), 0x17eb41ff);
  assert.notEqual(color(24, 580), color(800, 580));
  assert.equal(color(268, 66), 0xffffffff, 'right half of the drawer toggle stays above business content');
  assert.equal(color(258, 160), 0xfcfcffff, 'drawer ends with its fill, not a detached rounded border');
  assert.equal(color(260, 160), 0xe6e9ebff, 'one divider joins the navigation and content');
  assert.equal(color(1429, 44), 0xf2f0ffff, 'outside of the common rounded card retains the Workspace background');
  const colors = new Set();
  for (let y = 8; y < 36; y++) for (let x = 10; x < 38; x++) colors.add(color(x, y));
  assert(colors.size > 8, 'the product icon has visible vector detail');
});

test('reviewed drawer links retain native hit areas and their captured fill', () => {
  const view = { width: 800, height: 600, content: { x: 200, y: 40, width: 600, height: 560 },
    layers: [undefined, '#eeeeee'].map((fill, i) => ({ kind: 'rect', name: 'dock-button-' + i, drawerLink: true,
      x: 48, y: 120 + 36 * i, width: 152, height: 36, radius: 4, fill })) };
  const shell = workspaceTemplate(view).children[0].children.at(-1);
  for (const [i, fill] of [[], [{ type: 'solid', color: '#eeeeee' }]].entries()) {
    const link = shell.children.find(n => n.name === 'dock-button-' + i);
    assert.equal(link.role, 'cobalt-workspace-menu-link');
    assert.deepEqual([link.x, link.y, link.width, link.height], [48, 120 + 36 * i, 152, 36]);
    assert.deepEqual(link.fill, fill);
  }
});

test('baked and reviewed title bars use the same native geometry and editable text', async () => {
  const layers = JSON.parse(await readFile(new URL('./workspace-template/layers.json', import.meta.url)));
  const view = { width: 1440, height: 900, content: { x: 261, y: 46, width: 765, height: 842 }, layers };
  const document = workspaceTemplate(view, false);
  const baked = defaultWorkspaceDocument();
  const withoutIds = JSON.parse(JSON.stringify(baked, (key, value) => key === 'id' ? undefined : value));
  assert.deepEqual(document, withoutIds);
  const [rim] = document.children[0].children;
  assert.deepEqual(rim.children.filter(node => node.locked).map(node => node.name), ['Workspace card outline']);
  const nodes = document.children[0].children.at(-1).children;
  const search = nodes.find(node => node.name === 'Search apps, actions and more');
  assert.deepEqual([search.x, search.width, search.cornerRadius], [46, 280, 16]);
  for (const character of ['⌘', 'K', '8', 'JS']) {
    const text = nodes.find(node => node.content === character);
    assert.equal(text.textAlign, 'center');
    assert.equal(text.textAlignVertical, 'middle');
    assert.equal(text.textGrowth, 'fixed-width-height');
  }
  const dark = workspaceTemplate({ ...view, layers: layers.map(layer => layer.name === 'Workspace'
    ? { ...layer, fill: '#211736' } : layer) });
  const shell = dark.children[0].children.at(-1).children;
  assert.equal(shell.find(node => node.name === 'Workspace').fill[0].color, '#211736');
  assert.equal(shell.find(node => node.name === 'Search apps, actions and more').fill[0].color, '#001e3c11');
});
