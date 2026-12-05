// OP siblings paint front to back. Keep the card rim and drawer control above opaque business content.
export function workspaceCard(layers) {
  const area = layers.find(l => l.name === 'ws-areas' && l.kind === 'rect');
  if (!area) return;
  const drawer = layers.find(l => l.name === 'ws-drawer' && l.kind === 'rect');
  const joined = drawer && Math.abs(drawer.x + drawer.width - area.x) <= 1 && Math.abs(drawer.y - area.y) <= 1;
  const x = joined ? drawer.x : area.x, y = area.y;
  const width = area.x + area.width - x, height = area.height;
  const radius = area.radii?.[1] ?? (joined ? drawer.radius : area.radius) ?? 0;
  if (!radius) return; // Compact layouts have open right and bottom edges.
  const border = area.border || 0;
  const bg = layers.find(l => l.name === 'ui-container')?.fill;
  const parts = [];
  const fill = color => [{ type: 'solid', color }];
  // Paint only the four corners outside the round card. Content stays editable under its transparent center.
  if (radius && bg) {
    const r = radius, w = width, h = height;
    const d = `M0 0H${w}V${h}H0Z M${r} 0H${w-r}Q${w} 0 ${w} ${r}V${h-r}Q${w} ${h} ${w-r} ${h}H${r}Q0 ${h} 0 ${h-r}V${r}Q0 0 ${r} 0Z`;
    parts.push({type:'path', name:'Workspace card corners', x, y, width, height, d, fillRule:'evenodd', fill:fill(bg)});
  }
  if (border && area.stroke) parts.push({type:'rectangle', name:'Workspace card outline', x, y, width, height,
    locked:true, cornerRadius:radius, fill:[], stroke:{align:'inside',thickness:border,fill:fill(area.stroke)}});
  if (joined && area.stroke) parts.push({type:'rectangle', name:'Navigation divider', x:area.x, y:y+border, width:1, height:height-2*border, fill:fill(area.stroke)});
  const toggle = new Set(layers.filter(l => l.drawerToggle));
  // Older review captures have glyph geometry but no element role.
  if (!toggle.size && drawer) {
    const glyph = layers.find(l => l.kind === 'glyph' && l.glyph === 'last_page' && Math.abs(l.x + l.width/2 - drawer.x - drawer.width) < 16);
    if (glyph) {
      toggle.add(glyph);
      const button = layers[layers.indexOf(glyph)-1];
      if (button?.kind === 'rect' && button.x <= glyph.x && button.y <= glyph.y && button.x+button.width >= glyph.x+glyph.width) toggle.add(button);
    }
  }
  return { area, drawer:joined ? drawer : undefined, parts, toggle };
}
