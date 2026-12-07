/** Check only the layout relationships declared for a captured business region. */
import { frameExpression } from "./poc-browser-actions.mjs";

const relations = new Set(["inside", "separate", "left", "bottom", "centerX", "centerY", "gapX", "gapY"]);
const isGap = (kind) => kind === "gapX" || kind === "gapY";
const nonempty = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;

export function validateLayoutRegions(layout) {
  if (layout === undefined) return;
  if (!Array.isArray(layout) || !layout.length || layout.length > 12)
    throw new Error("Screenshot layout requires 1 to 12 regions");
  for (const region of layout) {
    if (!nonempty(region?.region, 120) || !nonempty(region.purpose, 240))
      throw new Error("Each layout region requires a short region name and user purpose");
    if (!Array.isArray(region.checks) || !region.checks.length || region.checks.length > 8)
      throw new Error("Each layout region requires 1 to 8 checks");
    for (const check of region.checks) {
      if (!relations.has(check?.kind) || !nonempty(check.target, 512) || !nonempty(check.reference, 512)
          || check.target === check.reference)
        throw new Error("A layout check requires a supported kind and two distinct CSS selectors");
      if (isGap(check.kind) && (!Number.isFinite(check.expected) || check.expected < 0))
        throw new Error("A layout gap check requires a non-negative expected distance in CSS pixels");
      if (!isGap(check.kind) && check.expected !== undefined)
        throw new Error("Only layout gap checks accept an expected distance");
    }
  }
}

function measureRegions(regions) {
  const rects = new Map();
  const box = (selector) => {
    if (!rects.has(selector)) {
      const matches = document.querySelectorAll(selector);
      const node = matches.length === 1 ? matches[0] : null;
      const rect = node?.getBoundingClientRect();
      rects.set(selector, rect?.width > 0 && rect.height > 0 && node.checkVisibility({
        checkOpacity: true, checkVisibilityCSS: true,
      }) ? { node, rect } : null);
    }
    return rects.get(selector);
  };
  const outside = (a, b, x = true, y = true) => Math.max(
    0,
    ...(x ? [b.left - a.left, a.right - b.right] : []),
    ...(y ? [b.top - a.top, a.bottom - b.bottom] : []),
  );
  const bounds = (element) => {
    const r = element.getBoundingClientRect();
    const sx = r.width / element.offsetWidth || 1;
    const sy = r.height / element.offsetHeight || 1;
    const left = r.left + element.clientLeft * sx;
    const top = r.top + element.clientTop * sy;
    return { left, top, right: left + element.clientWidth * sx, bottom: top + element.clientHeight * sy };
  };
  const clipped = (node, rect) => {
    let pixels = 0;
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      const x = /^(hidden|clip)$/.test(style.overflowX);
      const y = /^(hidden|clip)$/.test(style.overflowY);
      if (x || y) pixels = Math.max(pixels, outside(rect, bounds(parent), x, y));
    }
    return pixels;
  };
  const distance = (kind, target, reference) => {
    const a = target.rect, b = reference.rect;
    switch (kind) {
      case "inside": return Math.max(outside(a, b), clipped(target.node, a));
      case "separate": return Math.max(0, Math.min(
        Math.min(a.right, b.right) - Math.max(a.left, b.left),
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top),
      ));
      case "left": return a.left - b.left;
      case "bottom": return a.bottom - b.bottom;
      case "centerX": return (a.left + a.right - b.left - b.right) / 2;
      case "centerY": return (a.top + a.bottom - b.top - b.bottom) / 2;
      case "gapX": return a.left - b.right;
      case "gapY": return a.top - b.bottom;
    }
  };
  return regions.map(({ region, purpose, checks }) => ({
    region, purpose, checks: checks.map(({ kind, target, reference, expected = 0 }) => {
      const check = { kind, target, reference, expected };
      try {
        const a = box(target), b = box(reference);
        if (!a || !b) {
          return { ...check, status: "unverified", reason: `${!a ? target : reference} must match one visible element` };
        }
        const actual = Math.round(distance(kind, a, b) * 10) / 10;
        return { ...check, actual, status: Math.abs(actual - expected) <= 2 ? "pass" : "fail" };
      } catch (error) {
        return { ...check, status: "unverified", reason: String(error.message) };
      }
    }),
  }));
}

export async function inspectLayoutRegions(page, step, session, timeoutMs) {
  const layoutRegions = await page.evaluate(
    frameExpression(step.frame, `(${measureRegions.toString()})(${JSON.stringify(step.layout)})`),
    { evalTimeoutMs: timeoutMs },
  );
  const findings = layoutRegions.flatMap(({ region, checks }) =>
    checks.filter(({ status }) => status !== "pass").map((check) => ({
      severity: "P1",
      category: "layout",
      rule: check.status === "unverified" ? "layout-unverified" : `layout-${check.kind}`,
      location: `${session.name} / ${region}`,
      message: check.reason ?? `${check.target} relative to ${check.reference}: ${check.kind} measured ${check.actual}px, expected ${check.expected}px (2px tolerance).`,
    })),
  );
  return { layoutRegions, findings };
}
