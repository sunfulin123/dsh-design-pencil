// Native equivalents of Workspace SecondaryArea and its same-origin SecondaryPlaceholder.
import { readFileSync } from 'node:fs';

const baseline = JSON.parse(readFileSync(new URL('./workspace-template/layers.json', import.meta.url), 'utf8'));
const fill = color => [{ type: 'solid', color }];
const frame = (name, role, bounds, children) => ({
  type: 'frame', name, role: 'cobalt-workspace-copilot-' + role, layout: 'none', ...bounds, children,
});

function splitPanel(layers, glyph) {
  const area = layers.find(layer => layer.name === 'Secondary area' && layer.kind === 'rect' && layer.y >= glyph.y + glyph.height);
  if (!area) return {};
  const divider = layers.find(layer => layer.name === 'Resize secondary area');
  // Legacy captures did not serialize ancestry. The shell traversal skipped both app iframes.
  const header = layers.slice(layers.indexOf(area) + 1).filter(layer =>
    layer.x >= area.x && layer.x < area.x + area.width && layer.y >= area.y && layer.y < area.y + 72);
  return { area, divider, header };
}

// CanvasKit currently paints a rectangle's dashPattern as a solid stroke.
// Represent the 3px dashes and 2px gaps as one vector path, including the round corners.
function dashedOutline(w, h) {
  const path = [];
  const dashes = (length, draw) => {
    for (let i = 0; i < length; i += 5) draw(i, Math.min(3, length - i));
  };
  dashes(w - 16, (offset, size) => {
    for (const y of [0, h - 1]) path.push(`M${8 + offset} ${y}h${size}v1h-${size}Z`);
  });
  dashes(h - 16, (offset, size) => {
    for (const x of [0, w - 1]) path.push(`M${x} ${8 + offset}v${size}h1v-${size}Z`);
  });
  const corner = (cx, cy, start) => {
    const point = (dist, radius) => {
      const angle = start + dist / 7.5;
      return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)].map(n => Math.round(n * 100) / 100).join(' ');
    };
    dashes(7.5 * Math.PI / 2, (offset, size) => {
      const end = offset + size;
      path.push('M' + point(offset, 7) + 'L' + point(offset, 8) + 'L' + point(end, 8) + 'L' + point(end, 7) + 'Z');
    });
  };
  corner(w - 8, 8, -Math.PI / 2);
  corner(w - 8, h - 8, 0);
  corner(8, h - 8, Math.PI / 2);
  corner(8, 8, Math.PI);
  return path.join('');
}

function placeholder(width, height, color, border, title) {
  // The canonical iframe has 12px outer padding. Its 100%-high content box adds 24px padding on each side.
  const box = { x: 12, y: 84, width: width - 24, height: Math.max(0, height - 96) + 50 };
  const middle = box.y + box.height / 2;
  const text = (content, y, size, weight, lineHeight) => ({
    type: 'text', name: content, content, x: box.x, y, width: box.width, height: lineHeight,
    fontFamily: 'Roboto', fontSize: size, fontWeight: weight, textAlign: 'center', textAlignVertical: 'middle',
    textGrowth: 'fixed-width-height', fill: fill(color),
  });
  return [
    text(title, middle - 26, 18, '600', 24),
    text("This secondary area app isn't part of the prototype.", middle + 6, 14, '400', 20),
    { type: 'path', name: 'Copilot placeholder', ...box, d: dashedOutline(box.width, box.height), fill: fill(border) },
  ];
}

function panelFrame(view, captured, nodesFor) {
  const fallback = splitPanel(baseline, baseline.find(layer => layer.glyph === 'vertical_split'));
  const { area = fallback.area, header = fallback.header } = captured;
  const { content, layers, secondaryArea } = view;
  const card = layers.find(layer => layer.name === 'ws-areas');
  const glyphColor = layers.find(layer => layer.glyph === 'search')?.color;
  const surface = captured.area?.fill ?? secondaryArea?.surface ?? card?.fill ?? area.fill;
  const separator = captured.divider?.width ?? (captured.area || secondaryArea?.resizable === false ? 0 : 2);
  const areaWidth = captured.area?.width ?? (Number.isFinite(secondaryArea?.width) ? secondaryArea.width : area.width);
  const width = areaWidth + separator, height = captured.area?.height ?? content.height;
  if (!(width >= 32 && width <= 16384 && height > 0 && height <= 16384)) throw new Error('Invalid Workspace panel geometry');
  const x = captured.area ? area.x - separator : content.x + content.width - width;
  const borderColor = captured.divider?.fill ?? card?.stroke ?? '#e6e9eb';
  const sourceTitle = header.find(layer => layer.name === 'secondary-area-selected-app-title');
  const descriptionColor = captured.header?.find(layer => layer.content === 'AI Powered')?.color
    ?? layers.find(layer => layer.name?.includes('shortcut') && layer.kind === 'text')?.color ?? '#5f6568';
  const includeSeparator = separator > 0;
  const inPanel = header.flatMap(layer => {
    const mapped = { ...layer, x: layer.x - area.x + separator, y: layer.y - area.y };
    if (mapped.kind === 'rect' && mapped.name.startsWith('Switch secondary app')) mapped.radius = mapped.height / 2;
    if (!captured.area) {
      if (mapped.glyph === 'close') mapped.x += areaWidth - area.width;
      if (mapped.kind === 'rect' && secondaryArea?.buttonFill) mapped.fill = secondaryArea.buttonFill;
      if ((mapped.kind === 'glyph' || mapped.name === 'secondary-area-selected-app-title' || mapped.kind === 'asset') && glyphColor) mapped.color = glyphColor;
      if (mapped.name === 'secondary-area-selected-app-title' && secondaryArea?.titleColor) mapped.color = secondaryArea.titleColor;
      if (mapped.glyph === 'gen_ai' || mapped.content === 'AI Powered') mapped.color = descriptionColor;
    }
    return nodesFor(mapped);
  }).reverse();
  const light = surface === '#ffffff';
  const body = placeholder(areaWidth, height, light ? '#606569' : descriptionColor, light ? '#d6dadd' : borderColor, sourceTitle?.content ?? 'Copilot');
  for (const node of body) node.x += separator;
  const edge = { type: 'rectangle', name: 'Secondary area divider', x: 0, y: 0, width: includeSeparator ? separator : 2,
    height, fill: fill(borderColor) };
  return { ...frame('Copilot panel', 'panel', { x, y: captured.area?.y ?? content.y, width, height }, [...inPanel, ...body, edge]),
    fill: fill(surface), clipContent: true };
}

/** Return mutually exclusive native shell groups plus the corresponding business slot geometry. */
export function workspaceCopilotLayers(view, requested, nodesFor) {
  const { width, height, layers, content } = view;
  const glyph = layers.find(layer => layer.kind === 'glyph' && layer.glyph === 'vertical_split');
  if (!glyph) {
    if (requested === true) throw new Error('This reviewed Workspace has no Copilot control.');
    return;
  }
  const captured = splitPanel(layers, glyph);
  const title = captured.header?.find(layer => layer.name === 'secondary-area-selected-app-title')?.content ?? view.secondaryArea?.title;
  if (title && title !== 'Copilot') {
    if (requested === true) throw new Error('The reviewed secondary app is ' + title + '. Copilot is unavailable on this Workspace.');
    return;
  }
  const expanded = requested ?? Boolean(captured.area);
  const button = layers.find(layer => layer.kind === 'rect' && layer.name === 'Secondary area' && layer.y < glyph.y + glyph.height);
  const panel = panelFrame(view, captured, nodesFor);
  const closedWidth = content.width + (captured.area ? panel.width : 0);
  if (closedWidth <= panel.width) {
    if (expanded) throw new Error('The reviewed Workspace is too narrow for the Copilot panel.');
    return;
  }
  const bounds = { x: 0, y: 0, width, height };
  const active = button ?? { kind: 'rect', name: 'Secondary area', x: glyph.x + glyph.width / 2 - 16,
    y: glyph.y + glyph.height / 2 - 16, width: 32, height: 32, radius: 16, fill: '#5410bd' };
  const [surface] = nodesFor({ ...active, fill: '#5410bd', radius: 16 });
  surface.stroke = { thickness: 2, align: 'outside', fill: fill('#a794ff') };
  const textColor = layers.find(layer => layer.glyph === 'app_notifications')?.color ?? '#1c2023';
  const groups = [
    { ...frame('Copilot expanded', 'expanded', bounds, [...nodesFor({ ...glyph, color: '#ffffff' }), surface, panel]), visible: expanded },
    { ...frame('Copilot collapsed', 'collapsed', bounds, nodesFor({ ...glyph, color: textColor })), visible: !expanded },
  ];
  const parts = new Set([glyph, button, captured.area, captured.divider, ...(captured.header ?? [])]);
  return { groups, layers: layers.filter(layer => !parts.has(layer)),
    content: { ...content, width: closedWidth - (expanded ? panel.width : 0) } };
}
