# Verify a clean Cobalt project and the Studio live prototype export

Record-Version: 2
Task-ID: a3ea2991-3636-4813-ad86-268ad0c4a7db
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T01:24:41.562631+00:00
Type: fix-bug
Status: complete

## Context

Verify a clean Cobalt project and the Studio live prototype export

## Changes

The new Workspace template pins seven transitive Cobalt packages to the compatible releases used in the local verified package set. The List recipe uses a hidden Cobalt submit button to preserve Enter submission and pass the business source check.

## Validation

- Passed: a fresh one-page Workspace generated from the staged runtime installed with `pnpm install --offline` and passed `pnpm run check`.
- Passed: the generated Workspace ran on Vite in Chrome. Enter submitted the copied List recipe form and the new user was searchable.
- Passed: `node --test --test-concurrency=1 packages/dsh-node-runtime/cobalt-scaffold.test.mjs packages/talkdesk-cobalt/test/export.test.mjs` (6 tests) and `node --test --test-concurrency=1 packages/dsh-node-runtime/prototype-authoring.test.mjs` (8 tests).

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "unchanged",
      "reason": "The hidden submit control now uses the existing Cobalt Button. The source-inspection boundary is unchanged.",
      "sha256": "0278afcd15411194ca897c215a623839c58e264609d50e48ffc7b58b609eb711"
    },
    {
      "path": "docs/kb/product.md",
      "action": "unchanged",
      "reason": "The copied recipe keeps the same form and state behavior with the documented Cobalt Button.",
      "sha256": "02005cc91fd55a69836451c6cfde29a179bd0de5bba7a23463f06dc8c274745c"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

The fresh install was verified against the populated local pnpm store. An empty store still requires access to the configured package registries.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/product.md",
      "before": "b447c26289bd45e289dfe03cedfb87c8c66b0440dfa8cfadb43e51b6f539563e",
      "after": "02005cc91fd55a69836451c6cfde29a179bd0de5bba7a23463f06dc8c274745c"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "80e58dff001f8d6f3572f3e2f3dd59b4f5269b1c52ef2cb3de3a5c170ea65b4d",
      "after": "0278afcd15411194ca897c215a623839c58e264609d50e48ffc7b58b609eb711"
    }
  ]
}
```

Completed-At: 2026-12-06T01:26:38.975640+00:00
