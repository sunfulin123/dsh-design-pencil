# Keep Workspace marquee selections when dragging through a child layer

Record-Version: 2
Task-ID: b5852d38-031f-41f2-902f-3fac7857c87b
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T10:28:25.205583+00:00
Type: fix-bug
Status: complete

## Context

Marquee selected two existing modules in Studio’s embedded Pencil editor. Pressing the label inside either selected frame switched selection to the text and prevented the pair from moving.

## Changes

For a plain press inside a multi-selection, the editor resolves to the selected layer on the hit path. The regular single-selection and Shift paths still use the deepest hit.

## Validation

`cargo test --locked -p op-editor-core --lib` passed 1,287 tests with one ignored, including selection retention through a child and the unchanged Shift path. `bash packages/dsh-node-runtime/build-web.sh` and `bash packages/dsh-node-runtime/build-engine.sh` passed. In Studio Electron, a byte-for-byte copy of an existing Workspace design reproduced the loss of selection before the fix. With the new runtime, the same mouse gesture selected two existing frames and moved both by the same amount. The test checked the final coordinates on disk and in the reopened editor, including a saved undo and redo, and matched the original source checksum.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "The press target preserves a selected ancestor during an ordinary multi-selection drag",
      "sha256": "69d64bb9fdffbc9fdf34b9e3ee1d4c41beb5c96be610978bc1c2f7678c82e03b"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Local runtime verification uses a disposable Studio profile. The test waits for the final matching on-disk coordinates and the save acknowledgement before undo, redo or close. One earlier undo during an unsettled save changed the canvas without updating the observed disk copy. The active Studio process, its workspace and its development server stay outside the test.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-editor-core/src/host_drag_transitions.rs",
      "before": "1c0c16950bb881c9c3072ba9378110e51f3cac40b325b69478974ebcb629cbf9",
      "after": "f9dc520d1aeb6ef2f554146e197848a51f419147622ade572c7db4fd25d3ddbc"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "df6e0c66282d5d8807e65fe16ebe58348d8989b8b2961cf07e12e860794708fb",
      "after": "69d64bb9fdffbc9fdf34b9e3ee1d4c41beb5c96be610978bc1c2f7678c82e03b"
    }
  ]
}
```

Completed-At: 2026-12-06T10:41:52.842125+00:00
