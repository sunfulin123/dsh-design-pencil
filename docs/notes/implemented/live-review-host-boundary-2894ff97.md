# Preserve scoped grid and viewport evidence and recognize tracked prototype sources

Record-Version: 2
Task-ID: 2894ff97-6874-4363-8085-621c8129ba30
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T08:15:14.848579+00:00
Type: fix-bug
Status: complete

## Context

Preserve scoped grid and viewport evidence and recognize tracked prototype sources

## Changes

Pencil scopes grid captures to planned screens, reuses viewport-qualified receipts using the original screen identity, and checks visible OP board detail against the observed dialog. The Pencil document runtime identifies tracked HTML sources. Its storage setup preserves ordinary source files under older Git ignore policies and reconstructs the style receipt from the selected DESIGN. The Studio bridge retains authorized file reads and publication checks.

## Validation

The clean candidate passed 30 tests with `node --test packages/dsh-node-runtime/{document-file,live-poc-evidence,reviewed-grid,design-workflow-text,package,prototype-authoring}.test.mjs`. Both real Studio Electron scenarios passed with a deterministic model double. They exercised Cobalt routes, ordinary HTML rebinding and optional export with `SYNAPSE_E2E_GROUP=design node e2e/groups.ts --grep "publishes an editable canvas before an optional HTML export|routes cells to distinct"`.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "unchanged",
      "reason": "The tracked-source, optional static export and Review policy already cover the implementation; per-screen detail validation is documented in runtime-mcp",
      "sha256": "acd33e758a45ece67cb220d3cef0ae5a644c74ceb33a6aa5f8e58138309d8060"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Scoped live Cobalt evidence, editable destination checks and ordinary prototype continuity use the same Pencil runtime",
      "sha256": "e6c9c46e8f4282ce2f2ffe0dc9cf1b0ad46c2681c44851024a125e7808ee2256"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Older live reports can supply compatible screenshot and action evidence. They need a fresh per-screen grid capture if they do not establish which cell detail belongs to each screen. The candidate is for local SS Dev only and the formal runtime pin is unchanged.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-browser-runner.mjs",
      "before": "21379df8cbac7668516d351301c34a41c0dc06ab1a04ce772f4a67d71531c537",
      "after": "eb2c2cf294577eca5772c0a0cb605098a06571654dc537bcbba68687f3893ce3"
    },
    {
      "path": "docs/kb/product.md",
      "before": "be47a85b7b05b8ff4bca53d0f2abaf2a6a0998e85fbc40b78ce6360964929bd9",
      "after": "acd33e758a45ece67cb220d3cef0ae5a644c74ceb33a6aa5f8e58138309d8060"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "f717da8c8c201cd746b25b0f5477880f98cfbcbc60fda0d6c7b23cd0a845f80a",
      "after": "e6c9c46e8f4282ce2f2ffe0dc9cf1b0ad46c2681c44851024a125e7808ee2256"
    },
    {
      "path": "packages/dsh-node-runtime/design-workflow-text.mjs",
      "before": "34b481c7ab3cd26a4c9089ef3f71875dc2bad690b3e5bf56cc6438325ce5607e",
      "after": "a450a097357d45d1d0584aa9baf63983e9d08e5dcff50e81175829c9a99aadab"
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
      "path": "packages/dsh-node-runtime/live-poc-evidence.mjs",
      "before": "cf264cedcf060de6c99558143a425c8467c9bdee0befde70657d9926b8285f46",
      "after": "bfc28f25f02be2e0ea8f690fc1af31e3fc878c7e327ebb4e10dc48d71f7b373f"
    },
    {
      "path": "packages/dsh-node-runtime/live-poc-evidence.test.mjs",
      "before": "af453043f38c023a014bbd33a357fb8f926caefd87fe27117691e37732e195f5",
      "after": "0c1908c617a7c45d2a5a0159eaef41456d65682fe03d56b522c3b49d5198443b"
    },
    {
      "path": "packages/dsh-node-runtime/prototype-authoring.mjs",
      "before": "321c106157cda6eb0d72336d4468873846cf932487de27f917ae3f995824fd50",
      "after": "76d94bdec730cf9fca2ed671243cd459bc61e04d3ddb24920cdf66ff5dd67432"
    },
    {
      "path": "packages/dsh-node-runtime/prototype-authoring.test.mjs",
      "before": "1257502e3534f3b47f6c1d372696eb756877452634e5638ecde51838f8b8712b",
      "after": "042152e0ed2e821a42949f660cccffae8061f592e850c16847e41bb5d2c3542d"
    },
    {
      "path": "packages/dsh-node-runtime/reviewed-grid.mjs",
      "before": "546e0d3f005ec7592ce475e841558a91c5d6e2ff0fc2eaf7d3d19fdf3da02a65",
      "after": "cb69bec6b931bef334b10f3a92195b12b95684f2adf47ee1e60c8aef91a4f209"
    },
    {
      "path": "packages/dsh-node-runtime/reviewed-grid.test.mjs",
      "before": null,
      "after": "4e2a184ba1494cc1f893f2d2ae045b98f32829c0483aa7551bc761b730885d72"
    }
  ]
}
```

Completed-At: 2026-12-06T08:36:51.496410+00:00
