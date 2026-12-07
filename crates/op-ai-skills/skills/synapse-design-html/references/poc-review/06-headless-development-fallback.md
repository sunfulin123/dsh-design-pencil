## Headless development fallback

Batch related fixes, then check two or three representative sessions: the main view, its principal dialog and its principal drawer. Choose actual selectors from the implementation. Do not omit requested features to make verification shorter.

```sh
node scripts/review-poc.mjs dev --url http://127.0.0.1:<preview-port>/ --source <task-dir> --out <task-dir> --temp <temp-dir> --steps <temp-dir>/review/steps.json --sessions main,dialog,drawer
```

Without a plan the tool captures desktop and phone main views. With a plan it defaults to the first three sessions; `--sessions` selects exact names. `--viewports 1440,390` runs the selected sessions at those widths. `--scheme light|dark` emulates the browser appearance; applications with an explicit theme menu still require their own theme actions. A development session with specified checks captures only requested images and can collect layout measurements without screenshots. Each run launches one browser and reports counts and timings.

Development output stays under `<temp-dir>/review/dev/` and `<temp-dir>/review/dev-report.json` (under `<task-dir>/review/` when no `--temp` is given). Development captures supply OP evidence for the current source. Static export requires its own build and final ledger. A source change during capture fails rather than producing mixed-revision evidence.

### Layout checks on the same capture

For a new or changed layout, put `layout` on the relevant screenshot steps. Each entry names the region, its user purpose and the relationships to verify. Add these to the existing interaction sessions. Use separate desktop and narrow sessions when groups wrap differently. Wait for the affected region to settle before the screenshot. For Workspace, set the screenshot's `frame` to the business iframe.

```json
{
  "action": "screenshot",
  "frame": "iframe[data-primary-frame]",
  "selector": "main",
  "out": "list.png",
  "layout": [{
    "region": "Filters",
    "purpose": "Narrow the list by name and status",
    "checks": [
      {"kind": "inside", "target": "#search", "reference": "#filters"},
      {"kind": "separate", "target": "#status", "reference": "thead"},
      {"kind": "bottom", "target": "#status", "reference": "#search"},
      {"kind": "gapY", "target": "#search", "reference": "#search-label", "expected": 8}
    ]
  }]
}
```

Each selector must match one visible element in the step's frame. `inside` checks containment and clipping by overflow-hidden ancestors. `separate` detects rectangle overlap between regions intended to stay apart. `left`, `bottom`, `centerX` and `centerY` compare the same coordinate of both boxes. `gapX` measures from the reference's right edge to the target's left, and `gapY` from its bottom to the target's top. Set `expected` only for gaps, in CSS pixels from the applicable standard. Checks allow 2px for rounding and report missing targets as unverified. Select the bounds of an internal scrolling region when testing its placement and inspect the contents separately. Check typography and visual balance in the existing capture.
