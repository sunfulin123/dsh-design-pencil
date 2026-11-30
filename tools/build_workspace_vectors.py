"""Compile the pinned Cobalt icon font and upstream SVGs into unit-square OP paths."""
import json
import re
from pathlib import Path
from xml.etree import ElementTree
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont

assets = Path(__file__).resolve().parents[1] / "packages/dsh-node-runtime/workspace-template"
font = TTFont(assets / "Material-Icons-TD-3.6.0.ttf")
glyphs = font.getGlyphSet()
em = font["head"].unitsPerEm
def number(v):
    return f"{v:.6f}".rstrip("0").rstrip(".") or "0"

def outline(draw, transform):
    pen = SVGPathPen(glyphs, ntos=number)
    draw(TransformPen(pen, transform))
    bounds = BoundsPen(glyphs)
    draw(TransformPen(bounds, transform))
    return {"d": pen.getCommands(), "bounds": [round(v, 6) for v in bounds.bounds]}

cmap = {name: chr(code) for code, name in font.getBestCmap().items()}
icons = {}
for lookup in font["GSUB"].table.LookupList.Lookup:
    for table in lookup.SubTable:
        for first, rules in getattr(table, "ligatures", {}).items():
            for rule in rules:
                sequence = [first, *rule.Component]
                if all(k in cmap for k in sequence):
                    label = "".join(cmap[k] for k in sequence)
                    if re.fullmatch(r"[a-z0-9_]+", label):
                        icons[label] = outline(glyphs[rule.LigGlyph].draw, (1/em, 0, 0, -1/em, 0, font["hhea"].ascent/em))

products = {}
for f in sorted(assets.glob("*.svg")):
    root = ElementTree.parse(f).getroot()
    _, _, width, height = map(float, root.attrib["viewBox"].split())
    shapes = []
    for path in root.iter("{http://www.w3.org/2000/svg}path"):
        d = outline(lambda pen: parse_path(path.attrib["d"], pen), (1/width, 0, 0, 1/height, 0, 0))
        fill = path.get("fill")
        if path.get("class") == "cls-2":
            fill = re.search(r"\.cls-2\s*\{[^}]*fill:\s*(#[0-9a-fA-F]+)", f.read_text())[1]
        shapes.append({**d, "color": fill or "#000000", "fillRule": path.get("fill-rule", "evenodd")})
    products[f.name] = shapes

(assets / "vectors.json").write_text(json.dumps({"glyphs": icons, "products": products},
    ensure_ascii=True, sort_keys=True, separators=(",", ":")) + "\n")
