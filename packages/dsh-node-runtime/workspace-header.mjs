// Project the Cobalt title bar onto native OP geometry, including older reviewed DOM captures.
const light = {
  '#f2f0ff': '#f1edff', '#001e3c11': '#e1dff3', '#1c2023': '#1b1d20',
  '#eef0f2': '#eceef0', '#5f6568': '#545a5d', '#00874f': '#007c43', '#db362a': '#dc2b1b',
};

const isKey = layer => layer.name?.endsWith('_co-shortcut__key');
const isTag = layer => layer.name?.endsWith('_co-tag');
const isLabel = layer => layer.name?.endsWith('_co-tag__label');
const isStatus = layer => layer.name?.startsWith('Current status:');
const centerY = layer => layer.y + layer.height / 2;
const within = (layer, box) => box && layer.x >= box.x - 0.1 && layer.x < box.x + box.width
  && centerY(layer) >= box.y && centerY(layer) <= box.y + box.height;

function centered(text, box) {
  // The bundled Roboto face has a one-pixel rightward ink bearing at the title-bar sizes.
  return { ...text, x: box.x - 1, y: box.y, width: box.width, height: box.height, textAlign: 'center', lineHeight: 1.2 };
}

/** Keep captured labels, control availability and theme. Correct component bounds inside the title bar only. */
export function workspaceHeaderLayers(layers) {
  const bar = layers.find(l => l.kind === 'rect' && l.name === 'Workspace');
  if (!bar) return layers;
  const title = layers.filter(l => l.y >= bar.y && l.y + l.height <= bar.y + bar.height);
  const rect = predicate => title.find(l => l.kind === 'rect' && predicate(l));
  const search = rect(l => l.name === 'Search apps, actions and more');
  const label = title.find(l => l.kind === 'text' && l.content === 'Search apps, actions and more...' && within(l, search));
  const status = rect(isStatus);
  const avatar = rect(l => l.name?.endsWith('_co-avatar') && within(l, status));
  const iconShift = avatar ? status.x + 4 - avatar.x : 0;
  const profile = rect(l => l.name === 'Profile menu');
  const badge = rect(isTag);
  const keys = title.filter(l => l.kind === 'rect' && isKey(l) && within(l, search));
  // Cobalt lays out successive keycaps from the measured label with a 4 px gap.
  const keyBoxes = new Map();
  const labelWidth = 175;
  // Native Roboto's advance is stable even when a reviewed page measured its fallback browser font.
  let keyX = label ? label.x + labelWidth + 8 : Math.round(keys[0]?.x ?? 0);
  for (const key of keys) {
    const symbol = title.find(l => l.kind === 'text' && isKey(l) && within(l, key))?.content;
    const width = symbol === '⌘' ? 24 : Math.round(key.width);
    keyBoxes.set(key, { x: keyX, y: key.y, width, height: key.height });
    keyX += width + 4;
  }
  const palette = bar.fill === '#f2f0ff' || bar.fill === '#f1edff' ? light : {};
  const region = new Set(title);
  return layers.map(source => {
    if (!region.has(source)) return source;
    const layer = { ...source };
    if (layer.fill) layer.fill = palette[layer.fill] ?? layer.fill;
    if (layer.color) layer.color = palette[layer.color] ?? layer.color;
    if (layer.kind === 'asset' && (layer.name === 'ws-logo-light' || layer.name === 'ws-logo-dark')) {
      // Leave the source SVG's half-pixel margin visible after native layout rounds its path bounds.
      layer.x += 0.5; layer.y += 0.5;
      layer.width -= 1; layer.height -= 1;
      if (layer.name === 'ws-logo-light' && palette === light) layer.brandFill = '#4d00b7';
    }
    if (source === search) {
      layer.radius = layer.height / 2;
      if (label) layer.width = (keys.length ? keyX - 4 : label.x + labelWidth) + 9 - layer.x;
    }
    if (source === label) {
      // Use one fixed native line box for both direct creation and batch post-processing.
      Object.assign(layer, { y: search.y + (search.height - 16) / 2, width: labelWidth, height: 16,
        weight: '800', lineHeight: 1.2, letterSpacing: -0.08, textAlign: 'left' });
    }
    if (isKey(layer)) {
      if (layer.kind === 'text') {
        const box = keys.find(k => within(layer, k));
        if (box) {
          const text = centered(layer, keyBoxes.get(box));
          if (layer.content === '⌘') return { ...text, size: 10, weight: '150' };
          if (layer.content === 'K') return { ...text, x: text.x - 1, y: text.y + 0.5, size: 12, weight: '800' };
          return text;
        }
      }
      if (keyBoxes.has(source)) Object.assign(layer, keyBoxes.get(source));
    }
    if (source === status || source === profile) layer.radius = layer.height / 2;
    if (within(layer, status)) {
      if (layer.kind === 'rect' && layer.name?.endsWith('_co-avatar')) {
        layer.x += iconShift;
        layer.radius = (layer.height - 1) / 2;
        layer.stroke = '#ffffff'; layer.border = 1; layer.strokeAlign = 'outside';
      }
      if (layer.kind === 'glyph' && layer.glyph !== 'chevron_down') layer.x += iconShift;
      if (layer.kind === 'text') { layer.x = status.x + 33; layer.weight = '700'; }
    }
    if (source === badge) {
      layer.radius = 4;
      // The badge is translated by a fraction of a CSS pixel. Preserve its partial-coverage edge
      // when OP snaps the rectangle to whole pixels.
      if (layer.fill?.length === 7 && (!Number.isInteger(layer.x) || !Number.isInteger(layer.y))) {
        layer.x = Math.ceil(layer.x); layer.y = Math.ceil(layer.y);
        layer.width -= 1; layer.height -= 1;
        layer.stroke = layer.fill + '80'; layer.border = 1; layer.strokeAlign = 'outside';
      }
    }
    if (layer.kind === 'text' && isLabel(layer) && within(layer, badge))
      return centered({ ...layer, weight: '400' }, { ...badge, x: badge.x + 1 });
    if (layer.kind === 'text' && layer.name === 'Profile menu' && profile) return centered({ ...layer, weight: '700' }, profile);
    return layer;
  });
}
