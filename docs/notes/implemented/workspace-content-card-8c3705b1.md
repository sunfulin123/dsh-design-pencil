# Keep Workspace content inside one card and the collapse control above business content

Record-Version: 2
Task-ID: 8c3705b1-0aba-48c8-86bd-ec995261d9f9
Base-Ref: 446a4a7a0752307cbdc7a010acb9e2b1865c9539
Started-At: 2026-11-30T13:33:44.671587+00:00
Type: fix-bug
Status: complete

## Context

Keep Workspace content inside one card and the collapse control above business content

## Changes

Capture the structural drawer control and card radius, build one desktop perimeter, and paint the divider and control above the editable slot. Studio preserves both masters across state boards.

## Validation

- `DSH_E2E_CHROME=1 node --test packages/dsh-node-runtime/workspace-template.test.mjs` passed all five tests. CanvasKit pixel assertions cover the right half of the toggle, the divider, drawer edge and outer corner with opaque business content. The staffing fixture was rendered from its matching reviewed Workspace and business content.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Document the shared desktop perimeter and separate reusable foreground",
      "sha256": "434b79cf830ad9dd742322a3a41a9dac584d3119d68041725c6de152d6f98543"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Published OP documents retain their saved layer structure. Existing two-layer draft checkpoints remain supported by Studio.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "4a7115fd754409aac71b746db762c64fb3b4f13fca51846fbcf4a001982c880f",
      "after": "434b79cf830ad9dd742322a3a41a9dac584d3119d68041725c6de152d6f98543"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-card.mjs",
      "before": null,
      "after": "a19837da2230c3bc4c8176552bd7bb67ad5c90ba8060d56d351078c6cdb556df"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.mjs",
      "before": "2a30e8e4dbcfc3ebbf8d8d4a790b6004f7de7ed3748b3a899dd8619dcab6fb08",
      "after": "060417f9f904f35bf03041255a91c1cd1d4c5cbd4de451c32cb927d6b48d7da4"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.test.mjs",
      "before": "a9a3f479d01f2a2e402613788d475196e04e5726086fc109a8ce4350a6fe9659",
      "after": "65854fa5d737993ca599fb73a2073d6b1a29bf260f77ba4dca08b80f00021dc1"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/README.md",
      "before": "47ed5f25afc71af3fce9d2ba582e8fc14f794df72fe348df88b671a7336a5d9b",
      "after": "f04bf7b58348dbd8ac9002e8284a6516e11ab14016c11e7ea0db2911c9c21f9a"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/default.op",
      "before": "51e3208f1d6b4f888654e4aa8147830d8bbd799cc9b411f132dbd5836b706997",
      "after": "1d50ec124e7013d91409505f51a0c6f70d7a1cbe6caf13441fb81c5540f75ccc"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-view.mjs",
      "before": "f29def4e04681b0abbfa8f99134c231cc8b713398df712be5b51a49e789ada7f",
      "after": "8c8901b66129b23d6fda9dc39a67f095e32cedfe02d5b36aa3c52401fc951278"
    }
  ]
}
```

Completed-At: 2026-11-30T13:42:26.458256+00:00
