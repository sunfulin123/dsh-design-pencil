# Release the pure-engine design runtime 0.8.5-synapse.25 with contract 2.0.0 after the R1, R3 and R4 removals.

Record-Version: 2
Task-ID: f66f2323-3581-4a4c-a5d2-30149fcc3a7e
Base-Ref: 460bd056f438e9af4612fd636fc06ff130a6ca39
Started-At: 2026-12-07T08:40:21.759955+00:00
Type: tooling
Status: complete

## Context

Release the pure-engine design runtime 0.8.5-synapse.25 with contract 2.0.0 after the R1, R3 and R4 removals.

## Changes

Bump the runtime manifest, Bun workspace lock, release workflow and package assertions to 0.8.5-synapse.25. The release is the first to publish the pure-engine runtime from the R1, R3 and R4 removals: no Talkdesk-internal content, no design gates or model text, and a `design-contract.json` at contract version 2.0.0, which Synapse Studio's runtime gate requires.

## Validation

Passed `node --test scripts/check-dsh-runtime.test.mjs scripts/design-contract.test.mjs scripts/check-no-internal-content.test.mjs` (27 tests) and `node scripts/check-no-internal-content.mjs`. `packages/dsh-node-runtime/package.test.mjs` passes except the two cases that need the built WASM and installed runtime dependencies, which CI builds and runs; GitHub builds, validates and attaches the archive from the release tag.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "unchanged",
      "reason": "The release changes only the runtime version in the manifest, Bun lock, workflow and package assertions; the entry states no version or lock facts.",
      "sha256": "925b0de27d123f9adebf72fd34d9cb34c2e5991c9aadb26caf5a79543e995f84"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Synapse Studio must pin the exact release revision and archive checksum; its runtime gate rejects a runtime without a contract in `>=2.0.0 <3.0.0`, so `.24` and older no longer start the Design components there. The archive checksum is known only after the tag build publishes it.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "b6a4a526df0e4a224ea2a53e67b96e5151e03ddc395441a9e589df4491fc241f",
      "after": "925b0de27d123f9adebf72fd34d9cb34c2e5991c9aadb26caf5a79543e995f84"
    }
  ]
}
```

Completed-At: 2026-12-07T08:41:07.098690+00:00
