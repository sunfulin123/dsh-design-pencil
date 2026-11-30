# Own phase entry, standalone choice and canvas continuation wording in the runtime

Record-Version: 2
Task-ID: 9890ad5a-8448-4135-b07f-d34c21b3f7b1
Base-Ref: 446a4a7a0752307cbdc7a010acb9e2b1865c9539
Started-At: 2026-11-30T13:56:17.841023+00:00
Type: refactor
Status: complete

## Context

Own phase entry, standalone choice and canvas continuation wording in the runtime

## Changes

Move the discovery entry, standalone workflow instructions, reviewed-canvas handoff, Workspace construction and action parameter descriptions into the staged runtime.

## Validation

- `node --test packages/dsh-node-runtime/design-workflow-text.test.mjs` verifies stage guidance, language and slot routing, and the compact entry budget.
- Studio reconstructed the recorded style gallery as 207 model-visible bytes in place of 50,434, retaining 85 style choices in the UI.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Stage-specific model instructions belong to the runtime",
      "sha256": "4b9eef6a48aa08b26339f9d094e9f3f8e6ed5bd568b04c336d05f04fb55226d4"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

The consuming Studio change needs a runtime that packages design-stage-text.mjs. Local integration uses the staged runtime.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "434b79cf830ad9dd742322a3a41a9dac584d3119d68041725c6de152d6f98543",
      "after": "4b9eef6a48aa08b26339f9d094e9f3f8e6ed5bd568b04c336d05f04fb55226d4"
    },
    {
      "path": "packages/dsh-node-runtime/design-stage-text.mjs",
      "before": null,
      "after": "47e0b9fbf07de02e751726d33da921124574726a54ba527f8e1a62706e96a901"
    },
    {
      "path": "packages/dsh-node-runtime/design-workflow-text.test.mjs",
      "before": "9cab82e4371091d77c86bfb7d221a8e969a92b9e02fd950b7d0010c2f44eaa25",
      "after": "9bf406c45f8ac5cefb09e18c207ffcf1ff2950a27a41c8959c7cc9fbb4c89560"
    }
  ]
}
```

Completed-At: 2026-11-30T14:09:08.272822+00:00
