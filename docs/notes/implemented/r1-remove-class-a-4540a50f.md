# Remove Talkdesk-internal Class A content from the runtime and add the design contract manifest

Record-Version: 2
Task-ID: 4540a50f-91a7-469a-b613-b73c0d8205dc
Base-Ref: 39cdd294f3b29805d19539a558641fef9fb34328
Started-At: 2026-12-03T03:27:44.189686+00:00
Type: architecture
Status: complete

## Context

The runtime is becoming a pure engine that Synapse Studio pins. Talkdesk-internal content (Class A: Cobalt documentation and component sources, the HTML POC skill, the Workspace board, prototype authoring and installation, the private registry config) now lives in Synapse Studio and must not ship in this repository or its release payload.

## Changes

- Deleted `packages/talkdesk-cobalt`, `packages/html-prototype-review`, the `synapse-design-html` skill, the node-runtime prototype/workspace modules and their tests, `packages/dsh-node-runtime/skills/`, `tools/build_workspace_vectors.py` and `packages/.npmrc`.
- Moved `judgement.md` next to the generic `synapse-design` skill; removed the `html-poc` prompt section and its Rust constant.
- Staging no longer copies or verifies Class A files; `package.test.mjs`, `packages/package.json` workspaces and `bun.lock` follow.
- Added `scripts/check-no-internal-content.mjs` (path and content rules, `--dir` mode for staged payloads) and wired it into the release workflow.
- Added `scripts/design-contract.mjs`: release staging writes `design-contract.json` (contract version, tools with schema hashes, helper exports, protocol versions, engine docs hashes, variable libraries) and `engine-docs/*.md` before the payload is hashed.
- Cleaned ARCHITECTURE.md, COMMANDS.md, the node-runtime README and the three KB entries.

## Validation

- Passed: `node --test scripts/check-no-internal-content.test.mjs scripts/design-contract.test.mjs` (12 tests); `node scripts/check-no-internal-content.mjs` on this checkout.
- Passed: `tools/knowledge.py check`; the unit-test and code-line-cap stages of `tools/check-maintenance.sh`.
- Baseline failures: `node --test packages/dsh-node-runtime/*.test.mjs` fails for the same environment-bound files before and after this change (WASM not built, dependencies not installed); `poc-browser-guidance.test.mjs` was deleted because it only checked the removed skill.
- Not run: `cargo build` and `cargo test` (no Rust toolchain on this machine), so the `synapse_op_design.rs` and `design_prompt.rs` edits are uncompiled; the WASM was not rebuilt, so the engine-backed path of `design-contract.mjs` and the release workflow changes are unexercised.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Removed the Cobalt Workspace, HTML review and recipe sections whose code moved to Synapse Studio; engine-owned style, variable-library and prototype facts are unchanged.",
      "sha256": "4fad560860e82449426297e41fdef5dab7e8d02ced50cd46b7d186c95c0dfcfa"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Removed the Cobalt prototype authoring and Workspace board sections and the skill migration facts; the runtime now ships only the generic design skill and the engine.",
      "sha256": "b6a4a526df0e4a224ea2a53e67b96e5151e03ddc395441a9e589df4491fc241f"
    },
    {
      "path": "docs/kb/standards.md",
      "action": "updated",
      "reason": "COMMANDS.md changed (Cobalt authoring commands replaced by the contract manifest and internal-content check); the evidence list no longer names the removed POC review guide.",
      "sha256": "691dd9a5abc8a4a311487d2be0216025e35dca150161299307b2e666b5be72db"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

- Rust edits are uncompiled; a CI build must confirm them before any release.
- The generic `synapse-design` skill and `design-stage-text.mjs` still name `synapse-design-html`; Synapse Studio supplies that skill, and the engine-side wording is handled in R3/R4.
- Whether the Workspace shell vectors are Class A or Class B (H1) is undecided; the allowlist keeps the engine-owned library only.
- No release or push was made.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/product.md",
      "before": "4c8b6a9873b33caf5926ff5fd072335203c6d7c0fa00e3175111ac3f51444db8",
      "after": "c8a771856e1cf650a7db4cadca847d60ca0ce9ace92b024552dae3a1d6d65b0a"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "6503ea6fe310298de8722dd0b07f51c8d5c2e098e7015cfe262018c77e44927d",
      "after": "2d82a4c9f9ab1ec626b239ce443a1be5f03d040bce77c89900202fbf3a1bd072"
    },
    {
      "path": "docs/kb/standards.md",
      "before": "ba1b68c4b585d4ff09fec6d620268aae7cfd713c1f0da06611258dee770a4f53",
      "after": "18211468cc3e27699ce83289c783701a813dfa8c42d2b625074fda461efbf646"
    },
    {
      "path": "packages/dsh-node-runtime/poc-browser-guidance.test.mjs",
      "before": "136f2cdf3c3e3da5ac427db851c77c265409e7c23551471f86494699380193fa",
      "after": null
    }
  ]
}
```

Completed-At: 2026-12-03T03:29:56.337584+00:00
