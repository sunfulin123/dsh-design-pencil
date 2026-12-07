# Keep manual Workspace editing scoped and preserve selection, links and undo

Record-Version: 2
Task-ID: 53e7b508-3b35-4b70-9917-fc98e1523100
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T09:54:28.505241+00:00
Type: fix-bug
Status: complete

## Context

Keep manual Workspace editing scoped and preserve selection, links and undo

## Changes

Pencil scopes Workspace marquee selection to editable business containers, gives a multi-selection one drop target, and keeps default chrome locking editable through the layer panel. Copy retargets navigation within a duplicated flow, cut copies only removed layers, grouping works inside a frame, and a no-op reorder leaves undo alone. Studio separates manual source persistence from automated template checking.

## Validation

`cargo test --locked -p op-editor-core --lib` passed 1,286 tests. A clean Web and Node/WASM build produced the local `0.8.5-synapse.24` candidate. Browser fixtures exercised keyboard grouping, ordered multi-selection drag, Workspace marquee, clipboard operations, and undo. Studio Electron opened a copy of the Verint Workspace design, saved a manual edit inside an explicitly unlocked rim, persisted undo and redo, and reopened the saved change. The original source checksum matched.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Workspace state instances and their master share Pencil layer locks; manual source writes use the normal host file contract",
      "sha256": "df6e0c66282d5d8807e65fe16ebe58348d8989b8b2961cf07e12e860794708fb"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

The checked-in release pin stays unchanged. The local candidate and Verint copy verification use isolated desktop data; the original design and session are outside the fixture.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-editor-core/src/clipboard.rs",
      "before": "a822c829dbf8d6d7b0ae784de78ecdadf93af0c540ede68bafea6fdedf986737",
      "after": "2263f8b08bdcb3cd6373ce6fc2a2c7366e2d564dc4722641873b05fec0146a7a"
    },
    {
      "path": "crates/op-editor-core/src/grouping.rs",
      "before": "5b5b5871a08d16ce7fb20cb952a1db2b15329f07d3c213772c305fa531b16ad0",
      "after": "3fe7396a4a8ba1ed853eba5886776e3592bedd7a93e0f5ec8e81986ff5aa7319"
    },
    {
      "path": "crates/op-editor-core/src/host_drag_state.rs",
      "before": "48198a9297e8a73c574d7305dce8a56d1af32230e6c45d51ef0352e9e16f0dbb",
      "after": "dec8b54016547e6bc86bfefd329a8eb8ea9ea1291684c9e8c44d4c6f9bc4520c"
    },
    {
      "path": "crates/op-editor-core/src/host_drag_transitions.rs",
      "before": "8f27c3a8254bf17b88b87d611607e84afae64a8a24f4dc7dc3d12925ab87fea6",
      "after": "1c0c16950bb881c9c3072ba9378110e51f3cac40b325b69478974ebcb629cbf9"
    },
    {
      "path": "crates/op-editor-core/src/host_keyboard_transitions.rs",
      "before": "68dc518d984ff8731311054a0d632f33ab07a5615853610f7d83f31dbf258273",
      "after": "b7eea46070b15ee2fdd2260f0a1a850bf19477dc03a4e72df4cd55c44148778d"
    },
    {
      "path": "crates/op-editor-core/src/mutators.rs",
      "before": "2732b613e405dabfbb8ebc09501a4c67cd4c0281fa12c40b74d863dae52b6207",
      "after": "43c9df67cfa04c4bf80dd8958db2a209026fa6a6e123660de28bae378b932371"
    },
    {
      "path": "crates/op-editor-core/src/pen_node_ext.rs",
      "before": "52713324401eda3b715eef94ad6751bc3ff12a95d68b725665c14aff0f85eaa6",
      "after": "9a3afe4f891f00cfc0b97604cbe5aa1c9c272d5288a38e631c749cd5bb2f2d17"
    },
    {
      "path": "crates/op-editor-core/src/tests_mutators/tree_ops.rs",
      "before": "2c8eea02c94e2edcca228938a6df06852d9ad24a8e2387b18e8ab927a6e8c9a4",
      "after": "55260052f0c0fbe924d41fc6387b6fedb2e7bf945a7d41004b918f23ac69fb0c"
    },
    {
      "path": "crates/op-editor-core/src/walkers.rs",
      "before": "efadb0611fc23fbea6f51fa564a4e820cd3df001e061ebf4dcfc1d114f651f52",
      "after": "0c9c86c738f514ac4c12be14de5194cf5846d29f8dea8a68e96437761948888e"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow.rs",
      "before": "03fb2442f76cafda4fae36e6f39a4e0a0d421be425f096361fab6be302be923c",
      "after": "1549f21ed4b1b4b8a2fe811c9f18c39b91ededce9d770846aae8d17dc14fd28c"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow_index.rs",
      "before": "6096777716216da1a1104b3f471c565d214755a981e605ad58a0d6af310a02a6",
      "after": "9f89f785b77262986fc170cf8ed1702d2b4b864c3b5d96be9d362c536b237491"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/layer_panel.rs",
      "before": "2ac83e7561c3ee68264471086ff0bff40891cdc53a6bc2af53b0a815c2a3ac4f",
      "after": "0d798ef1ab12c57ab28de3c1beb76958a3e4c76d7af021cd094b46c487ad64e9"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/layer_panel_walkers.rs",
      "before": "099b63b36824e906d9e137ef50df080fe719632019315688aee8a23ba935f18f",
      "after": "33162bea7f3305f4d80267f3ccefba62c8242ee7e969c862e47064e757382d1c"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/marquee_flow.rs",
      "before": "a49d4baed81f5837e91c2911fadbf629b1bc834e29e5310ffcdb593b50afb949",
      "after": "c0a274fec545c2c54e391e173a2d23eead4659f3d96ddcef5ba419ae83a65c50"
    },
    {
      "path": "crates/op-host-native/src/widget_host/press_canvas_tiers.rs",
      "before": "3ab24b408bfa9e4125942776b49bbc87f1fbb87437c952a1f179b9b999832e42",
      "after": "acfaf033345a3d32228124db5da75448ef3c365f931fe1411d6ee6714cf7cf67"
    },
    {
      "path": "crates/op-host-web/src/canvaskit/mount_keyboard.rs",
      "before": "14733985448414a0eeaa03eecc167cf2b364b658b2c36f15f2c730fcf63b98ad",
      "after": "e94e9a3188fcd37bb151c82476a2f78e124f04f51d98fae4af02d22c0f857db8"
    },
    {
      "path": "crates/op-host-web/src/widget_host/group_ops.rs",
      "before": "04b344b88ac84b52e1728dafeba5759524036e5aa915922cc859bf6ca255b864",
      "after": "1b3b4f1b9ece5cb6f4b9a491a2efd5ffc265875f50e466e82088303f0b149071"
    },
    {
      "path": "crates/op-host-web/src/widget_host/press_canvas_tiers.rs",
      "before": "63e0839a183f05e6261ffeed489a5813de0f5279b0c6fc66aed6ae755b6b46ef",
      "after": "76343018f005ae70300ba8190efa36a051edd84257b283099b19385ed50f5a0e"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "e6c9c46e8f4282ce2f2ffe0dc9cf1b0ad46c2681c44851024a125e7808ee2256",
      "after": "df6e0c66282d5d8807e65fe16ebe58348d8989b8b2961cf07e12e860794708fb"
    },
    {
      "path": "tools/code-line-baseline.json",
      "before": "6223a6067e0b330848a0236472863bd156f3d619a9bce7718247b3fba38bb552",
      "after": "a7e42da6e9dcdfda1fe0a67d04a8cbe1f4693acbbe04ddeb85b5f40bf2618d3b"
    }
  ]
}
```

Completed-At: 2026-12-06T10:20:22.477858+00:00
