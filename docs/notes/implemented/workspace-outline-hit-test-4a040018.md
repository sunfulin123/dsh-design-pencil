# Keep the Workspace outline visible while allowing direct canvas selection of business layers.

Record-Version: 2
Task-ID: 4a040018-b327-47bb-94ca-15459e3e8874
Base-Ref: 398c666cf410e853480323c4405f31fcc4ad303b
Started-At: 2026-12-05T18:06:04.881079+00:00
Type: fix-bug
Status: complete

## Context

The Workspace trim paints above business content. Pencil's bounds-based hit test treated its stroke-only outline as a full clickable rectangle, while the layer tree could select the underlying nodes directly.

## Changes

Set `locked: true` on the decorative `Workspace card outline` in the reviewed template compiler and its baked offline counterpart. A locked node still paints and its own body stops intercepting clicks.

## Validation

- The two targeted template assertions failed before the fix because the outline was unlocked.
- `DSH_E2E_CHROME=1 node --test workspace-template.test.mjs workspace-copilot.test.mjs` passed all 13 tests from the Node runtime directory with the pinned CanvasKit bundle.
- `node /tmp/op-workspace-outline.p0MLst/validate.mjs /tmp/op-workspace-outline.p0MLst offline baseline` reproduced four blocked clicks. The corresponding `offline` and `reviewed` runs selected the button, text, table, and table cell. The browser canvas screenshots of the offline baseline and fixed versions were pixel-identical before selection.
- The repository maintenance gate, `bash tools/check-maintenance.sh --base origin/main --task 4a040018-b327-47bb-94ca-15459e3e8874`, and `git diff --check` passed.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [],
  "none_reason": "The product and runtime MCP knowledge already describe an editable business area under a visible Workspace rim. The fix restores that behavior without changing template geometry, rendering, or the tool interface."
}
```

## Risks and follow-up

Newly generated boards receive the default. Existing documents retain the lock state already serialized in their trim component.

## Changed files

```json
{
  "files": [
    {
      "path": "packages/dsh-node-runtime/workspace-card.mjs",
      "before": "a19837da2230c3bc4c8176552bd7bb67ad5c90ba8060d56d351078c6cdb556df",
      "after": "c1f31ef1204eddd8e6a6d5690b5b6dd9c54f7dca672201ea1c8a078632a918e2"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.test.mjs",
      "before": "ce63a6eba0b5fa57014c24d7dfd3da5e17d3deb7375c12673855a3d7cb3fed39",
      "after": "b677745daa1446d05dbcc3d125fef750a2a4eb04c3cf56d1b430462f3f8d32b4"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/default.op",
      "before": "dae4aedcc56b00d9eba35e19bfca06648adbcdd2af39ccdd2e8ec22cce3a9cb4",
      "after": "55676c2de09344dbc504382ad0e6d3bc8d93bb0cc520ca43806f2bd82b0da74b"
    }
  ]
}
```

Completed-At: 2026-12-05T18:09:59.088277+00:00
