# Release the native Workspace header and configurable Copilot panel in runtime .23.

Record-Version: 2
Task-ID: 86d24c20-df8f-4731-838d-1affbcad8f65
Base-Ref: b440afdf3a54252af4bc6605ee77fd69f03d0e0f
Started-At: 2026-12-04T13:03:13.571976+00:00
Type: tooling
Status: complete

## Context

Release the native Workspace header and configurable Copilot panel in runtime .23.

## Changes

Bump the runtime manifest, Bun workspace lock, release workflow and package assertions to 0.8.5-synapse.23. The release includes the offline Workspace header and both Copilot panel states.

## Validation

Passed `DSH_E2E_CHROME=1 node --test --test-concurrency=1 packages/dsh-node-runtime/{workspace-template,workspace-copilot,package,draft-review-gate,design-workflow-text}.test.mjs` (35 tests). Passed `node --test --test-name-pattern='webpage|published release tag|validated assets|native build' scripts/check-dsh-runtime.test.mjs` and `node scripts/check-dsh-runtime-dependencies.mjs` (168 packages).

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "unchanged",
      "reason": "The runtime release keeps the Node/WASM archive layout and immutable version and checksum contract. The Workspace feature is documented in the preceding implementation.",
      "sha256": "ed2f939b228cf130c5f7505560591e83b125eaf37c383caa55e5c7d9450830a8"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

The consumer must pin the exact release revision and the checksum of the published archive. GitHub builds and validates the release attachment from the tag.

## Changed files

```json
{
  "files": [
    {
      "path": ".github/workflows/dsh-runtime-release.yml",
      "before": "9841fc23404529eed29a0f8301c283710e1b61f018aac1b89d4873fd3285f936",
      "after": "caa84619dc8662116f4775adc2ca1845d7f6be1cdef288cc570503e758bbb55b"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "227968e58775adfb92ed93fa2e379a3a5b3e6ba4e8b0b410987026b779bcc654",
      "after": "ed2f939b228cf130c5f7505560591e83b125eaf37c383caa55e5c7d9450830a8"
    },
    {
      "path": "packages/bun.lock",
      "before": "0cbef472946d0f3ec11c7865fb526c676331a8ea443ec1801bee8110ff4cdf51",
      "after": "02cd060d5c048601816c0927f00ed3252ed430739a1005f60c3f14db57809116"
    },
    {
      "path": "packages/dsh-node-runtime/package.json",
      "before": "f1ce5244677b54114b51ab3a1b4f45af915e018383ecaa7919b705effac96bb5",
      "after": "4be39d828301f307091e74bf9292b8d0f8915c7c27af2514a2e6679683608472"
    },
    {
      "path": "packages/dsh-node-runtime/package.test.mjs",
      "before": "e6e38d46609e578f1957cf139d605efd480f13e3eaaa21bc1da39cd3c58d6e5a",
      "after": "203b9b0c85a2a3b0f95108eddd7fb7a94ed5f6108206710154da467326790587"
    },
    {
      "path": "scripts/check-dsh-runtime.test.mjs",
      "before": "2f168ca862b48b6efe049176e5c3cf5a54f3f3d72872f26fe326c478c985e72e",
      "after": "64144ecfe9395db56670a3bd900bab245d411a7a5ddc738f9398a7f86d6cccf2"
    }
  ]
}
```

Completed-At: 2026-12-04T13:04:45.490848+00:00
