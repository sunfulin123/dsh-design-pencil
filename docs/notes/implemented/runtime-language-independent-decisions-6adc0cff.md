# Use structured evidence for runtime action, warning, and failure decisions

Record-Version: 2
Task-ID: 6adc0cff-62f1-4e68-8394-ee85aba9c891
Base-Ref: bdff2f600f42fbc2336a50106f67da2ab8c1a534
Started-At: 2026-11-30T04:32:04.258303+00:00
Type: fix-bug
Status: complete

## Context

Use structured evidence for runtime action, warning, and failure decisions

## Changes

HTML interaction discovery and replay use DOM semantics and explicit capture declarations. Coverage uses recorded constraints and font availability. Readiness, browser availability and MCP failures use structured outcomes. HTML verification derives surface scope from declarations or DOM roles. The runtime package is version 0.8.5-synapse.18.

## Validation

- `node --test --test-concurrency=1 packages/dsh-node-runtime/*.test.mjs` — 330 passed, 50 skipped, zero failures.
- `DSH_E2E_CHROME=1 node --test --test-concurrency=1 packages/dsh-node-runtime/{html-state-import,html-skill-migration,html-state-groups}.test.mjs` — 37 passed. The local browser tests used the .17 WASM with the changed JavaScript. Release CI builds both WASM targets from this revision.
- `node --test --test-name-pattern='webpage|published release tag|validated assets|native build' scripts/check-dsh-runtime.test.mjs` — 4 passed.
- `node scripts/check-dsh-runtime-dependencies.mjs` — passed for 168 packages.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/html-import.md",
      "action": "updated",
      "reason": "DOM action semantics and explicit capture limitations carry the runtime decisions.",
      "sha256": "c779e4f78968e435b20ec2f01e18722d787d4c89b19024b80036c7d98ad5ed8a"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Typed MCP outcomes and HTML surface classification now use structured data.",
      "sha256": "1ccb67d3d46130d56ac8026c4add95f2a09d22181717314f0bb1b255919d8ad9"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Previously saved warning-only checkpoints continue to open. Boards with older warnings need recapture to establish coverage. Ambiguous older warnings without a board association require a fresh capture.

## Changed files

```json
{
  "files": [
    {
      "path": ".github/workflows/dsh-runtime-release.yml",
      "before": "afcd8f7271082c441c7d1f99fdd7538004e380cecdd5113e428ffb902f177bde",
      "after": "ad1103405506d51496e6a8d9de21964ebc2b29f652a95724e1d783b260bf1260"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/sloplint-detail-checks.mjs",
      "before": "4863301284c91318e40cccc31233706394da771146be8b9a76f5e3a02a8c7a37",
      "after": "e9a65285e042c7017ca7dde227f3e18fea3d16dcc871bf3715f545f38872b623"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/verify-source.mjs",
      "before": "2d31423511580fee7599fa49bf6d87ec321c4dc4557001aba3eb339c50cd4f94",
      "after": "84191469185c1dc1eb28452cd48a8068ac9573020b6dc3f0d9bc3777d5e9c927"
    },
    {
      "path": "docs/kb/html-import.md",
      "before": "c5d05d4e11ed400d6398cb82c5419f359dd609feba01f09a7639704af989404b",
      "after": "c779e4f78968e435b20ec2f01e18722d787d4c89b19024b80036c7d98ad5ed8a"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "0d45ee3496424170eff7003f49e7c059dcbf6747ea4efdf3bba7abd787614283",
      "after": "1ccb67d3d46130d56ac8026c4add95f2a09d22181717314f0bb1b255919d8ad9"
    },
    {
      "path": "packages/bun.lock",
      "before": "172ca0ad423e68b37d32be8bc10bf4b26c5981580c23d2fc540548c0f73163f6",
      "after": "d0a55ce6306ebeba781dce4af8a3a2d65141b26fe41baa7259f197b914035bd1"
    },
    {
      "path": "packages/dsh-node-runtime/html-browser-capture.mjs",
      "before": "c33d16405bee279cd0b7a30a3da78a4bd2401fba41eb146508568dc0397a0fc6",
      "after": "3273570619d0ff79fdf522cef496ddd74d0499c60a4fd3aaa204bb12bb740596"
    },
    {
      "path": "packages/dsh-node-runtime/html-capture-page.mjs",
      "before": "668a18d29b1ed30db659f891784e60dde91cab313ac99f0a17b3fe32d451ab3e",
      "after": "bedf1306f69476784e4120186ec081176a14533162e3a36e7fe5599e1cbebd86"
    },
    {
      "path": "packages/dsh-node-runtime/html-fonts.mjs",
      "before": "749aec8750a2a048abc25867d58fdbbb1b96d3e3c5a7f6c7c2bb80f0419e72dc",
      "after": "0661504b236f649554bd911045aa854dade442fe324cf8cff75975d37cc8dd8f"
    },
    {
      "path": "packages/dsh-node-runtime/html-frame-context.mjs",
      "before": "6c2bc5f4516b10b0ecbd0eeea93d9dc59bfab516d2b7b0f0b5c9e88e6efa7779",
      "after": "5e6714914f466a5f2e79c8866ca74615e37658fd87ce3944bd6cf2e3d2a7214a"
    },
    {
      "path": "packages/dsh-node-runtime/html-import.mjs",
      "before": "90f3741f7f4b2122a7a960fe03def2ddd1e961184b994e32fb2f17261b5f87d8",
      "after": "28ab10d8190b7914d3f0af480e11ee96c78ec41b116df4c0ed93dc2b8bd32dd1"
    },
    {
      "path": "packages/dsh-node-runtime/html-skill-migration.test.mjs",
      "before": "8cf16b450633883576e9466c3ef5820d9ad78b04aecd45cb6a39a0d8bf61bd1c",
      "after": "a48ee0fff72e86de9662f1fa3080e5e8b9b921a0d9dee88e88591867dcbd7e26"
    },
    {
      "path": "packages/dsh-node-runtime/html-state-actions.mjs",
      "before": "69cebeddcbccb6e1f99e3121efdb40c2663e59ee47708a295364121cbdcb3eab",
      "after": "f4f65f325747777f481217cdd0763b60ccb0a9d7bf1a79b94647648a94e63635"
    },
    {
      "path": "packages/dsh-node-runtime/html-state-discovery.mjs",
      "before": "e95f6403c81d0c6fb30dcfa4e26c5c9d2d8cb9e9dfcd9c07f3f72247c5a7629b",
      "after": "53862748ace1b1ab4f1e2d22a61609ae57af0158ebd3c3d26d0e0195737c07b8"
    },
    {
      "path": "packages/dsh-node-runtime/html-state-import.mjs",
      "before": "17c0a1508d7139fbe5155fcbb25cd2759c39757c170aadf50ebc04e3b235fb23",
      "after": "7150dc67970b792a5453c8ac930bdb42579fc3543900bc9505df3fb90b222418"
    },
    {
      "path": "packages/dsh-node-runtime/html-state-import.test.mjs",
      "before": "7865a2d0626aed66a7b8c80d914d0ec761e087eba8d7c3a5e83f1f04d53c1d2a",
      "after": "793c9e832f21579a05bcdd0a32fc0c5c0820246f25c93d7f57527f86b4dd63eb"
    },
    {
      "path": "packages/dsh-node-runtime/html-state-report.mjs",
      "before": "6b7994cee132e675eb62e002e8b17efaf25f403f016dac6c460e959c6389f576",
      "after": "cde4dcbce4605be45ce6f8bbf77d97988d3f2bf80c54494208085c309e61b6f5"
    },
    {
      "path": "packages/dsh-node-runtime/html-state-resources.mjs",
      "before": "be78ab22b8a0b510f8716c7a507e17252b40db3389a8a2425ee82c90a3a5b05d",
      "after": "618993528625fcdf27d3be493b1d7ad9ce342a082114322b9000ddd522a0a651"
    },
    {
      "path": "packages/dsh-node-runtime/managed-mcp-client.mjs",
      "before": "786ecf166cd5f6d31a02f313f20d5215c76e68fb05263c70430fb2a2474779b6",
      "after": "0ad601c3f1db060877b115f3afbec0c9d30ec6c0523fea22bc5e2b0666bb7be8"
    },
    {
      "path": "packages/dsh-node-runtime/managed-mcp-client.test.mjs",
      "before": null,
      "after": "e44d724ad4da8416bdcf930bbc80fa19e693d63b8e7e3637c1b5d86be3b90b66"
    },
    {
      "path": "packages/dsh-node-runtime/package.json",
      "before": "cf65beb438412a21fb86090bc185eb8f0b9281926e42fd0af33ee6aac47ea037",
      "after": "f8870ab422b9a31deceb5ad639efe1d92ee4f0f48d39234b45478f3a72d4fba4"
    },
    {
      "path": "packages/dsh-node-runtime/package.test.mjs",
      "before": "fc227fb5eae087113795c640754016ad6ac4e71143763f616e742d8a8a0d452d",
      "after": "4a64df3c5431f4e977bc202d266635c5b569154641de29d2a9cdd63a35e7d7ef"
    },
    {
      "path": "scripts/check-dsh-runtime.test.mjs",
      "before": "62127b6800c96bbadc4785c39e29f755b60700f58d850f3a2a8ab638bd090dd9",
      "after": "f74da3e5dc7d97de35a1294dd1bb57bebf15cf671120ad36102029f4c2e71406"
    }
  ]
}
```

Completed-At: 2026-11-30T04:39:57.647664+00:00
