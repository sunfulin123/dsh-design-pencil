# Release the verified Cobalt shell and pointer corrections as runtime .20

Record-Version: 2
Task-ID: a850e305-689d-47d6-a75f-b902f8516ce0
Base-Ref: 915440161339320c061b7378e0f48c14cf10d75b
Started-At: 2026-11-30T12:37:44.165078+00:00
Type: tooling
Status: complete

## Context

Release the verified Cobalt shell and pointer corrections as runtime .20

## Changes

Bump the runtime package, Bun lockfile, release workflow version and matching release assertions to 0.8.5-synapse.20. The release includes the verified shell artwork, action receipt and layout hit-target fixes.

## Validation

The release policy subset of `node --test scripts/check-dsh-runtime.test.mjs` passed all three assertions. The package, template and draft review suites passed 20 tests with the optional browser test skipped in the default invocation. Re-running `DSH_E2E_CHROME=1 node --test packages/dsh-node-runtime/workspace-template.test.mjs` passed all five including the real CanvasKit render.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "unchanged",
      "reason": "Version promotion preserves the documented schema 2 manifest and release staging contract.",
      "sha256": "4a7115fd754409aac71b746db762c64fb3b4f13fca51846fbcf4a001982c880f"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Studio must bind the release asset digest and tagged revision after publication.

## Changed files

```json
{
  "files": [
    {
      "path": ".github/workflows/dsh-runtime-release.yml",
      "before": "7c430646f9c7858cbbaf4fb332f11eec40d2f951a9a8367aa3e8c396fd69c3ee",
      "after": "8ab44473fa0beea7a41bfe750efc4b69d07c2174452fb499e1a14f23ce280731"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "3c315152b258ce3148b8fcbfec25ef25055ccd7aac266a025aa06444fb23246d",
      "after": "4a7115fd754409aac71b746db762c64fb3b4f13fca51846fbcf4a001982c880f"
    },
    {
      "path": "packages/bun.lock",
      "before": "6eae3e2787b24f6eb2951ba0435301782aa88893b396518478f672d7f2e40623",
      "after": "7d93afff48329f08aa3a28831cd427a5b11690f5b80afdabcf4e531792742085"
    },
    {
      "path": "packages/dsh-node-runtime/package.json",
      "before": "67e8d8ea8f959cb49e538d50bf33a53f7d94ebffda53c02cf3f5eb2fe1d754a2",
      "after": "3b64251c61f2e79d454686e1cc80dbe8cfa9c6de62666dd1d374e38c7183f2aa"
    },
    {
      "path": "packages/dsh-node-runtime/package.test.mjs",
      "before": "57c26fcf7574541b62671826eb3ae9abc7ef2fce301764b03ca33b12b49d0c96",
      "after": "e50dc41e63fb9f326fa203216738da2b4ee203dafb7fcc723e6edff61f06fa68"
    },
    {
      "path": "scripts/check-dsh-runtime.test.mjs",
      "before": "05bb1d65c3c4016fafc5a9409d3ee2b661384238be3de22752123f7be194d9a2",
      "after": "efc9613bdd63cdb6e19a42e39cdc4e029aa83d9bd813791ce8391a540251efba"
    }
  ]
}
```

Completed-At: 2026-11-30T12:39:32.643331+00:00
