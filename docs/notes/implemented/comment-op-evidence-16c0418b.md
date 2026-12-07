# Reuse accepted Preview Comment evidence and independently unchanged live screens in OP.

Record-Version: 2
Task-ID: 16c0418b-27cb-46ff-9ee5-3fc96666267c
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T11:56:25.399360+00:00
Type: feature
Status: complete

## Context

Reuse accepted Preview Comment evidence and independently unchanged live screens in OP.

## Changes

Register confirmed Comment observations in Pencil's existing task review storage. Preserve their source revision, Preview tab, and observed viewport. Resolve OP coverage from the recorded evidence and retain previous sessions whose observed local resources are unaffected.

## Validation

`DSH_E2E_CHROME=1 node --test packages/dsh-node-runtime/live-poc-evidence.test.mjs packages/dsh-node-runtime/poc-review-workflow.test.mjs` passed all 16 tests. The release WASM engine built, and Synapse staged and verified the local runtime manifest. The release preparation restores the HTML guidance contracts and compacts the forced Skill read. The 20 loading and migration checks and the 3 targeted budget and startup checks pass.

In a disposable Studio Electron profile, a real Comment on a Verint copy produced an observation that OP resolved by ID. OP reused the independent Account fixture's desktop screenshot and empty grid result. Only History needed a new screenshot, interaction, grid inspection, and Workspace shell measurement. One supplemental run resolved the task to `poc_ready` and kept the original test tab and Vite process running.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Record source-bound Comment reuse and defer document pushes while node drag is a preview.",
      "sha256": "a9da6cacddfbf2e5ea9d0430e61bda955b9c57381bdc4b8df110b52367793340"
    },
    {
      "path": "docs/kb/product.md",
      "action": "unchanged",
      "reason": "Skill startup wording continues to assign the running prototype to the agent and keeps the existing live-first contract.",
      "sha256": "e07f0530229b50eb2914d8059e01ed54691b7c140c94614925b193dd0ac92138"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Captures made before request tracking continue to require an exact source revision. The existing supplemental runner opens its own Chromium page. Attaching that runner to the existing Studio tab remains open.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/SKILL.md",
      "before": "09e56d6d33b555bd1135d933fd7ba0e43fa2e8fec379951acf8c15f4fd6f3a9b",
      "after": "57e8fd560aae32f474f8c521551a611c1b518024f89c2195550c95850e0d5062"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/04-review-the-visible-page-with-browser-use.md",
      "before": "8cc4b71b22f188b5d3b5519fe74f9a9ee709becd3dca71166b7e282ce92cfd64",
      "after": "e63a779d86b7a10905e3c95f81285a2b1df7e039bab7e5ca742c6227b18d3255"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-browser-runner.mjs",
      "before": "eb2c2cf294577eca5772c0a0cb605098a06571654dc537bcbba68687f3893ce3",
      "after": "71229bf7d9dabe81c2a04e8bf8a57af6dc17f670f21d327a0ee89f4f8bc49264"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-review-evidence.mjs",
      "before": "90587322323958ebaeb29b133a7b61eb5e95ca3e6050073d97b503bd3c96d3ee",
      "after": "fe734af6340be61e23fc9ed862b756f11b08872c214ac8ad9c0a7721c5099d87"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/review-poc.mjs",
      "before": "3899c828394c5b25ccd1b880ccf87f1a80033441422df0c073e955886af5c174",
      "after": "014a739aef0b4da062ceab3fb065cedc03742b899c5fb2bb985548680850c26f"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design/SKILL.md",
      "before": "9c3917978e849102dc19aac2eca59b9bcff89bcb4c1706f7b211bc716cc3c140",
      "after": "68a03874d7eca4cec87cc63f2b5a2f89fa8efb1addc36569e80ff613916f35ce"
    },
    {
      "path": "crates/op-editor-core/src/command_reparent_tests.rs",
      "before": "372e212b7a120ae214134dada7fba708212325565ec10595d9a7e45872b408da",
      "after": "89972ef303b38658905f97a333eeb66c7d3e0ad9159dab8cbf2af3bb18639e7f"
    },
    {
      "path": "crates/op-editor-core/src/drag_mutators.rs",
      "before": "ba89b523a72107bee8e579027b8b05f97d6b0de63b4dba2b66e8092c85f1b35a",
      "after": "f0188ef0db669e19f02a28bfec0cf51e8db90a16b27a4c23bd1a76fc17d9a03b"
    },
    {
      "path": "crates/op-editor-core/src/walkers.rs",
      "before": "0c9c86c738f514ac4c12be14de5194cf5846d29f8dea8a68e96437761948888e",
      "after": "e16198ddf584a68da69e51c505866dfdade830fcc065e33c58e4e5bccec6286c"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow.rs",
      "before": "1549f21ed4b1b4b8a2fe811c9f18c39b91ededce9d770846aae8d17dc14fd28c",
      "after": "3a9cf334dabc850694237509b69ca0eaa6bc89531512d0bae4588628b2c6bfdb"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow_clip.rs",
      "before": "e81892fdcdf62e0ca3202459bfe42cd52d19662a696d1e35b79044fc68beba6a",
      "after": "f4aca687cf2cd5331abdd9da830a11ba3bd438560800e1d3e61396654e36b427"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow_index.rs",
      "before": "71dbb93a2e185104c601468e1ae2e7ec0779588b6fb28365d5178973abdb3fa4",
      "after": "82e9f6bf66f663abe028629a7ad68e39e73953750eb94b605c2ca68d15244fab"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/marquee_flow.rs",
      "before": "c0a274fec545c2c54e391e173a2d23eead4659f3d96ddcef5ba419ae83a65c50",
      "after": "4c9c1fa79b1987f09eb561e54927c5a333b13f85e1e668db0c20c5e490ae85cb"
    },
    {
      "path": "crates/op-host-web/src/canvaskit.rs",
      "before": "00bc7394d04d22513fb3a272387d4de58c1fd37deac36c764fd242160a98f752",
      "after": "570bf64f53666ebcab9219904ddf8d98ceb4eda72112ef26b24540061d48a70b"
    },
    {
      "path": "crates/op-host-web/src/canvaskit/mount.rs",
      "before": "edfa674c16ac8b52e6a950bb97114eef66d5720fe0f9d2a22fbf22a7c8219d62",
      "after": "0b12ec9d9d71254f43c5bc7e1c8b46ae39aa4a41d187dba7868a7e5fbf377e52"
    },
    {
      "path": "crates/op-host-web/src/canvaskit/mount_pointer.rs",
      "before": null,
      "after": "d341f86793d39196a3d8ac271b8e43beac1d9adce393a5ee25b9f5cad36d5a41"
    },
    {
      "path": "crates/op-host-web/src/live_sync_glue.rs",
      "before": "4c0e9e6f39a63cc9eee8a9a0f9d08484004431b9502a78a8415560de3dd8233c",
      "after": "505dff72c965b6f6d990bbb0bb8848d9cb5c070f1de438963493b4e7d4e9f7bf"
    },
    {
      "path": "crates/op-host-web/src/vscode_bridge/helpers.rs",
      "before": "d95700434e495edd4b9e83c9f43ffe6294ddc48dbfeb4c19cd05608291aff432",
      "after": "c861c64dfe12bb3f4ec9a6cf4544cf2b263d30dc94d4fb99ae9f3615e828cdb5"
    },
    {
      "path": "crates/op-host-web/src/vscode_bridge_snapshot.rs",
      "before": "255a9ee42bb21a47786d261db9782d5ae04a1566eaa27435022beedbe0d5f9b8",
      "after": "b3217055870eadaa42970fd9c6c3025f0f8815a8e9eae6ad4a370133a0958595"
    },
    {
      "path": "crates/op-host-web/src/widget_host/node_drag.rs",
      "before": "ba942e54cec5da9af3b344ca2717d9a6337408185d72dbfd62c7fdba492b94cc",
      "after": "f66c8f9abcf8aabd854a748450bdeacbaf6a89fe64366daf1e9ce9ceb2a6d0b8"
    },
    {
      "path": "crates/op-mcp/src/batch_design_dsl.rs",
      "before": "f0f46c235c95d1495dd5a86fc4cabf52790aaba737ec38751985698a48d89efa",
      "after": "ac7624364ae49933ff269c80b0b45fc2138bb2397da14d313c013539c102df9f"
    },
    {
      "path": "docs/kb/product.md",
      "before": "acd33e758a45ece67cb220d3cef0ae5a644c74ceb33a6aa5f8e58138309d8060",
      "after": "e07f0530229b50eb2914d8059e01ed54691b7c140c94614925b193dd0ac92138"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "83ee953691ee9172f91dd99f3e7cd04e62dce159cbe5121617b6cdadd5a48eca",
      "after": "a9da6cacddfbf2e5ea9d0430e61bda955b9c57381bdc4b8df110b52367793340"
    },
    {
      "path": "packages/dsh-node-runtime/live-poc-evidence.mjs",
      "before": "bfc28f25f02be2e0ea8f690fc1af31e3fc878c7e327ebb4e10dc48d71f7b373f",
      "after": "23cf49bc6ad134904e8b3a45563f488ed8bea953eff1badd179286be49172546"
    },
    {
      "path": "packages/dsh-node-runtime/live-poc-evidence.test.mjs",
      "before": "0c1908c617a7c45d2a5a0159eaef41456d65682fe03d56b522c3b49d5198443b",
      "after": "8b9912e16fe48783c6022df4929a54415ff19ef4f2e5a213c3c2fa601f6cbbd2"
    },
    {
      "path": "packages/dsh-node-runtime/skills/synapse-design-html/SKILL.md",
      "before": "e41060cb43ce88b3bf7e24f1e2fd00dcd92311b2d8bffc87e2755c34e10f5e88",
      "after": "57e8fd560aae32f474f8c521551a611c1b518024f89c2195550c95850e0d5062"
    }
  ]
}
```

Completed-At: 2026-12-07T01:47:54.727857+00:00
