# Clickable Preview first, source-based design restoration, and layout review

Record-Version: 2
Task-ID: 2943c556-0f1f-42a9-ba7a-18768c0bb58e
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T00:52:38.194287+00:00
Type: feature
Status: complete

## Context

Clickable Preview first, source-based design restoration, and layout review

## Changes

Removed the standalone design-plan stage and fidelity prompt. Prototype guidance resolves the requested live route and prioritizes project sources, Cobalt recipes and documents. Captures attach viewport, business container, heading, action and section measurements to the matching screenshot, and legacy captures still load.

## Validation

- Passed: `PATH="$HOME/.cargo/bin:$PATH" bash packages/dsh-node-runtime/build-engine.sh` and `bash packages/dsh-node-runtime/build-web.sh` with wasm-bindgen 0.2.117.
- Passed: `cargo +1.96.0 fmt --all -- --check`.
- Passed: `DSH_E2E_CHROME=1 node --test --test-concurrency=1 packages/dsh-node-runtime/{design-workflow-text,html-skill-loading,html-skill-browser,poc-review-workflow,cobalt-docs,cobalt-scaffold,cobalt-source-copy,poc-stability}.test.mjs`, 41 tests.
- Passed: `node --test --test-concurrency=1 packages/talkdesk-cobalt/test/{table-edge-browser,list-dialogs-browser,export}.test.mjs`, 5 tests using the built Cobalt site. The fresh site needed `bunx --no-install astro sync --root site` before `bun run docs:build`.
- Passed: `node --test --test-concurrency=1 packages/dsh-node-runtime/package.test.mjs`, 3 tests, including a staged managed-host launch.
- Passed: the SS Design plugin build and test suite with `DSHPLUGIN_DESIGN_SOURCE_RUNTIME` pointing at the staged candidate, 711 passed and 6 skipped.
- Built a local Node/WASM 0.8.5-synapse.24 archive. Its candidate manifest records the upstream base, the source patch fingerprint and the archive SHA-256.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Reflect live prototype routing, source reuse and screenshot-bound business layout measurements.",
      "sha256": "80e58dff001f8d6f3572f3e2f3dd59b4f5269b1c52ef2cb3de3a5c170ea65b4d"
    },
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Document the direct clickable prototype route and reference-fidelity default.",
      "sha256": "b447c26289bd45e289dfe03cedfb87c8c66b0440dfa8cfadb43e51b6f539563e"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Studio desktop E2E is blocked during preparation by its existing Copilot reasoning-default check. The local candidate passed SS plugin integration tests. The released Studio lock needs a published Pencil artifact associated with a real Git revision.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/SKILL.md",
      "before": "0bc269657c332afd87eda2f1cdc170ace02a3359576d64c253a7cd042002dc0d",
      "after": "3e6f9c6e963ce583bfbef9baed2f7cbc37e156b4f3da260b1d1f6e1ec7eee0e9"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/01-before-implementation.md",
      "before": "7fc4fc1d8efeef635f482267e8060f123a4d2a406ed9506c4db3951496c84987",
      "after": "87f8561c2e17a5314bd38df695497006023ffc9296bf9453c522e7a603a0a9b8"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/summary.md",
      "before": "d22405fcca0bd8029696fc0cd89f931d7c54f777b4d9f784445efd2ebb9ed7f6",
      "after": "f5139bfcb7181c3ea38ddc515bf7273c4d533bad073870a0a95ccb04507cb0c2"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-browser-runner.mjs",
      "before": "3fed2f8f240ae9bc6d787e1bf6d38399ada8b70324880d42917691bfc5f838d8",
      "after": "11d5c9343f6dbd04e4204342ffdf1b544c6510b0b8722f97fabd517c41f42f46"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-review-evidence.mjs",
      "before": "53b33c927428dfa251ad8e974443fbc864eb76797170e4b1175ec4da0da3eddf",
      "after": "90587322323958ebaeb29b133a7b61eb5e95ca3e6050073d97b503bd3c96d3ee"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-surface-inspection.mjs",
      "before": "f29c2dd4d11a880ce2aaa97260d3aa1b9197a943765feb0713dd723fe222f5d7",
      "after": "6378cc9f76d97e0194bd0ca0e13cb304ed12a029d9a7e75e673217153c6988be"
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
      "path": "crates/op-ai-skills/skills/synapse-design/SKILL.md",
      "before": "18059b7df6889206c37ca1c07dc10bcf2c1d2e0de2f39435b7c9b6ae719e17e1",
      "after": "e092e8211743b7baecb2f337de07916c9a68a67a179ef807f6325de6d95500c4"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design/build.md",
      "before": "f926350e44ec5c3d304c251c44f78d822aedf8f4fd531bc634b11d0e6e4019f6",
      "after": "48a5bdbb1a1003fbcf29c525710b1a8633f6ecdb4cdeed2418f894beb3413551"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design/review.md",
      "before": "75353657e71282157fda2cdd39897e2f78b24c2b4d3c3840c184ce726b351f2a",
      "after": "5497ffa11c04d931d50c03f7c0d1919feb3bb7cd1bae392d046eb00d1babf5ec"
    },
    {
      "path": "crates/op-ai-skills/src/synapse_op_design.rs",
      "before": "aa71e21aa11fe61021cf114de84833a9076225ba501d082224edbe02dffc1529",
      "after": "c12add9c656891846f8a328298cfcb5d2577db8febcdb306540cd3a024839571"
    },
    {
      "path": "docs/kb/product.md",
      "before": "d9504636900e18c46e7c93934221dac744ebac0d4150ecd4e8180939e05450e3",
      "after": "b447c26289bd45e289dfe03cedfb87c8c66b0440dfa8cfadb43e51b6f539563e"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "ed2f939b228cf130c5f7505560591e83b125eaf37c383caa55e5c7d9450830a8",
      "after": "80e58dff001f8d6f3572f3e2f3dd59b4f5269b1c52ef2cb3de3a5c170ea65b4d"
    },
    {
      "path": "packages/dsh-node-runtime/design-stage-text.mjs",
      "before": "61f3b01e4e970c5ad0856b30084468d42f7040c93263497d92970ba3d7d49164",
      "after": "d58ca033eb523dc1179bd2b977594276a4b5d7d91e8aa57d2dc697ba97d5f1d7"
    },
    {
      "path": "packages/dsh-node-runtime/design-workflow-text.mjs",
      "before": "5e61f60772a8bf01508e0d591d474f54bbd7c598db575e8dc9c756b2005f13ac",
      "after": "7ba2def28cb862c6281d73f8b7e57b0e6ca7e14c8e2cbaee6d7b196fc21f1ca5"
    },
    {
      "path": "packages/dsh-node-runtime/design-workflow-text.test.mjs",
      "before": "9bf406c45f8ac5cefb09e18c207ffcf1ff2950a27a41c8959c7cc9fbb4c89560",
      "after": "4092c3e16217059c4e9767f5821a0b8a6a797b5b93b811b56c252d8355d602c1"
    },
    {
      "path": "packages/dsh-node-runtime/draft-review-gate.mjs",
      "before": "7c99e71f2464e3d61091a3e81636b95a90cf74c67ee06e2221b47a6457613ffe",
      "after": "2710659f986f9bc19a14bab4b2ab90d3d31c977afd0c24b2d42d5907e713bb04"
    },
    {
      "path": "packages/dsh-node-runtime/html-skill-browser.test.mjs",
      "before": "215b53b2725e63e8f3757cd49914b2306a0485493b3e14967ccbf6a7ea9f268b",
      "after": "dc7c2664381341e90c3dd60afef66e46d80e5cf49d5d8ebd70790dfd3c6d8e83"
    },
    {
      "path": "packages/dsh-node-runtime/html-skill-loading.test.mjs",
      "before": "5c75fb00db6565f8118df174f7c29a1cc0c314146c35731fb02973a6b3979847",
      "after": "16723ae5be5091ef2a6b392b6165214c4bfa5e1a5c68a58c63ea97a6b909805f"
    },
    {
      "path": "packages/dsh-node-runtime/package.json",
      "before": "4be39d828301f307091e74bf9292b8d0f8915c7c27af2514a2e6679683608472",
      "after": "28415b19e2f6e8bd80565bccbd120225a984ef7d25b0ab44cf7761d1241634e3"
    },
    {
      "path": "packages/dsh-node-runtime/skills/synapse-design-html/SKILL.md",
      "before": "0bc269657c332afd87eda2f1cdc170ace02a3359576d64c253a7cd042002dc0d",
      "after": "3e6f9c6e963ce583bfbef9baed2f7cbc37e156b4f3da260b1d1f6e1ec7eee0e9"
    },
    {
      "path": "packages/talkdesk-cobalt/recipes/list-page.tsx",
      "before": "6b20341a78b8371b500d486bd738fe654f3d73727fca488230b7937cea473586",
      "after": "cf00aa27656fed27a9fce895af0f5c7a3a4627acb8f6b8941e2042813aafb080"
    },
    {
      "path": "packages/talkdesk-cobalt/test/table-edge-browser.test.mjs",
      "before": "d0c59b26da3ac2bca2afb8a92e3a7d8f4ca58b6105b9a226269de080327c083e",
      "after": "70664f04dd2bf52de3cba306ecddf59cdbd18a408920801685535bced9c76544"
    }
  ]
}
```

Completed-At: 2026-12-06T01:06:47.502513+00:00
