# Reuse Cobalt implementations and validate layout relationships in one development Review

Record-Version: 2
Task-ID: e5042c53-29f7-48a4-811c-f31db172dba6
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T06:26:54.394630+00:00
Type: fix-bug
Status: complete

## Context

Reuse Cobalt implementations and validate layout relationships in one development Review

## Changes

Require a user purpose for each reviewed layout region. Reuse actual project, Recipe or Extension implementations and calibrate against the selected DESIGN. Measure declared layout relationships in the existing screenshot frame and return compact findings in the development review.

## Validation

- `DSH_E2E_CHROME=1 node --test --test-name-pattern "development review checks named layout" packages/dsh-node-runtime/poc-review-workflow.test.mjs` reproduced the missed layout failure on the prior reviewer and passes after the fix.
- `DSH_E2E_CHROME=1 node --test --test-concurrency=1 packages/dsh-node-runtime/{html-skill-loading,html-skill-browser,poc-review-workflow,design-workflow-text}.test.mjs packages/talkdesk-cobalt/test/export.test.mjs` passed 35 tests.
- `bash packages/dsh-node-runtime/build-engine.sh` and `bash packages/dsh-node-runtime/build-web.sh` passed in the isolated build. The staged candidate passed the same suites plus `package.test.mjs`: 38 tests, zero skipped.
- Installed Pencil `0.8.5-synapse.24` locally in SS Dev. Manifest SHA-256 `d28fe4fecfd4059f2b28e8f8d0e78a2f8c57f4f5138087b515c22335f938dcfd`.
- Used the real provider in two SS Dev test chats. The user directory reused the ListPage structure, its DetailRow source and local Extensions. Its final development review checked desktop and narrow layouts in one Chromium launch, with no findings. Opened its own Preview and confirmed the user detail drawer. The notification simulator read the selected Cobalt DESIGN and composed the page around the local Choice source. Its final batched development review also passed.
- Revised the simulator's section gap and heading in one turn. No Browser Use call occurred before the two source edits. Desktop and narrow checks measured 32px, and the original tab displayed Delivery preview. Five Browser Use calls succeeded on that tab. Four subsequent calls lost their renderer binding when switching the app to inspect the recipe chat. Returning to the simulator confirmed its updated Preview was still open. Original port 4318 preserved its process and HTTP 200 response.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Tie purpose-led prototype review to screenshot-scoped regions and existing local implementation reuse.",
      "sha256": "198f58a51a95d6d7be60030b6e976cb23444853a00d6be0fafc4ca60e47ac7ab"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Document validation of the existing capture plan and measured layout checks.",
      "sha256": "87ca87b6df71daaaa0ba58833f78eefdb52a3e59e559e0cc02042c249e37a75c"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Layout measurements depend on explicit region relationships. Optical balance and hierarchy require review of the rendered capture.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/SKILL.md",
      "before": "ac85a4b741b826162e14301d33683444f3bc15373fa74f88601b66774e09cd0c",
      "after": "d3d52dadd3047af60d38c7fd4b1dad435f7fc2c1368aafa841491f7911401799"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/06-headless-development-fallback.md",
      "before": "a628118c76066382b9c7feff0ec3496568987141d64a696b78d07db000c3821d",
      "after": "645af32a3acfc05badfb72c5547675d558b8dda77a14a48bd812e7911601b4bc"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/summary.md",
      "before": "831945e8df5f6a808102682c811cc918cdaf0a57308119187d652c7358921527",
      "after": "4b49031d3a0554c16856058970ef8a3966636d739f676d833dc807e034a8c2d8"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-browser-runner.mjs",
      "before": "0da723a8bff4a3f437f877d4fb72e736bb402f4ec2a1c20b9489741ff4177013",
      "after": "262b8d2a2f8369c60387eae02d435cddb7ae5fec9bd908e3b4510d5753891ee8"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-capture-plan.mjs",
      "before": "b1a211b156d570fbfc7826b047fa49be67744ab65cac6bb2adc8de1fb4150f0c",
      "after": "a9aefd4817b4e7d96410497f5ae4b438c1cc1550547819cce11a6ac3952b3255"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-layout-inspection.mjs",
      "before": null,
      "after": "26d33ee637620312634ca437f0dc19f337e0af3f8f164f0ce993a51d51a1b3fd"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/review-poc.mjs",
      "before": "5c5044d9d03640a50ce585385aa905d02b75a16c00093054c530b6ecfcaec50c",
      "after": "e699a0b30c4db6dd38f7ddf880a4d6d7ab037f286fef44b10a2d951faa8a5986"
    },
    {
      "path": "docs/kb/product.md",
      "before": "3f9cbf43c8b65e47008b8f50286ba014af05830837a85fda5991fccf75d68dac",
      "after": "198f58a51a95d6d7be60030b6e976cb23444853a00d6be0fafc4ca60e47ac7ab"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "32b648c06e8a25a281f125bed0e4cf0ece9d391cf12ecdb549a7879d85cefb40",
      "after": "87ca87b6df71daaaa0ba58833f78eefdb52a3e59e559e0cc02042c249e37a75c"
    },
    {
      "path": "packages/dsh-node-runtime/poc-review-workflow.test.mjs",
      "before": "30c44377d6a9c11245eb9d1d79c6c4f52707e3f1e3823ab10d9cc5b9aba169d9",
      "after": "b06f0afa48e4a1ddd3fddd2d0abcf38402d5cb11b7c83d2dbb4c128d1bacd475"
    },
    {
      "path": "packages/dsh-node-runtime/skills/synapse-design-html/SKILL.md",
      "before": "ac85a4b741b826162e14301d33683444f3bc15373fa74f88601b66774e09cd0c",
      "after": "d3d52dadd3047af60d38c7fd4b1dad435f7fc2c1368aafa841491f7911401799"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/01-source-template-reuse-is-required.md",
      "before": "8a1e750a5ae61255f5179fa330cbc911b2e7f1cf0d74155bc218da569b87b6d1",
      "after": "377bdc537c00eef822f801529d2b1c8e8c679bc60b7aa50fa1dd82f319d2d7c8"
    }
  ]
}
```

Completed-At: 2026-12-06T06:48:30.427922+00:00
