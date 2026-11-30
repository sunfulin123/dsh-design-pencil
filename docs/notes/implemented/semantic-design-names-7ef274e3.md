# Name design tasks from the business intent in the existing discovery call.

Record-Version: 2
Task-ID: 7ef274e3-73c5-47c7-a4e8-48b32f96e4fa
Base-Ref: 446a4a7a0752307cbdc7a010acb9e2b1865c9539
Started-At: 2026-11-30T14:36:04.938055+00:00
Type: feature
Status: complete

## Context

Name design tasks from the business intent in the existing discovery call.

## Changes

Add a discovery context parameter and validate its English kebab-case shape. Studio binds it once and reuses it after recovery for HTML, temporary review data and generated OP paths.

## Validation

The parser regression initially failed. `node --test packages/dsh-node-runtime/{design-discovery-gate,design-workflow-text,document-file}.test.mjs` passed all 14 tests. The engine rebuilt with `bash packages/dsh-node-runtime/build-engine.sh` and was staged in the Studio worktree. In that worktree the focused eight-file plugin suite passed 152 tests with one skip. The real Chromium screenshot and editable-draft test was rerun after adding exact artifact, temporary and canvas name assertions and passed.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Record the model-selected name and its path ownership",
      "sha256": "9fb37c6d8a2a37b21b6e03c87de604643561c55e5ec8dbb2114860ea41a4e7a2"
    },
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Describe task naming in the existing model context call",
      "sha256": "6668775d9d36d8d8e42a00015a664050ba68ade8443364efb44b3503b1a5d80d"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Existing ready tasks without a business name keep their paths. Model instructions and Studio must ship together.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-ai-skills/skills/synapse-design/SKILL.md",
      "before": "ab6455e4826a8ccef5a3f826572f258e97a029f4ce412de044a2313f3eb9a1fd",
      "after": "18059b7df6889206c37ca1c07dc10bcf2c1d2e0de2f39435b7c9b6ae719e17e1"
    },
    {
      "path": "docs/kb/product.md",
      "before": "eb84ccb037b3a93c228fa3814ab2e2bde08c7126e9a77087a932f245414a49a7",
      "after": "6668775d9d36d8d8e42a00015a664050ba68ade8443364efb44b3503b1a5d80d"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "0181a929d287d2b85491de6c236a6d904358252fdb25e9b2b85789ece1821e8a",
      "after": "9fb37c6d8a2a37b21b6e03c87de604643561c55e5ec8dbb2114860ea41a4e7a2"
    },
    {
      "path": "packages/dsh-node-runtime/design-discovery-gate.mjs",
      "before": "404f7834e12852f355fff14c85348467169844372e6610bd1d71b55a179b61b5",
      "after": "f5fdab27a85ab5f8b548c506afb4025099d263f5b436f767e7f4a5250979a99f"
    },
    {
      "path": "packages/dsh-node-runtime/design-discovery-gate.test.mjs",
      "before": "6cade3889419de5a2706b54160faf7eb169df1f9311cae9f83ccacde8e6a74ed",
      "after": "c5be21ab2d028bdd98a9f5b1f8706e50913d894e19dfda2a87dece55477224ca"
    },
    {
      "path": "packages/dsh-node-runtime/design-stage-text.mjs",
      "before": "47e0b9fbf07de02e751726d33da921124574726a54ba527f8e1a62706e96a901",
      "after": "f4e20e7e18c97f4d16c94eadaac22040a3a32fa19a1e6fd1b4cf65cdd8e630ea"
    },
    {
      "path": "packages/dsh-node-runtime/design-workflow-text.mjs",
      "before": "11665501f72add369a8eddb1f938413f0524b08e689a55a7190be3d152b310db",
      "after": "ed80618391aea8ca4208baf7d9534d57461d415e41be9da72f026d153f05605e"
    }
  ]
}
```

Completed-At: 2026-11-30T14:44:11.135113+00:00
