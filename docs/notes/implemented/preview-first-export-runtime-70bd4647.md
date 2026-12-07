# Keep live prototype delivery and native approval ahead of optional offline HTML export; make Pencil the design wording owner and verify a clean Node/WASM runtime.

Record-Version: 2
Task-ID: 70bd4647-bda1-408d-bb23-f3165981408d
Base-Ref: 05fa267ca846f45754e6cfc3a048277f0d7a6131
Started-At: 2026-12-06T04:42:25.951199+00:00
Type: fix-bug
Status: complete

## Context

Keep live prototype delivery and native approval ahead of optional offline HTML export; make Pencil the design wording owner and verify a clean Node/WASM runtime.

## Changes

Aligned runtime version inputs on 0.8.5-synapse.24 and guarded release workflow drift. The HTML and Cobalt guides lead with a running live Preview and require native acceptance plus export approval before static delivery. Static Chromium verification rejects missing assets and resources outside the delivery origin. Pencil supplies the Studio design prompts. Each Cobalt stage reuses the fingerprinted guide, selected recipe, local APIs, and copied Extensions sources.

## Validation

- Passed clean `bash packages/dsh-node-runtime/build-engine.sh` and `bash packages/dsh-node-runtime/build-web.sh` builds, followed by byte comparisons for the two shipped design skills.
- Passed `bun install --frozen-lockfile --filter @sunfulin123/dsh-design-pencil-runtime --filter @zseven-w/openpencil-packages` in the clean workspace.
- Passed `node --test --test-concurrency=1 packages/dsh-node-runtime/package.test.mjs scripts/check-dsh-runtime.test.mjs`, 18 checks.
- Passed `DSH_E2E_CHROME=1 node --test --test-concurrency=1 packages/dsh-node-runtime/{design-workflow-text,html-skill-loading,html-skill-browser,poc-review-workflow,cobalt-scaffold}.test.mjs`, 33 checks.
- Passed the Cobalt `node --test --test-concurrency=1 test/{export,preview-contracts}.test.mjs` checks, and both ListPage browser checks (`test/{list-dialogs-browser,table-edge-browser}.test.mjs`) on demos rebuilt with `bun run demos:build`.
- Passed 43 focused Studio plugin tests and all 7 `tests/design-source-runtime.test.mjs` checks using the staged candidate.
- Passed 3 isolated Studio Electron scenarios through live Preview, approving or declining export, reusing the dev page, and publishing the requested canvas with a scripted model fixture.
- Passed the isolated Studio Cobalt authoring Electron scenario. It selected `talkdesk-cobalt`, verified one hash-bound DESIGN file, resolved the List page recipe, official Toolbar docs and the copied BasicTable Extension, retried installation, and rejected the unchanged scaffold. The install fixture covers current and legacy project paths.
- Measured the Cobalt Skill and required references at 31,010 bytes including the appended runtime guidance. The selected DESIGN is stored once in the prepared project.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Review the selected design route with no UX-spec stage and one task-local style reference.",
      "sha256": "46d3ea40b7434bd94cc2ba48a0fe0c0a1933490216cc5bb835f718b0a8102105"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Review where the workflow loads its selected guide and reuses previously loaded instructions.",
      "sha256": "df0debe7640063585690183a539ca1ed2270ef232ef583514396a6a1da4a5a67"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Studio’s published dependency remains .23. The working-tree .24 candidate is checksummed and staged in an isolated Studio profile. No repository publication action was taken.

## Changed files

```json
{
  "files": [
    {
      "path": ".github/workflows/dsh-runtime-release.yml",
      "before": "caa84619dc8662116f4775adc2ca1845d7f6be1cdef288cc570503e758bbb55b",
      "after": "a18f4a0cbdff14e89ec58960551759891b1e86c7e668f36412fe7de9a4377158"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/SKILL.md",
      "before": "3e6f9c6e963ce583bfbef9baed2f7cbc37e156b4f3da260b1d1f6e1ec7eee0e9",
      "after": "574c9b9c6eab12f671d751206b0d6b05fdce261b3088e8c2dfac447a5111f6ab"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/02-local-revisions.md",
      "before": "bdb0f89738e4668068dceb29f570fe933dc6ca1dcdbb928f362eb8b603d9e13b",
      "after": "dd552bea2bce4361caded1b08b00e7b4340ca3a70b879b0a32a0417a34590384"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/08-final-review-after-related-changes-are-complete.md",
      "before": "d5cf3e769e9ff9c337a274ee482831843b0acf01cb6805ec7439c61c643546d2",
      "after": "e9b604e4045816583f46e549f6ef71915b08ecedbc49eec39777235e271ecd9d"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/references/poc-review/summary.md",
      "before": "f5139bfcb7181c3ea38ddc515bf7273c4d533bad073870a0a95ccb04507cb0c2",
      "after": "964837d709ec80dc4bc1cfda0e9fdfd3cc319d8cd530878e6a3e47c48292ad01"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-browser-runner.mjs",
      "before": "011136f51563058f0e5ff937fbe946377313f6ee8915f5c2c2750840d363636b",
      "after": "0da723a8bff4a3f437f877d4fb72e736bb402f4ec2a1c20b9489741ff4177013"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design/SKILL.md",
      "before": "e092e8211743b7baecb2f337de07916c9a68a67a179ef807f6325de6d95500c4",
      "after": "9c3917978e849102dc19aac2eca59b9bcff89bcb4c1706f7b211bc716cc3c140"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design/review.md",
      "before": "5497ffa11c04d931d50c03f7c0d1919feb3bb7cd1bae392d046eb00d1babf5ec",
      "after": "c1bb670175036d0c352ded0fe6691811dd855e39193f2ab564c08f2c90857a83"
    },
    {
      "path": "docs/kb/product.md",
      "before": "02005cc91fd55a69836451c6cfde29a179bd0de5bba7a23463f06dc8c274745c",
      "after": "46d3ea40b7434bd94cc2ba48a0fe0c0a1933490216cc5bb835f718b0a8102105"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "0278afcd15411194ca897c215a623839c58e264609d50e48ffc7b58b609eb711",
      "after": "df0debe7640063585690183a539ca1ed2270ef232ef583514396a6a1da4a5a67"
    },
    {
      "path": "packages/bun.lock",
      "before": "02cd060d5c048601816c0927f00ed3252ed430739a1005f60c3f14db57809116",
      "after": "f90dadea3e66d33e94968d39e027bc4c67968e588f1c6de49bcb5685fef860d2"
    },
    {
      "path": "packages/dsh-node-runtime/design-stage-text.mjs",
      "before": "d58ca033eb523dc1179bd2b977594276a4b5d7d91e8aa57d2dc697ba97d5f1d7",
      "after": "b19a7a1a7cb6ff2210d67aa8b06262c8f779f0f278c97bc72b138b231019ca19"
    },
    {
      "path": "packages/dsh-node-runtime/design-workflow-text.mjs",
      "before": "7ba2def28cb862c6281d73f8b7e57b0e6ca7e14c8e2cbaee6d7b196fc21f1ca5",
      "after": "d8d28a9d01a288649727899629bf1c6d5b01ec6bccce412d711c9808450e6d30"
    },
    {
      "path": "packages/dsh-node-runtime/design-workflow-text.test.mjs",
      "before": "4092c3e16217059c4e9767f5821a0b8a6a797b5b93b811b56c252d8355d602c1",
      "after": "ca807dd380ca8dc9d6796d1164f33850d12cbf55d0bf8f72ace00406ff5fd2fb"
    },
    {
      "path": "packages/dsh-node-runtime/draft-review-gate.mjs",
      "before": "2710659f986f9bc19a14bab4b2ab90d3d31c977afd0c24b2d42d5907e713bb04",
      "after": "849bfbe50e1c48220b91d5260939fc0b30db8c572bb89d9440f40f58e263cd81"
    },
    {
      "path": "packages/dsh-node-runtime/html-skill-loading.test.mjs",
      "before": "16723ae5be5091ef2a6b392b6165214c4bfa5e1a5c68a58c63ea97a6b909805f",
      "after": "5e6c467912f31f3f209d7d8bfdf455acafbcb6f6cc4b79e97209c817d2499eee"
    },
    {
      "path": "packages/dsh-node-runtime/package.test.mjs",
      "before": "203b9b0c85a2a3b0f95108eddd7fb7a94ed5f6108206710154da467326790587",
      "after": "c10b2238cab399e2c0f4ec3b5ba930167ff4ebe950bfa6254c3ee9d970d547a8"
    },
    {
      "path": "packages/dsh-node-runtime/poc-review-workflow.test.mjs",
      "before": "2d91bb1cb0e44bdedd69efa4a3bdbf4fade46b11062b876ea91fb317f2aa74f3",
      "after": "30c44377d6a9c11245eb9d1d79c6c4f52707e3f1e3823ab10d9cc5b9aba169d9"
    },
    {
      "path": "packages/dsh-node-runtime/prototype-authoring.mjs",
      "before": "6c2abf55c8d61e81b959cbe090e0209f3bd7da6497c442c573fc4c4eed75ee6c",
      "after": "61fca656f8c624a50c597694e5e1f2ba106bd360a9e019ded69ee8336ecce622"
    },
    {
      "path": "packages/dsh-node-runtime/skills/synapse-design-html/SKILL.md",
      "before": "3e6f9c6e963ce583bfbef9baed2f7cbc37e156b4f3da260b1d1f6e1ec7eee0e9",
      "after": "574c9b9c6eab12f671d751206b0d6b05fdce261b3088e8c2dfac447a5111f6ab"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/01-source-template-reuse-is-required.md",
      "before": "80915da008fc194f801612c94db35bc5cf14f99d1340483b86c4b6c945493734",
      "after": "8a1e750a5ae61255f5179fa330cbc911b2e7f1cf0d74155bc218da569b87b6d1"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/05-run-review-and-deliver.md",
      "before": "58156c815fdb9eadf37f1560957979cfaffec6ac8cb00cfc268c0a674955d953",
      "after": "8d57cdb19d47f1bd5865c8d49ca69233944503dc8fd522092dcd694de326ae5e"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/page-authoring.md",
      "before": "5b68b724683cdc06459c564ede55b42eaccd98a725f71b126c244acef28fc377",
      "after": "b856e9b4c02b13baf976702f9d935abda3c42e7c643704f45d9cb6b9e9129c50"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/summary.md",
      "before": "a2ca2991138fb84133d64db69783c9eb5d8b2c65beaded22a738c09aa53de966",
      "after": "33917f980c1d5b1c70696391b35fc6c7a3d381c7c64139675014bac4beb270bb"
    },
    {
      "path": "scripts/check-dsh-runtime.test.mjs",
      "before": "64144ecfe9395db56670a3bd900bab245d411a7a5ddc738f9398a7f86d6cccf2",
      "after": "b5fe1ac0713533a6454556ecf596bd60785acda09f85edc121873095e2ed11dc"
    }
  ]
}
```

Completed-At: 2026-12-06T05:13:04.969253+00:00
