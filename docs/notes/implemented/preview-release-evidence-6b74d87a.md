# Reapply and verify the final Pencil .24 source diff against its main baseline.

Record-Version: 2
Task-ID: 6b74d87a-30f8-4e03-96d7-6853fe81c561
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-07T02:03:09.380781+00:00
Type: tooling
Status: complete

## Context

Reapply and verify the final Pencil .24 source diff against its main baseline.

## Changes

Reapplied the release source diff to the published main baseline and verified the resulting files against the publication checkout. Moved the existing multi-selection drop write phase out of the pointer-rate lookup index without changing its body or call order. This leaves the index under the source-size cap and records the final source fingerprints for the release.

## Validation

- `bash packages/dsh-node-runtime/build-engine.sh`, `bash packages/dsh-node-runtime/build-web.sh` and `node scripts/stage-dsh-runtime.mjs` passed on the release candidate before the module split.
- `cargo fmt --all -- --check`, `python tools/check_code_line_cap.py --baseline-ref origin/main` and the changed-file `oxlint` check passed after the module split. Lint warnings are recorded separately.
- `node --test --test-concurrency=2 packages/dsh-node-runtime/*.test.mjs` passed 358 tests with 57 optional cases skipped.
- `cargo test --locked -p op-editor-ui --lib` passed 1,847 tests. The four overlay and text-paint failures reproduced when rerun by name on a detached checkout of the unchanged main baseline.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Verify the live-first prototype and Cobalt review contracts against the final release source.",
      "sha256": "374e4da603f90b8774c5f97641f7aed68af9946604e7786a5eb9f36826a83722"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Verify scoped Visual and Comment evidence reuse, the staged Node/WASM runtime contract and the existing drag save boundary.",
      "sha256": "6c9f87284f32ec3155de20e2554524f14f9eb774c9fb553c6140ea1855379dc0"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

The release workflow builds the published revision and generates its own archive checksum. The known baseline paint assertions are outside the drop-commit module split.

## Changed files

```json
{
  "files": [
    {
      "path": ".github/workflows/dsh-runtime-release.yml",
      "before": "caa84619dc8662116f4775adc2ca1845d7f6be1cdef288cc570503e758bbb55b",
      "after": "a18f4a0cbdff14e89ec58960551759891b1e86c7e668f36412fe7de9a4377158"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/SKILL.md",
      "before": "0bc269657c332afd87eda2f1cdc170ace02a3359576d64c253a7cd042002dc0d",
      "after": "57e8fd560aae32f474f8c521551a611c1b518024f89c2195550c95850e0d5062"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/01-before-implementation.md",
      "before": "7fc4fc1d8efeef635f482267e8060f123a4d2a406ed9506c4db3951496c84987",
      "after": "87f8561c2e17a5314bd38df695497006023ffc9296bf9453c522e7a603a0a9b8"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/02-local-revisions.md",
      "before": "bdb0f89738e4668068dceb29f570fe933dc6ca1dcdbb928f362eb8b603d9e13b",
      "after": "382741acb3b9bae375f0944c4d20c58da7d42146ea7a4a83d9a0080568caca68"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/04-review-the-visible-page-with-browser-use.md",
      "before": "d273dd8250d933c6aeb80de5c2b8bccfca4ab527da7e13b11ff9510109ad8f72",
      "after": "e63a779d86b7a10905e3c95f81285a2b1df7e039bab7e5ca742c6227b18d3255"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/06-headless-development-fallback.md",
      "before": "ea76956d125fc6e39f9284a42656a38fdcfe588ece75aefa35f3fa913b054a1f",
      "after": "66a436cabab738670c2dcf3439b96cb0723d3aa18886ae359a4ac3af0cc07aee"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/08-final-review-after-related-changes-are-complete.md",
      "before": "d5cf3e769e9ff9c337a274ee482831843b0acf01cb6805ec7439c61c643546d2",
      "after": "ba9ad181507cb9ec3cba6eda26375778652b72e7b4f08c6f963a2e61f49f5ac4"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/summary.md",
      "before": "d22405fcca0bd8029696fc0cd89f931d7c54f777b4d9f784445efd2ebb9ed7f6",
      "after": "9c24f46ab8d3f66a7403dbc987466691950aad750e1fe5fa153de0f12358ca75"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/review/_index.md",
      "before": "e0943d609e71b46fd260f6391e4a5b2219417ccdb2d3a77c6432c8c58da5a65a",
      "after": "e360ba41a750f7518ee1c1d1f1386ac69080df9c492030ab08ee45c7f2b47f8a"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-browser-runner.mjs",
      "before": "3fed2f8f240ae9bc6d787e1bf6d38399ada8b70324880d42917691bfc5f838d8",
      "after": "71229bf7d9dabe81c2a04e8bf8a57af6dc17f670f21d327a0ee89f4f8bc49264"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-capture-plan.mjs",
      "before": "b1a211b156d570fbfc7826b047fa49be67744ab65cac6bb2adc8de1fb4150f0c",
      "after": "0578f29e6ea7f19832eec0d46b11d946e752e7342c0b26d75513f56db415f782"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-layout-inspection.mjs",
      "before": null,
      "after": "26d33ee637620312634ca437f0dc19f337e0af3f8f164f0ce993a51d51a1b3fd"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-review-evidence.mjs",
      "before": "53b33c927428dfa251ad8e974443fbc864eb76797170e4b1175ec4da0da3eddf",
      "after": "fe734af6340be61e23fc9ed862b756f11b08872c214ac8ad9c0a7721c5099d87"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-source-inventory.mjs",
      "before": "272e947e882f5503e27e12cc7df53b7c4f22d1cb24114a209b548b0544746dc9",
      "after": "14147598bf221a37c4f06d3b9e4d4f9ea5dfecdd4b5cec230fc60b09ef358402"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-surface-inspection.mjs",
      "before": "f29c2dd4d11a880ce2aaa97260d3aa1b9197a943765feb0713dd723fe222f5d7",
      "after": "6378cc9f76d97e0194bd0ca0e13cb304ed12a029d9a7e75e673217153c6988be"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/review-poc.mjs",
      "before": "0fbb8ba3d26562b0352b7c7ee5d48a9e0dc228a3cfcfe3d0403d31b8f259fcd1",
      "after": "014a739aef0b4da062ceab3fb065cedc03742b899c5fb2bb985548680850c26f"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/verify-browser.mjs",
      "before": "7ad4273f8db26145c518c3c98574c960f24e0152a804036e6d18ddd4c9cf8a1e",
      "after": "d4dd2d6a1390b494c5d8152a97ed2648e43407e394c7f888fb79daa8b249cf63"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/verify-evidence.mjs",
      "before": "60daae9140979baa10eb3f422fd43f9df30ef9b2b1192f3d745a816cee8ecbfd",
      "after": "0f7e31e91611f0a194b2a4d112ffd4aa2528f2ce56593564c6681492852993ab"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/verify-surface.mjs",
      "before": "36a9d98102b1583a28ff1884e58d4614ca5879e8a407fbe51c0c8b2fe0896cd9",
      "after": "2c42e2fb245456fb0034fcc838d36f1c2ee9297d56b57da230ebbda1a5d463e8"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design/SKILL.md",
      "before": "18059b7df6889206c37ca1c07dc10bcf2c1d2e0de2f39435b7c9b6ae719e17e1",
      "after": "68a03874d7eca4cec87cc63f2b5a2f89fa8efb1addc36569e80ff613916f35ce"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design/build.md",
      "before": "f926350e44ec5c3d304c251c44f78d822aedf8f4fd531bc634b11d0e6e4019f6",
      "after": "48a5bdbb1a1003fbcf29c525710b1a8633f6ecdb4cdeed2418f894beb3413551"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design/review.md",
      "before": "75353657e71282157fda2cdd39897e2f78b24c2b4d3c3840c184ce726b351f2a",
      "after": "c1bb670175036d0c352ded0fe6691811dd855e39193f2ab564c08f2c90857a83"
    },
    {
      "path": "crates/op-ai-skills/src/synapse_op_design.rs",
      "before": "aa71e21aa11fe61021cf114de84833a9076225ba501d082224edbe02dffc1529",
      "after": "c12add9c656891846f8a328298cfcb5d2577db8febcdb306540cd3a024839571"
    },
    {
      "path": "crates/op-editor-core/src/clipboard.rs",
      "before": "a822c829dbf8d6d7b0ae784de78ecdadf93af0c540ede68bafea6fdedf986737",
      "after": "2263f8b08bdcb3cd6373ce6fc2a2c7366e2d564dc4722641873b05fec0146a7a"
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
      "after": "f9dc520d1aeb6ef2f554146e197848a51f419147622ade572c7db4fd25d3ddbc"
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
      "after": "e16198ddf584a68da69e51c505866dfdade830fcc065e33c58e4e5bccec6286c"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow.rs",
      "before": "03fb2442f76cafda4fae36e6f39a4e0a0d421be425f096361fab6be302be923c",
      "after": "4077f4eb99bfbf4d970ac0e6f7d3a843779d580e0a2442ad19f25399f0314f18"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow_clip.rs",
      "before": null,
      "after": "f4aca687cf2cd5331abdd9da830a11ba3bd438560800e1d3e61396654e36b427"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow_commit.rs",
      "before": null,
      "after": "6c9d88d21c38e164633a7d898d83b82e088a24980d1aaa532a702bd162f103d7"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/drag_flow_index.rs",
      "before": "6096777716216da1a1104b3f471c565d214755a981e605ad58a0d6af310a02a6",
      "after": "c28f5f25571cb90513e9e657d2fa33842154f70f5ff6e4dacd532f2d26f17e62"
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
      "after": "4c9c1fa79b1987f09eb561e54927c5a333b13f85e1e668db0c20c5e490ae85cb"
    },
    {
      "path": "crates/op-editor-ui/src/widgets/mod.rs",
      "before": "773ac1ff60617cae1d9a4425522d7efd5cec8c908d167c447550f251e2b24363",
      "after": "30b729d29bf3e05b5d605fd9ee1203a37bd6fcc3def2c2cd3abc44d90048b6b3"
    },
    {
      "path": "crates/op-host-native/src/widget_host/press_canvas_tiers.rs",
      "before": "3ab24b408bfa9e4125942776b49bbc87f1fbb87437c952a1f179b9b999832e42",
      "after": "acfaf033345a3d32228124db5da75448ef3c365f931fe1411d6ee6714cf7cf67"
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
      "path": "crates/op-host-web/src/canvaskit/mount_keyboard.rs",
      "before": "14733985448414a0eeaa03eecc167cf2b364b658b2c36f15f2c730fcf63b98ad",
      "after": "e94e9a3188fcd37bb151c82476a2f78e124f04f51d98fae4af02d22c0f857db8"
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
      "path": "crates/op-host-web/src/widget_host/group_ops.rs",
      "before": "04b344b88ac84b52e1728dafeba5759524036e5aa915922cc859bf6ca255b864",
      "after": "1b3b4f1b9ece5cb6f4b9a491a2efd5ffc265875f50e466e82088303f0b149071"
    },
    {
      "path": "crates/op-host-web/src/widget_host/node_drag.rs",
      "before": "ba942e54cec5da9af3b344ca2717d9a6337408185d72dbfd62c7fdba492b94cc",
      "after": "f66c8f9abcf8aabd854a748450bdeacbaf6a89fe64366daf1e9ce9ceb2a6d0b8"
    },
    {
      "path": "crates/op-host-web/src/widget_host/press_canvas_tiers.rs",
      "before": "63e0839a183f05e6261ffeed489a5813de0f5279b0c6fc66aed6ae755b6b46ef",
      "after": "76343018f005ae70300ba8190efa36a051edd84257b283099b19385ed50f5a0e"
    },
    {
      "path": "crates/op-mcp/src/batch_design_dsl.rs",
      "before": "e058a00a0682a9488c77e84da4c28cd5fbe295e7d3d8cad29150cbf803b79f1a",
      "after": "ac7624364ae49933ff269c80b0b45fc2138bb2397da14d313c013539c102df9f"
    },
    {
      "path": "docs/kb/product.md",
      "before": "d9504636900e18c46e7c93934221dac744ebac0d4150ecd4e8180939e05450e3",
      "after": "374e4da603f90b8774c5f97641f7aed68af9946604e7786a5eb9f36826a83722"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "ed2f939b228cf130c5f7505560591e83b125eaf37c383caa55e5c7d9450830a8",
      "after": "6c9f87284f32ec3155de20e2554524f14f9eb774c9fb553c6140ea1855379dc0"
    },
    {
      "path": "packages/bun.lock",
      "before": "02cd060d5c048601816c0927f00ed3252ed430739a1005f60c3f14db57809116",
      "after": "f90dadea3e66d33e94968d39e027bc4c67968e588f1c6de49bcb5685fef860d2"
    },
    {
      "path": "packages/dsh-node-runtime/design-discovery-gate.mjs",
      "before": "f5fdab27a85ab5f8b548c506afb4025099d263f5b436f767e7f4a5250979a99f",
      "after": "e57f24db51c707ea1ff7c5f9cc1eb8f8a59a22009facc190ad94907d38ddde26"
    },
    {
      "path": "packages/dsh-node-runtime/design-stage-text.mjs",
      "before": "61f3b01e4e970c5ad0856b30084468d42f7040c93263497d92970ba3d7d49164",
      "after": "5ba6ca53c5a7085739071c7153938fba74f013e4370258c62350e9f489004d24"
    },
    {
      "path": "packages/dsh-node-runtime/design-tools.test.mjs",
      "before": "0d94b121da0c600ab01a83d18e74e076fe37e1a3ef795140eec8378f8aa65a3c",
      "after": "cb61bbe177572e2f2bd7f72025183a62448cb9802dd437be327b424ab971756f"
    },
    {
      "path": "packages/dsh-node-runtime/design-workflow-text.mjs",
      "before": "5e61f60772a8bf01508e0d591d474f54bbd7c598db575e8dc9c756b2005f13ac",
      "after": "a450a097357d45d1d0584aa9baf63983e9d08e5dcff50e81175829c9a99aadab"
    },
    {
      "path": "packages/dsh-node-runtime/design-workflow-text.test.mjs",
      "before": "9bf406c45f8ac5cefb09e18c207ffcf1ff2950a27a41c8959c7cc9fbb4c89560",
      "after": "9fb24d4d41f0f1ae75911ca37f542a2280a2f2efb5ccef6ec60f483893bfff2e"
    },
    {
      "path": "packages/dsh-node-runtime/document-file.mjs",
      "before": "7a065145cf8b752d3a1305bef905ad43529873d08a6f512dd2b13aa586c1eada",
      "after": "f5ee6a8dc41ffe61d0c881939e785c4cbfbecde2d62dab6767fa6f706c5ae5f0"
    },
    {
      "path": "packages/dsh-node-runtime/document-file.test.mjs",
      "before": "27c45189046d01d116ec6617a933c817e4186d3c6109124828bdfdb40c7c592e",
      "after": "c66d508577fb92c4825b4cd6e73f90c62c3bcabea0419f68b0c2a280b74d6098"
    },
    {
      "path": "packages/dsh-node-runtime/draft-review-gate.mjs",
      "before": "7c99e71f2464e3d61091a3e81636b95a90cf74c67ee06e2221b47a6457613ffe",
      "after": "849bfbe50e1c48220b91d5260939fc0b30db8c572bb89d9440f40f58e263cd81"
    },
    {
      "path": "packages/dsh-node-runtime/html-skill-browser.test.mjs",
      "before": "215b53b2725e63e8f3757cd49914b2306a0485493b3e14967ccbf6a7ea9f268b",
      "after": "dc7c2664381341e90c3dd60afef66e46d80e5cf49d5d8ebd70790dfd3c6d8e83"
    },
    {
      "path": "packages/dsh-node-runtime/html-skill-loading.test.mjs",
      "before": "5c75fb00db6565f8118df174f7c29a1cc0c314146c35731fb02973a6b3979847",
      "after": "d3a2f3e6511277baccbabf67d63aa7b8619e858d2d31384760a8f7b9101833a8"
    },
    {
      "path": "packages/dsh-node-runtime/live-poc-evidence.mjs",
      "before": null,
      "after": "23cf49bc6ad134904e8b3a45563f488ed8bea953eff1badd179286be49172546"
    },
    {
      "path": "packages/dsh-node-runtime/live-poc-evidence.test.mjs",
      "before": null,
      "after": "8b9912e16fe48783c6022df4929a54415ff19ef4f2e5a213c3c2fa601f6cbbd2"
    },
    {
      "path": "packages/dsh-node-runtime/package.json",
      "before": "4be39d828301f307091e74bf9292b8d0f8915c7c27af2514a2e6679683608472",
      "after": "28415b19e2f6e8bd80565bccbd120225a984ef7d25b0ab44cf7761d1241634e3"
    },
    {
      "path": "packages/dsh-node-runtime/package.test.mjs",
      "before": "203b9b0c85a2a3b0f95108eddd7fb7a94ed5f6108206710154da467326790587",
      "after": "c10b2238cab399e2c0f4ec3b5ba930167ff4ebe950bfa6254c3ee9d970d547a8"
    },
    {
      "path": "packages/dsh-node-runtime/poc-review-workflow.test.mjs",
      "before": "6888a4d7073d871e052f9b562898adb01db421de908d6e1e3af4e7fee128a8bb",
      "after": "cef634ba44dccb1adcde15619178d95d0717107231a5cb4d26f80b770df9e9b5"
    },
    {
      "path": "packages/dsh-node-runtime/prototype-authoring.mjs",
      "before": "6c2abf55c8d61e81b959cbe090e0209f3bd7da6497c442c573fc4c4eed75ee6c",
      "after": "76d94bdec730cf9fca2ed671243cd459bc61e04d3ddb24920cdf66ff5dd67432"
    },
    {
      "path": "packages/dsh-node-runtime/prototype-authoring.test.mjs",
      "before": "192b248a11005da2dfaae17accd8fce07f62b8c65da48a79e1cc840873c6d6da",
      "after": "042152e0ed2e821a42949f660cccffae8061f592e850c16847e41bb5d2c3542d"
    },
    {
      "path": "packages/dsh-node-runtime/reviewed-grid.mjs",
      "before": null,
      "after": "cb69bec6b931bef334b10f3a92195b12b95684f2adf47ee1e60c8aef91a4f209"
    },
    {
      "path": "packages/dsh-node-runtime/reviewed-grid.test.mjs",
      "before": null,
      "after": "4e2a184ba1494cc1f893f2d2ae045b98f32829c0483aa7551bc761b730885d72"
    },
    {
      "path": "packages/dsh-node-runtime/skills/synapse-design-html/SKILL.md",
      "before": "0bc269657c332afd87eda2f1cdc170ace02a3359576d64c253a7cd042002dc0d",
      "after": "57e8fd560aae32f474f8c521551a611c1b518024f89c2195550c95850e0d5062"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/app-page/README.md",
      "before": "400d996d7f617b253089b5a753e02c60c678f9a8b5ed5086ba648e4bc27c9cf1",
      "after": "a7d67ccab8eeda952ca77d596f336b0f41741243fa5b8aff74f993e5b20fa5bb"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/badge/README.md",
      "before": "0e0365c7742f15c40a3b2dcb1425127ddf8c4142cc2ec03c91a024891ddf6eb7",
      "after": "a1f00a09ddc5d89bcaf44049e328723b6be7c9d86f841a9f24df52e70c4dd0b0"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/basic-table/README.md",
      "before": "fa709a8329310c0b957092fa964e96a2a9da1d5620efd45916a94d7c3c4b2c71",
      "after": "3c3b23c552a7ca1b12214606fee42f1cb3ce24d502d1f5678d00a3eae4f27a0b"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/button/README.md",
      "before": "4e1821f48083ab1f115c6a50a6a1359557d0476843dc14eca24d699b97b25a7f",
      "after": "1c000333d37268b48f3dbbba3f0d138b5e03b2c5959443359c55055b897ad2e4"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/card/README.md",
      "before": "14ad5f326e90c5d352f40dde28c3b76d4a8eaabeab45254272019116060acdfa",
      "after": "030d11c09ad97b0df25537c0f3546beba7fb57576401299803d1a7e0ea255693"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/chip-group/README.md",
      "before": "3a3acf9ef2efcef9ddbcc9d16e9ca0ae61788aa7f663c8365db5491fd2ee6c92",
      "after": "a50e9322123ea0dab8bcd753ff68a7b7fdb7dcbc2c8c84424bcf979b0feed9ca"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/choice/README.md",
      "before": "c6bccee012d1e032e54a9f904b6cca231cbe6577919b7254cf9bffe218b429a9",
      "after": "cc23ec90f18d1be91e8e93b7c98586292f569d3b144d53d3b4045ef1c77bbca8"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/collapse/README.md",
      "before": "e10546051a285f23a80d06a5db2e7a94338ae1d3a02be1e95de245910cf67e85",
      "after": "399c918c98be86166c7dd13512e51f2be0ce1f370263998ab81ea66db7544d83"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/confirm-modal/README.md",
      "before": "c4a1737fce4d1f54613a42023a6af43b0fd2315b4ecf40121a5555624ab4999f",
      "after": "84af2f7eadcfda3018981ebf48c2429c77f0aff8ad900884d93fdd666e611ce3"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/date-picker/README.md",
      "before": "4346e6a23c7f90bdfc80f25d8b7adc2ff8fc92c4f0fa5f3a02e978f8ee2426d0",
      "after": "b048f10298f3203e8240055052db773665cb938672e9bcc334eacf00eaf4a706"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/date-range-picker/README.md",
      "before": "474b0296ca20d7f2311a90c6362488b8db8ba930cbe628ed96c806c02b4bfcb5",
      "after": "d42b1d9c0d4d7b6660ca26b79dfb1c7aff2727a8eb87167c93df7e09fffa6b5f"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/date-time-picker/README.md",
      "before": "3aa0652b0b8ddafb8d07ecef9cb5d7418b7e14f6f8f16820e648b44788edefa3",
      "after": "7df86b4ab0e7981e80e6ab2d0ebafdc4e09fcc44fffdd8ce21e53fdb3ad68adb"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/dialog/README.md",
      "before": "9adfa9dd53e0f54057899c326d2c2f53b20b8709b53679b0f2fe77558db97742",
      "after": "899c5c67cfcd2e4d977ff8090c65410269eaa8c36a122a7192c6b22e613d9f12"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/dropdown/README.md",
      "before": "9ed34b0bc1a79df1a04deedf431cfb48c4e80c29b737780693cfeb0cdda25278",
      "after": "475e3067eb78cc94b2bca2e876b00eb035d3a9e7385a5faa70ad0d411fea46a3"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/form-field/README.md",
      "before": "a5bb0875c76d649edddcd03cffc74099d83a70906d132799714f442c25951091",
      "after": "779dc1735530f4171ea29bda7719526ac33f46f032556a71ce347e775485c46e"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/input/README.md",
      "before": "752b2aa2c47b077e7bd2aa0819fa806d1566ea10c54b82067536328247867147",
      "after": "47fa9f6e298d611347bbb2478664b520b6e215df58c0894b9ccf045c3b20d225"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/interactive-message/README.md",
      "before": "d26726a50b1b5e6b56c046f64e7e25a94eb3664ead3a309471d9988eb18febec",
      "after": "3b18788d291688f238fd4a0deb9db47be342e533c108c0c2c4eec4b1a6113e35"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/multi-dropdown/README.md",
      "before": "b13b07a59be3e2a603d5dc8e87d52b653f1b8f8cdc77ed09ca0563c9665de2dd",
      "after": "de166caf216006f22fac3df8d732ecbda901f51087833da5a089881b1ea72d07"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/popup-trigger/README.md",
      "before": "010705e4d698eaa3770b79836510ebeeff29ab5af70ea5c4f19d61e0c22af1fb",
      "after": "852c21b1f97231a55dc17c4d8bfa11f230e7b099f96668fca1fcdf0e635557e8"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/select-group/README.md",
      "before": "f322ca2168e2d394a82312bec15991f7489dd234574fcb092b9037e2fcbeb7f5",
      "after": "9563795ddbcd7616c32501fa7262deaa7a595d7888b42b50e6956ccaa1fe0fe4"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/side-panel/README.md",
      "before": "21551bd5948fc7aebe82000e25053b2e6aa3d61bc0b399f30e4ebd6a94c928b4",
      "after": "0243e8ae36f9b4cc5303eb8b47beeb14ca74d3778854f3ff3793057013e89860"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/stepper/README.md",
      "before": "ad3eaf27d9f8d3760f0af0ab7c7c7be6bd50c7ef41d6a434751c33c7346be220",
      "after": "64427525be1047af623ead3ab0cc6e7533ce9a489e2a1ea491ac2b5cb90d323c"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/textarea/README.md",
      "before": "f32a9f536336013ef8f955cb8bf95e79c293c345e783e11ec7a719cfb1aa65af",
      "after": "af5fb9f2c73af3fcd51d20cf9f45eb3aa2aa2204a626132ad0287695c3461a3d"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/time-select-input/README.md",
      "before": "6c149b0a4dfc44143c9f086bc2ab1893d3524bc1faafd50671c1162c595fda19",
      "after": "b3da643df89f4eada6c84e74adb38bd6bd8645ce11984afe6b633e9d00263576"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/timezone-dropdown/README.md",
      "before": "27693c8190918b27c525e414e7882c51edff4124833765bfcea687fb48be684e",
      "after": "47c691267ab09e4145f434d320b96db2e4d8065e83a9f0e930876b2ea0d62911"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/toolbar-wrapper/README.md",
      "before": "8f694d52c0833cf56127737c5f7f8612250cbbc671ef60bbf6bb0f39af611004",
      "after": "bc1957eb03b9d9fdba340a2808e8647aeb5413d71386799e60e6c6ca2c987b30"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/typography/README.md",
      "before": "2ed3aab55727ccd850008e1cc1ce35408740737c752e2960c15a3c2302f57095",
      "after": "06842e05a739f984227bf5fccf5a395d25c51c27391cb6e82a8f813cd51deaf2"
    },
    {
      "path": "packages/talkdesk-cobalt/components/extensions/src/upload-file/README.md",
      "before": "172007c1613cb2a06d54e65f0c6efe2d55399ebb9f691589d1eb000bee38654d",
      "after": "50156be45c4bcdc2defe0f85cf16c2724c0346a26fbb2b3d23fcd2cb7d1fde4c"
    },
    {
      "path": "packages/talkdesk-cobalt/recipes/list-page.tsx",
      "before": "6b20341a78b8371b500d486bd738fe654f3d73727fca488230b7937cea473586",
      "after": "cf00aa27656fed27a9fce895af0f5c7a3a4627acb8f6b8941e2042813aafb080"
    },
    {
      "path": "packages/talkdesk-cobalt/recipes/support/list-page-dialogs.tsx",
      "before": "05fad0774d1ef661b216bf83536cc58217bd8f2beefb782874c54ff877f230a0",
      "after": "be56e03fb87d62feb05c7ed542ad5bbaf72ef0fb4d11291dd61549e4568bf79c"
    },
    {
      "path": "packages/talkdesk-cobalt/reference/AI-INDEX.md",
      "before": "918041082aa7d790358b80e8c01f0a0f879043785841998009ee94d72b58a4a5",
      "after": "c84c70dde5e534d02eb2aa2864a20d94588b854f78b96397ae8ad513603dc81b"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/01-source-template-reuse-is-required.md",
      "before": "80915da008fc194f801612c94db35bc5cf14f99d1340483b86c4b6c945493734",
      "after": "377bdc537c00eef822f801529d2b1c8e8c679bc60b7aa50fa1dd82f319d2d7c8"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/03-read-the-bundled-cobalt-reference.md",
      "before": "50e7b8bc3998fac28dbea714d1c7b2bcb4efe8e4312cf6d62739c9cc5690bcde",
      "after": "724548cd4affd89141c548e35ac63f45e9101a2214899585db28fc01d18bda12"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/05-run-review-and-deliver.md",
      "before": "58156c815fdb9eadf37f1560957979cfaffec6ac8cb00cfc268c0a674955d953",
      "after": "8d57cdb19d47f1bd5865c8d49ca69233944503dc8fd522092dcd694de326ae5e"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/06-local-cobalt-extensions-and-executable-recipes.md",
      "before": "d2048a36892537e6f95658e3d9d17a38983e78605e225c4c3c5eff47ccd45534",
      "after": "92d078907f884f89272ebd334d88af55ccccd5b8bf05c6958c1ac6b068151079"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/page-authoring.md",
      "before": "5b68b724683cdc06459c564ede55b42eaccd98a725f71b126c244acef28fc377",
      "after": "1165c0aabd27bf8a27eb1d1ef4950f69586be4e8b886c14a375feb8cd8984b87"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/summary.md",
      "before": "a2ca2991138fb84133d64db69783c9eb5d8b2c65beaded22a738c09aa53de966",
      "after": "33917f980c1d5b1c70696391b35fc6c7a3d381c7c64139675014bac4beb270bb"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt/INDEX.md",
      "before": "a415d2098d08adc112dec61eb6a5f7d372b14b25b894627219193c713a79c7c5",
      "after": "f0e950b20961a7a2bc1cd86b0e9e308a607b8388e68d71f40b7cb5b4d9d937eb"
    },
    {
      "path": "packages/talkdesk-cobalt/templates/project/pnpm-workspace.yaml",
      "before": "f38ba0d38542fb6c0f9dd48bdc082baa3dccdaf5dc6e81680a6fdea449eed708",
      "after": "3e82bd366bb1541a14fc0c647f3c19d55f604ca35426986c663eb6645ab2df61"
    },
    {
      "path": "packages/talkdesk-cobalt/test/export.test.mjs",
      "before": "c89182916287b6080ec99bc07050a3f9c70abf539ddf461904b9320e4e5e3f5f",
      "after": "79a794f5e59e2a6e1510c09e5ad336f7b5e612bca75d1bcca53bf2e3ff7174e9"
    },
    {
      "path": "packages/talkdesk-cobalt/test/list-dialogs-browser.test.mjs",
      "before": "7ca21cf570b0aee36f9242cc04d273364505fd8a85d5091271daada9fb70a8d6",
      "after": "c1e8292327e326fde955f4936d5423cc15c4bf0209a1bd13462144bb20c7e52e"
    },
    {
      "path": "packages/talkdesk-cobalt/test/table-edge-browser.test.mjs",
      "before": "d0c59b26da3ac2bca2afb8a92e3a7d8f4ca58b6105b9a226269de080327c083e",
      "after": "70664f04dd2bf52de3cba306ecddf59cdbd18a408920801685535bced9c76544"
    },
    {
      "path": "packages/talkdesk-cobalt/tools/authoring-index.mjs",
      "before": "2f8914dc7fffa90d2da6188c3a6bfb180d469dd700a5ed04f9e4afc920ec5f6d",
      "after": "8791bcf5a6ea7430ae4ddd75eb03a0ee46c517f7a79876523405d8801dbc108f"
    },
    {
      "path": "packages/talkdesk-cobalt/tools/cobalt-lookup.mjs",
      "before": "e0851b36e8c8b10a1bbe6e1548c4aaeecdac9535e054869262b05eeadde407ee",
      "after": "5592e9dabdd03ebbe260e6a2417d271416b4bd78f2fd55ceefa2ecaf0f93f3f3"
    },
    {
      "path": "packages/talkdesk-cobalt/tools/cobalt-source-templates.mjs",
      "before": "5df71ea6d76e40cc59a51ba2baaddab43efcb035342fc9b5e1644212760b513f",
      "after": "51409d35d073114a9f029eb4f720e46d5cd7a07cf5808d065139164b0dfc706a"
    },
    {
      "path": "packages/talkdesk-cobalt/tools/component-index.mjs",
      "before": "1ee6e21def1544c27d0eb73cff59d71c43f06c9c7a1913206e6b0ffcd164d44b",
      "after": "7426b8335780f7e8e0bfeb83623ddfb90bbbbb84e2f62c44bf3e68d4ff1e91e7"
    },
    {
      "path": "scripts/check-dsh-runtime.test.mjs",
      "before": "64144ecfe9395db56670a3bd900bab245d411a7a5ddc738f9398a7f86d6cccf2",
      "after": "b5fe1ac0713533a6454556ecf596bd60785acda09f85edc121873095e2ed11dc"
    },
    {
      "path": "tools/code-line-baseline.json",
      "before": "6223a6067e0b330848a0236472863bd156f3d619a9bce7718247b3fba38bb552",
      "after": "a7e42da6e9dcdfda1fe0a67d04a8cbe1f4693acbbe04ddeb85b5f40bf2618d3b"
    }
  ]
}
```

Completed-At: 2026-12-07T02:05:39.891817+00:00
