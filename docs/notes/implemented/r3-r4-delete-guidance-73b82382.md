# Delete the design gates, model text, skill and guidance from the runtime (R3, R4)

Record-Version: 2
Task-ID: 73b82382-8294-48b2-861d-89850355800d
Base-Ref: 4ee555a56128b7349160040051862ce32a8fbfe2
Started-At: 2026-12-03T04:14:28.200364+00:00
Type: architecture
Status: complete

## Context

Tasks R3 and R4 of the design contract ownership plan. Synapse Studio now owns the six design gates, the model-facing text and the design skill with its guidance, so the runtime keeps only the engine. Neither deletion is safe to release before Synapse Studio has migrated the gates (W005 first PR) and the guidance (W006 first PR) and pinned the previous release.

## Changes

- R3: deleted `draft-review-gate`, `draft-review-checks`, `draft-quality-gate`, `draft-canvas-contract`, `design-discovery-gate`, `poc-evidence-validator`, `design-workflow-text`, `design-tool-text` and `design-stage-text` with their tests; removed the gate test and the `extractPngDimensions` assertion from `plugin-domain-migration.test.mjs`.
- R4: deleted the `synapse-design` skill directory, `synapse_op_design.rs`, the `get_design_agent_prompt` tool (op-mcp, engine catalog, host-services registry and profile, chat-agent schema, Node style assembly) and the `wasm/design-skill.md` artifact with its staging check.
- `get_design_prompt` serves only engine reference sections (`all`, `schema`, `layout`, `roles`, `text`, `style`, `icons`, `examples`, `elements`, `elements-cookbook`, `design-md`, `cjk`, `variables`, `design-tools`, `codegen-*`); `op-design-*`, `guidelines`, `quality`, `mobile`, `planning`, `copywriting` and `overflow` are gone, `style` returns only the document design.md policy, and unknown sections are rejected.
- The contract version is 2.0.0; `check-no-internal-content` rejects the removed skill, artifact and nine modules by path and no longer allowlists the parent skill.
- Docs and KB entries updated; code-line baseline ratcheted.

## Validation

- Passed: `node --test scripts/check-no-internal-content.test.mjs scripts/design-contract.test.mjs` (12 tests); `node scripts/check-no-internal-content.mjs`; `tools/knowledge.py check`.
- Baseline failures: `packages/dsh-node-runtime` tests that need the built WASM fail the same before and after (`package.test.mjs`: 2, `plugin-domain-migration.test.mjs`: 2).
- Not run locally: `cargo fmt`, `cargo build`, `cargo test` (no Rust toolchain); CI is the only Rust evidence, and the first CI run found a formatting difference that was fixed by hand.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Removed the gate, model-text, skill and guidance-section prose; get_design_prompt now serves only engine reference sections and the contract version is 2.0.0.",
      "sha256": "4fad560860e82449426297e41fdef5dab7e8d02ced50cd46b7d186c95c0dfcfa"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Removed get_design_agent_prompt, the op-design sections and the gate and text module descriptions; the engine catalog no longer registers the prompt tool.",
      "sha256": "c3adeaeb261a9262dc8d6a12076330768b8af2a03f8bb272954b3d8a318b5e7c"
    },
    {
      "path": "docs/kb/standards.md",
      "action": "unchanged",
      "reason": "ARCHITECTURE.md changed only to remove deleted modules and guidance; the standards entry's rules and commands are unaffected.",
      "sha256": "691dd9a5abc8a4a311487d2be0216025e35dca150161299307b2e666b5be72db"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

- Release ordering: do not release before Synapse Studio W005 (first PR) and W006 (first PR) have landed; a consumer pinned to this release would lose the gates, the skill and `get_design_agent_prompt`.
- The runtime version in `package.json` is not bumped; the release version and tag need a maintainer decision.
- `codegen-*` sections, `managed-mcp-client.mjs` skill-metadata helpers, `eval-synapse-design.mjs` and `eval-synapse-acceptance.mjs` still describe or depend on model guidance and were left in place; they need a classification decision.
- The `get_design_prompt` and design skill classification is mine: `examples` and `codegen-*` were kept as engine reference.
- Rust changes were never compiled locally.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/product.md",
      "before": "734b6bc451aeacf958db44d567877fca6d4ac3f388858db95820aebad7e65ff6",
      "after": "4fad560860e82449426297e41fdef5dab7e8d02ced50cd46b7d186c95c0dfcfa"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "8023649a1a135b9c246f94fbdfc6db5a99ecf854436c23c5a396bf90abaecc94",
      "after": "c3adeaeb261a9262dc8d6a12076330768b8af2a03f8bb272954b3d8a318b5e7c"
    },
    {
      "path": "docs/kb/standards.md",
      "before": "18211468cc3e27699ce83289c783701a813dfa8c42d2b625074fda461efbf646",
      "after": "691dd9a5abc8a4a311487d2be0216025e35dca150161299307b2e666b5be72db"
    }
  ]
}
```

Completed-At: 2026-12-03T04:15:21.358501+00:00
