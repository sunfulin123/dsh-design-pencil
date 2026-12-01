# Load Cobalt token, interaction and accessibility guidance by UI behavior

Record-Version: 2
Task-ID: f12fb0aa-004e-4d04-b1d4-902310aa6e84
Base-Ref: e74bae5d5da0ecf8717145dfc73ff15446f74f18
Started-At: 2026-12-01T00:22:15.856394+00:00
Type: docs
Status: complete

## Context

Load Cobalt token, interaction and accessibility guidance by UI behavior

## Changes

The selected Workspace authoring reference explains default appearance and spacing steps, responsive insets and provider tokens. Actionable content links to one bounded interaction review covering outcomes, return paths, triggered states, repeated targets, keyboard operation and accessible feedback. It links directly to existing bundled patterns. Lookup guidance keeps indexes on demand, and layout review uses the selected recipe. No new component registry or phase-transition strings were introduced.

## Validation

- `node packages/talkdesk-cobalt/tools/build-skill.mjs` staged the current skill payload.
- `node --test packages/dsh-node-runtime/{cobalt-docs,poc-startup-guidance,prototype-authoring,html-skill-loading}.test.mjs packages/talkdesk-cobalt/test/export.test.mjs` passed 24/24. Checks include conditional loading, authored and interactive stage byte budget, published reference links, and unchanged scaffold preparation.
- Two isolated GPT-6.2 Sol Studio workspaces exercised authoring from the selected Cobalt guide. Both loaded the packaged interaction guidance; the form session read the forms-and-validation reference, and the repeated-target session looked up its panel contract. The tests intentionally started at business JSX authoring.
- `node "$staffing/check-staffing.mjs" "$staffing/final-delivery/index.html"` passed against the model-edited staffing build. Chromium activated each of the 50 source records by keyboard, checked the distinct detail data including personnel against the original oracle, dismissed the panel and checked focus returned to each trigger. The isolated model session was stopped after functional verification; the final sources were independently rebuilt and retested.
- `node /private/tmp/cobalt-general-form-check.mjs "$account/case/account-settings/dist/index.html"` passed on a separately generated account-settings form. The first browser check exposed a missing viewport provider in the isolated mounting fixture. The model corrected the fixture and rebuilt. The final browser check verified associated field labels and error, focus on invalid input, preservation of the other field, and a successful keyboard submission with a discoverable status.
- `git diff --check` passed. Maintenance command: `PYTHON=<lint-venv>/bin/python bash tools/check-maintenance.sh --base e74bae5d5da0ecf8717145dfc73ff15446f74f18 --task f12fb0aa-004e-4d04-b1d4-902310aa6e84`. The initial run identified the export test's knowledge dependency; the contract was reviewed and acknowledged. The check/finish commands were run after the final guide and package checks.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Cobalt Workspace business authoring now loads interaction, state and accessibility guidance by behavior and keeps detailed references out of unrelated phases.",
      "sha256": "d9568e83385a7d9d065d9256b8e50db1a40fbe17046f684c38b5596fe21878b0"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "unchanged",
      "reason": "Export coverage now resolves the new stage reference links; the runtime export layout, schema, renderer and public tools keep the same contract.",
      "sha256": "43fd407df02a77ef2d7a5b5d8a33b38a3fc1536fe8c42afe6ed251dfb8015b88"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

The change applies to Cobalt business-page authoring and review. HTML keyboard semantics and canvas prototype actions are checked on their respective surfaces.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/product.md",
      "before": "ed92dd6653a659a3a10e9251b8d19d7d0b2b42ca1c62b59059148168425011a1",
      "after": "d9568e83385a7d9d065d9256b8e50db1a40fbe17046f684c38b5596fe21878b0"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "f213fe9562352e7166e82af9b6830c277df58b8edbf16542a815b41c2daaa612",
      "after": "43fd407df02a77ef2d7a5b5d8a33b38a3fc1536fe8c42afe6ed251dfb8015b88"
    },
    {
      "path": "packages/dsh-node-runtime/html-skill-loading.test.mjs",
      "before": "4ee0fda549bbd5470cda06b440063c11a7a8607ab8f36b9c6c6bababb855dfac",
      "after": "5c75fb00db6565f8118df174f7c29a1cc0c314146c35731fb02973a6b3979847"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/03-read-the-bundled-cobalt-reference.md",
      "before": "7c8c52cc63610da73b0799fedc9cb2b65622e048302bde80a53376a46a633237",
      "after": "50e7b8bc3998fac28dbea714d1c7b2bcb4efe8e4312cf6d62739c9cc5690bcde"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/05-run-review-and-deliver.md",
      "before": "a009541c9cd15f45a2959419c2ac64ad4309bf0039dadf8366c474cb54165933",
      "after": "58156c815fdb9eadf37f1560957979cfaffec6ac8cb00cfc268c0a674955d953"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/interaction-review.md",
      "before": null,
      "after": "4dd3a43101ad8d7ef4c3cc20e38fe48270c0598cd1b23f5e8370d65847a02ad0"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/page-authoring.md",
      "before": "61c90c67eeeb96ef73b672d08bb096cd6c484f3ec6870b43660e0af3dd682860",
      "after": "5b68b724683cdc06459c564ede55b42eaccd98a725f71b126c244acef28fc377"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/summary.md",
      "before": "5742c433b4539e00192985c600e694d7c47949f48acce24511591a48e506c871",
      "after": "a2ca2991138fb84133d64db69783c9eb5d8b2c65beaded22a738c09aa53de966"
    },
    {
      "path": "packages/talkdesk-cobalt/test/export.test.mjs",
      "before": "81978c97193f3e1657f0c91d65251160554a90802338a373138b6fa64f6ec699",
      "after": "c89182916287b6080ec99bc07050a3f9c70abf539ddf461904b9320e4e5e3f5f"
    }
  ]
}
```

Completed-At: 2026-12-01T01:34:31.112650+00:00
