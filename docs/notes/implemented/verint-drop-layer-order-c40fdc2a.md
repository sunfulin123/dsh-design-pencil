# Keep a multi-selection visible when its drop stays inside a clipped container

Record-Version: 2
Task-ID: c40fdc2a-fc1c-48cc-bd25-73ed21db9b7e
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T10:57:10.125383+00:00
Type: fix-bug
Status: complete

## Context

Two selected text layers could end beyond the Workspace content clip after a drag whose destination kept their original parent. The layers still existed but the canvas clipped their text at the bottom of the Workspace.

## Changes

When the drag keeps a free-positioned sibling selection in its existing clipping container, translate the selection together to fit its clip. The existing gesture history, reparenting, and auto-layout insertion paths still own their respective behavior.

## Validation

The runtime built with `bash packages/dsh-node-runtime/build-web.sh` and `bash packages/dsh-node-runtime/build-engine.sh`. The Studio Electron run `pnpm exec playwright test --config=test-results/verint-together.config.ts` passed against the updated runtime. The baseline placed two empty state labels past the 938-pixel clip. The candidate kept their original parent and spacing and rendered both strings after release. It preserved the corrected coordinates through save, undo, redo, and reopen. `cargo test --locked -p op-editor-ui --lib` had 1,847 passes and the same four drawing assertion failures on the baseline checkout and the candidate.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Keeping a free-positioned selection under its original clipping parent must preserve visibility when it fits",
      "sha256": "83ee953691ee9172f91dd99f3e7cd04e62dce159cbe5121617b6cdadd5a48eca"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

The isolated verification opens a copy. A selection wider or taller than the clip cannot fit on that axis.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow_clip.rs",
      "before": null,
      "after": "e81892fdcdf62e0ca3202459bfe42cd52d19662a696d1e35b79044fc68beba6a"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow_index.rs",
      "before": "9f89f785b77262986fc170cf8ed1702d2b4b864c3b5d96be9d362c536b237491",
      "after": "71dbb93a2e185104c601468e1ae2e7ec0779588b6fb28365d5178973abdb3fa4"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/mod.rs",
      "before": "773ac1ff60617cae1d9a4425522d7efd5cec8c908d167c447550f251e2b24363",
      "after": "71fcef889b0020b26c39fe1c86eda24848e00904557c24daff18855ffb155b8f"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "69d64bb9fdffbc9fdf34b9e3ee1d4c41beb5c96be610978bc1c2f7678c82e03b",
      "after": "83ee953691ee9172f91dd99f3e7cd04e62dce159cbe5121617b6cdadd5a48eca"
    }
  ]
}
```

Completed-At: 2026-12-06T11:15:32.105914+00:00
