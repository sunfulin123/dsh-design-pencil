# Restore prototype bindings from tracked source and keep review artifacts in workspace temp

Record-Version: 2
Task-ID: af14b5ee-f5eb-40bf-ab1c-d12491b39897
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T06:58:21.721790+00:00
Type: fix-bug
Status: complete

## Context

Restore prototype bindings from tracked source and keep review artifacts in workspace temp

## Changes

Keep authored prototype files and DESIGN.md in Git. Restore local style and authoring bindings from the existing project after verifying the selected DESIGN and protected files. Write review ledgers, captures and screenshots to the paired Workspace temp directory. HTML delivery remains an optional local build.

## Validation

- `DSH_E2E_CHROME=1 node --test --test-concurrency=1 packages/dsh-node-runtime/{poc-review-workflow,html-skill-loading,prototype-authoring,html-skill-browser}.test.mjs packages/talkdesk-cobalt/test/export.test.mjs`: 38 passed. The named task fixture verifies a final HTML report and its screenshots in temp.
- Clean Git fixture checkout: committed the Cobalt project and DESIGN.md with a lockfile, cloned it, prepared the existing project, installed dependencies, started the real Vite server and edited one page in place. Chromium verified the edited text. Git reported only the authored page change.
- `DSH_HOME=<isolated-fixture> node --test plugins/ss-dsh-design/tests/{design-prototype,design-poc-handoff,design-retention}.test.mjs`: 30 passed after building the plugin, including native handoff from a ledger and PNGs in the same task's temp.
- `pnpm run doc-check` passed in the Synapse Studio checkout. The Cobalt export compiled to the ignored delivery directory. Its supplemental final capture stalled on the icon font at 1440px with both the changed and previous reviewer. `bash packages/dsh-node-runtime/build-engine.sh`, `bash packages/dsh-node-runtime/build-web.sh` and `node --test packages/dsh-node-runtime/package.test.mjs` passed in the isolated runtime build. The package suite passed all three tests.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Record prototype source retention and optional exports with temporary review evidence.",
      "sha256": "be47a85b7b05b8ff4bca53d0f2abaf2a6a0998e85fbc40b78ce6360964929bd9"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Document clean checkout binding reconstruction and temporary final review ownership.",
      "sha256": "f717da8c8c201cd746b25b0f5477880f98cfbcbc60fda0d6c7b23cd0a845f80a"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Existing single-folder tasks and already recorded evidence remain readable. Expired temporary evidence needs a fresh review. Reopening a validated checkout preserves authored source bytes and rebuilds only local metadata.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/SKILL.md",
      "before": "d3d52dadd3047af60d38c7fd4b1dad435f7fc2c1368aafa841491f7911401799",
      "after": "e41060cb43ce88b3bf7e24f1e2fd00dcd92311b2d8bffc87e2755c34e10f5e88"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/08-final-review-after-related-changes-are-complete.md",
      "before": "e9b604e4045816583f46e549f6ef71915b08ecedbc49eec39777235e271ecd9d",
      "after": "ba9ad181507cb9ec3cba6eda26375778652b72e7b4f08c6f963a2e61f49f5ac4"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/summary.md",
      "before": "4b49031d3a0554c16856058970ef8a3966636d739f676d833dc807e034a8c2d8",
      "after": "4b57cf56673d21b3ed42168c36e37a734d70f62986d08fc85f82acd49f96dffa"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-source-inventory.mjs",
      "before": "272e947e882f5503e27e12cc7df53b7c4f22d1cb24114a209b548b0544746dc9",
      "after": "14147598bf221a37c4f06d3b9e4d4f9ea5dfecdd4b5cec230fc60b09ef358402"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/review-poc.mjs",
      "before": "e699a0b30c4db6dd38f7ddf880a4d6d7ab037f286fef44b10a2d951faa8a5986",
      "after": "9bec2ba3c5b9352e867992ae2c77e366315902cb4887d9aa37f7639e9b988342"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/verify-surface.mjs",
      "before": "36a9d98102b1583a28ff1884e58d4614ca5879e8a407fbe51c0c8b2fe0896cd9",
      "after": "2c42e2fb245456fb0034fcc838d36f1c2ee9297d56b57da230ebbda1a5d463e8"
    },
    {
      "path": "docs/kb/product.md",
      "before": "198f58a51a95d6d7be60030b6e976cb23444853a00d6be0fafc4ca60e47ac7ab",
      "after": "be47a85b7b05b8ff4bca53d0f2abaf2a6a0998e85fbc40b78ce6360964929bd9"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "87ca87b6df71daaaa0ba58833f78eefdb52a3e59e559e0cc02042c249e37a75c",
      "after": "f717da8c8c201cd746b25b0f5477880f98cfbcbc60fda0d6c7b23cd0a845f80a"
    },
    {
      "path": "packages/dsh-node-runtime/poc-review-workflow.test.mjs",
      "before": "b06f0afa48e4a1ddd3fddd2d0abcf38402d5cb11b7c83d2dbb4c128d1bacd475",
      "after": "cef634ba44dccb1adcde15619178d95d0717107231a5cb4d26f80b770df9e9b5"
    },
    {
      "path": "packages/dsh-node-runtime/prototype-authoring.mjs",
      "before": "61fca656f8c624a50c597694e5e1f2ba106bd360a9e019ded69ee8336ecce622",
      "after": "321c106157cda6eb0d72336d4468873846cf932487de27f917ae3f995824fd50"
    },
    {
      "path": "packages/dsh-node-runtime/prototype-authoring.test.mjs",
      "before": "192b248a11005da2dfaae17accd8fce07f62b8c65da48a79e1cc840873c6d6da",
      "after": "1257502e3534f3b47f6c1d372696eb756877452634e5638ecde51838f8b8712b"
    },
    {
      "path": "packages/dsh-node-runtime/skills/synapse-design-html/SKILL.md",
      "before": "d3d52dadd3047af60d38c7fd4b1dad435f7fc2c1368aafa841491f7911401799",
      "after": "e41060cb43ce88b3bf7e24f1e2fd00dcd92311b2d8bffc87e2755c34e10f5e88"
    }
  ]
}
```

Completed-At: 2026-12-06T07:10:37.973775+00:00
