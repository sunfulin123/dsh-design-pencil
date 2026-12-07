# Batch Pencil page review and revision checks using existing evidence before reusing live Preview.

Record-Version: 2
Task-ID: 4154bb16-0ece-4cb9-80f6-be52fc14196b
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T05:13:53.939848+00:00
Type: fix-bug
Status: complete

## Context

Batch Pencil page review and revision checks using existing evidence before reusing live Preview.

## Changes

Pencil batches all unresolved page checks after source and supplied evidence have been reviewed. Adequately evidenced revisions keep the browser idle until the related edits and source checks finish and hot updates settle. The retest reuses the existing Preview and references current evidence without recapturing it. The reference index prevents imported review playbooks from requesting separate tabs or captures.

## Validation

- Passed `node --test packages/dsh-node-runtime/{html-skill-loading,design-workflow-text}.test.mjs`, 15 tests. The new review guidance regression failed before the change. The mandatory Cobalt guidance measures 31,236 bytes.
- Passed `cargo +1.96.0 test --locked -p op-ai-skills --lib synapse_op_design`, 4 tests in the isolated copy.
- Regenerated the staged Skill with `node packages/talkdesk-cobalt/tools/build-skill.mjs` in an isolated copy and compared the shipped HTML Skill and review index byte for byte.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Record evidence-first review and one Preview retest after the complete revision batch.",
      "sha256": "7403124100300ed78fe8f968e436221345703ff3c3869edfafc0e72c43a6ec21"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

This updates Pencil prompt and reference content. Studio tool enforcement and the running Studio profile are outside this change. No runtime release was published.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/SKILL.md",
      "before": "574c9b9c6eab12f671d751206b0d6b05fdce261b3088e8c2dfac447a5111f6ab",
      "after": "2198358058249c84ed8d5afbb4109dc82f9e2893f667c53afeceeecb49119e87"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/02-local-revisions.md",
      "before": "dd552bea2bce4361caded1b08b00e7b4340ca3a70b879b0a32a0417a34590384",
      "after": "382741acb3b9bae375f0944c4d20c58da7d42146ea7a4a83d9a0080568caca68"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/04-review-the-visible-page-with-browser-use.md",
      "before": "d273dd8250d933c6aeb80de5c2b8bccfca4ab527da7e13b11ff9510109ad8f72",
      "after": "8cc4b71b22f188b5d3b5519fe74f9a9ee709becd3dca71166b7e282ce92cfd64"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/summary.md",
      "before": "964837d709ec80dc4bc1cfda0e9fdfd3cc319d8cd530878e6a3e47c48292ad01",
      "after": "831945e8df5f6a808102682c811cc918cdaf0a57308119187d652c7358921527"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/review/_index.md",
      "before": "e0943d609e71b46fd260f6391e4a5b2219417ccdb2d3a77c6432c8c58da5a65a",
      "after": "e360ba41a750f7518ee1c1d1f1386ac69080df9c492030ab08ee45c7f2b47f8a"
    },
    {
      "path": "docs/kb/product.md",
      "before": "46d3ea40b7434bd94cc2ba48a0fe0c0a1933490216cc5bb835f718b0a8102105",
      "after": "7403124100300ed78fe8f968e436221345703ff3c3869edfafc0e72c43a6ec21"
    },
    {
      "path": "packages/dsh-node-runtime/design-stage-text.mjs",
      "before": "b19a7a1a7cb6ff2210d67aa8b06262c8f779f0f278c97bc72b138b231019ca19",
      "after": "563c35f7cde1d6aa895c10ffe9e891027e4bde11e5138faf493640361b84dc8e"
    },
    {
      "path": "packages/dsh-node-runtime/html-skill-loading.test.mjs",
      "before": "5e6c467912f31f3f209d7d8bfdf455acafbcb6f6cc4b79e97209c817d2499eee",
      "after": "b3d24687f7cd67daad71229f374dfc2f3755fb00f212fe79edbae6e51b8a2e53"
    },
    {
      "path": "packages/dsh-node-runtime/skills/synapse-design-html/SKILL.md",
      "before": "574c9b9c6eab12f671d751206b0d6b05fdce261b3088e8c2dfac447a5111f6ab",
      "after": "2198358058249c84ed8d5afbb4109dc82f9e2893f667c53afeceeecb49119e87"
    }
  ]
}
```

Completed-At: 2026-12-06T05:17:42.615816+00:00
