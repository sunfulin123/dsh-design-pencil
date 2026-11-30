# Preserve Cobalt Workspace icon geometry through OP rendering

Record-Version: 2
Task-ID: 01b46102-d34d-4b1c-a529-9b762c32aa70
Base-Ref: 915440161339320c061b7378e0f48c14cf10d75b
Started-At: 2026-11-30T11:14:18.171939+00:00
Type: fix-bug
Status: complete

## Context

Preserve Cobalt Workspace icon geometry through OP rendering

## Changes

Store tight ink bounds for every product SVG component and icon-font outline. Fit each OP path to that geometry. Capture glyph rotation and wrapped text lines. Tag the Workspace master and provide a one-glyph append operation using measured dock geometry. The consuming Studio enforces the shell boundary and the per-cell publication contract.

## Validation

The original CanvasKit render distorted all 21 shell icon crops compared with the reviewed product area. After the change all 21 had lower mean absolute RGB error. Brand error fell from 68.8 to 11.8 and the availability chevron from 57.4 to 1.1.

- `DSH_E2E_CHROME=1 node --test packages/dsh-node-runtime/workspace-template.test.mjs packages/dsh-node-runtime/package.test.mjs` passed all eight tests.
- The consuming host exercised an actual managed engine. Existing chrome edits rolled back atomically, a new menu icon used the prescribed slot, and content-only edits succeeded.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Describe the native path geometry required to retain Cobalt component bounds and glyph padding.",
      "sha256": "c650fe53fdfa2ca2bad16af23c2bc4548f450137882ba0159f4a0eeb5477e733"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Font antialiasing and transient hover decorations can still differ between Chromium and CanvasKit. The dock refuses additions when no free slot remains.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "5900df3ab3c9c11298e94721f7ba7770a1086f79af4fe2bced938b04a0d8c14c",
      "after": "c650fe53fdfa2ca2bad16af23c2bc4548f450137882ba0159f4a0eeb5477e733"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.mjs",
      "before": "6428ff0b4ea3acebba3b0a8af35b60b84fc78f98e16b9e0baf7faa05215f8489",
      "after": "2a30e8e4dbcfc3ebbf8d8d4a790b6004f7de7ed3748b3a899dd8619dcab6fb08"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.test.mjs",
      "before": "0c9b10700815a74e3a5d2b8b03fac9e32ec6f1f20d766b8950a481cdac690aab",
      "after": "a9a3f479d01f2a2e402613788d475196e04e5726086fc109a8ce4350a6fe9659"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/README.md",
      "before": "bf658b256e849527f0be7057f1e2aa706b59c87bf166937d199a2c42abb2f13a",
      "after": "47ed5f25afc71af3fce9d2ba582e8fc14f794df72fe348df88b671a7336a5d9b"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/default.op",
      "before": "1709aa3bf45f1c01eae79379170880d0e86cdf437efcb170faad633312223af4",
      "after": "51e3208f1d6b4f888654e4aa8147830d8bbd799cc9b411f132dbd5836b706997"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/layers.json",
      "before": "3cc3896bdefc53257730de69ea7554eb8f3856fdc27f62b79888c43386836c54",
      "after": "fd386a5a5568365bf158a6412b656efcd2d741ac1d1a464746119c376247c4c9"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/vectors.json",
      "before": "ea9d9c85575a5a3139d1a9fde0381c82aa92004563c06d8f7387aa252f323d47",
      "after": "e8dcfe25e8e4b0a2f1d816711148cd781ef01dab7430bcb366b881955e13e5de"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-view.mjs",
      "before": "c07e022828695c531e7482b286cbc014eb9d518e1c34122705122dd9809a0823",
      "after": "f29def4e04681b0abbfa8f99134c231cc8b713398df712be5b51a49e789ada7f"
    },
    {
      "path": "tools/build_workspace_vectors.py",
      "before": "72e602980a05176a6e998e588f45327fda8835592cb6888222741a660319d3bd",
      "after": "573180840b935179090d2fe9d05dbd63c16ca1f0001ffc5819987393a0d4e1ec"
    }
  ]
}
```

Completed-At: 2026-11-30T11:45:50.164204+00:00
