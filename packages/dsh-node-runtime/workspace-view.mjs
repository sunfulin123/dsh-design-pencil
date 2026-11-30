// Executed in Chromium. Capture the canonical shell only; business frames and the
// external review toolbar are separate surfaces and never enter this template.
export function readWorkspaceView() {
  const win = document.querySelector('[data-testid="workspace-window"]');
  const app = win?.querySelector('iframe[data-primary-frame]');
  if (!app || !app.getBoundingClientRect().width) return null;
  const origin = win.getBoundingClientRect();
  const box = r => ({ x: r.x - origin.x, y: r.y - origin.y, width: r.width, height: r.height });
  const layers = [];
  const color = css => {
    const c = css.match(/^[\d.\s,rgba()]+$/)?.[0].match(/[\d.]+/g)?.map(Number);
    if (!c || c.length < 3 || c[3] === 0) return undefined;
    return '#' + [...c.slice(0, 3), ...(c.length > 3 ? [255 * c[3]] : [])]
      .map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  };
  function visit(el) {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (style.display === 'contents' || (!rect.width && style.overflow === 'visible')) {
      for (const child of el.children) visit(child);
      return;
    }
    if (!rect.width || !rect.height || rect.right <= origin.left || rect.bottom <= origin.top ||
        rect.left >= origin.right || rect.top >= origin.bottom ||
        style.visibility === 'hidden' || style.opacity === '0' || el.tagName === 'IFRAME') return;
    const bounds = box(rect);
    const name = el.getAttribute('aria-label') || el.getAttribute('data-testid') || el.classList[0] || el.localName;
    const add = (kind, fields) => layers.push({ kind, name, ...bounds, ...fields });
    const mask = style.maskImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
    if (el.tagName === 'IMG' || mask) {
      add('asset', { url: mask || el.src, color: mask ? color(style.backgroundColor) : undefined });
      return;
    }
    if (el.tagName === 'I' && style.fontFamily.includes('Material-Icons-TD')) {
      add('glyph', { glyph: el.textContent.trim(), color: color(style.color) });
      return;
    }
    const fill = color(style.backgroundColor);
    const stroke = color(style.borderTopColor);
    const border = parseFloat(style.borderTopWidth);
    if (fill || (border && stroke)) add('rect', { fill, border, stroke, radius: parseFloat(style.borderTopLeftRadius) });
    for (const child of el.childNodes) {
      if (child.nodeType === Node.ELEMENT_NODE) { visit(child); continue; }
      if (child.nodeType !== Node.TEXT_NODE || !child.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(child);
      const r = range.getBoundingClientRect();
      if (!r.width || !r.height || r.right < origin.left || r.x >= origin.right) continue;
      add('text', { ...box(r), content: child.textContent.trim(), size: parseFloat(style.fontSize),
        weight: style.fontWeight, color: color(style.color) });
    }
  }
  visit(win);
  return { width: origin.width, height: origin.height, content: box(app.getBoundingClientRect()), layers };
}
