# Release verified Cobalt authoring and canvas review changes as runtime .22

Record-Version: 2
Task-ID: a820fe64-a20f-476b-9c90-d2a0bbfeca3c
Base-Ref: e74bae5d5da0ecf8717145dfc73ff15446f74f18
Started-At: 2026-12-01T01:40:49.797730+00:00
Type: tooling
Status: complete

## Context

Release verified Cobalt authoring and canvas review changes as runtime .22

## Changes

Bump the runtime manifest, Bun workspace lock, release workflow and version assertions to 0.8.5-synapse.22. This release packages the current Cobalt authoring references, review validation and protected Workspace navigation.

## Validation

Passed `DSH_E2E_CHROME=1 node --test --test-concurrency=1 packages/dsh-node-runtime/{design-workflow-text,html-skill-loading,package,workspace-template,draft-review-gate}.test.mjs` (35 tests), the release-policy subset of `scripts/check-dsh-runtime.test.mjs`, and `node scripts/check-dsh-runtime-dependencies.mjs` (168 packages).

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "unchanged",
      "reason": "Version moves to .22 with the same Node/WASM archive and immutable consumer lock format.",
      "sha256": "c93c92271bfc83a0ce0a8257a64aafd865d13b07158305e1ab9b9c38c75a04bd"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Studio must pin the digest of the published archive and its exact Git revision.

## Changed files

```json
{
  "files": [
    {
      "path": ".github/workflows/dsh-runtime-release.yml",
      "before": "8e0aee9acf2f2627fc494ac7dadcff676761ad91e84d91d1af8605143c9c8156",
      "after": "9841fc23404529eed29a0f8301c283710e1b61f018aac1b89d4873fd3285f936"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "43fd407df02a77ef2d7a5b5d8a33b38a3fc1536fe8c42afe6ed251dfb8015b88",
      "after": "c93c92271bfc83a0ce0a8257a64aafd865d13b07158305e1ab9b9c38c75a04bd"
    },
    {
      "path": "packages/bun.lock",
      "before": "1e0ccd54d62f593d50473683ec572d05b702bb26d6c8ac2e1003c98c53f7c5f3",
      "after": "0cbef472946d0f3ec11c7865fb526c676331a8ea443ec1801bee8110ff4cdf51"
    },
    {
      "path": "packages/dsh-node-runtime/package.json",
      "before": "29099cdf56ca41984ef01d26df9f789e493d86fa426ffd9c11b6219bd1ca00d3",
      "after": "f1ce5244677b54114b51ab3a1b4f45af915e018383ecaa7919b705effac96bb5"
    },
    {
      "path": "packages/dsh-node-runtime/package.test.mjs",
      "before": "aa2679e9d29edae3ad5962a143ace70aab4c61c73294897c57833ac4b7d3c96b",
      "after": "e6e38d46609e578f1957cf139d605efd480f13e3eaaa21bc1da39cd3c58d6e5a"
    },
    {
      "path": "scripts/check-dsh-runtime.test.mjs",
      "before": "9d2d3bbe10fcb92a189ab4b856acfc5bcfce2107dbe958b2f80ad2aeeed4ea02",
      "after": "2f168ca862b48b6efe049176e5c3cf5a54f3f3d72872f26fe326c478c985e72e"
    }
  ]
}
```

Completed-At: 2026-12-01T01:41:57.974699+00:00
