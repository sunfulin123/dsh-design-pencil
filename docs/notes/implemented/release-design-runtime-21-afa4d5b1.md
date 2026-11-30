# Release the workspace card, gallery handoff and semantic naming changes as runtime .21.

Record-Version: 2
Task-ID: afa4d5b1-1adf-42e0-92f2-e8a03481047d
Base-Ref: 446a4a7a0752307cbdc7a010acb9e2b1865c9539
Started-At: 2026-11-30T14:54:58.471926+00:00
Type: tooling
Status: complete

## Context

Release the workspace card, gallery handoff and semantic naming changes as runtime .21.

## Changes

Promote the runtime metadata, workflow, lock and version assertions to 0.8.5-synapse.21.

## Validation

Passed `DSH_E2E_CHROME=1 node --test packages/dsh-node-runtime/{workspace-template,design-workflow-text,design-discovery-gate,document-file,package}.test.mjs`, the release-policy subset of `scripts/check-dsh-runtime.test.mjs` and `node scripts/check-dsh-runtime-dependencies.mjs`.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "unchanged",
      "reason": "Only the version changes in the release inputs; the staged archive and its manifest keep their documented layout.",
      "sha256": "26b83117db30f3c0da10446b4010f661a3542572cf41f0b463df3123e6fb1541"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Studio must pin the published archive digest and commit before delivery.

## Changed files

```json
{
  "files": [
    {
      "path": ".github/workflows/dsh-runtime-release.yml",
      "before": "8ab44473fa0beea7a41bfe750efc4b69d07c2174452fb499e1a14f23ce280731",
      "after": "8e0aee9acf2f2627fc494ac7dadcff676761ad91e84d91d1af8605143c9c8156"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "9fb37c6d8a2a37b21b6e03c87de604643561c55e5ec8dbb2114860ea41a4e7a2",
      "after": "26b83117db30f3c0da10446b4010f661a3542572cf41f0b463df3123e6fb1541"
    },
    {
      "path": "packages/bun.lock",
      "before": "7d93afff48329f08aa3a28831cd427a5b11690f5b80afdabcf4e531792742085",
      "after": "1e0ccd54d62f593d50473683ec572d05b702bb26d6c8ac2e1003c98c53f7c5f3"
    },
    {
      "path": "packages/dsh-node-runtime/package.json",
      "before": "3b64251c61f2e79d454686e1cc80dbe8cfa9c6de62666dd1d374e38c7183f2aa",
      "after": "29099cdf56ca41984ef01d26df9f789e493d86fa426ffd9c11b6219bd1ca00d3"
    },
    {
      "path": "packages/dsh-node-runtime/package.test.mjs",
      "before": "e50dc41e63fb9f326fa203216738da2b4ee203dafb7fcc723e6edff61f06fa68",
      "after": "aa2679e9d29edae3ad5962a143ace70aab4c61c73294897c57833ac4b7d3c96b"
    },
    {
      "path": "scripts/check-dsh-runtime.test.mjs",
      "before": "efc9613bdd63cdb6e19a42e39cdc4e029aa83d9bd813791ce8391a540251efba",
      "after": "9d2d3bbe10fcb92a189ab4b856acfc5bcfce2107dbe958b2f80ad2aeeed4ea02"
    }
  ]
}
```

Completed-At: 2026-11-30T14:56:15.204551+00:00
